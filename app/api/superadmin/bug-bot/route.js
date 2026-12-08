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
  'client_logs',
]

async function runFullSiteScan(db) {
  const issues = []
  const healthyChecks = []

  // 1. Database & Schema Health
  const tableResults = await Promise.all(
    CORE_TABLES.map(async (tbl) => {
      const { error } = await db.from(tbl).select('id').limit(1)
      return { table: tbl, ok: !error, error: error?.message || null }
    })
  )
  const brokenTables = tableResults.filter(t => !t.ok)
  if (brokenTables.length > 0) {
    issues.push({
      id: 'schema-missing-tables',
      severity: 'critical',
      category: 'Database & Schema',
      title: `${brokenTables.length} core table(s) failed health check`,
      detail: brokenTables.map(b => `${b.table}: ${b.error}`).join(' | '),
      recommendation: 'Run pending Supabase SQL migrations in the SQL Editor.',
      autoFixAction: null,
      count: brokenTables.length,
    })
  } else {
    healthyChecks.push(`All ${CORE_TABLES.length} core database tables reachable`)
  }

  // 2. Fetch core datasets in parallel for cross-system bug checks
  const [profRes, teamRes, subRes, athRes, injRes, fixRes, statRes, authUsersRes, logsRes] = await Promise.allSettled([
    db.from('profiles').select('id, email, full_name, role, team_id, athlete_id, registration_status, is_active, club_name'),
    db.from('teams').select('id, name'),
    db.from('subscriptions').select('id, team_id, plan, status'),
    db.from('athletes').select('id, name, team_id, status'),
    db.from('injuries').select('id, athlete_id, team_id, status'),
    db.from('fixtures').select('id, team_id, opponent_name, match_date, is_home, status, home_score, away_score'),
    db.from('performance_stats').select('id, athlete_id, team_id, match_date, opponent, notes'),
    db.auth.admin.listUsers({ perPage: 1000 }),
    db.from('client_logs').select('*').eq('level', 'error').order('created_at', { ascending: false }).limit(60),
  ])

  const profiles = profRes.status === 'fulfilled' ? (profRes.value?.data || []) : []
  const teams = teamRes.status === 'fulfilled' ? (teamRes.value?.data || []) : []
  const subs = subRes.status === 'fulfilled' ? (subRes.value?.data || []) : []
  const athletes = athRes.status === 'fulfilled' ? (athRes.value?.data || []) : []
  const injuries = injRes.status === 'fulfilled' ? (injRes.value?.data || []) : []
  const fixtures = fixRes.status === 'fulfilled' ? (fixRes.value?.data || []) : []
  const stats = statRes.status === 'fulfilled' ? (statRes.value?.data || []) : []
  const authUsers = authUsersRes.status === 'fulfilled' ? (authUsersRes.value?.data?.users || []) : []
  const rawLogs = logsRes.status === 'fulfilled' ? (logsRes.value?.data || []) : []

  // 3. Auth & Email Verification Sync Check
  const authById = new Map(authUsers.map(u => [u.id, u]))
  const stuckPending = profiles.filter(p => {
    if (p.registration_status !== 'pending_email_verification') return false
    const au = authById.get(p.id)
    return !!(au && (au.email_confirmed_at || au.confirmed_at))
  })
  if (stuckPending.length > 0) {
    issues.push({
      id: 'stuck-pending-verification',
      severity: 'critical',
      category: 'Auth & Approvals',
      title: `${stuckPending.length} email-verified user(s) still marked Pending in Superadmin`,
      detail: stuckPending.map(p => `${p.full_name || p.email} (${p.club_name || 'No club'})`).join(', '),
      recommendation: 'Click Auto-Fix to approve these verified accounts and provision their clubs.',
      autoFixAction: 'fix_pending_verified',
      count: stuckPending.length,
    })
  } else {
    healthyChecks.push('All email-confirmed users are synced as Approved')
  }

  // 4. Fixtures & Scoreline Integrity
  const completedNoScore = fixtures.filter(f => f.status === 'completed' && (f.home_score === null || f.away_score === null))
  if (completedNoScore.length > 0) {
    issues.push({
      id: 'completed-fixtures-no-score',
      severity: 'warning',
      category: 'Fixtures & Scores',
      title: `${completedNoScore.length} completed fixture(s) missing scorelines`,
      detail: completedNoScore.slice(0, 5).map(f => `${f.opponent_name} (${f.match_date})`).join(', '),
      recommendation: 'Analysts should edit these fixtures in Performance and enter Home & Away scores.',
      autoFixAction: null,
      count: completedNoScore.length,
    })
  } else {
    healthyChecks.push('All completed fixtures have valid scorelines')
  }

  const fixKeys = new Map()
  const dupFixtures = []
  fixtures.forEach(f => {
    const key = `${f.team_id}|${f.match_date}|${!!f.is_home}|${(f.opponent_name || '').trim().toLowerCase()}`
    if (fixKeys.has(key)) dupFixtures.push(f)
    else fixKeys.set(key, f)
  })
  if (dupFixtures.length > 0) {
    issues.push({
      id: 'duplicate-fixtures',
      severity: 'warning',
      category: 'Fixtures & Scores',
      title: `${dupFixtures.length} duplicate fixture record(s) detected`,
      detail: dupFixtures.slice(0, 5).map(f => `${f.opponent_name} on ${f.match_date}`).join(', '),
      recommendation: 'Remove duplicate rows from Performance -> Official Fixtures.',
      autoFixAction: null,
      count: dupFixtures.length,
    })
  } else {
    healthyChecks.push('No duplicate fixtures detected')
  }

  // 5. Suspensions & Medical Status Integrity
  const servedSuspensions = athletes.filter(ath => {
    if ((ath.status || '').toLowerCase() !== 'suspended') return false
    const teamStats = stats.filter(s => s.team_id === ath.team_id)
    const teamFixtures = fixtures.filter(f => f.team_id === ath.team_id)
    const prog = computeSuspensionProgress(ath.id, teamStats, teamFixtures)
    return !!(prog && prog.isServed)
  })
  if (servedSuspensions.length > 0) {
    issues.push({
      id: 'served-suspensions-not-cleared',
      severity: 'warning',
      category: 'Squad & Suspensions',
      title: `${servedSuspensions.length} suspended player(s) have already served their ban`,
      detail: servedSuspensions.map(a => a.name).join(', '),
      recommendation: 'Click Auto-Fix to reinstate players whose completed fixtures meet their ban length.',
      autoFixAction: 'fix_served_suspensions',
      count: servedSuspensions.length,
    })
  } else {
    healthyChecks.push('All player suspension statuses match completed fixtures')
  }

  const activeInjuryAthIds = new Set(injuries.filter(i => i.status === 'Active').map(i => i.athlete_id))
  const injuredWithoutRecord = athletes.filter(a => (a.status || '').toLowerCase() === 'injured' && !activeInjuryAthIds.has(a.id))
  if (injuredWithoutRecord.length > 0) {
    issues.push({
      id: 'injured-no-medical-record',
      severity: 'info',
      category: 'Medical Hub',
      title: `${injuredWithoutRecord.length} Injured player(s) have no active Medical Hub plan`,
      detail: injuredWithoutRecord.slice(0, 5).map(a => a.name).join(', '),
      recommendation: 'Physio should log an injury plan or clear the player in Medical Hub.',
      autoFixAction: null,
      count: injuredWithoutRecord.length,
    })
  } else {
    healthyChecks.push('All Injured squad statuses match active Medical Hub plans')
  }

  // 6. Multi-Tenant & Player Linkage Integrity
  const subTeamIds = new Set(subs.map(s => s.team_id))
  const teamsWithoutSub = teams.filter(t => !subTeamIds.has(t.id))
  if (teamsWithoutSub.length > 0) {
    issues.push({
      id: 'teams-missing-subscription',
      severity: 'warning',
      category: 'Billing & Tenants',
      title: `${teamsWithoutSub.length} club(s) missing a subscription record`,
      detail: teamsWithoutSub.slice(0, 5).map(t => t.name).join(', '),
      recommendation: 'Check Clubs & Teams in Superadmin to assign a Trial or Plan.',
      autoFixAction: null,
      count: teamsWithoutSub.length,
    })
  } else {
    healthyChecks.push('All clubs have active subscription records')
  }

  const unlinkedPlayers = profiles.filter(p => p.role === 'player' && !p.athlete_id)
  if (unlinkedPlayers.length > 0) {
    issues.push({
      id: 'unlinked-player-accounts',
      severity: 'info',
      category: 'Player Hub',
      title: `${unlinkedPlayers.length} player login(s) not linked to an athlete card`,
      detail: unlinkedPlayers.slice(0, 5).map(p => p.full_name || p.email).join(', '),
      recommendation: 'Players auto-link on Player Hub login if their name matches, or link manually.',
      autoFixAction: null,
      count: unlinkedPlayers.length,
    })
  } else {
    healthyChecks.push('All player logins are linked to athlete cards')
  }

  // 7. Runtime Error Memory (client_logs)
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
  const runtimeErrors = Array.from(errorMap.values()).sort((a, b) => b.count - a.count)

  if (runtimeErrors.length > 0) {
    issues.push({
      id: 'runtime-js-errors',
      severity: 'critical',
      category: 'Runtime Error Memory',
      title: `${runtimeErrors.length} unique runtime error(s) captured from site sessions`,
      detail: runtimeErrors.slice(0, 3).map(e => `${e.message} (${e.url})`).join(' | '),
      recommendation: 'Inspect the Runtime Error Memory feed below and clear once resolved.',
      autoFixAction: 'clear_error_memory',
      count: rawLogs.length,
    })
  } else {
    healthyChecks.push('Zero runtime JS errors in site memory')
  }

  const criticalCount = issues.filter(i => i.severity === 'critical').length
  const warningCount = issues.filter(i => i.severity === 'warning').length
  const healthScore = Math.max(0, 100 - criticalCount * 20 - warningCount * 8 - (issues.length - criticalCount - warningCount) * 3)

  return {
    scannedAt: new Date().toISOString(),
    healthScore,
    summary: {
      totalIssues: issues.length,
      critical: criticalCount,
      warnings: warningCount,
      healthyCount: healthyChecks.length,
      runtimeErrorCount: rawLogs.length,
    },
    issues,
    healthyChecks,
    runtimeErrors,
    meta: {
      stuckPendingIds: stuckPending.map(p => p.id),
      servedSuspensionIds: servedSuspensions.map(a => ({ id: a.id, team_id: a.team_id, name: a.name })),
    },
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

    const scan = await runFullSiteScan(db)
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
    const { action, question } = body

    if (action === 'fix_pending_verified') {
      const scan = await runFullSiteScan(db)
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
      const scan = await runFullSiteScan(db)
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
      const scan = await runFullSiteScan(db)

      if (!q) {
        return NextResponse.json({
          reply: `Site Health Score: ${scan.healthScore}/100. Found ${scan.summary.totalIssues} issue(s) (${scan.summary.critical} critical, ${scan.summary.warnings} warnings) and ${scan.summary.healthyCount} healthy checks.`,
        })
      }

      const matching = scan.issues.filter(i =>
        i.category.toLowerCase().includes(q) ||
        i.title.toLowerCase().includes(q) ||
        i.detail.toLowerCase().includes(q) ||
        (q.includes('verif') && i.id.includes('pending')) ||
        (q.includes('approv') && i.id.includes('pending')) ||
        (q.includes('fixture') && i.id.includes('fixture')) ||
        (q.includes('score') && i.id.includes('fixture')) ||
        (q.includes('susp') && i.id.includes('susp')) ||
        (q.includes('injur') && i.id.includes('injur')) ||
        (q.includes('error') && i.id.includes('runtime')) ||
        (q.includes('bug') && scan.issues.length > 0)
      )

      if (matching.length > 0) {
        const lines = matching.map(m => `• [${m.severity.toUpperCase()}] ${m.title}\n  Details: ${m.detail}\n  Fix: ${m.recommendation}`)
        return NextResponse.json({ reply: `Here is what I found in memory & live scan:\n\n${lines.join('\n\n')}` })
      }

      if (scan.issues.length === 0) {
        return NextResponse.json({
          reply: `Everything is currently healthy (Score: 100/100)! All ${scan.summary.healthyCount} automated checks passed with zero runtime errors in memory.`,
        })
      }

      return NextResponse.json({
        reply: `Health Score is ${scan.healthScore}/100 with ${scan.summary.totalIssues} active item(s):\n\n` +
          scan.issues.map(m => `• [${m.severity.toUpperCase()}] ${m.title} — ${m.recommendation}`).join('\n'),
      })
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
