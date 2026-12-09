import { NextResponse } from 'next/server'
import { createServiceClient, getRequester, isSuperadmin } from '@/lib/serverAuth'
import { activateUserProfile } from '@/lib/activateUser'
import { computeSuspensionProgress } from '@/lib/suspensions'

const CORE_TABLES = [
  'profiles',
  'teams',
  'athletes',
  'injuries',
  'performance_stats',
  'fixtures',
  'league_teams',
  'notices',
  'subscriptions',
]

const SCAN_AREAS = [
  { id: 'database', label: 'Database & Tables' },
  { id: 'auth', label: 'Auth & Approvals' },
  { id: 'fixtures', label: 'Fixtures & Scorelines' },
  { id: 'suspensions', label: 'Squad & Suspensions' },
  { id: 'medical', label: 'Medical & Injuries' },
  { id: 'tenants', label: 'Clubs, Billing & Player Hub' },
  { id: 'endpoints', label: 'Live API & Edge Functions' },
  { id: 'runtime', label: 'Runtime Error Memory' },
]

async function runFullSiteScan(db, selectedAreas = null) {
  const activeSet = new Set(
    Array.isArray(selectedAreas) && selectedAreas.length > 0
      ? selectedAreas
      : SCAN_AREAS.map(a => a.id)
  )
  const checks = []
  const issues = []
  const meta = { stuckPendingIds: [], servedSuspensionIds: [] }
  let runtimeErrors = []
  let rawLogsCount = 0

  // Helper to record both a check result and (if not pass) an issue
  const pushCheck = (check) => {
    checks.push(check)
    if (check.status !== 'pass') {
      issues.push({
        id: check.id,
        severity: check.status === 'fail' ? 'critical' : 'warning',
        category: check.areaLabel,
        title: check.summary,
        detail: check.detail,
        recommendation: check.recommendation,
        autoFixAction: check.autoFixAction || null,
        count: check.issueCount || 1,
      })
    }
  }

  // 1. Database & Schema Health
  if (activeSet.has('database')) {
    const t0 = Date.now()
    const tableResults = await Promise.all(
      CORE_TABLES.map(async (tbl) => {
        const { count, error } = await db.from(tbl).select('id', { count: 'exact', head: true })
        return { table: tbl, ok: !error, count: count ?? 0, error: error?.message || null }
      })
    )
    const broken = tableResults.filter(t => !t.ok)
    const totalRows = tableResults.reduce((s, t) => s + (t.count || 0), 0)
    pushCheck({
      id: 'database-tables',
      area: 'database',
      areaLabel: 'Database & Tables',
      label: 'Core Supabase tables & row counts',
      status: broken.length > 0 ? 'fail' : 'pass',
      durationMs: Date.now() - t0,
      checkedCount: CORE_TABLES.length,
      issueCount: broken.length,
      summary: broken.length > 0
        ? `${broken.length} core table(s) unreachable`
        : `All ${CORE_TABLES.length} core tables healthy (${totalRows} total records)`,
      detail: broken.length > 0
        ? broken.map(b => `${b.table}: ${b.error}`).join(' | ')
        : tableResults.map(t => `${t.table}: ${t.count}`).join(' · '),
      recommendation: broken.length > 0 ? 'Run pending Supabase SQL migrations in SQL Editor.' : 'No action needed.',
    })
  }

  // Fetch shared datasets only for requested areas
  const needProfiles = activeSet.has('auth') || activeSet.has('tenants')
  const needTeams = activeSet.has('tenants')
  const needSubs = activeSet.has('tenants')
  const needAthletes = activeSet.has('suspensions') || activeSet.has('medical')
  const needInjuries = activeSet.has('medical')
  const needFixtures = activeSet.has('fixtures') || activeSet.has('suspensions')
  const needStats = activeSet.has('suspensions')
  const needAuthUsers = activeSet.has('auth')
  const needLogs = activeSet.has('runtime')

  const [profRes, teamRes, subRes, athRes, injRes, fixRes, statRes, authUsersRes, logsRes] = await Promise.allSettled([
    needProfiles ? db.from('profiles').select('id, email, full_name, role, team_id, athlete_id, registration_status, is_active, club_name') : Promise.resolve({ data: [] }),
    needTeams ? db.from('teams').select('id, name') : Promise.resolve({ data: [] }),
    needSubs ? db.from('subscriptions').select('id, team_id, plan, status') : Promise.resolve({ data: [] }),
    needAthletes ? db.from('athletes').select('id, name, team_id, status') : Promise.resolve({ data: [] }),
    needInjuries ? db.from('injuries').select('id, athlete_id, team_id, status') : Promise.resolve({ data: [] }),
    needFixtures ? db.from('fixtures').select('id, team_id, opponent_name, match_date, is_home, status, home_score, away_score') : Promise.resolve({ data: [] }),
    needStats ? db.from('performance_stats').select('id, athlete_id, team_id, match_date, opponent, notes') : Promise.resolve({ data: [] }),
    needAuthUsers ? db.auth.admin.listUsers({ perPage: 1000 }) : Promise.resolve({ data: { users: [] } }),
    needLogs ? db.from('client_logs').select('*').eq('level', 'error').order('created_at', { ascending: false }).limit(60) : Promise.resolve({ data: [] }),
  ])

  const profiles = profRes.status === 'fulfilled' ? (profRes.value?.data || []) : []
  const teams = teamRes.status === 'fulfilled' ? (teamRes.value?.data || []) : []
  const subs = subRes.status === 'fulfilled' ? (subRes.value?.data || []) : []
  const athletes = athRes.status === 'fulfilled' ? (athRes.value?.data || []) : []
  const injuries = injRes.status === 'fulfilled' ? (injRes.value?.data || []) : []
  const fixtures = fixRes.status === 'fulfilled' ? (fixRes.value?.data || []) : []
  const stats = statRes.status === 'fulfilled' ? (statRes.value?.data || []) : []
  const authUsers = authUsersRes.status === 'fulfilled' ? (authUsersRes.value?.data?.users || []) : []
  const rawLogs = logsRes.status === 'fulfilled' && !logsRes.value?.error ? (logsRes.value?.data || []) : []
  const logsTableMissing = logsRes.status === 'fulfilled' && !!logsRes.value?.error

  // 2. Auth & Email Verification Sync
  if (activeSet.has('auth')) {
    const t0 = Date.now()
    const authById = new Map(authUsers.map(u => [u.id, u]))
    const stuckPending = profiles.filter(p => {
      if (p.registration_status !== 'pending_email_verification') return false
      const au = authById.get(p.id)
      return !!(au && (au.email_confirmed_at || au.confirmed_at))
    })
    meta.stuckPendingIds = stuckPending.map(p => p.id)
    pushCheck({
      id: 'auth-verification-sync',
      area: 'auth',
      areaLabel: 'Auth & Approvals',
      label: 'Email verification vs Superadmin approval sync',
      status: stuckPending.length > 0 ? 'fail' : 'pass',
      durationMs: Date.now() - t0,
      checkedCount: profiles.length,
      issueCount: stuckPending.length,
      summary: stuckPending.length > 0
        ? `${stuckPending.length} email-verified user(s) still marked Pending`
        : `Checked ${profiles.length} user profiles — all email-verified users are Approved`,
      detail: stuckPending.length > 0
        ? stuckPending.map(p => `${p.full_name || p.email} (${p.club_name || 'No club'})`).join(', ')
        : `${authUsers.length} auth accounts cross-checked with ${profiles.length} profiles.`,
      recommendation: stuckPending.length > 0 ? 'Click Auto-Fix to approve these verified accounts.' : 'No action needed.',
      autoFixAction: stuckPending.length > 0 ? 'fix_pending_verified' : null,
    })
  }

  // 3. Fixtures & Scorelines
  if (activeSet.has('fixtures')) {
    const t0 = Date.now()
    const completedNoScore = fixtures.filter(f => f.status === 'completed' && (f.home_score === null || f.away_score === null))
    const fixKeys = new Map()
    const dupFixtures = []
    fixtures.forEach(f => {
      const key = `${f.team_id}|${f.match_date}|${!!f.is_home}|${(f.opponent_name || '').trim().toLowerCase()}`
      if (fixKeys.has(key)) dupFixtures.push(f)
      else fixKeys.set(key, f)
    })

    pushCheck({
      id: 'fixtures-completed-scores',
      area: 'fixtures',
      areaLabel: 'Fixtures & Scorelines',
      label: 'Completed fixtures scoreline check',
      status: completedNoScore.length > 0 ? 'warn' : 'pass',
      durationMs: Date.now() - t0,
      checkedCount: fixtures.length,
      issueCount: completedNoScore.length,
      summary: completedNoScore.length > 0
        ? `${completedNoScore.length} completed fixture(s) missing scorelines`
        : `Checked ${fixtures.length} fixture(s) — all completed matches have scores`,
      detail: completedNoScore.length > 0
        ? completedNoScore.slice(0, 5).map(f => `${f.opponent_name} (${f.match_date})`).join(', ')
        : 'All completed fixtures contain valid Home & Away scores.',
      recommendation: completedNoScore.length > 0 ? 'Edit those fixtures in Performance and enter Home & Away scores.' : 'No action needed.',
    })

    pushCheck({
      id: 'fixtures-duplicates',
      area: 'fixtures',
      areaLabel: 'Fixtures & Scorelines',
      label: 'Duplicate fixture check',
      status: dupFixtures.length > 0 ? 'warn' : 'pass',
      durationMs: Date.now() - t0,
      checkedCount: fixtures.length,
      issueCount: dupFixtures.length,
      summary: dupFixtures.length > 0
        ? `${dupFixtures.length} duplicate fixture record(s) found`
        : `Checked ${fixtures.length} fixture(s) — zero duplicates`,
      detail: dupFixtures.length > 0
        ? dupFixtures.slice(0, 5).map(f => `${f.opponent_name} on ${f.match_date}`).join(', ')
        : 'Each fixture is unique per club, date, home/away, and opponent.',
      recommendation: dupFixtures.length > 0 ? 'Delete extra duplicate rows in Performance -> Official Fixtures.' : 'No action needed.',
    })
  }

  // 4. Suspensions
  if (activeSet.has('suspensions')) {
    const t0 = Date.now()
    const servedSuspensions = athletes.filter(ath => {
      if ((ath.status || '').toLowerCase() !== 'suspended') return false
      const teamStats = stats.filter(s => s.team_id === ath.team_id)
      const teamFixtures = fixtures.filter(f => f.team_id === ath.team_id)
      const prog = computeSuspensionProgress(ath.id, teamStats, teamFixtures)
      return !!(prog && prog.isServed)
    })
    meta.servedSuspensionIds = servedSuspensions.map(a => ({ id: a.id, team_id: a.team_id, name: a.name }))
    const suspendedCount = athletes.filter(a => (a.status || '').toLowerCase() === 'suspended').length

    pushCheck({
      id: 'squad-suspensions',
      area: 'suspensions',
      areaLabel: 'Squad & Suspensions',
      label: 'Red-card suspension countdown check',
      status: servedSuspensions.length > 0 ? 'warn' : 'pass',
      durationMs: Date.now() - t0,
      checkedCount: athletes.length,
      issueCount: servedSuspensions.length,
      summary: servedSuspensions.length > 0
        ? `${servedSuspensions.length} suspended player(s) have already served their ban`
        : `Checked ${athletes.length} athlete(s) (${suspendedCount} currently suspended) — all bans up to date`,
      detail: servedSuspensions.length > 0
        ? servedSuspensions.map(a => a.name).join(', ')
        : 'Completed official fixtures align with active player suspensions.',
      recommendation: servedSuspensions.length > 0 ? 'Click Auto-Fix to reinstate players whose bans are served.' : 'No action needed.',
      autoFixAction: servedSuspensions.length > 0 ? 'fix_served_suspensions' : null,
    })
  }

  // 5. Medical & Injuries
  if (activeSet.has('medical')) {
    const t0 = Date.now()
    const activeInjuryAthIds = new Set(injuries.filter(i => i.status === 'Active').map(i => i.athlete_id))
    const injuredWithoutRecord = athletes.filter(a => (a.status || '').toLowerCase() === 'injured' && !activeInjuryAthIds.has(a.id))
    pushCheck({
      id: 'medical-sync',
      area: 'medical',
      areaLabel: 'Medical & Injuries',
      label: 'Injured status vs Medical Hub plan sync',
      status: injuredWithoutRecord.length > 0 ? 'warn' : 'pass',
      durationMs: Date.now() - t0,
      checkedCount: athletes.length,
      issueCount: injuredWithoutRecord.length,
      summary: injuredWithoutRecord.length > 0
        ? `${injuredWithoutRecord.length} Injured player(s) have no active Medical Hub plan`
        : `Checked ${injuries.length} injury plan(s) across ${athletes.length} athlete(s) — synced`,
      detail: injuredWithoutRecord.length > 0
        ? injuredWithoutRecord.slice(0, 5).map(a => a.name).join(', ')
        : 'All Injured players have an active rehabilitation record.',
      recommendation: injuredWithoutRecord.length > 0 ? 'Physio should log an injury plan or clear the player in Medical Hub.' : 'No action needed.',
    })
  }

  // 6. Clubs, Billing & Player Hub
  if (activeSet.has('tenants')) {
    const t0 = Date.now()
    const subTeamIds = new Set(subs.map(s => s.team_id))
    const teamsWithoutSub = teams.filter(t => !subTeamIds.has(t.id))
    const unlinkedPlayers = profiles.filter(p => p.role === 'player' && !p.athlete_id)

    pushCheck({
      id: 'tenants-subscriptions',
      area: 'tenants',
      areaLabel: 'Clubs, Billing & Player Hub',
      label: 'Club subscription coverage',
      status: teamsWithoutSub.length > 0 ? 'warn' : 'pass',
      durationMs: Date.now() - t0,
      checkedCount: teams.length,
      issueCount: teamsWithoutSub.length,
      summary: teamsWithoutSub.length > 0
        ? `${teamsWithoutSub.length} club(s) missing a subscription record`
        : `All ${teams.length} club(s) have active subscription records`,
      detail: teamsWithoutSub.length > 0
        ? teamsWithoutSub.slice(0, 5).map(t => t.name).join(', ')
        : `${subs.length} subscription(s) verified across ${teams.length} club(s).`,
      recommendation: teamsWithoutSub.length > 0 ? 'Assign a Trial or Plan in Clubs & Teams.' : 'No action needed.',
    })

    pushCheck({
      id: 'player-hub-linkage',
      area: 'tenants',
      areaLabel: 'Clubs, Billing & Player Hub',
      label: 'Player login to athlete card linkage',
      status: unlinkedPlayers.length > 0 ? 'warn' : 'pass',
      durationMs: Date.now() - t0,
      checkedCount: profiles.filter(p => p.role === 'player').length,
      issueCount: unlinkedPlayers.length,
      summary: unlinkedPlayers.length > 0
        ? `${unlinkedPlayers.length} player login(s) not linked to an athlete card`
        : `All player logins are properly linked to athlete profiles`,
      detail: unlinkedPlayers.length > 0
        ? unlinkedPlayers.slice(0, 5).map(p => p.full_name || p.email).join(', ')
        : 'Players can view their stats and schedule in Player Hub.',
      recommendation: unlinkedPlayers.length > 0 ? 'Players auto-link on Player Hub login if names match, or link in Settings.' : 'No action needed.',
    })
  }

  // 7. Live API & Edge Functions
  if (activeSet.has('endpoints')) {
    const t0 = Date.now()
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    const fnChecks = await Promise.all(
      ['notify-registration', 'send-welcome'].map(async (fn) => {
        try {
          const res = await fetch(`${supabaseUrl}/functions/v1/${fn}`, {
            method: 'OPTIONS',
            headers: anonKey ? { apikey: anonKey } : {},
          })
          return { fn, ok: res.status < 500 && res.status !== 404, status: res.status }
        } catch (e) {
          return { fn, ok: false, status: e.message }
        }
      })
    )
    const downFns = fnChecks.filter(f => !f.ok)
    pushCheck({
      id: 'edge-functions-live',
      area: 'endpoints',
      areaLabel: 'Live API & Edge Functions',
      label: 'Supabase Edge Functions reachability',
      status: downFns.length > 0 ? 'fail' : 'pass',
      durationMs: Date.now() - t0,
      checkedCount: fnChecks.length,
      issueCount: downFns.length,
      summary: downFns.length > 0
        ? `${downFns.length} Edge Function(s) unreachable`
        : `Email Edge Functions (notify-registration, send-welcome) are live & responding`,
      detail: fnChecks.map(f => `${f.fn}: HTTP ${f.status}`).join(' · '),
      recommendation: downFns.length > 0 ? 'Redeploy Edge Functions via Supabase CLI.' : 'No action needed.',
    })
  }

  // 8. Runtime Error Memory
  if (activeSet.has('runtime')) {
    const t0 = Date.now()
    rawLogsCount = rawLogs.length
    const errorMap = new Map()
    rawLogs.forEach(log => {
      const key = `${log.message || 'Unknown error'}|${log.url || '/'}`
      const existing = errorMap.get(key)
      if (existing) {
        existing.count += 1
        if (log.created_at > existing.lastSeen) existing.lastSeen = log.created_at
      } else {
        errorMap.set(key, {
          message: log.message || 'Unknown error',
          url: log.url || '/',
          stack: log.stack || '',
          count: 1,
          lastSeen: log.created_at,
        })
      }
    })
    runtimeErrors = Array.from(errorMap.values()).sort((a, b) => b.count - a.count)

    pushCheck({
      id: 'runtime-js-errors',
      area: 'runtime',
      areaLabel: 'Runtime Error Memory',
      label: 'Captured browser JS & Promise errors',
      status: logsTableMissing ? 'warn' : runtimeErrors.length > 0 ? 'fail' : 'pass',
      durationMs: Date.now() - t0,
      checkedCount: rawLogs.length,
      issueCount: runtimeErrors.length,
      summary: logsTableMissing
        ? 'client_logs table not initialized yet (0 errors recorded)'
        : runtimeErrors.length > 0
        ? `${runtimeErrors.length} unique runtime error(s) captured across site sessions`
        : 'Zero runtime JS errors in site memory',
      detail: logsTableMissing
        ? 'The client_logs table will be created automatically on first client error or via SQL migration.'
        : runtimeErrors.length > 0
        ? runtimeErrors.slice(0, 3).map(e => `${e.message} (${e.url})`).join(' | ')
        : 'No unhandled browser exceptions have been recorded.',
      recommendation: runtimeErrors.length > 0 ? 'Review the Runtime Error Memory list below and clear once resolved.' : 'No action needed.',
      autoFixAction: runtimeErrors.length > 0 ? 'clear_error_memory' : null,
    })
  }

  const criticalCount = issues.filter(i => i.severity === 'critical').length
  const warningCount = issues.filter(i => i.severity === 'warning').length
  const passedCount = checks.filter(c => c.status === 'pass').length
  const healthScore = checks.length === 0
    ? 100
    : Math.max(0, Math.round((passedCount / checks.length) * 100) - criticalCount * 10)

  return {
    scannedAt: new Date().toISOString(),
    scannedAreas: Array.from(activeSet),
    healthScore,
    summary: {
      totalChecks: checks.length,
      passed: passedCount,
      totalIssues: issues.length,
      critical: criticalCount,
      warnings: warningCount,
      runtimeErrorCount: rawLogsCount,
    },
    checks,
    issues,
    runtimeErrors,
    meta,
  }
}

export async function GET(req) {
  try {
    const db = createServiceClient()
    const requester = await getRequester(req, db)
    if (requester.error) return NextResponse.json({ error: requester.error }, { status: requester.status })
    if (!isSuperadmin(requester.profile)) {
      return NextResponse.json({ error: 'Forbidden: Superadmin required' }, { status: 403 })
    }

    const { searchParams } = new URL(req.url)
    const areasParam = searchParams.get('areas')
    const selectedAreas = areasParam ? areasParam.split(',').map(s => s.trim()).filter(Boolean) : null

    const scan = await runFullSiteScan(db, selectedAreas)
    return NextResponse.json(scan)
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function POST(req) {
  try {
    const db = createServiceClient()
    const requester = await getRequester(req, db)
    if (requester.error) return NextResponse.json({ error: requester.error }, { status: requester.status })
    if (!isSuperadmin(requester.profile)) {
      return NextResponse.json({ error: 'Forbidden: Superadmin required' }, { status: 403 })
    }

    const body = await req.json().catch(() => ({}))
    const { action, question, areas } = body

    if (action === 'fix_pending_verified') {
      const scan = await runFullSiteScan(db, ['auth'])
      let fixed = 0
      for (const uid of scan.meta.stuckPendingIds) {
        try {
          await activateUserProfile(db, uid)
          fixed++
        } catch {}
      }
      return NextResponse.json({ success: true, message: `Auto-approved ${fixed} verified account(s).` })
    }

    if (action === 'fix_served_suspensions') {
      const scan = await runFullSiteScan(db, ['suspensions'])
      let fixed = 0
      for (const ath of scan.meta.servedSuspensionIds) {
        const { error } = await db.from('athletes').update({ status: 'Active' }).eq('id', ath.id).eq('team_id', ath.team_id)
        if (!error) fixed++
      }
      return NextResponse.json({ success: true, message: `Auto-cleared ${fixed} player(s) whose suspensions were served.` })
    }

    if (action === 'clear_error_memory') {
      await db.from('client_logs').delete().eq('level', 'error')
      return NextResponse.json({ success: true, message: 'Runtime error memory cleared.' })
    }

    if (action === 'ask') {
      const q = String(question || '').trim().toLowerCase()
      const scan = await runFullSiteScan(db, Array.isArray(areas) && areas.length > 0 ? areas : null)

      const matching = q
        ? scan.checks.filter(c =>
            c.area.toLowerCase().includes(q) ||
            c.areaLabel.toLowerCase().includes(q) ||
            c.label.toLowerCase().includes(q) ||
            c.summary.toLowerCase().includes(q) ||
            (q.includes('verif') && c.area === 'auth') ||
            (q.includes('approv') && c.area === 'auth') ||
            (q.includes('score') && c.area === 'fixtures') ||
            (q.includes('injur') && c.area === 'medical') ||
            (q.includes('edge') && c.area === 'endpoints') ||
            (q.includes('api') && c.area === 'endpoints') ||
            (q.includes('error') && c.area === 'runtime') ||
            (q.includes('db') && c.area === 'database')
          )
        : scan.checks

      const list = matching.length > 0 ? matching : scan.checks
      const lines = list.map(c =>
        `${c.status === 'pass' ? '✅ POSITIVE' : c.status === 'warn' ? '⚠️ WARNING' : '❌ NEGATIVE'} [${c.areaLabel}] ${c.summary} (${c.durationMs}ms)\n   → ${c.detail}`
      )
      return NextResponse.json({
        reply: `Ran ${list.length} live check(s) (Health: ${scan.healthScore}/100):\n\n${lines.join('\n\n')}`,
      })
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
