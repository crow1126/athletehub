'use client'
import Link from 'next/link'
import { CalendarDays } from 'lucide-react'

function TeamCrest({ logoUrl, name, size = 28 }) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={name || 'Club'}
        style={{
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.25),
          objectFit: 'contain',
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          padding: 2,
          flexShrink: 0,
        }}
      />
    )
  }
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.25),
        background: '#F0FDFA',
        color: '#0F766E',
        border: '1px solid #CCFBF1',
        fontSize: Math.max(9, Math.round(size * 0.34)),
        fontWeight: 800,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      {(name || 'CLB').slice(0, 2).toUpperCase()}
    </div>
  )
}

function getResultBadge(fx) {
  if (fx.home_score === null && fx.away_score === null) return null
  const h = fx.home_score ?? 0
  const a = fx.away_score ?? 0
  const ourScore = fx.is_home ? h : a
  const oppScore = fx.is_home ? a : h
  if (ourScore > oppScore) return { l: 'W', bg: '#DCFCE7', c: '#15803D', border: '#86EFAC' }
  if (ourScore < oppScore) return { l: 'L', bg: '#FEE2E2', c: '#DC2626', border: '#FCA5A5' }
  return { l: 'D', bg: '#FEF3C7', c: '#B45309', border: '#FDE68A' }
}

export default function OfficialFixturesWidget({
  fixtures = [],
  clubName = 'Our Club',
  clubLogo = null,
  canManage = false,
  manageHref = '/performance',
  showLink = true,
}) {
  const todayStr = new Date().toISOString().split('T')[0]

  const upcoming = (fixtures || [])
    .filter(f => f.status === 'scheduled' && f.match_date >= todayStr)
    .sort((a, b) => String(a.match_date || '').localeCompare(String(b.match_date || '')))
    .slice(0, 3)

  const completed = (fixtures || [])
    .filter(f => f.status === 'completed')
    .sort((a, b) => String(b.match_date || '').localeCompare(String(a.match_date || '')))

  const latestCompleted = completed[0] || null
  const recentOthers = completed.slice(1, 4)

  const latestRes = latestCompleted ? getResultBadge(latestCompleted) : null
  const homeTeamName = latestCompleted ? (latestCompleted.is_home ? (clubName || 'Home') : latestCompleted.opponent_name) : ''
  const awayTeamName = latestCompleted ? (latestCompleted.is_home ? latestCompleted.opponent_name : (clubName || 'Away')) : ''
  const homeTeamLogo = latestCompleted ? (latestCompleted.is_home ? clubLogo : latestCompleted.opponent_logo_url) : null
  const awayTeamLogo = latestCompleted ? (latestCompleted.is_home ? latestCompleted.opponent_logo_url : clubLogo) : null

  return (
    <div
      className="card fade-up fade-up-1"
      style={{
        padding: 0,
        overflow: 'hidden',
        border: '1.5px solid rgba(153, 246, 228, 0.9)',
        background: 'linear-gradient(145deg, rgba(255,255,255,0.92) 0%, rgba(240,253,250,0.75) 100%)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderRadius: 16,
      }}
    >
      <div
        className="dash-card-header"
        style={{
          background: 'linear-gradient(90deg, #0F766E, #0D9488)',
          padding: '12px 16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <CalendarDays size={15} color="#CCFBF1" />
          <h3 style={{ fontSize: 14, fontWeight: 700, color: '#FFFFFF', margin: 0 }}>
            Official Fixtures &amp; Scores
          </h3>
        </div>
        {showLink && (
          <Link
            href={manageHref}
            style={{
              fontSize: 11,
              color: '#FFFFFF',
              fontWeight: 700,
              background: 'rgba(255,255,255,0.18)',
              padding: '3px 10px',
              borderRadius: 99,
              textDecoration: 'none',
            }}
          >
            {canManage ? '+ Manage' : 'View All →'}
          </Link>
        )}
      </div>

      <div style={{ padding: '6px 0' }}>
        {!latestCompleted && upcoming.length === 0 ? (
          <div style={{ padding: '18px 16px', textAlign: 'center', color: 'var(--text3)', fontSize: 12.5 }}>
            <div>No official fixtures or scores logged yet.</div>
            {canManage && showLink && (
              <Link href={manageHref} style={{ display: 'inline-block', marginTop: 6, color: '#0D9488', fontWeight: 700, textDecoration: 'none' }}>
                + Add official fixture or score
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* Featured Latest Matchday Scoreline */}
            {latestCompleted && (
              <div
                style={{
                  margin: '8px 12px 10px',
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.95), rgba(240,253,250,0.88))',
                  border: '1px solid #CCFBF1',
                  boxShadow: '0 2px 10px rgba(13, 148, 136, 0.06)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 6, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 10, fontWeight: 800, color: '#0F766E', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Latest Result · {latestCompleted.competition || 'Official Match'}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ fontSize: 10, color: '#64748B', fontWeight: 600 }}>
                      {new Date(latestCompleted.match_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                    {latestRes && (
                      <span
                        style={{
                          padding: '1px 7px',
                          borderRadius: 5,
                          background: latestRes.bg,
                          color: latestRes.c,
                          border: `1px solid ${latestRes.border}`,
                          fontSize: 10,
                          fontWeight: 900,
                        }}
                      >
                        {latestRes.l}
                      </span>
                    )}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)', alignItems: 'center', gap: 8 }}>
                  {/* Home side */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                    <TeamCrest logoUrl={homeTeamLogo} name={homeTeamName} size={30} />
                    <span style={{ fontSize: 12, fontWeight: 800, color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {homeTeamName}
                    </span>
                  </div>

                  {/* Scoreline Pill */}
                  <div
                    style={{
                      padding: '5px 12px',
                      borderRadius: 10,
                      background: '#0F172A',
                      color: '#FFFFFF',
                      fontSize: 15,
                      fontWeight: 900,
                      letterSpacing: '0.04em',
                      whiteSpace: 'nowrap',
                      boxShadow: '0 2px 6px rgba(15, 23, 42, 0.18)',
                    }}
                  >
                    {(latestCompleted.home_score !== null || latestCompleted.away_score !== null)
                      ? `${latestCompleted.home_score ?? 0} - ${latestCompleted.away_score ?? 0}`
                      : '— - —'}
                  </div>

                  {/* Away side */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 7, minWidth: 0 }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textAlign: 'right' }}>
                      {awayTeamName}
                    </span>
                    <TeamCrest logoUrl={awayTeamLogo} name={awayTeamName} size={30} />
                  </div>
                </div>

                {latestCompleted.venue && (
                  <div style={{ marginTop: 8, fontSize: 10.5, color: '#64748B', textAlign: 'center', fontWeight: 600 }}>
                    {latestCompleted.venue}
                  </div>
                )}
              </div>
            )}

            {/* Upcoming Fixtures */}
            {upcoming.length > 0 && (
              <div style={{ padding: '4px 14px 4px', fontSize: 10, fontWeight: 800, color: '#0F766E', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Upcoming Fixtures
              </div>
            )}
            {upcoming.map((fx, idx) => (
              <div key={fx.id || idx} style={{ padding: '8px 14px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <TeamCrest logoUrl={fx.opponent_logo_url} name={fx.opponent_name} size={24} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {fx.is_home ? 'vs' : '@'} {fx.opponent_name}
                    </div>
                    <div style={{ fontSize: 10.5, color: 'var(--text3)' }}>
                      {new Date(fx.match_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} · {fx.kickoff_time || '15:00'}
                    </div>
                  </div>
                </div>
                <span style={{ fontSize: 10, fontWeight: 800, padding: '2px 7px', borderRadius: 5, background: fx.is_home ? '#EFF6FF' : '#F3E8FF', color: fx.is_home ? '#1D4ED8' : '#7C3AED', flexShrink: 0 }}>
                  {fx.is_home ? 'H' : 'A'}
                </span>
              </div>
            ))}

            {/* Previous Results */}
            {recentOthers.length > 0 && (
              <div style={{ padding: '8px 14px 4px', fontSize: 10, fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Previous Results
              </div>
            )}
            {recentOthers.map((fx, idx) => {
              const res = getResultBadge(fx)
              return (
                <div key={fx.id || idx} style={{ padding: '8px 14px', borderBottom: idx < recentOthers.length - 1 ? '1px solid var(--border)' : 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                    <TeamCrest logoUrl={fx.opponent_logo_url} name={fx.opponent_name} size={24} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {fx.is_home ? 'vs' : '@'} {fx.opponent_name}
                      </div>
                      <div style={{ fontSize: 10.5, color: 'var(--text3)' }}>
                        {new Date(fx.match_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                    <span style={{ fontSize: 12, fontWeight: 900, color: '#0F172A', background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '2px 7px', borderRadius: 6 }}>
                      {fx.home_score} - {fx.away_score}
                    </span>
                    {res && (
                      <span style={{ width: 20, height: 20, borderRadius: 5, background: res.bg, color: res.c, fontSize: 10, fontWeight: 900, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                        {res.l}
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </>
        )}
      </div>
    </div>
  )
}
