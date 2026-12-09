'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { setSuperadminActiveTeam, getSuperadminActiveTeam } from '@/lib/tenant'
import LoadingScreen from '@/components/LoadingScreen'

// ── ICONS ──
const IconUsers = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
)
const IconUser = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
  </svg>
)
const IconClubs = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 10v6M2 10v6" /><path d="M6 10h12" /><path d="M12 22V2M12 2l10 8H2L12 2z" />
  </svg>
)
const IconMaintenance = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
  </svg>
)
const IconMenu = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
  </svg>
)
const IconClose = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)
const IconCreditCard = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="4" width="22" height="16" rx="2" ry="2" /><line x1="1" y1="10" x2="23" y2="10" />
  </svg>
)
const IconCamera = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
    <circle cx="12" cy="13" r="4" />
  </svg>
)
const IconCheckCircle = ({ size = 14, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
  </svg>
)
const IconBarChart = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" />
  </svg>
)
const IconLink = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
)
const IconGlobe = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="2" y1="12" x2="22" y2="12" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
)
const IconMapPin = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
  </svg>
)
const IconDatabase = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx="12" cy="5" rx="9" ry="3"/>
    <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
    <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
  </svg>
)
const IconAlertTriangle = ({ size = 14, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
    <line x1="12" y1="9" x2="12" y2="13"/>
    <line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
)
const IconTable = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/><path d="M9 3v18"/><path d="M15 3v18"/>
  </svg>
)
const IconSettings = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
)
const IconRefresh = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/>
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
  </svg>
)
const IconCopy = ({ size = 11 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
  </svg>
)
const IconCrown = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"/>
  </svg>
)
const IconTrash = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
    <line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>
  </svg>
)
const IconZap = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
  </svg>
)
const IconSearch = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
)
const IconCalendar = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
)
const IconFileText = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 2 2h12a2 2 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
  </svg>
)
const IconArrowRight = ({ size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
  </svg>
)
const IconDownload = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
  </svg>
)
const IconUpload = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
  </svg>
)
const IconMessageSquare = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>
)
const IconPlus = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
)
const IconShieldCheck = ({ size = 13, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>
  </svg>
)
const IconLogOut = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
)
const IconActivity = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
  </svg>
)

const ANALYTICS_KPIS = [
  { key: 'events',    label: 'Total Events',   note: 'Recorded clicks',  Icon: IconBarChart },
  { key: 'paths',     label: 'Unique Paths',   note: 'Active pages',     Icon: IconLink },
  { key: 'referrers', label: 'Referrers',      note: 'Traffic sources',  Icon: IconGlobe },
  { key: 'countries', label: 'Countries',      note: 'Visitor locations',Icon: IconMapPin },
]

const TABLES = ['profiles', 'athletes', 'teams', 'contracts', 'injuries', 'transfers', 'subscriptions', 'site_clicks']

const STATUS_META = {
  pending:                   { bg: '#FEF3C7', color: '#D97706', label: 'Pending' },
  pending_email_verification:{ bg: '#DBEAFE', color: '#2563EB', label: 'Verify Email' },
  approved:                  { bg: '#D1FAE5', color: '#059669', label: 'Approved' },
  rejected:                  { bg: '#FFE4E6', color: '#E11D48', label: 'Rejected' },
}

const ROLE_COLORS = {
  admin:'#0D9488', coach:'#27AE60', physio:'#E67E22',
  analyst:'#9B59B6', scout:'#1ABC9C', player:'#2D6B6B', superadmin:'#EF4444',
}

function Pill({ status }) {
  const s = STATUS_META[status?.toLowerCase()] || STATUS_META.pending
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:5, background:s.bg, color:s.color, borderRadius:99, padding:'3px 10px', fontSize:11, fontWeight:700 }}>
      <span style={{ width:5, height:5, borderRadius:'50%', background:s.color, flexShrink:0 }} />
      {s.label}
    </span>
  )
}

function RoleBadge({ role }) {
  const color = ROLE_COLORS[role] || '#64748b'
  return (
    <span style={{ display:'inline-block', background:color+'22', color, borderRadius:99, padding:'2px 10px', fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.06em' }}>
      {role}
    </span>
  )
}

function PositionBadge({ pos }) {
  const p = (pos || '—').toUpperCase()
  const colors = {
    GK: { bg: '#DBEAFE', color: '#1D4ED8' },
    CB: { bg: '#EDE9FE', color: '#6D28D9' },
    LB: { bg: '#EDE9FE', color: '#6D28D9' },
    RB: { bg: '#EDE9FE', color: '#6D28D9' },
    CDM: { bg: '#CCFBF1', color: '#0F766E' },
    CM: { bg: '#D1FAE5', color: '#047857' },
    CAM: { bg: '#FEF3C7', color: '#B45309' },
    RW: { bg: '#FFEDD5', color: '#C2410C' },
    LW: { bg: '#FFEDD5', color: '#C2410C' },
    ST: { bg: '#FEE2E2', color: '#B91C1C' },
    CF: { bg: '#FEE2E2', color: '#B91C1C' },
  }
  const meta = colors[p] || { bg: '#F1F5F9', color: '#475569' }
  return (
    <span style={{ display:'inline-block', background:meta.bg, color:meta.color, borderRadius:6, padding:'2px 8px', fontSize:10, fontWeight:800, letterSpacing:'0.04em' }}>
      {p}
    </span>
  )
}

function Avatar({ name, size = 34 }) {
  const initials = (name || '?').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
  return (
    <div style={{ width:size, height:size, borderRadius:'50%', background:'linear-gradient(135deg,#e2e8f0,#cbd5e1)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:size*0.36, fontWeight:800, color:'#64748b', flexShrink:0 }}>
      {initials}
    </div>
  )
}

function ClubLogoImg({ url, name, size = 34 }) {
  const [err, setErr] = useState(false)
  const isValid = url && !url.startsWith('data:') && !url.startsWith('blob:') && !err
  if (isValid) return <img src={url} alt={name} onError={() => setErr(true)} style={{ width:size, height:size, borderRadius:'50%', objectFit:'cover', border:'1px solid #e2e8f0', flexShrink:0 }} />
  return <Avatar name={name} size={size} />
}

function Toast({ toast }) {
  if (!toast) return null
  const isErr = toast.type === 'error'
  return (
    <div style={{ position:'fixed', bottom:24, right:24, zIndex:9999, background:isErr?'#7f1d1d':'#064e3b', color:isErr?'#fca5a5':'#6ee7b7', padding:'12px 20px', borderRadius:12, fontSize:13, fontWeight:700, boxShadow:'0 10px 30px rgba(0,0,0,0.15)', maxWidth:340, border:`1px solid ${isErr?'#ef444440':'#10b98140'}`, display:'flex', alignItems:'center', gap:10 }}>
      <span style={{ color:isErr?'#ef4444':'#10b981', display:'flex', alignItems:'center' }}>
        {isErr ? <IconAlertTriangle size={16} color="#ef4444" /> : <IconCheckCircle size={16} color="#10b981" />}
      </span>
      <span>{toast.msg}</span>
    </div>
  )
}

function Btn({ onClick, children, style={}, disabled=false, variant='default' }) {
  const bases = {
    default:{ background:'#f1f5f9', color:'#475569', border:'1px solid #e2e8f0' },
    primary:{ background:'linear-gradient(135deg,#0d9488,#0f766e)', color:'#fff', border:'none' },
    danger: { background:'#fff1f2', color:'#e11d48', border:'1px solid #fecdd3' },
    success:{ background:'#f0fdf4', color:'#059669', border:'1px solid #bbf7d0' },
  }
  const base = bases[variant] || bases.default
  return (
    <button onClick={onClick} disabled={disabled}
      style={{ ...base, borderRadius:8, padding:'7px 14px', fontSize:12, fontWeight:600, cursor:disabled?'not-allowed':'pointer', transition:'all 0.15s', display:'inline-flex', alignItems:'center', justifyContent:'center', gap:6, opacity:disabled?0.6:1, ...style }}
      onMouseEnter={e => { if(!disabled){ e.currentTarget.style.transform='translateY(-1px)'; e.currentTarget.style.boxShadow='0 2px 8px rgba(0,0,0,0.1)' } }}
      onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='' }}>
      {children}
    </button>
  )
}

const IconAnalytics = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" />
  </svg>
)

const IconBot = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="10" rx="2" /><circle cx="12" cy="5" r="2" /><path d="M12 7v4" /><line x1="8" y1="16" x2="8" y2="16" /><line x1="16" y1="16" x2="16" y2="16" />
  </svg>
)

const NAV_ITEMS = [
  { id:'users',       label:'User Accounts',    icon:<IconUsers /> },
  { id:'clubs',       label:'Clubs & Teams',    icon:<IconClubs /> },
  { id:'league_teams',label:'GPL League Teams', icon:<IconGlobe /> },
  { id:'bug_bot',     label:'Bug & Support Bot',icon:<IconBot /> },
  { id:'analytics',   label:'Analytics & Clicks', icon:<IconAnalytics /> },
  { id:'maintenance', label:'Database & Roots', icon:<IconMaintenance /> },
  { id:'settings',    label:'System Settings',  icon:<IconSettings size={18} /> },
]

export default function SuperadminPage() {
  const router = useRouter()
  const [authOk, setAuthOk] = useState(false)
  const [section, setSection] = useState('users')
  const [profiles, setProfiles] = useState([])
  const [teams, setTeams] = useState([])
  const [subscriptions, setSubscriptions] = useState([])
  const [athletes, setAthletes] = useState([])
  const [mobileNav, setMobileNav] = useState(false)
  const [expandedUser, setExpandedUser] = useState(null)
  const [clicks, setClicks] = useState([])
  const [analyticsLoading, setAnalyticsLoading] = useState(false)
  const [clickFilter, setClickFilter] = useState('all')
  const [clickSearch, setClickSearch] = useState('')

  const [dbRows, setDbRows] = useState([])
  const [dbCols, setDbCols] = useState([])
  const [dbTable, setDbTable] = useState('profiles')
  const [dbLoading, setDbLoading] = useState(false)

  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)
  const [acting, setActing] = useState(false)
  const [selected, setSelected] = useState(null)

  const [targetUserId, setTargetUserId] = useState('')
  const [deletingUserById, setDeletingUserById] = useState(false)
  const [targetTeamId, setTargetTeamId] = useState('')
  const [deletingTeamById, setDeletingTeamById] = useState(false)

  const [selectedClearTable, setSelectedClearTable] = useState('athletes')
  const [clearingTable, setClearingTable] = useState(false)
  const [clearingAll, setClearingAll] = useState(false)

  const [addModal, setAddModal] = useState(false)
  const [newName, setNewName] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [newClub, setNewClub] = useState('')
  const [addingAdmin, setAddingAdmin] = useState(false)

  // Subscription management modal state
  const [subModal, setSubModal] = useState(false)
  const [subTeam, setSubTeam] = useState(null)
  const [subPlan, setSubPlan] = useState('captain')
  const [subStatus, setSubStatus] = useState('active')
  const [subAthleteLimit, setSubAthleteLimit] = useState(999999)
  const [subStaffLimit, setSubStaffLimit] = useState(99999)
  const [subEndDate, setSubEndDate] = useState('')
  const [subNotes, setSubNotes] = useState('')
  const [subSaving, setSubSaving] = useState(false)

  // Club Logo management modal state
  const [logoModal, setLogoModal] = useState(false)
  const [logoTarget, setLogoTarget] = useState(null) // { team_id, club_name, name, current_logo }
  const [logoFile, setLogoFile] = useState(null)
  const [logoPreview, setLogoPreview] = useState(null)
  const [logoUrlInput, setLogoUrlInput] = useState('')
  const [logoSaving, setLogoSaving] = useState(false)

  // Database & Roots Team-Centric States
  const [contracts, setContracts] = useState([])
  const [injuries, setInjuries] = useState([])
  const [dbViewMode, setDbViewMode] = useState('team') // 'team' | 'orphans' | 'raw' | 'cleanup'
  const [selectedDbTeamId, setSelectedDbTeamId] = useState(null)
  const [dbTeamSubTab, setDbTeamSubTab] = useState('athletes') // 'athletes' | 'staff' | 'subscription' | 'records'
  const [dbTeamSearch, setDbTeamSearch] = useState('')
  const [filterRawTeamId, setFilterRawTeamId] = useState('all')
  const [reassignModal, setReassignModal] = useState(false)
  const [reassignTarget, setReassignTarget] = useState(null) // { type: 'athlete'|'profile', id, name, currentTeamId }
  const [targetReassignTeamId, setTargetReassignTeamId] = useState('')
  const [athletePhoneFilter, setAthletePhoneFilter] = useState('all') // 'all' | 'with_phone' | 'missing_phone'
  const [backupLoading, setBackupLoading] = useState(false)
  const [restoreModal, setRestoreModal] = useState(false)
  const [restoreJson, setRestoreJson] = useState(null)
  const [restoreSummary, setRestoreSummary] = useState(null)
  const [restoring, setRestoring] = useState(false)

  // Superadmin Settings States
  const [superadmins, setSuperadmins] = useState([])
  const [superadminsLoading, setSuperadminsLoading] = useState(false)
  const [currentSuperadminId, setCurrentSuperadminId] = useState('')
  const [currentSuperadminProfile, setCurrentSuperadminProfile] = useState(null)
  const [addSuperadminModal, setAddSuperadminModal] = useState(false)
  const [newSuperadminName, setNewSuperadminName] = useState('')
  const [newSuperadminEmail, setNewSuperadminEmail] = useState('')
  const [newSuperadminPassword, setNewSuperadminPassword] = useState('')
  const [newSuperadminPhone, setNewSuperadminPhone] = useState('')
  const [addingSuperadmin, setAddingSuperadmin] = useState(false)
  const [pwModal, setPwModal] = useState(false)
  const [pwTargetUser, setPwTargetUser] = useState(null)
  const [targetNewPassword, setTargetNewPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)
  const [profileSaving, setProfileSaving] = useState(false)
  const [myProfileName, setMyProfileName] = useState('')
  const [myProfilePhone, setMyProfilePhone] = useState('')
  const [myNewPassword, setMyNewPassword] = useState('')
  const [myConfirmPassword, setMyConfirmPassword] = useState('')

  // Global League Teams (GPL) States
  const [leagueTeams, setLeagueTeams] = useState([])
  const [leagueTeamsLoading, setLeagueTeamsLoading] = useState(false)
  const [leagueTeamsMigrationPending, setLeagueTeamsMigrationPending] = useState(false)
  const [ltEditingId, setLtEditingId] = useState(null)
  const [ltName, setLtName] = useState('')
  const [ltShortName, setLtShortName] = useState('')
  const [ltLeague, setLtLeague] = useState('Ghana Premier League')
  const [ltSeason, setLtSeason] = useState('2026/2027')
  const [ltLogoUrl, setLtLogoUrl] = useState('')
  const [ltLogoFile, setLtLogoFile] = useState(null)
  const [ltActive, setLtActive] = useState(true)
  const [ltSaving, setLtSaving] = useState(false)
  const [ltSearch, setLtSearch] = useState('')

  // Bug & Memory Support Bot States
  const [bugScan, setBugScan] = useState(null)
  const [bugLoading, setBugLoading] = useState(false)
  const [bugError, setBugError] = useState('')
  const [bugFixing, setBugFixing] = useState('')
  const [selectedScanAreas, setSelectedScanAreas] = useState([
    'database', 'auth', 'fixtures', 'suspensions', 'medical', 'tenants', 'endpoints', 'runtime',
  ])
  const [botQuestion, setBotQuestion] = useState('')
  const [botMessages, setBotMessages] = useState([
    { role: 'bot', text: 'Select specific areas above to scan, or ask me about any module (e.g. "auth", "fixtures", "suspensions", "medical", "endpoints", "runtime") to run a live check.' }
  ])

  // Close mobile nav when section changes
  useEffect(() => { setMobileNav(false) }, [section])

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) { router.replace('/login'); return }
      const { data: p } = await supabase.from('profiles').select('*').eq('id', session.user.id).single()
      if (p?.role !== 'superadmin') { router.replace('/dashboard'); return }
      setCurrentSuperadminProfile(p)
      setCurrentSuperadminId(session.user.id)
      setMyProfileName(p?.full_name || '')
      setMyProfilePhone(p?.phone || '')
      setAuthOk(true)
    })
  }, [router])

  const fetchWithAuth = useCallback(async (url) => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) throw new Error('No active session')
    const res = await fetch(url, { headers: { 'Authorization': `Bearer ${session.access_token}` } })
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}))
      throw new Error(errData.error || `HTTP error ${res.status}`)
    }
    return res.json()
  }, [])

  const loadProfiles = useCallback(async () => {
    setLoading(true)
    try {
      const data = await fetchWithAuth('/api/admin/superadmin-data?section=profiles')
      setProfiles(data.profiles || [])
      if (data.athletes) setAthletes(data.athletes)
      if (data.teams) {
        setTeams(data.teams)
        if (!selectedDbTeamId && data.teams.length > 0) {
          setSelectedDbTeamId(data.teams[0].id)
        }
      }
      if (data.subscriptions) setSubscriptions(data.subscriptions)
      if (data.contracts) setContracts(data.contracts)
      if (data.injuries) setInjuries(data.injuries)
    } catch (err) { showToast('Failed to load profiles: ' + err.message, 'error') }
    finally {
      setLoading(false)
      if (typeof window !== 'undefined') {
        try { sessionStorage.removeItem('apex_logging_in') } catch (_e) {}
      }
    }
  }, [fetchWithAuth])

  const loadTeams = useCallback(async () => {
    try {
      const data = await fetchWithAuth('/api/admin/superadmin-data?section=teams')
      setTeams(data.teams || [])
      if (data.subscriptions) setSubscriptions(data.subscriptions)
    } catch (err) { console.error(err) }
  }, [fetchWithAuth])

  const loadTable = useCallback(async (tbl) => {
    setDbLoading(true); setDbRows([]); setDbCols([])
    try {
      const data = await fetchWithAuth(`/api/admin/superadmin-data?table=${tbl}`)
      if (data?.data?.length) { setDbCols(Object.keys(data.data[0])); setDbRows(data.data) }
    } catch (err) { showToast('Failed to load table: ' + err.message, 'error') }
    finally { setDbLoading(false) }
  }, [fetchWithAuth])

  const loadClicks = useCallback(async () => {
    setAnalyticsLoading(true)
    try {
      const data = await fetchWithAuth('/api/admin/superadmin-data?section=analytics')
      setClicks(data.clicks || [])
    } catch (err) {
      showToast('Failed to load click analytics: ' + err.message, 'error')
    } finally {
      setAnalyticsLoading(false)
    }
  }, [fetchWithAuth])

  const loadSuperadmins = useCallback(async () => {
    setSuperadminsLoading(true)
    try {
      const data = await fetchWithAuth('/api/admin/superadmin-user')
      setSuperadmins(data.superadmins || [])
      if (data.currentUserId) setCurrentSuperadminId(data.currentUserId)
    } catch (err) {
      console.error('Failed to load superadmins:', err)
      showToast('Failed to load superadmin list: ' + err.message, 'error')
    } finally {
      setSuperadminsLoading(false)
    }
  }, [fetchWithAuth])

  const loadLeagueTeams = useCallback(async () => {
    setLeagueTeamsLoading(true)
    try {
      const data = await fetchWithAuth('/api/superadmin/league-teams')
      setLeagueTeams(data.teams || [])
      setLeagueTeamsMigrationPending(!!data.migrationPending)
    } catch (err) {
      showToast('Failed to load league teams: ' + err.message, 'error')
    } finally {
      setLeagueTeamsLoading(false)
    }
  }, [fetchWithAuth])

  async function handleSaveLeagueTeam(e) {
    if (e) e.preventDefault()
    if (!ltName.trim()) { showToast('Team name is required', 'error'); return }
    setLtSaving(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('No active session')
      const fd = new FormData()
      if (ltEditingId) fd.append('id', ltEditingId)
      fd.append('name', ltName.trim())
      fd.append('short_name', ltShortName.trim())
      fd.append('league', ltLeague.trim() || 'Ghana Premier League')
      fd.append('season', ltSeason.trim() || '2026/2027')
      fd.append('logo_url', ltLogoUrl.trim())
      fd.append('is_active', String(ltActive))
      if (ltLogoFile) fd.append('file', ltLogoFile)

      const res = await fetch('/api/superadmin/league-teams', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${session.access_token}` },
        body: fd,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to save league team')
      showToast(ltEditingId ? `Updated ${ltName}` : `Added ${ltName} to global league directory`)
      setLtEditingId(null); setLtName(''); setLtShortName(''); setLtLogoUrl(''); setLtLogoFile(null); setLtActive(true)
      loadLeagueTeams()
    } catch (err) {
      showToast(err.message, 'error')
    } finally {
      setLtSaving(false)
    }
  }

  async function handleDeleteLeagueTeam(id, name) {
    if (!confirm(`Remove "${name}" from the global GPL teams list?`)) return
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch(`/api/superadmin/league-teams?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${session?.access_token}` },
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Delete failed')
      showToast(`Removed ${name}`)
      loadLeagueTeams()
    } catch (err) {
      showToast(err.message, 'error')
    }
  }

  const runBugScan = useCallback(async (areasOverride = null) => {
    setBugLoading(true)
    setBugError('')
    try {
      const targetAreas = Array.isArray(areasOverride) ? areasOverride : selectedScanAreas
      const qs = targetAreas.length > 0 ? `?areas=${encodeURIComponent(targetAreas.join(','))}` : ''
      const data = await fetchWithAuth(`/api/superadmin/bug-bot${qs}`)
      setBugScan(data)
    } catch (err) {
      setBugError(err.message || 'Bug scan failed')
      showToast('Bug scan failed: ' + err.message, 'error')
    } finally {
      setBugLoading(false)
    }
  }, [fetchWithAuth, selectedScanAreas])

  async function runBugAutoFix(action) {
    setBugFixing(action)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch('/api/superadmin/bug-bot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({ action }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Auto-fix failed')
      showToast(data.message || 'Auto-fix completed!')
      await runBugScan()
      if (action === 'fix_pending_verified') loadProfiles()
    } catch (err) {
      showToast(err.message, 'error')
    } finally {
      setBugFixing('')
    }
  }

  async function askBugBot(e) {
    if (e) e.preventDefault()
    const q = botQuestion.trim()
    if (!q) return
    setBotMessages(prev => [...prev, { role: 'user', text: q }])
    setBotQuestion('')
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch('/api/superadmin/bug-bot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({ action: 'ask', question: q }),
      })
      const data = await res.json()
      setBotMessages(prev => [...prev, { role: 'bot', text: data.reply || data.error || 'No response.' }])
    } catch (err) {
      setBotMessages(prev => [...prev, { role: 'bot', text: 'Error: ' + err.message }])
    }
  }

  useEffect(() => { if (authOk && section === 'league_teams') { loadLeagueTeams() } }, [authOk, section, loadLeagueTeams])
  useEffect(() => { if (authOk && section === 'bug_bot') { runBugScan() } }, [authOk, section, runBugScan])
  useEffect(() => { if (authOk) { loadProfiles(); loadTeams() } }, [authOk, loadProfiles, loadTeams])
  useEffect(() => { if (authOk && section === 'maintenance') { loadTable(dbTable) } }, [authOk, section, dbTable, loadTable])
  useEffect(() => { if (authOk && section === 'analytics') { loadClicks() } }, [authOk, section, loadClicks])
  useEffect(() => { if (authOk && section === 'settings') { loadSuperadmins() } }, [authOk, section, loadSuperadmins])

  function showToast(msg, type='success') { setToast({ msg, type }); setTimeout(() => setToast(null), 4000) }

  // ── DB HELPER FUNCTIONS FOR USER AND TEAM ROOTS ──
  function getSubForTeam(teamId) {
    if (!teamId) return null
    return subscriptions.find(s => s.team_id === teamId) || null
  }

  function getSubBadge(sub) {
    if (!sub) return { label: 'No Plan Recorded', plan: 'None', bg: '#f1f5f9', color: '#64748b', days: null, isExpired: false, end: '—' }
    const planNames = {
      trial: 'Free Trial',
      starting_xi: 'Starting XI',
      starter: 'Starting XI',
      captain: 'Captain',
      academy: 'Captain',
      elite: 'Captain',
    }
    const name = planNames[sub.plan] || sub.plan || 'Trial'
    const isTrial = sub.plan === 'trial'
    const end = isTrial ? sub.trial_ends_at : sub.current_period_end
    let days = null
    let isExpired = false
    let endFormatted = '—'
    if (end) {
      const d = new Date(end)
      endFormatted = isNaN(d) ? '—' : d.toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' })
      days = Math.max(0, Math.ceil((d - new Date()) / 86400000))
      isExpired = d < new Date()
    }
    if (sub.status === 'cancelled' || isExpired) {
      return { label: `${name} (Expired)`, plan: name, bg: '#fff1f2', color: '#e11d48', days: 0, isExpired: true, end: endFormatted, status: sub.status || 'expired' }
    }
    if (isTrial) {
      return { label: `Trial · ${days ?? 0}d left`, plan: 'Free Trial', bg: '#FEF3C7', color: '#D97706', days, isTrial: true, end: endFormatted, status: 'trial' }
    }
    return { label: `${name} · Active`, plan: name, bg: '#d1fae5', color: '#059669', days, isActive: true, end: endFormatted, status: 'active' }
  }

  function openLogoModal(teamOrClub) {
    if (!teamOrClub) return
    const teamId = teamOrClub.id || (teamOrClub.club_name ? teams.find(t => t.name?.toLowerCase() === teamOrClub.club_name.toLowerCase())?.id : null)
    const name = teamOrClub.name || teamOrClub.club_name || 'Club'
    const currentLogo = teamOrClub.logo_url || teamOrClub.logo || null
    setLogoTarget({
      team_id: teamId,
      club_name: teamOrClub.club_name || name,
      name,
      current_logo: currentLogo,
    })
    setLogoFile(null)
    setLogoPreview(currentLogo)
    setLogoUrlInput('')
    setLogoModal(true)
  }

  async function handleSaveClubLogo(e) {
    if (e) e.preventDefault()
    if (!logoTarget) return
    if (!logoFile && !logoUrlInput.trim()) {
      showToast('Please choose an image file or enter an image URL', 'error')
      return
    }

    setLogoSaving(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('No active session')

      const fd = new FormData()
      if (logoFile) fd.append('file', logoFile)
      if (logoUrlInput.trim()) fd.append('logo_url', logoUrlInput.trim())
      if (logoTarget.team_id) fd.append('team_id', logoTarget.team_id)
      if (logoTarget.club_name) fd.append('club_name', logoTarget.club_name)

      const res = await fetch('/api/admin/club-logo', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        },
        body: fd
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to upload logo')

      showToast(`Club logo updated for ${logoTarget.name}!`)
      setLogoModal(false)
      loadTeams()
      loadProfiles()
    } catch (err) {
      showToast(err.message, 'error')
    } finally {
      setLogoSaving(false)
    }
  }

  function openSubModal(teamOrClub) {
    if (!teamOrClub) return
    const teamId = teamOrClub.id || (teamOrClub.club_name ? teams.find(t => t.name?.toLowerCase() === teamOrClub.club_name.toLowerCase())?.id : null)
    const teamName = teamOrClub.name || teamOrClub.club_name || 'Club'
    const teamLogo = teamOrClub.logo_url || teamOrClub.logo || null
    const sub = getSubForTeam(teamId)
    
    setSubTeam({
      id: teamId,
      name: teamName,
      short_name: teamOrClub.short_name || teamName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 4),
      logo_url: teamLogo,
      club_name: teamName
    })
    setSubPlan(sub?.plan || 'captain')
    setSubStatus(sub?.status || 'active')
    setSubAthleteLimit(sub?.athlete_limit >= 999 ? 999999 : (sub?.athlete_limit || 999999))
    setSubStaffLimit(sub?.staff_limit >= 99 ? 99999 : (sub?.staff_limit || 99999))
    
    if (sub?.current_period_end) {
      try {
        setSubEndDate(new Date(sub.current_period_end).toISOString().split('T')[0])
      } catch {
        setSubEndDate('2099-12-31')
      }
    } else {
      const d = new Date()
      d.setFullYear(d.getFullYear() + 100)
      setSubEndDate(d.toISOString().split('T')[0])
    }
    setSubNotes(sub?.notes || '')
    setSubModal(true)
  }

  async function handleQuickUnlimited(teamId, teamName, clubName) {
    try {
      setSubSaving(true)
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('No active session')

      const farFuture = new Date()
      farFuture.setFullYear(farFuture.getFullYear() + 100)

      const res = await fetch('/api/admin/subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
          team_id: teamId || null,
          club_name: clubName || teamName || null,
          plan: 'captain',
          status: 'active',
          athlete_limit: 999999,
          staff_limit: 99999,
          current_period_end: farFuture.toISOString(),
          notes: 'Granted Unlimited VIP Access via Superadmin'
        })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to update subscription')
      showToast(`Granted Unlimited Captain Access to ${teamName || clubName || 'Team'}!`)
      loadTeams()
      loadProfiles()
      if (subModal) setSubModal(false)
    } catch (err) {
      showToast(err.message, 'error')
    } finally {
      setSubSaving(false)
    }
  }

  async function handleSaveSub(e) {
    if (e) e.preventDefault()
    if (!subTeam) return
    try {
      setSubSaving(true)
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('No active session')

      const res = await fetch('/api/admin/subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
          team_id: subTeam.id || null,
          club_name: subTeam.club_name || subTeam.name || null,
          plan: subPlan,
          status: subStatus,
          athlete_limit: Number(subAthleteLimit),
          staff_limit: Number(subStaffLimit),
          current_period_end: subEndDate ? new Date(subEndDate).toISOString() : null,
          notes: subNotes
        })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to save subscription')
      showToast(`Subscription updated for ${subTeam.name}!`)
      setSubModal(false)
      loadTeams()
      loadProfiles()
    } catch (err) {
      showToast(err.message, 'error')
    } finally {
      setSubSaving(false)
    }
  }

  const handleExportBackup = async (teamId = null) => {
    setBackupLoading(true)
    try {
      const url = teamId
        ? `/api/admin/backup/export?team_id=${teamId}`
        : `/api/admin/backup/export?all=true`
      const data = await fetchWithAuth(url)
      const jsonStr = JSON.stringify(data, null, 2)
      const blob = new Blob([jsonStr], { type: 'application/json' })
      const filename = teamId
        ? `ApexTrack_Backup_${(data.metadata?.team_name || 'club').replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.json`
        : `ApexTrack_Full_MultiTenant_Backup_${new Date().toISOString().slice(0, 10)}.json`

      const { mobileSafeDownload } = await import('@/lib/pdfDownload')
      await mobileSafeDownload(blob, filename)
      showToast('Backup generated and downloaded successfully!')
    } catch (err) {
      showToast('Backup failed: ' + err.message, 'error')
    } finally {
      setBackupLoading(false)
    }
  }

  const handleSelectRestoreFile = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result)
        if (!parsed.records) throw new Error('Invalid ApexTrack backup file format (missing records key)')
        setRestoreJson(parsed)
        const counts = {
          teams: parsed.records.teams?.length || 0,
          athletes: parsed.records.athletes?.length || 0,
          profiles: parsed.records.profiles?.length || 0,
          contracts: parsed.records.contracts?.length || 0,
          injuries: parsed.records.injuries?.length || 0,
          training_sessions: parsed.records.training_sessions?.length || 0,
          notices: parsed.records.notices?.length || 0,
        }
        setRestoreSummary(counts)
        setRestoreModal(true)
      } catch (err) {
        showToast('Error reading backup file: ' + err.message, 'error')
      }
    }
    reader.readAsText(file)
  }

  const handleExecuteRestore = async () => {
    if (!restoreJson) return
    setRestoring(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('No active session')
      const res = await fetch('/api/admin/backup/restore', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify(restoreJson)
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error || 'Restore failed')
      showToast('Backup restored successfully into database!')
      setRestoreModal(false)
      setRestoreJson(null)
      loadProfiles()
    } catch (err) {
      showToast('Restore failed: ' + err.message, 'error')
    } finally {
      setRestoring(false)
    }
  }

  function resolveIdName(colName, val) {
    if (!val) return null
    if (colName === 'team_id' || (colName === 'id' && dbTable === 'teams')) {
      const team = teams.find(t => t.id === val)
      return team ? { name: team.name, icon: '', type: 'team', logo: team.logo_url } : null
    }
    if (colName === 'profile_id' || colName === 'user_id' || colName === 'admin_id' || (colName === 'id' && dbTable === 'profiles')) {
      const p = profiles.find(x => x.id === val)
      return p ? { name: p.full_name || p.email, icon: '', type: 'profile', club: p.club_name } : null
    }
    if (colName === 'athlete_id' || (colName === 'id' && dbTable === 'athletes')) {
      const a = athletes.find(x => x.id === val)
      return a ? { name: a.name, icon: '', type: 'athlete' } : null
    }
    return null
  }

  function getRowStatus(table, row, profiles, teams) {
    if (table === 'profiles') {
      if (row.role === 'superadmin') return { label: 'Superadmin', bg: '#f1f5f9', color: '#475569' }
      if (!row.club_name?.trim() && !row.team_id) {
        return { label: 'Orphaned (No Club)', bg: '#ffe4e6', color: '#e11d48', isOrphan: true }
      }
    }
    if (table === 'teams') {
      const hasActiveAdmin = profiles.some(p => p.team_id === row.id && p.registration_status === 'approved')
      if (!hasActiveAdmin) {
        return { label: 'Orphaned (No Admin)', bg: '#ffe4e6', color: '#e11d48', isOrphan: true }
      }
    }
    if (table === 'athletes') {
      if (!row.team_id || !teams.some(t => t.id === row.team_id)) {
        return { label: 'Orphaned Athlete', bg: '#ffe4e6', color: '#e11d48', isOrphan: true }
      }
    }
    return null
  }

  // ── VERCEL-STYLE ANALYTICS HELPER FUNCTIONS ──
  function getCleanPath(urlStr) {
    if (!urlStr) return '/'
    try {
      const u = new URL(urlStr)
      return u.pathname || '/'
    } catch {
      return urlStr.startsWith('/') ? urlStr : '/'
    }
  }

  function formatReferrerHost(refStr) {
    if (!refStr) return 'direct'
    try {
      const u = new URL(refStr)
      return u.hostname.replace('www.', '')
    } catch {
      return refStr
    }
  }

  function getOSName(ua) {
    if (!ua) return 'Windows'
    const u = ua.toLowerCase()
    if (u.includes('iphone') || u.includes('ipad') || u.includes('ios')) return 'iOS'
    if (u.includes('android')) return 'Android'
    if (u.includes('macintosh') || u.includes('mac os')) return 'Mac'
    if (u.includes('windows')) return 'Windows'
    if (u.includes('linux')) return 'Linux'
    return 'Other'
  }

  function getDetailedBrowserName(ua) {
    if (!ua) return 'Chrome'
    const u = ua.toLowerCase()
    if (u.includes('iphone') && u.includes('safari')) return 'Mobile Safari'
    if (u.includes('android') && u.includes('chrome')) return 'Chrome Mobile'
    if (u.includes('edg')) return 'Microsoft Edge'
    if (u.includes('firefox')) return 'Firefox'
    if (u.includes('chrome')) return 'Chrome'
    if (u.includes('safari')) return 'Safari'
    return 'Browser'
  }

  function getDeviceCategory(ua) {
    if (!ua) return 'Desktop'
    const u = ua.toLowerCase()
    if (u.includes('android') || u.includes('iphone') || u.includes('mobile')) return 'Mobile'
    if (u.includes('ipad') || u.includes('tablet')) return 'Tablet'
    return 'Desktop'
  }

  function getCountryCode(code) {
    return (code || 'GH').toUpperCase().slice(0, 2)
  }

  function getCountryFullName(code) {
    const map = {
      GH: 'Ghana',
      US: 'United States',
      NG: 'Nigeria',
      GB: 'United Kingdom',
      CA: 'Canada',
      BR: 'Brazil',
      IN: 'India',
      DE: 'Germany',
      FR: 'France',
      ZA: 'South Africa',
      KE: 'Kenya',
      CI: 'Ivory Coast',
    }
    const c = (code || 'GH').toUpperCase()
    return map[c] || c
  }

  function getAggregatedStats(clicksList, keyExtractor) {
    if (!clicksList || clicksList.length === 0) return []
    const total = clicksList.length
    const counts = {}
    clicksList.forEach(c => {
      const val = keyExtractor(c) || 'Unknown'
      counts[val] = (counts[val] || 0) + 1
    })
    return Object.entries(counts)
      .map(([name, count]) => ({
        name,
        count,
        pct: Math.round((count / total) * 100) || 1,
      }))
      .sort((a, b) => b.count - a.count)
  }

  function timeAgo(dateStr) {
    if (!dateStr) return ''
    const diffSec = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
    if (diffSec < 60) return 'Just now'
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`
    return `${Math.floor(diffSec / 86400)}d ago`
  }

  function getBrowserName(ua) {
    if (!ua) return 'Unknown'
    const u = ua.toLowerCase()
    if (u.includes('firefox')) return 'Firefox'
    if (u.includes('chrome') && !u.includes('chromium')) return 'Chrome'
    if (u.includes('safari') && !u.includes('chrome')) return 'Safari'
    if (u.includes('edge')) return 'Edge'
    if (u.includes('opera') || u.includes('opr')) return 'Opera'
    if (u.includes('android')) return 'Android'
    if (u.includes('iphone') || u.includes('ipad')) return 'iOS'
    return 'Browser'
  }

  async function deleteUserDirect(userId, userName) {
    if (!confirm(`Delete user "${userName}"? This will permanently wipe their account and profile.`)) return
    setActing(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch('/api/admin/system-commands', { method:'POST', headers:{ 'Content-Type':'application/json', 'Authorization':`Bearer ${session.access_token}` }, body:JSON.stringify({ command:'delete_user', userId }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to delete user')
      showToast(`User ${userName} deleted successfully.`); loadProfiles(); loadTeams(); loadTable(dbTable)
    } catch (err) { showToast('Deletion failed: ' + err.message, 'error') }
    finally { setActing(false) }
  }

  async function deleteTeamDirect(teamId, teamName) {
    if (!confirm(`CAUTION: Wiping Team "${teamName}" will delete this club and ALL its data! This cannot be undone.`)) return
    setActing(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch('/api/admin/system-commands', { method:'POST', headers:{ 'Content-Type':'application/json', 'Authorization':`Bearer ${session.access_token}` }, body:JSON.stringify({ command:'delete_team', teamId }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to delete team')
      showToast(data.message || `Wiped team "${teamName}" successfully!`); loadProfiles(); loadTeams(); loadTable(dbTable)
    } catch (err) { showToast('Deletion failed: ' + err.message, 'error') }
    finally { setActing(false) }
  }

  async function handleDeleteAthleteDirect(athleteId, athleteName) {
    if (!confirm(`Delete athlete "${athleteName}"? This will permanently wipe their record and associated stats.`)) return
    setActing(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch('/api/admin/system-commands', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session.access_token}` },
        body: JSON.stringify({ command: 'delete_athlete', athleteId })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to delete athlete')
      showToast(`Athlete "${athleteName}" deleted successfully.`)
      loadProfiles()
      loadTeams()
    } catch (err) {
      showToast('Deletion failed: ' + err.message, 'error')
    } finally {
      setActing(false)
    }
  }

  async function handleReassignItem() {
    if (!reassignTarget || !targetReassignTeamId) return
    const targetTeam = teams.find(t => t.id === targetReassignTeamId)
    const newClubName = targetTeam ? targetTeam.name : ''
    setActing(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const command = reassignTarget.type === 'athlete' ? 'reassign_athlete' : 'reassign_user'
      const payload = {
        command,
        newTeamId: targetReassignTeamId,
        newClubName,
        ...(reassignTarget.type === 'athlete' ? { athleteId: reassignTarget.id } : { userId: reassignTarget.id })
      }
      const res = await fetch('/api/admin/system-commands', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session.access_token}` },
        body: JSON.stringify(payload)
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to reassign')
      showToast(`Successfully linked ${reassignTarget.name} to ${newClubName}!`)
      setReassignModal(false)
      setReassignTarget(null)
      loadProfiles()
      loadTeams()
    } catch (err) {
      showToast('Reassignment failed: ' + err.message, 'error')
    } finally {
      setActing(false)
    }
  }

  async function handleApprove(p) {
    setActing(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('No active session')

      const res = await fetch('/api/admin/approve-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ userId: p.id })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Approval failed')

      showToast(`Approved ${p.full_name || p.email} and provisioned team successfully!`)
      setSelected(null)
      loadProfiles()
      loadTeams()
    } catch (err) {
      showToast('Approval failed: ' + err.message, 'error')
    } finally {
      setActing(false)
    }
  }

  async function handleReject(p) {
    const reason = prompt('Please enter a rejection reason:')
    if (reason === null) return
    if (!reason.trim()) { showToast('A rejection reason is required.', 'error'); return }
    setActing(true)
    try {
      const { error } = await supabase.from('profiles').update({ registration_status:'rejected', is_active:false, rejection_reason:reason.trim() }).eq('id', p.id)
      if (error) throw error
      showToast('Profile registration rejected.'); loadProfiles()
    } catch (err) { showToast('Rejection failed: ' + err.message, 'error') }
    finally { setActing(false) }
  }

  async function toggleActive(p) {
    await supabase.from('profiles').update({ is_active:!p.is_active }).eq('id', p.id)
    showToast(`${p.full_name} has been ${!p.is_active?'activated':'deactivated'}`)
    loadProfiles()
  }

  async function handleDeleteUser(p) {
    if (!confirm(`Delete ${p.full_name}? This will permanently wipe their account and profile.`)) return
    setActing(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch('/api/admin/system-commands', { method:'POST', headers:{ 'Content-Type':'application/json', 'Authorization':`Bearer ${session.access_token}` }, body:JSON.stringify({ command:'delete_user', userId:p.id }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to delete user')
      showToast(`User ${p.full_name} deleted successfully.`); loadProfiles()
    } catch (err) { showToast('Deletion failed: ' + err.message, 'error') }
    finally { setActing(false) }
  }

  async function handleDeleteUserById() {
    const trimmedId = targetUserId.trim()
    if (!trimmedId) { showToast('Please enter a valid User ID', 'error'); return }
    if (!confirm(`Delete user ID "${trimmedId}"? This will permanently wipe their Auth and profile data.`)) return
    setDeletingUserById(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch('/api/admin/system-commands', { method:'POST', headers:{ 'Content-Type':'application/json', 'Authorization':`Bearer ${session.access_token}` }, body:JSON.stringify({ command:'delete_user', userId:trimmedId }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to delete user')
      showToast(`Successfully deleted user ID: ${trimmedId}`); setTargetUserId(''); loadProfiles(); loadTeams()
    } catch (err) { showToast('Deletion failed: ' + err.message, 'error') }
    finally { setDeletingUserById(false) }
  }

  async function handleDeleteTeamById() {
    const trimmedId = targetTeamId.trim()
    if (!trimmedId) { showToast('Please enter a valid Team ID', 'error'); return }
    if (!confirm(`CAUTION: Wiping Team ID "${trimmedId}" will delete this club and ALL its data! This cannot be undone.`)) return
    setDeletingTeamById(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch('/api/admin/system-commands', { method:'POST', headers:{ 'Content-Type':'application/json', 'Authorization':`Bearer ${session.access_token}` }, body:JSON.stringify({ command:'delete_team', teamId:trimmedId }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to delete team')
      showToast(data.message || `Wiped team ID: ${trimmedId} successfully!`); setTargetTeamId(''); loadProfiles(); loadTeams()
      if (section === 'maintenance' && dbTable === 'teams') loadTable('teams')
    } catch (err) { showToast('Deletion failed: ' + err.message, 'error') }
    finally { setDeletingTeamById(false) }
  }

  async function handleClearTable(tbl) {
    if (!confirm(`Clear table "${tbl}"?`)) return
    setClearingTable(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch('/api/admin/system-commands', { method:'POST', headers:{ 'Content-Type':'application/json', 'Authorization':`Bearer ${session.access_token}` }, body:JSON.stringify({ command:'clear_table', tableName:tbl }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to clear table')
      showToast(`Successfully cleared table "${tbl}"`); loadProfiles(); loadTeams()
      if (section === 'maintenance' && dbTable === tbl) loadTable(tbl)
    } catch (err) { showToast('Clear table failed: ' + err.message, 'error') }
    finally { setClearingTable(false) }
  }

  async function handleClearAll() {
    const confirmation = prompt('To wipe all system data, type "CONFIRM CLEAR ALL":')
    if (confirmation !== 'CONFIRM CLEAR ALL') { showToast('Confirmation mismatch. Cancelled.', 'error'); return }
    setClearingAll(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch('/api/admin/system-commands', { method:'POST', headers:{ 'Content-Type':'application/json', 'Authorization':`Bearer ${session.access_token}` }, body:JSON.stringify({ command:'clear_all' }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to clear system')
      showToast('All system records and tenant accounts cleared!'); loadProfiles(); loadTeams()
    } catch (err) { showToast('Wipe failed: ' + err.message, 'error') }
    finally { setClearingAll(false) }
  }

  async function handleAddAdmin() {
    if (!newName.trim() || !newEmail.trim() || !newPassword || !newClub.trim()) {
      showToast('Please fill out all provisioning parameters.', 'error'); return
    }
    setAddingAdmin(true)
    try {
      const checkRes = await fetch(`/api/signup-provision?club_name=${encodeURIComponent(newClub.trim())}`)
      const checkData = await checkRes.json()
      if (checkData.exists) throw new Error('A club with this name is already registered.')
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: newEmail.trim().toLowerCase(), password: newPassword,
        options: { data:{ full_name:newName.trim(), club_name:newClub.trim() }, emailRedirectTo:`${window.location.origin}/auth/confirm` },
      })
      if (authError) throw authError
      if (!authData?.user) throw new Error('User account creation failed.')
      const provRes = await fetch('/api/signup-provision', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ user_id:authData.user.id, full_name:newName.trim(), club_name:newClub.trim(), email:newEmail.trim().toLowerCase() }) })
      const provData = await provRes.json()
      if (!provRes.ok) throw new Error(provData.error || 'Provision failed')
      showToast('Account provisioned — verification email sent!')
      setAddModal(false); setNewName(''); setNewEmail(''); setNewPassword(''); setNewClub('')
      loadProfiles(); loadTeams()
    } catch (err) { showToast('Provisioning failed: ' + err.message, 'error') }
    finally { setAddingAdmin(false) }
  }

  // ── SUPERADMIN MANAGEMENT HANDLERS ──
  async function handleAddSuperadmin() {
    if (!newSuperadminName.trim() || !newSuperadminEmail.trim() || !newSuperadminPassword) {
      showToast('Please fill out full name, email address, and password.', 'error')
      return
    }
    if (newSuperadminPassword.length < 8) {
      showToast('Password must be at least 8 characters long.', 'error')
      return
    }
    setAddingSuperadmin(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch('/api/admin/superadmin-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
          full_name: newSuperadminName.trim(),
          email: newSuperadminEmail.trim().toLowerCase(),
          password: newSuperadminPassword,
          phone: newSuperadminPhone.trim() || null
        })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to create superadmin')
      showToast(data.message || 'Superadmin account created successfully!')
      setAddSuperadminModal(false)
      setNewSuperadminName('')
      setNewSuperadminEmail('')
      setNewSuperadminPassword('')
      setNewSuperadminPhone('')
      loadSuperadmins()
      loadProfiles()
    } catch (err) {
      showToast('Creation failed: ' + err.message, 'error')
    } finally {
      setAddingSuperadmin(false)
    }
  }

  async function handleToggleSuperadminActive(user) {
    if (user.id === currentSuperadminId) {
      showToast('Action locked: You cannot deactivate your own superadmin account.', 'error')
      return
    }
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch('/api/admin/superadmin-user', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
          targetUserId: user.id,
          is_active: !user.is_active
        })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to update status')
      showToast(`Superadmin status set to ${!user.is_active ? 'Active' : 'Suspended'}`)
      loadSuperadmins()
      loadProfiles()
    } catch (err) {
      showToast('Update failed: ' + err.message, 'error')
    }
  }

  async function handleResetSuperadminPassword() {
    if (!targetNewPassword || targetNewPassword.length < 8) {
      showToast('New password must be at least 8 characters.', 'error')
      return
    }
    setSavingPassword(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch('/api/admin/superadmin-user', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
          targetUserId: pwTargetUser.id,
          new_password: targetNewPassword
        })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to reset password')
      showToast(`Password updated for ${pwTargetUser.email}`)
      setPwModal(false)
      setPwTargetUser(null)
      setTargetNewPassword('')
    } catch (err) {
      showToast('Reset failed: ' + err.message, 'error')
    } finally {
      setSavingPassword(false)
    }
  }

  async function handleDeleteSuperadmin(user) {
    if (user.id === currentSuperadminId) {
      showToast('Action locked: You cannot delete your own superadmin account.', 'error')
      return
    }
    if (!confirm(`CAUTION: Are you sure you want to delete superadmin "${user.full_name || user.email}"? This will revoke all system authority.`)) {
      return
    }
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch(`/api/admin/superadmin-user?userId=${user.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to delete superadmin')
      showToast('Superadmin removed successfully.')
      loadSuperadmins()
      loadProfiles()
    } catch (err) {
      showToast('Deletion failed: ' + err.message, 'error')
    }
  }

  async function handleUpdateMyProfile() {
    if (!myProfileName.trim()) {
      showToast('Name cannot be empty.', 'error')
      return
    }
    setProfileSaving(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch('/api/admin/superadmin-user', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
          targetUserId: session.user.id,
          full_name: myProfileName.trim(),
          phone: myProfilePhone.trim() || null
        })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to update profile')
      showToast('Profile information saved.')
      setCurrentSuperadminProfile(prev => ({ ...prev, full_name: myProfileName.trim(), phone: myProfilePhone.trim() || null }))
      loadSuperadmins()
    } catch (err) {
      showToast('Save failed: ' + err.message, 'error')
    } finally {
      setProfileSaving(false)
    }
  }

  async function handleChangeMyPassword() {
    if (!myNewPassword || myNewPassword.length < 8) {
      showToast('New password must be at least 8 characters.', 'error')
      return
    }
    if (myNewPassword !== myConfirmPassword) {
      showToast('Password confirmation does not match.', 'error')
      return
    }
    setProfileSaving(true)
    try {
      const { error } = await supabase.auth.updateUser({ password: myNewPassword })
      if (error) throw error
      showToast('Your superadmin password has been updated successfully.')
      setMyNewPassword('')
      setMyConfirmPassword('')
    } catch (err) {
      showToast('Password update failed: ' + err.message, 'error')
    } finally {
      setProfileSaving(false)
    }
  }

  const filtered = profiles.filter(p => {
    const q = search.toLowerCase()
    const matchQ = !search || [p.full_name, p.email, p.club_name].some(v => v?.toLowerCase().includes(q))
    const matchF = filter === 'all' || p.registration_status === filter || (filter === 'pending' && p.registration_status?.startsWith('pending'))
    return matchQ && matchF
  })

  // Split teams into active vs no-admin (orphaned/deletable)
  const activeTeams = teams.filter(t => {
    const hasApproved = profiles.some(p => (p.team_id === t.id || p.club_name?.trim().toLowerCase() === t.name?.trim().toLowerCase()) && p.registration_status === 'approved')
    const hasUsers = profiles.some(p => p.team_id === t.id || p.club_name?.trim().toLowerCase() === t.name?.trim().toLowerCase())
    return hasApproved || hasUsers
  })
  const orphanedTeams = teams.filter(t => !activeTeams.some(at => at.id === t.id))

  // Get all users for a team
  function getTeamUsers(teamId, teamName) {
    return profiles.filter(p => p.team_id === teamId || (teamName && p.club_name?.trim().toLowerCase() === teamName.trim().toLowerCase()))
  }

  if (!authOk || (loading && profiles.length === 0)) {
    return <LoadingScreen variant="traditional" subtitle="Platform Superadmin Console" />
  }


  const inputStyle = {
    width:'100%', padding:'10px 14px', background:'#f8fafc', border:'1px solid #e2e8f0',
    borderRadius:10, fontSize:13, color:'#0f172a', outline:'none', fontFamily:'inherit',
    transition:'all 0.15s',
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        body{background:#f8fafc;font-family:'Plus Jakarta Sans',sans-serif;color:#0f172a;overflow-x:hidden}
        
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        
        .sa-main-layout{display:flex;min-height:100vh;background:linear-gradient(135deg, #F0FBF4 0%, #FFFFFF 100%);font-family:'Plus Jakarta Sans',sans-serif}
        
        /* SIDEBAR — mint theme */
        .sa-sidebar{
          width:240px;flex-shrink:0;background:#FFFFFF;border-right:1px solid #D4EDDE;
          display:flex;flex-direction:column;position:fixed;top:0;left:0;bottom:0;z-index:80;
          box-shadow:0 4px 20px rgba(13, 148, 136, 0.05);
        }
        
        .sa-content{margin-left:240px;flex:1;min-width:0;display:flex;flex-direction:column;}
        
        .sa-header{
          height:68px;background:rgba(255,255,255,0.92);backdrop-filter:blur(8px);
          border-bottom:1px solid #D4EDDE;
          display:flex;align-items:center;justify-content:space-between;
          padding:0 28px;position:sticky;top:0;z-index:70;gap:12px;
        }
        
        .sa-main{flex:1;padding:28px 32px;overflow-y:auto;animation:fadeIn 0.3s ease;min-width:0;}
        
        .sa-nav-btn{
          width:100%;display:flex;align-items:center;gap:12px;padding:11px 16px;
          border-radius:10px;border:none;background:transparent;
          font-weight:600;font-size:13.5px;cursor:pointer;text-align:left;
          transition:all 0.2s ease;font-family:'Plus Jakarta Sans',sans-serif;
          color:#5A7A68;
        }
        .sa-nav-btn:hover{background:#F0FBF4;color:#0F2218}
        .sa-nav-btn.active{background:#0D9488;color:#FFFFFF;font-weight:700;box-shadow:0 4px 12px rgba(13,148,136,0.25)}
        
        .sa-card{
          background:#FFFFFF;border:1px solid #D4EDDE;border-radius:16px;
          padding:24px;box-shadow:0 2px 8px rgba(13,100,60,0.04);
          transition:all 0.2s ease;
        }
        .sa-card:hover{box-shadow:0 6px 20px rgba(13,148,136,0.08);border-color:#BBE9CE}
        
        .sa-custom-input{
          width:100%;padding:10px 14px;background:#F8FAFC;border:1px solid #E2E8F0;
          border-radius:10px;font-size:13px;color:#0F172A;outline:none;
          transition:all 0.15s;font-family:'Plus Jakarta Sans',sans-serif;
        }
        .sa-custom-input:focus{border-color:#0D9488;box-shadow:0 0 0 3px rgba(13,148,136,0.12);background:#FFFFFF}
        
        .sa-table-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch}
        .sa-table{width:100%;border-collapse:collapse;text-align:left;min-width:720px}
        .sa-th{padding:12px 16px;font-size:11px;font-weight:800;color:#475569;text-transform:uppercase;letter-spacing:0.06em;background:#F8FAFC;border-bottom:1px solid #E2E8F0}
        .sa-td{padding:14px 16px;border-bottom:1px solid #F1F5F9;font-size:13px;color:#334155;vertical-align:middle}
        
        /* MOBILE OVERRIDES */
        @media(max-width:768px){
          .sa-sidebar{display:none}
          .sa-content{margin-left:0}
          .sa-header{padding:0 16px;height:60px}
          .sa-main{padding:16px}
          .sa-main-layout{flex-direction:column}
          .sa-card{padding:16px}
          .sa-header-btns{display:none!important}
          
          /* Mobile drawer nav */
          .sa-mobile-drawer{
            position:fixed;top:60px;left:0;right:0;bottom:0;z-index:150;
            background:rgba(15,23,42,0.35);backdrop-filter:blur(4px);
          }
          .sa-mobile-drawer-inner{
            background:#ffffff;border-bottom:1px solid #e2e8f0;
            padding:8px 12px 16px;
          }
          .sa-mobile-provision{
            display:flex!important;
          }
        }
        @media(min-width:769px){
          .sa-mobile-drawer{display:none!important}
          .sa-mobile-only{display:none!important}
          .sa-mobile-provision{display:none!important}
        }
        
        /* Team cards grid */
        .sa-teams-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px}
        @media(max-width:640px){.sa-teams-grid{grid-template-columns:1fr}}
        
        /* maintenance grid */
        .sa-maint-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px}
        @media(max-width:640px){.sa-maint-grid{grid-template-columns:1fr}}
        
        /* Filter row */
        .sa-filter-row{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
        .sa-filter-btns{display:flex;gap:6px;flex-wrap:wrap}
        @media(max-width:500px){
          .sa-filter-row{flex-direction:column;align-items:stretch}
          .sa-filter-btns{justify-content:flex-start}
        }
        
        /* User card fallback for mobile */
        .sa-user-card{display:none}
        @media(max-width:768px){
          .sa-table-wrap{margin:0 -4px}
          .sa-table{min-width:600px}
        }

        /* Mid-screen squeeze fix */
        @media(max-width:1024px) and (min-width:769px){
          .sa-main{padding:20px 20px}
          .sa-header{padding:0 20px}
        }

        /* Stat grid — responsive */
        .sa-stat-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
        @media(max-width:960px){.sa-stat-grid{grid-template-columns:repeat(2,1fr)}}
        @media(max-width:480px){.sa-stat-grid{grid-template-columns:1fr 1fr}}

        /* Club card header responsiveness */
        .sa-club-badge-row{display:flex;align-items:center;gap:6px;flex-shrink:0;flex-wrap:wrap}
        @media(max-width:540px){
          .sa-club-badge-row{flex-wrap:wrap;justify-content:flex-end}
        }

        /* Section title */
        .sa-section-title{font-size:16px;font-weight:800;color:#0F2218;letter-spacing:-0.01em}
        @media(max-width:480px){.sa-section-title{font-size:14px}}

        /* Header btn label — hide text on smaller screens */
        .sa-header-btn-label{display:inline}
        @media(max-width:900px){.sa-header-btn-label{display:none}}
      `}</style>

      <Toast toast={toast} />

      {/* MOBILE DRAWER NAV */}
      {mobileNav && (
        <div className="sa-mobile-drawer" onClick={() => setMobileNav(false)}>
          <div className="sa-mobile-drawer-inner" onClick={e => e.stopPropagation()}>
            {NAV_ITEMS.map(item => (
              <button key={item.id} onClick={() => { setSection(item.id); setMobileNav(false) }}
                className="sa-nav-btn"
                style={{ color:section===item.id?'#0d9488':'#334155', background:section===item.id?'#f0fdfa':'transparent', marginBottom:2 }}>
                <span style={{ color:section===item.id?'#0d9488':'#94a3b8' }}>{item.icon}</span>
                {item.label}
              </button>
            ))}
            <div style={{ borderTop:'1px solid #e2e8f0', marginTop:8, paddingTop:12 }}>
              <div className="sa-mobile-provision" style={{ display:'none', gap:8, flexDirection:'column' }}>
                <Btn variant="primary" onClick={() => { setAddModal(true); setMobileNav(false) }} style={{ width:'100%', justifyContent:'center', padding:'10px 14px' }}>
                  <IconPlus size={14} /> Provision Admin
                </Btn>
                <Btn onClick={() => supabase.auth.signOut().then(() => router.replace('/login'))} variant="danger" style={{ width:'100%', justifyContent:'center', padding:'10px 14px' }}>
                  <IconLogOut size={14} /> Sign Out
                </Btn>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="sa-main-layout">
        {/* SIDEBAR (desktop) */}
        <aside className="sa-sidebar">
          {/* Logo */}
          <div style={{ padding:'22px 20px 18px', borderBottom:'1px solid #D4EDDE', display:'flex', alignItems:'center', gap:12 }}>
            <img src="/logo.png" alt="Apextrack GH" style={{ width:38, height:38, objectFit:'contain', borderRadius:10, background:'#FFFFFF', border:'1px solid #D4EDDE', padding:3, boxShadow:'0 2px 6px rgba(0,0,0,0.06)' }}
              onError={e => { e.currentTarget.src = '/apex-track-logo.svg' }} />
            <div>
              <div style={{ fontSize:15, fontWeight:800, color:'#0F2218', lineHeight:1.2, letterSpacing:'-0.02em' }}>Apex<span style={{ color:'#0D9488' }}>track GH</span></div>
              <div style={{ fontSize:10, color:'#0F766E', fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase', marginTop:2 }}>Platform Console</div>
            </div>
          </div>

          {/* Nav */}
          <nav style={{ flex:1, padding:'20px 14px', display:'flex', flexDirection:'column', gap:6 }}>
            <p style={{ fontSize:10, fontWeight:800, color:'#5A7A68', letterSpacing:'0.12em', textTransform:'uppercase', marginBottom:8, paddingLeft:10 }}>Main Navigation</p>
            {NAV_ITEMS.map(item => {
              const active = section === item.id
              return (
                <button key={item.id} onClick={() => setSection(item.id)} className={`sa-nav-btn${active ? ' active' : ''}`}>
                  <span style={{ color: active ? '#FFFFFF' : '#5A7A68', display:'flex' }}>{item.icon}</span>
                  {item.label}
                </button>
              )
            })}
          </nav>

          {/* User info */}
          <div style={{ padding:'16px 20px', borderTop:'1px solid #D4EDDE', background:'#F0FBF4' }}>
            <div style={{ fontSize:13, fontWeight:700, color:'#0F2218', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
              {currentSuperadminProfile?.full_name || 'Superadmin'}
            </div>
            <div style={{ fontSize:11, color:'#5A7A68', marginTop:2, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
              {currentSuperadminProfile?.email || 'admin@apextrackgh.com'}
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <div className="sa-content">
          {/* Header */}
          <header className="sa-header">
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              {/* Mobile hamburger */}
              <button className="sa-mobile-only" onClick={() => setMobileNav(v => !v)}
                style={{ background:'none', border:'none', cursor:'pointer', color:'#475569', padding:4, display:'flex', alignItems:'center' }}>
                {mobileNav ? <IconClose /> : <IconMenu />}
              </button>
              {/* Mobile logo */}
              <div className="sa-mobile-only" style={{ display:'flex', alignItems:'center', gap:8 }}>
                <img src="/logo.png" alt="Apextrack GH" style={{ width:32, height:32, objectFit:'contain', borderRadius:8, background:'#FFFFFF', border:'1px solid #D4EDDE', padding:2 }}
                  onError={e => { e.currentTarget.src = '/apex-track-logo.svg' }} />
                <span style={{ fontSize:14, fontWeight:800, color:'#0f172a' }}>Apextrack GH Superadmin</span>
              </div>
              {/* Desktop title */}
              <div style={{ display:'flex', alignItems:'center', gap:8 }} className="sa-desktop-title">
                <div style={{ fontSize:15, fontWeight:700, color:'#0f172a' }}>
                  {NAV_ITEMS.find(n => n.id === section)?.label || 'Dashboard'}
                </div>
                <span style={{ fontSize:10, background:'#f0fdfa', color:'#0d9488', padding:'2px 8px', borderRadius:4, fontWeight:700, border:'1px solid #99f6e4' }}>CORE</span>
              </div>
            </div>

            <div className="sa-header-btns" style={{ display:'flex', alignItems:'center', gap:8 }}>
              <a href="/api/download-logo" download style={{ textDecoration:'none' }}>
                <Btn style={{ fontSize:12, background:'#F0FDFA', color:'#0D9488', border:'1px solid #CCFBF1' }}>
                  <IconDownload size={13} /> Download Logo
                </Btn>
              </a>
              <Btn variant="primary" onClick={() => setAddModal(true)} className="sa-provision-btn" style={{ fontSize:12 }}>
                <IconPlus size={13} /> Provision Admin
              </Btn>
              <Btn onClick={() => setAddSuperadminModal(true)} style={{ fontSize:12, background:'linear-gradient(135deg, #0F766E, #0D9488)', color:'#fff', border:'none' }}>
                <IconShieldCheck size={13} color="#fff" /> Add Superadmin
              </Btn>
              <Btn onClick={() => supabase.auth.signOut().then(() => router.replace('/login'))} variant="danger" style={{ fontSize:12 }}>
                <IconLogOut size={13} /> Sign Out
              </Btn>
            </div>
          </header>

          {/* Content */}
          <main className="sa-main">

            {/* ── USER ACCOUNTS ── */}
            {section === 'users' && (() => {
              // Group filtered profiles by team or club name
              const clubGroups = {}
              const orphans = []
              filtered.forEach(p => {
                const team = p.team_id ? teams.find(t => t.id === p.team_id) : null
                const key = team ? team.name : p.club_name?.trim() || ''
                const logo = team ? team.logo_url : p.club_logo_url || null
                
                if (key) {
                  if (!clubGroups[key]) {
                    clubGroups[key] = { club_name: key, logo: logo, users: [] }
                  }
                  clubGroups[key].users.push(p)
                } else {
                  orphans.push(p)
                }
              })
              const clubs = Object.values(clubGroups).sort((a,b) => a.club_name.localeCompare(b.club_name))

              return (
                <div style={{ display:'flex', flexDirection:'column', gap:16 }}>

                  {/* Search & Filter */}
                  <div className="sa-filter-row">
                    <div style={{ position:'relative', flex:'1 1 240px', maxWidth:340 }}>
                      <input className="sa-custom-input" placeholder="Search name, email, or club…" value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft:36 }} />
                      <span style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'#94a3b8', display:'flex', alignItems:'center' }}><IconSearch size={14} /></span>
                    </div>
                    <div className="sa-filter-btns">
                      {['all','pending','approved','rejected'].map(f => (
                        <Btn key={f} onClick={() => setFilter(f)} style={{
                          padding:'6px 12px', fontSize:11,
                          background:filter===f?'#f0fdfa':'transparent',
                          color:filter===f?'#0d9488':'#64748b',
                          border:filter===f?'1px solid #99f6e4':'1px solid #e2e8f0',
                          textTransform:'capitalize',
                        }}>
                          {f}
                        </Btn>
                      ))}
                    </div>
                  </div>

                  {/* Summary */}
                  <div style={{ fontSize:12, color:'#64748b', fontWeight:600 }}>
                    {clubs.length} club{clubs.length !== 1 ? 's' : ''} · {filtered.length} total accounts
                    {orphans.length > 0 && <span style={{ color:'#e11d48', marginLeft:10 }}>{orphans.length} orphaned</span>}
                  </div>

                  {loading ? (
                    <div className="sa-card" style={{ padding:48, textAlign:'center', color:'#94a3b8' }}>
                      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:8, fontSize:13 }}>
                        <div style={{ width:16, height:16, border:'2px solid #e2e8f0', borderTopColor:'#0d9488', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
                        Syncing user accounts…
                      </div>
                    </div>
                  ) : filtered.length === 0 ? (
                    <div className="sa-card" style={{ padding:48, textAlign:'center', color:'#94a3b8', fontSize:13 }}>
                      No accounts match the filter.
                    </div>
                  ) : (
                    <div style={{ display:'flex', flexDirection:'column', gap:10 }}>

                      {/* ── CLUB GROUPS ── */}
                      {clubs.map(group => {
                        const isOpen = expandedUser === group.club_name
                        const allApproved = group.users.every(u => u.registration_status === 'approved')
                        const hasPending  = group.users.some(u => u.registration_status?.startsWith('pending'))
                        const borderColor = isOpen ? '#99f6e4' : '#e2e8f0'
                        const headerBg    = isOpen ? '#f0fdfa' : '#fff'

                        // Find matching team and its subscription
                        const firstUserWithTeam = group.users.find(u => u.team_id)
                        const matchedTeam = firstUserWithTeam ? teams.find(t => t.id === firstUserWithTeam.team_id) : teams.find(t => t.name?.toLowerCase() === group.club_name?.toLowerCase())
                        const clubSub = matchedTeam ? getSubForTeam(matchedTeam.id) : null
                        const clubSubBadge = clubSub ? getSubBadge(clubSub) : null

                        return (
                          <div key={group.club_name} style={{ border:`1px solid ${borderColor}`, borderRadius:14, overflow:'hidden', transition:'border 0.2s', boxShadow: isOpen ? '0 4px 16px rgba(13,148,136,0.08)' : '0 1px 4px rgba(0,0,0,0.04)' }}>
                            {/* Club header row — click to expand/collapse */}
                            <button
                              onClick={() => setExpandedUser(isOpen ? null : group.club_name)}
                              style={{ width:'100%', display:'flex', alignItems:'center', gap:10, padding:'12px 16px', background:headerBg, border:'none', cursor:'pointer', textAlign:'left', transition:'background 0.15s', flexWrap:'wrap' }}
                              onMouseEnter={e => e.currentTarget.style.background='#f0fdfa'}
                              onMouseLeave={e => e.currentTarget.style.background=headerBg}>
                              <div
                                onClick={(e) => {
                                  e.stopPropagation()
                                  openLogoModal(matchedTeam || { club_name: group.club_name, logo: group.logo })
                                }}
                                style={{ position:'relative', cursor:'pointer', flexShrink:0 }}
                                title="Click to Upload or Change Club Logo"
                              >
                                <ClubLogoImg url={group.logo} name={group.club_name} size={42} />
                                <div style={{ position:'absolute', bottom:-2, right:-2, background:'#0D9488', color:'#fff', width:16, height:16, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:9, boxShadow:'0 1px 3px rgba(0,0,0,0.2)', border:'1.5px solid #fff' }}>
                                  <IconCamera />
                                </div>
                              </div>
                              <div style={{ flex:1, minWidth:0 }}>
                                <div style={{ fontWeight:800, fontSize:15, color:'#0f172a', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{group.club_name}</div>
                                <div style={{ fontSize:11, color:'#64748b', marginTop:2 }}>{group.users.length} user{group.users.length !== 1 ? 's' : ''} attached</div>
                              </div>
                              <div className="sa-club-badge-row" style={{ display:'flex', alignItems:'center', gap:6, flexWrap:'wrap', marginLeft:'auto' }}>
                                {/* Subscription status indicator */}
                                {clubSubBadge && (
                                  <span
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      openSubModal(matchedTeam || { club_name: group.club_name, logo: group.logo })
                                    }}
                                    title="Click to Manage Plan & Limits"
                                    style={{
                                      fontSize:10,
                                      fontWeight:700,
                                      background:clubSubBadge.bg,
                                      color:clubSubBadge.color,
                                      padding:'3px 8px',
                                      borderRadius:99,
                                      flexShrink:0,
                                      border:`1px solid ${clubSubBadge.color}30`,
                                      display:'inline-flex',
                                      alignItems:'center',
                                      gap:4,
                                      cursor:'pointer'
                                    }}
                                  >
                                    <IconCreditCard />{clubSubBadge.label}
                                  </span>
                                )}
                                {/* Aggregate status indicators */}
                                {hasPending && <span style={{ fontSize:10, fontWeight:700, background:'#FEF3C7', color:'#D97706', padding:'3px 10px', borderRadius:99, flexShrink:0 }}>Pending</span>}
                                {allApproved && !hasPending && <span style={{ fontSize:10, fontWeight:700, background:'#D1FAE5', color:'#059669', padding:'3px 8px', borderRadius:99, flexShrink:0, display:'inline-flex', alignItems:'center', gap:4 }}><IconCheckCircle /> Approved</span>}
                                
                                {/* Logo Button */}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    openLogoModal(matchedTeam || { club_name: group.club_name, logo: group.logo })
                                  }}
                                  style={{
                                    fontSize:11,
                                    fontWeight:700,
                                    background:'#F8FAFC',
                                    color:'#334155',
                                    border:'1px solid #CBD5E1',
                                    padding:'5px 9px',
                                    borderRadius:8,
                                    cursor:'pointer',
                                    flexShrink:0,
                                    display:'inline-flex',
                                    alignItems:'center',
                                    gap:4,
                                    transition:'all 0.15s',
                                  }}
                                  onMouseEnter={e => { e.currentTarget.style.background = '#F1F5F9'; e.currentTarget.style.borderColor = '#94A3B8' }}
                                  onMouseLeave={e => { e.currentTarget.style.background = '#F8FAFC'; e.currentTarget.style.borderColor = '#CBD5E1' }}
                                  title="Upload or Change Club Logo"
                                >
                                  <IconCamera size={13} /> Logo
                                </button>

                                {/* Manage Plan Button - Always Available */}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    openSubModal(matchedTeam || { club_name: group.club_name, logo: group.logo })
                                  }}
                                  style={{
                                    fontSize:11,
                                    fontWeight:700,
                                    background:'#F0FDFA',
                                    color:'#0F766E',
                                    border:'1px solid #99F6E4',
                                    padding:'5px 10px',
                                    borderRadius:8,
                                    cursor:'pointer',
                                    flexShrink:0,
                                    display:'inline-flex',
                                    alignItems:'center',
                                    gap:4,
                                    transition:'background 0.15s',
                                  }}
                                  onMouseEnter={e => e.currentTarget.style.background = '#CCFBF1'}
                                  onMouseLeave={e => e.currentTarget.style.background = '#F0FDFA'}
                                  title="Manage Club Plan & Limits"
                                >
                                  <IconCreditCard size={13} /> Plan
                                </button>

                                {/* User count badge */}
                                <span style={{ fontSize:12, fontWeight:800, background:'#f1f5f9', color:'#334155', borderRadius:99, padding:'2px 10px', flexShrink:0, minWidth:28, textAlign:'center' }}>{group.users.length}</span>
                                <span style={{ color:'#94a3b8', fontSize:14, transition:'transform 0.2s', transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', flexShrink:0 }}>▾</span>
                              </div>
                            </button>

                            {/* Expanded: all users in this club */}
                            {isOpen && (
                              <div style={{ borderTop:'1px solid #e2e8f0', background:'#fafcff', animation:'fadeIn 0.2s ease' }}>
                                {group.users.map((p, idx) => (
                                  <div key={p.id} style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 18px', borderBottom: idx < group.users.length - 1 ? '1px solid #f1f5f9' : 'none', flexWrap:'wrap' }}
                                    onMouseEnter={e => e.currentTarget.style.background='#f0fdfa'}
                                    onMouseLeave={e => e.currentTarget.style.background=''}>
                                    {/* Role badge */}
                                    <RoleBadge role={p.role || 'admin'} />
                                    {/* Name + email + copyable ID */}
                                    <div style={{ flex:'1 1 180px', minWidth:0 }}>
                                      <div style={{ fontWeight:700, fontSize:13, color:'#0f172a', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{p.full_name || '—'}</div>
                                      <div style={{ fontSize:11, color:'#64748b', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{p.email}</div>
                                      <div style={{ fontSize:10, color:'#0d9488', fontFamily:'monospace', marginTop:2, display:'flex', alignItems:'center', gap:4 }}>
                                        <span>ID: {p.id}</span>
                                        <button onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(p.id); showToast('Copied User ID!') }}
                                          style={{ background:'none', border:'none', cursor:'pointer', color:'#94a3b8', fontSize:10, padding:0, display:'inline-flex', alignItems:'center', gap:2 }} title="Copy User ID"><IconCopy size={11} /> Copy</button>
                                      </div>
                                    </div>
                                    {/* Status */}
                                    <Pill status={p.registration_status || 'pending'} />
                                    {/* Lock */}
                                    <Btn onClick={() => toggleActive(p)} variant={p.is_active?'success':'danger'} style={{ fontSize:10, padding:'3px 8px', flexShrink:0 }}>
                                      {p.is_active ? 'Active' : 'Blocked'}
                                    </Btn>
                                    {/* Actions */}
                                    <div style={{ display:'flex', gap:5, flexShrink:0, alignItems:'center' }}>
                                      {p.registration_status !== 'approved' && (
                                        <Btn onClick={() => handleApprove(p)} variant="success" style={{ fontSize:10, padding:'3px 8px' }} disabled={acting}>Approve</Btn>
                                      )}
                                      {p.registration_status !== 'rejected' && (
                                        <Btn onClick={() => handleReject(p)} variant="danger" style={{ fontSize:10, padding:'3px 8px' }} disabled={acting}>Reject</Btn>
                                      )}
                                      <Btn onClick={() => handleDeleteUser(p)} variant="danger" style={{ fontSize:10, padding:'3px 8px', background:'#7f1d1d', color:'#fecaca', border:'1px solid #991b1b40' }} disabled={acting}>Delete</Btn>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )
                      })}

                      {/* ── ORPHANED / INDIVIDUAL ACCOUNTS ── */}
                      {orphans.length > 0 && (
                        <div style={{ border:'1.5px solid #fca5a5', borderRadius:14, overflow:'hidden', boxShadow:'0 2px 8px rgba(225,29,72,0.08)' }}>
                          {/* Orphan header */}
                          <button
                            onClick={() => setExpandedUser(expandedUser === '__orphans__' ? null : '__orphans__')}
                            style={{ width:'100%', display:'flex', alignItems:'center', gap:14, padding:'14px 18px', background: expandedUser === '__orphans__' ? '#fff5f5' : '#fff', border:'none', cursor:'pointer', textAlign:'left', transition:'background 0.15s', flexWrap:'wrap' }}
                            onMouseEnter={e => e.currentTarget.style.background='#fff5f5'}
                            onMouseLeave={e => e.currentTarget.style.background=expandedUser === '__orphans__' ? '#fff5f5' : '#fff'}>
                            <div style={{ width:42, height:42, borderRadius:'50%', background:'#ffe4e6', display:'flex', alignItems:'center', justifyContent:'center', color:'#e11d48', flexShrink:0 }}><IconAlertTriangle size={20} color="#e11d48" /></div>
                            <div style={{ flex:1 }}>
                              <div style={{ fontWeight:800, fontSize:15, color:'#e11d48' }}>Orphaned / No Club Assigned</div>
                              <div style={{ fontSize:11, color:'#f87171', marginTop:2 }}>{orphans.length} account{orphans.length !== 1 ? 's' : ''} — no club linked, may need cleanup</div>
                            </div>
                            <span style={{ fontSize:12, fontWeight:800, background:'#ffe4e6', color:'#e11d48', borderRadius:99, padding:'2px 10px', flexShrink:0 }}>{orphans.length}</span>
                            <span style={{ color:'#f87171', fontSize:14, transition:'transform 0.2s', transform: expandedUser === '__orphans__' ? 'rotate(180deg)' : 'rotate(0deg)', flexShrink:0 }}>▾</span>
                          </button>

                          {expandedUser === '__orphans__' && (
                            <div style={{ borderTop:'1px solid #fca5a5', background:'#fff9f9', animation:'fadeIn 0.2s ease' }}>
                              {orphans.map((p, idx) => (
                                <div key={p.id} style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 18px', borderBottom: idx < orphans.length - 1 ? '1px solid #fee2e2' : 'none', flexWrap:'wrap' }}
                                  onMouseEnter={e => e.currentTarget.style.background='#fff5f5'}
                                  onMouseLeave={e => e.currentTarget.style.background=''}>
                                  <RoleBadge role={p.role || 'admin'} />
                                  {/* Name + email + copyable ID */}
                                  <div style={{ flex:'1 1 180px', minWidth:0 }}>
                                    <div style={{ fontWeight:700, fontSize:13, color:'#0f172a', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{p.full_name || '— No Name —'}</div>
                                    <div style={{ fontSize:11, color:'#ef4444', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{p.email}</div>
                                    <div style={{ fontSize:10, color:'#e11d48', fontFamily:'monospace', marginTop:2, display:'flex', alignItems:'center', gap:4 }}>
                                      <span>ID: {p.id}</span>
                                      <button onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(p.id); showToast('Copied User ID!') }}
                                        style={{ background:'none', border:'none', cursor:'pointer', color:'#f87171', fontSize:10, padding:0, display:'inline-flex', alignItems:'center', gap:2 }} title="Copy User ID"><IconCopy size={11} /> Copy</button>
                                    </div>
                                  </div>
                                  <Pill status={p.registration_status || 'pending'} />
                                  <Btn onClick={() => toggleActive(p)} variant={p.is_active?'success':'danger'} style={{ fontSize:10, padding:'3px 8px', flexShrink:0 }}>
                                    {p.is_active ? 'Active' : 'Blocked'}
                                  </Btn>
                                  <div style={{ display:'flex', gap:5, flexShrink:0 }}>
                                    {p.registration_status !== 'approved' && (
                                      <Btn onClick={() => handleApprove(p)} variant="success" style={{ fontSize:10, padding:'3px 8px' }} disabled={acting}>Approve</Btn>
                                    )}
                                    {p.registration_status !== 'rejected' && (
                                      <Btn onClick={() => handleReject(p)} variant="danger" style={{ fontSize:10, padding:'3px 8px' }} disabled={acting}>Reject</Btn>
                                    )}
                                    <Btn onClick={() => handleDeleteUser(p)} variant="danger" style={{ fontSize:10, padding:'3px 8px', background:'#7f1d1d', color:'#fecaca', border:'1px solid #991b1b40' }} disabled={acting}>Delete</Btn>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })()}

            {/* ── CLUBS & TEAMS ── */}
            {section === 'clubs' && (() => {
              const totalClubs = activeTeams.length
              const paidClubs = activeTeams.filter(t => {
                const s = getSubForTeam(t.id)
                return s && s.plan !== 'trial' && s.status !== 'cancelled' && (s.current_period_end ? new Date(s.current_period_end) >= new Date() : true)
              }).length
              const trialClubs = activeTeams.filter(t => {
                const s = getSubForTeam(t.id)
                return s && s.plan === 'trial' && (s.trial_ends_at ? new Date(s.trial_ends_at) >= new Date() : true)
              }).length
              const expiredClubs = activeTeams.filter(t => {
                const s = getSubForTeam(t.id)
                if (!s) return false
                return s.status === 'cancelled' || (s.plan === 'trial' ? new Date(s.trial_ends_at) < new Date() : (s.current_period_end && new Date(s.current_period_end) < new Date()))
              }).length

              return (
                <div style={{ display:'flex', flexDirection:'column', gap:24 }}>

                  {/* Subscription KPI Overview */}
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:12 }}>
                    <div style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:14, padding:'16px 20px', boxShadow:'0 1px 3px rgba(0,0,0,0.04)' }}>
                      <div style={{ fontSize:11, fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.06em' }}>Total Active Clubs</div>
                      <div style={{ fontSize:26, fontWeight:900, color:'#0f172a', marginTop:4 }}>{totalClubs}</div>
                      <div style={{ fontSize:11, color:'#0d9488', marginTop:2 }}>Clubs on platform</div>
                    </div>
                    <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:14, padding:'16px 20px', boxShadow:'0 1px 3px rgba(0,0,0,0.04)' }}>
                      <div style={{ fontSize:11, fontWeight:700, color:'#15803d', textTransform:'uppercase', letterSpacing:'0.06em' }}>Paid Subscriptions</div>
                      <div style={{ fontSize:26, fontWeight:900, color:'#166534', marginTop:4 }}>{paidClubs}</div>
                      <div style={{ fontSize:11, color:'#15803d', marginTop:2 }}>Starting XI & Captain</div>
                    </div>
                    <div style={{ background:'#fffbeb', border:'1px solid #fde68a', borderRadius:14, padding:'16px 20px', boxShadow:'0 1px 3px rgba(0,0,0,0.04)' }}>
                      <div style={{ fontSize:11, fontWeight:700, color:'#b45309', textTransform:'uppercase', letterSpacing:'0.06em' }}>Free Trials</div>
                      <div style={{ fontSize:26, fontWeight:900, color:'#92400e', marginTop:4 }}>{trialClubs}</div>
                      <div style={{ fontSize:11, color:'#b45309', marginTop:2 }}>30-day active trials</div>
                    </div>
                    <div style={{ background:'#fff1f2', border:'1px solid #fecdd3', borderRadius:14, padding:'16px 20px', boxShadow:'0 1px 3px rgba(0,0,0,0.04)' }}>
                      <div style={{ fontSize:11, fontWeight:700, color:'#be123c', textTransform:'uppercase', letterSpacing:'0.06em' }}>Expired / Inactive</div>
                      <div style={{ fontSize:26, fontWeight:900, color:'#9f1239', marginTop:4 }}>{expiredClubs}</div>
                      <div style={{ fontSize:11, color:'#be123c', marginTop:2 }}>Require renewal</div>
                    </div>
                  </div>

                  {/* ACTIVE TEAMS */}
                  <div>
                    <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:14 }}>
                      <div style={{ width:8, height:8, borderRadius:'50%', background:'#059669', boxShadow:'0 0 6px #05966960' }} />
                      <h2 style={{ fontSize:16, fontWeight:800, color:'#0f172a' }}>Active Teams &amp; Subscriptions</h2>
                      <span style={{ fontSize:11, background:'#d1fae5', color:'#059669', padding:'2px 10px', borderRadius:99, fontWeight:700 }}>{activeTeams.length}</span>
                    </div>

                    {activeTeams.length === 0 ? (
                      <div style={{ padding:32, textAlign:'center', color:'#94a3b8', fontSize:13, background:'#f8fafc', borderRadius:14, border:'1px dashed #e2e8f0' }}>
                        No active teams found.
                      </div>
                    ) : (
                      <div className="sa-teams-grid">
                        {activeTeams.map(t => {
                          const teamUsers = getTeamUsers(t.id)
                          const admin = teamUsers.find(p => p.role === 'admin')
                          const otherUsers = teamUsers.filter(p => p.role !== 'admin' && p.role !== 'superadmin')
                          const sub = getSubForTeam(t.id)
                          const subBadge = getSubBadge(sub)

                          return (
                            <div key={t.id} className="sa-card">
                              <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:14 }}>
                                <div
                                  onClick={() => openLogoModal(t)}
                                  style={{ position:'relative', cursor:'pointer', flexShrink:0 }}
                                  title="Click to Upload or Change Club Logo"
                                >
                                  <ClubLogoImg url={t.logo_url} name={t.name} size={46} />
                                  <div style={{ position:'absolute', bottom:-2, right:-2, background:'#0D9488', color:'#fff', width:18, height:18, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, boxShadow:'0 1px 3px rgba(0,0,0,0.2)', border:'1.5px solid #fff' }}>
                                    <IconCamera />
                                  </div>
                                </div>
                                <div style={{ flex:1, minWidth:0 }}>
                                  <div style={{ fontWeight:800, fontSize:15, color:'#0f172a', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{t.name}</div>
                                  <div style={{ fontSize:10, color:'#64748b', fontFamily:'monospace', marginTop:2 }}>CODE: {t.short_name}</div>
                                </div>
                                <span style={{ fontSize:9, background:'#d1fae5', color:'#059669', padding:'2px 8px', borderRadius:99, fontWeight:800, flexShrink:0 }}>ACTIVE</span>
                              </div>

                              <div style={{ borderTop:'1px solid #f1f5f9', paddingTop:12, display:'flex', flexDirection:'column', gap:10 }}>
                                
                                {/* Subscription Details Box */}
                                <div
                                  onClick={() => openSubModal(t)}
                                  title="Click to Manage Plan & Limits"
                                  style={{
                                    background: subBadge.isExpired ? '#fff5f5' : '#f8fafc',
                                    borderRadius:10,
                                    padding:'10px 12px',
                                    border:`1px solid ${subBadge.isExpired ? '#fecdd3' : '#e2e8f0'}`,
                                    display:'flex',
                                    flexDirection:'column',
                                    gap:6,
                                    cursor:'pointer',
                                    transition:'border-color 0.15s, transform 0.15s'
                                  }}
                                  onMouseEnter={e => { e.currentTarget.style.borderColor = '#0d9488'; e.currentTarget.style.transform = 'translateY(-1px)' }}
                                  onMouseLeave={e => { e.currentTarget.style.borderColor = subBadge.isExpired ? '#fecdd3' : '#e2e8f0'; e.currentTarget.style.transform = 'none' }}
                                >
                                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                                    <span style={{ fontSize:10, color:'#64748b', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.05em' }}>Plan &amp; Billing</span>
                                    <span style={{ fontSize:11, fontWeight:700, background:subBadge.bg, color:subBadge.color, padding:'2px 8px', borderRadius:99, border:`1px solid ${subBadge.color}30`, display:'inline-flex', alignItems:'center', gap:4 }}>
                                      <IconCreditCard />{subBadge.label}
                                    </span>
                                  </div>
                                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', fontSize:11 }}>
                                    <span style={{ color:'#64748b' }}>{sub?.plan === 'trial' ? 'Trial Expiry:' : 'Next Renewal:'}</span>
                                    <span style={{ fontWeight:600, color:subBadge.isExpired ? '#e11d48' : '#0f172a' }}>
                                      {subBadge.end} {subBadge.days !== null ? `(${subBadge.days}d left)` : ''}
                                    </span>
                                  </div>
                                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', fontSize:10, color:'#64748b', borderTop:'1px dashed #e2e8f0', paddingTop:4 }}>
                                    <span>Allocated Limits:</span>
                                    <span style={{ fontWeight:600 }}>{sub?.athlete_limit >= 999 ? 'Unlimited' : (sub?.athlete_limit || '40')} Athletes · {sub?.staff_limit >= 99 ? 'Unlimited' : (sub?.staff_limit || '15')} Staff</span>
                                  </div>
                                </div>

                                {/* Admin */}
                                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:8 }}>
                                  <span style={{ fontSize:11, color:'#64748b', fontWeight:600 }}>Club Admin</span>
                                  <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                                    {admin ? (
                                      <>
                                        <span style={{ fontSize:12, color:'#0f172a', fontWeight:600 }}>{admin.full_name}</span>
                                        <RoleBadge role="admin" />
                                      </>
                                    ) : <span style={{ fontSize:12, color:'#94a3b8', fontStyle:'italic' }}>Unassigned</span>}
                                  </div>
                                </div>

                                {/* Other role users */}
                                {otherUsers.length > 0 && (
                                  <div>
                                    <div style={{ fontSize:10, color:'#94a3b8', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:6 }}>Team Members</div>
                                    <div style={{ display:'flex', flexWrap:'wrap', gap:5 }}>
                                      {otherUsers.slice(0, 6).map(u => (
                                        <div key={u.id} style={{ display:'flex', alignItems:'center', gap:4, background:'#f8fafc', borderRadius:8, padding:'3px 8px', border:'1px solid #e2e8f0' }}>
                                          <span style={{ fontSize:11, fontWeight:600, color:'#334155' }}>{u.full_name?.split(' ')[0]}</span>
                                          <RoleBadge role={u.role} />
                                        </div>
                                      ))}
                                      {otherUsers.length > 6 && (
                                        <span style={{ fontSize:10, color:'#94a3b8', padding:'3px 6px' }}>+{otherUsers.length - 6} more</span>
                                      )}
                                    </div>
                                  </div>
                                )}

                                {/* Team ID */}
                                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:8 }}>
                                  <span style={{ fontSize:11, color:'#64748b', fontWeight:600 }}>Team ID</span>
                                  <div style={{ display:'flex', alignItems:'center', gap:6, minWidth:0 }}>
                                    <span style={{ fontSize:10, color:'#94a3b8', fontFamily:'monospace', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }} title={t.id}>{t.id}</span>
                                    <button onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(t.id); showToast('Copied Team ID!') }}
                                      style={{ background:'none', border:'none', cursor:'pointer', color:'#94a3b8', fontSize:11, padding:0 }} title="Copy Team ID"></button>
                                  </div>
                                </div>
                                <div style={{ display:'flex', gap:6, marginTop:4 }}>
                                  <Btn onClick={() => openSubModal(t)} style={{ fontSize:11, flex:1, justifyContent:'center', background:'#f0fdfa', borderColor:'#99f6e4', color:'#0f766e', fontWeight:700 }}>
                                    Manage Plan
                                  </Btn>
                                  <Btn onClick={() => handleQuickUnlimited(t.id, t.name, t.name)} disabled={subSaving} style={{ fontSize:11, padding:'7px 10px', background:'#fef3c7', borderColor:'#fde68a', color:'#b45309', fontWeight:700 }} title="Grant 100-Yr Unlimited Captain Plan">
                                    Unlimited
                                  </Btn>
                                  <Btn onClick={() => openLogoModal(t)} style={{ fontSize:11, padding:'7px 10px', background:'#f8fafc', borderColor:'#e2e8f0', color:'#475569', fontWeight:700 }} title="Upload or Change Club Logo">
                                    <IconCamera size={13} /> Logo
                                  </Btn>
                                </div>
                                <div style={{ display:'flex', gap:6 }}>
                                  <Btn variant="danger" onClick={() => deleteTeamDirect(t.id, t.name)} style={{ fontSize:11, padding:'7px 12px', flex:1, justifyContent:'center' }} disabled={acting} title="Wipe Team">
                                    Wipe Team
                                  </Btn>
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>

                {/* DELETED / ORPHANED TEAMS */}
                <div>
                  <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:14 }}>
                    <div style={{ width:8, height:8, borderRadius:'50%', background:'#e11d48' }} />
                    <h2 style={{ fontSize:16, fontWeight:800, color:'#0f172a' }}>Unassigned / Orphaned Teams</h2>
                    <span style={{ fontSize:11, background:'#ffe4e6', color:'#e11d48', padding:'2px 10px', borderRadius:99, fontWeight:700 }}>{orphanedTeams.length}</span>
                  </div>
                  <p style={{ fontSize:12, color:'#94a3b8', marginBottom:14 }}>Teams with no approved admin. These can be cleaned up from Database &amp; Roots.</p>

                  {orphanedTeams.length === 0 ? (
                    <div style={{ padding:32, textAlign:'center', color:'#94a3b8', fontSize:13, background:'#f8fafc', borderRadius:14, border:'1px dashed #e2e8f0' }}>
                      No orphaned teams found.
                    </div>
                  ) : (
                    <div className="sa-teams-grid">
                      {orphanedTeams.map(t => {
                        const teamUsers = getTeamUsers(t.id)
                        return (
                          <div key={t.id} className="sa-card" style={{ border:'1px solid #fecdd3', background:'#fff5f5' }}>
                            <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:14 }}>
                              <ClubLogoImg url={t.logo_url} name={t.name} size={44} />
                              <div style={{ flex:1, minWidth:0 }}>
                                <div style={{ fontWeight:800, fontSize:15, color:'#0f172a', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{t.name}</div>
                                <div style={{ fontSize:10, color:'#64748b', fontFamily:'monospace', marginTop:2 }}>CODE: {t.short_name}</div>
                              </div>
                              <span style={{ fontSize:9, background:'#ffe4e6', color:'#e11d48', padding:'2px 8px', borderRadius:99, fontWeight:800, flexShrink:0 }}>ORPHANED</span>
                            </div>

                            <div style={{ borderTop:'1px solid #fecdd3', paddingTop:12, display:'flex', flexDirection:'column', gap:8 }}>
                              {teamUsers.length > 0 ? (
                                <div>
                                  <div style={{ fontSize:10, color:'#94a3b8', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:6 }}>Linked Users</div>
                                  <div style={{ display:'flex', flexWrap:'wrap', gap:5 }}>
                                    {teamUsers.map(u => (
                                      <div key={u.id} style={{ display:'flex', alignItems:'center', gap:4, background:'#fff', borderRadius:8, padding:'3px 8px', border:'1px solid #fecdd3' }}>
                                        <span style={{ fontSize:11, fontWeight:600, color:'#334155' }}>{u.full_name?.split(' ')[0]}</span>
                                        <RoleBadge role={u.role} />
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              ) : (
                                <div style={{ fontSize:12, color:'#94a3b8', fontStyle:'italic' }}>No linked users</div>
                              )}
                              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:8 }}>
                                <span style={{ fontSize:11, color:'#64748b', fontWeight:600 }}>Team ID</span>
                                <div style={{ display:'flex', alignItems:'center', gap:6, minWidth:0 }}>
                                  <span style={{ fontSize:10, color:'#94a3b8', fontFamily:'monospace', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }} title={t.id}>{t.id}</span>
                                  <button onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(t.id); showToast('Copied Team ID!') }}
                                    style={{ background:'none', border:'none', cursor:'pointer', color:'#94a3b8', fontSize:11, padding:0, display:'inline-flex', alignItems:'center', gap:2 }} title="Copy Team ID"><IconCopy size={11} /> Copy</button>
                                </div>
                              </div>
                              <Btn variant="danger" onClick={() => deleteTeamDirect(t.id, t.name)} style={{ fontSize:11, width:'100%', justifyContent:'center' }} disabled={acting}>
                                <IconTrash size={13} /> Wipe Team
                              </Btn>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>
            )
          })()}

            {/* ── GLOBAL GPL LEAGUE TEAMS DIRECTORY ── */}
            {section === 'league_teams' && (() => {
              const filteredLT = leagueTeams.filter(t =>
                !ltSearch.trim() ||
                t.name?.toLowerCase().includes(ltSearch.toLowerCase()) ||
                t.short_name?.toLowerCase().includes(ltSearch.toLowerCase())
              )
              return (
                <div style={{ display:'flex', flexDirection:'column', gap:18, animation:'fadeIn 0.2s ease' }}>
                  <div className="sa-card" style={{ background:'linear-gradient(135deg, #0F2218 0%, #0F766E 100%)', color:'#FFFFFF', padding:'22px 24px', border:'none' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:12 }}>
                      <div>
                        <div style={{ fontSize:11, fontWeight:700, color:'#5EEAD4', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:6 }}>
                          Shared Opponent Directory · All Tenants
                        </div>
                        <h2 style={{ fontSize:20, fontWeight:800, color:'#FFFFFF', margin:0 }}>
                          Ghana Premier League Teams &amp; Logos
                        </h2>
                        <p style={{ fontSize:12.5, color:'rgba(255,255,255,0.8)', marginTop:4, marginBottom:0 }}>
                          Teams added here automatically populate opponent dropdowns for all club analysts &amp; coaches (and appear on Matchday Team Sheets).
                        </p>
                      </div>
                      <div style={{ fontSize:12, fontWeight:700, background:'rgba(255,255,255,0.14)', padding:'6px 14px', borderRadius:99 }}>
                        {leagueTeams.length} Team{leagueTeams.length === 1 ? '' : 's'}
                      </div>
                    </div>
                  </div>

                  {/* Add / Edit League Team Form */}
                  {leagueTeamsMigrationPending && (
                    <div className="sa-card" style={{ padding:'14px 18px', background:'#FFFBEB', border:'1.5px solid #FCD34D', color:'#92400E', fontSize:12.5, lineHeight:1.5 }}>
                      <strong>Database Setup Needed:</strong> Run <code>supabase/migrations/20261126180000_create_league_teams_and_fixtures.sql</code> in your Supabase SQL Editor to enable saving/editing teams &amp; fixtures in the database. Showing the 19 default 2026/2027 GPL clubs below in the meantime.
                    </div>
                  )}
                  <form onSubmit={handleSaveLeagueTeam} className="sa-card" style={{ padding:'20px' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
                      <h3 style={{ fontSize:15, fontWeight:800, color:'#0F172A', margin:0 }}>
                        {ltEditingId ? `Edit Team: ${ltName}` : 'Add League Team'}
                      </h3>
                      {ltEditingId && (
                        <button type="button" onClick={() => { setLtEditingId(null); setLtName(''); setLtShortName(''); setLtLogoUrl(''); setLtLogoFile(null); setLtActive(true) }}
                          style={{ fontSize:12, fontWeight:700, color:'#64748B', background:'#F1F5F9', border:'none', borderRadius:8, padding:'6px 12px', cursor:'pointer' }}>
                          Cancel Edit
                        </button>
                      )}
                    </div>
                    <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(180px, 1fr))', gap:12 }}>
                      <div>
                        <label style={{ display:'block', fontSize:11, fontWeight:700, color:'#64748B', marginBottom:5 }}>Team Name *</label>
                        <input value={ltName} onChange={e => setLtName(e.target.value)} placeholder="e.g. Asante Kotoko SC" required
                          style={{ width:'100%', padding:'9px 12px', border:'1px solid #CBD5E1', borderRadius:8, fontSize:13 }} />
                      </div>
                      <div>
                        <label style={{ display:'block', fontSize:11, fontWeight:700, color:'#64748B', marginBottom:5 }}>Short Code</label>
                        <input value={ltShortName} onChange={e => setLtShortName(e.target.value)} placeholder="e.g. KOT"
                          style={{ width:'100%', padding:'9px 12px', border:'1px solid #CBD5E1', borderRadius:8, fontSize:13 }} />
                      </div>
                      <div>
                        <label style={{ display:'block', fontSize:11, fontWeight:700, color:'#64748B', marginBottom:5 }}>League</label>
                        <input value={ltLeague} onChange={e => setLtLeague(e.target.value)} placeholder="Ghana Premier League"
                          style={{ width:'100%', padding:'9px 12px', border:'1px solid #CBD5E1', borderRadius:8, fontSize:13 }} />
                      </div>
                      <div>
                        <label style={{ display:'block', fontSize:11, fontWeight:700, color:'#64748B', marginBottom:5 }}>Season</label>
                        <input value={ltSeason} onChange={e => setLtSeason(e.target.value)} placeholder="2026/2027"
                          style={{ width:'100%', padding:'9px 12px', border:'1px solid #CBD5E1', borderRadius:8, fontSize:13 }} />
                      </div>
                      <div>
                        <label style={{ display:'block', fontSize:11, fontWeight:700, color:'#64748B', marginBottom:5 }}>Logo URL (or upload file)</label>
                        <input value={ltLogoUrl} onChange={e => setLtLogoUrl(e.target.value)} placeholder="https://..."
                          style={{ width:'100%', padding:'9px 12px', border:'1px solid #CBD5E1', borderRadius:8, fontSize:13 }} />
                      </div>
                      <div>
                        <label style={{ display:'block', fontSize:11, fontWeight:700, color:'#64748B', marginBottom:5 }}>Upload Crest (PNG/SVG/JPG)</label>
                        <input type="file" accept="image/*" onChange={e => setLtLogoFile(e.target.files?.[0] || null)}
                          style={{ width:'100%', fontSize:12, padding:'6px 0' }} />
                      </div>
                    </div>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:14, flexWrap:'wrap', gap:10 }}>
                      <label style={{ display:'inline-flex', alignItems:'center', gap:8, fontSize:12.5, fontWeight:600, color:'#334155', cursor:'pointer' }}>
                        <input type="checkbox" checked={ltActive} onChange={e => setLtActive(e.target.checked)} />
                        Active in tenant dropdowns
                      </label>
                      <button type="submit" disabled={ltSaving}
                        style={{ background:'#0D9488', color:'#FFFFFF', border:'none', borderRadius:8, padding:'9px 18px', fontSize:13, fontWeight:700, cursor:ltSaving ? 'wait' : 'pointer' }}>
                        {ltSaving ? 'Saving...' : (ltEditingId ? 'Save Changes' : '+ Add League Team')}
                      </button>
                    </div>
                  </form>

                  {/* Teams List */}
                  <div className="sa-card" style={{ padding:'18px 20px' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14, flexWrap:'wrap', gap:10 }}>
                      <h3 style={{ fontSize:15, fontWeight:800, color:'#0F172A', margin:0 }}>Registered League Teams</h3>
                      <input value={ltSearch} onChange={e => setLtSearch(e.target.value)} placeholder="Search team name or code..."
                        style={{ padding:'7px 12px', border:'1px solid #CBD5E1', borderRadius:8, fontSize:12.5, flex:'1 1 200px', maxWidth:320, width:'100%' }} />
                    </div>
                    {leagueTeamsLoading ? (
                      <div style={{ padding:24, textAlign:'center', color:'#64748B', fontSize:13 }}>Loading league teams...</div>
                    ) : filteredLT.length === 0 ? (
                      <div style={{ padding:24, textAlign:'center', color:'#64748B', fontSize:13 }}>No league teams yet. Add your first GPL club above.</div>
                    ) : (
                      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(260px, 1fr))', gap:12 }}>
                        {filteredLT.map(team => (
                          <div key={team.id} style={{ display:'flex', alignItems:'center', gap:12, padding:'12px', border:'1px solid #E2E8F0', borderRadius:12, background: team.is_active ? '#FFFFFF' : '#F8FAFC', opacity: team.is_active ? 1 : 0.65 }}>
                            {team.logo_url ? (
                              <img src={team.logo_url} alt={team.name} style={{ width:42, height:42, borderRadius:8, objectFit:'contain', background:'#F8FAFC', border:'1px solid #E2E8F0', padding:3, flexShrink:0 }} />
                            ) : (
                              <div style={{ width:42, height:42, borderRadius:8, background:'#F0FDFA', color:'#0F766E', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:800, flexShrink:0 }}>
                                {team.short_name || team.name.slice(0, 3).toUpperCase()}
                              </div>
                            )}
                            <div style={{ flex:1, minWidth:0 }}>
                              <div style={{ fontSize:13, fontWeight:800, color:'#0F172A', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{team.name}</div>
                              <div style={{ fontSize:11, color:'#64748B' }}>{team.short_name || '—'} · {team.season}</div>
                            </div>
                            <div style={{ display:'flex', gap:6, flexShrink:0 }}>
                              <button type="button" onClick={() => {
                                setLtEditingId(team.id); setLtName(team.name || ''); setLtShortName(team.short_name || '')
                                setLtLeague(team.league || 'Ghana Premier League'); setLtSeason(team.season || '2026/2027')
                                setLtLogoUrl(team.logo_url || ''); setLtLogoFile(null); setLtActive(team.is_active !== false)
                              }} style={{ fontSize:11, fontWeight:700, padding:'5px 9px', borderRadius:6, background:'#F1F5F9', color:'#334155', border:'none', cursor:'pointer' }}>
                                Edit
                              </button>
                              <button type="button" onClick={() => handleDeleteLeagueTeam(team.id, team.name)}
                                style={{ fontSize:11, fontWeight:700, padding:'5px 9px', borderRadius:6, background:'#FEE2E2', color:'#DC2626', border:'none', cursor:'pointer' }}>
                                Del
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )
            })()}

            {/* ── SITE BUG & MEMORY SUPPORT BOT ── */}
            {section === 'bug_bot' && (() => {
              const AREA_OPTS = [
                { id: 'database', label: 'Database & Tables' },
                { id: 'auth', label: 'Auth & Approvals' },
                { id: 'fixtures', label: 'Fixtures & Scores' },
                { id: 'suspensions', label: 'Suspensions' },
                { id: 'medical', label: 'Medical & Injuries' },
                { id: 'tenants', label: 'Clubs & Player Hub' },
                { id: 'endpoints', label: 'API & Edge Functions' },
                { id: 'runtime', label: 'Runtime JS Errors' },
              ]
              const toggleArea = (id) => {
                setSelectedScanAreas(prev =>
                  prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
                )
              }
              return (
              <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
                <div style={{ background:'linear-gradient(135deg,#0F172A,#1E293B)', borderRadius:16, padding:'22px 24px', color:'#FFFFFF', display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:12 }}>
                  <div>
                    <div style={{ fontSize:11, fontWeight:800, letterSpacing:'0.1em', textTransform:'uppercase', color:'#5EEAD4' }}>Automated Live Diagnostics &amp; Error Memory</div>
                    <h2 style={{ fontSize:20, fontWeight:800, margin:'4px 0 2px', color:'#FFFFFF' }}>ApexTrack Bug &amp; Support Bot</h2>
                    <p style={{ fontSize:12.5, color:'#CBD5E1', margin:0 }}>Pick specific site areas below or run a full live diagnostic scan.</p>
                  </div>
                  <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                    <button type="button" onClick={() => runBugScan(selectedScanAreas)} disabled={bugLoading || selectedScanAreas.length === 0}
                      style={{ background:'linear-gradient(135deg,#0D9488,#0F766E)', color:'#FFFFFF', border:'none', borderRadius:10, padding:'10px 18px', fontSize:13, fontWeight:800, cursor:bugLoading ? 'wait' : 'pointer', opacity: selectedScanAreas.length === 0 ? 0.5 : 1 }}>
                      {bugLoading ? 'Scanning...' : `Scan Selected (${selectedScanAreas.length})`}
                    </button>
                    <button type="button" onClick={() => { const all = AREA_OPTS.map(a => a.id); setSelectedScanAreas(all); runBugScan(all) }} disabled={bugLoading}
                      style={{ background:'rgba(255,255,255,0.12)', color:'#FFFFFF', border:'1px solid rgba(255,255,255,0.2)', borderRadius:10, padding:'10px 14px', fontSize:12.5, fontWeight:700, cursor:'pointer' }}>
                      Scan All
                    </button>
                  </div>
                </div>

                {/* Specific Scan Area Picker */}
                <div className="sa-card" style={{ padding:'14px 18px' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:8, marginBottom:10 }}>
                    <div style={{ fontSize:12, fontWeight:800, color:'#0F172A', textTransform:'uppercase', letterSpacing:'0.06em' }}>Select Specific Areas to Scan</div>
                    <div style={{ display:'flex', gap:10 }}>
                      <button type="button" onClick={() => setSelectedScanAreas(AREA_OPTS.map(a => a.id))} style={{ background:'none', border:'none', color:'#0F766E', fontSize:11.5, fontWeight:700, cursor:'pointer' }}>Select All</button>
                      <button type="button" onClick={() => setSelectedScanAreas([])} style={{ background:'none', border:'none', color:'#64748B', fontSize:11.5, fontWeight:700, cursor:'pointer' }}>Clear</button>
                    </div>
                  </div>
                  <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                    {AREA_OPTS.map(area => {
                      const active = selectedScanAreas.includes(area.id)
                      return (
                        <button
                          key={area.id}
                          type="button"
                          onClick={() => toggleArea(area.id)}
                          style={{
                            padding:'7px 12px',
                            borderRadius:99,
                            border: active ? '1.5px solid #0D9488' : '1px solid #CBD5E1',
                            background: active ? '#F0FDFA' : '#F8FAFC',
                            color: active ? '#0F766E' : '#475569',
                            fontSize:12,
                            fontWeight:700,
                            cursor:'pointer',
                          }}
                        >
                          {active ? '✓ ' : ''}{area.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {bugError && (
                  <div className="sa-card" style={{ padding:'14px 18px', background:'#FEF2F2', border:'1px solid #FECACA', color:'#991B1B', display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:10 }}>
                    <div style={{ fontSize:13, fontWeight:700 }}>Scan error: {bugError}</div>
                    <button type="button" onClick={() => runBugScan()} style={{ background:'#DC2626', color:'#fff', border:'none', borderRadius:8, padding:'6px 12px', fontSize:12, fontWeight:700, cursor:'pointer' }}>Retry</button>
                  </div>
                )}

                {bugScan && (
                  <>
                    <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(160px, 1fr))', gap:12 }}>
                      {[
                        { label:'Health Score', val:`${bugScan.healthScore}/100`, color: bugScan.healthScore >= 85 ? '#059669' : bugScan.healthScore >= 60 ? '#D97706' : '#DC2626', bg:'#F0FDFA' },
                        { label:'Checks Passed', val:`${bugScan.summary?.passed || 0} / ${bugScan.summary?.totalChecks || 0}`, color:'#0F766E', bg:'#ECFDF5' },
                        { label:'Critical / Warn', val:`${bugScan.summary?.critical || 0} / ${bugScan.summary?.warnings || 0}`, color:'#D97706', bg:'#FFFBEB' },
                        { label:'Runtime Errors', val:bugScan.summary?.runtimeErrorCount || 0, color:'#1D4ED8', bg:'#EFF6FF' },
                      ].map(c => (
                        <div key={c.label} className="sa-card" style={{ padding:'16px', background:c.bg, border:'1px solid #E2E8F0' }}>
                          <div style={{ fontSize:11, fontWeight:700, color:'#64748B', textTransform:'uppercase' }}>{c.label}</div>
                          <div style={{ fontSize:24, fontWeight:900, color:c.color, marginTop:4 }}>{c.val}</div>
                        </div>
                      ))}
                    </div>

                    {/* Live Per-Check Diagnostic Results */}
                    <div className="sa-card" style={{ padding:'18px 20px' }}>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:8, marginBottom:12 }}>
                        <h3 style={{ fontSize:15, fontWeight:800, color:'#0F172A', margin:0 }}>
                          Live Diagnostic Checks ({bugScan.checks?.length || 0})
                        </h3>
                        <span style={{ fontSize:11, color:'#64748B', fontWeight:600 }}>
                          Last scanned: {new Date(bugScan.scannedAt).toLocaleTimeString()}
                        </span>
                      </div>
                      <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                        {(bugScan.checks || []).map(chk => {
                          const st = chk.status === 'pass'
                            ? { bg:'#F0FDF4', border:'#BBF7D0', badge:'#15803D', label:'PASS' }
                            : chk.status === 'warn'
                            ? { bg:'#FFFBEB', border:'#FDE68A', badge:'#D97706', label:'WARN' }
                            : { bg:'#FEF2F2', border:'#FECACA', badge:'#DC2626', label:'FAIL' }
                          return (
                            <div key={chk.id} style={{ padding:'12px 14px', borderRadius:10, background:st.bg, border:`1px solid ${st.border}`, display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:10 }}>
                              <div style={{ flex:'1 1 260px', minWidth:0 }}>
                                <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap', marginBottom:3 }}>
                                  <span style={{ fontSize:10, fontWeight:900, background:st.badge, color:'#fff', padding:'2px 8px', borderRadius:99 }}>{st.label}</span>
                                  <span style={{ fontSize:11.5, fontWeight:800, color:'#0F172A' }}>{chk.areaLabel}</span>
                                  <span style={{ fontSize:10.5, color:'#64748B' }}>({chk.durationMs}ms)</span>
                                </div>
                                <div style={{ fontSize:13, fontWeight:700, color:'#0F172A' }}>{chk.summary}</div>
                                <div style={{ fontSize:11.5, color:'#475569', marginTop:2, wordBreak:'break-word' }}>{chk.detail}</div>
                                {chk.status !== 'pass' && (
                                  <div style={{ fontSize:11.5, color:'#0F766E', fontWeight:700, marginTop:4 }}>Fix: {chk.recommendation}</div>
                                )}
                              </div>
                              {chk.autoFixAction && (
                                <button type="button" onClick={() => runBugAutoFix(chk.autoFixAction)} disabled={bugFixing === chk.autoFixAction}
                                  style={{ background:'#0F766E', color:'#fff', border:'none', borderRadius:8, padding:'7px 13px', fontSize:12, fontWeight:700, cursor:'pointer', flexShrink:0 }}>
                                  {bugFixing === chk.autoFixAction ? 'Fixing...' : 'Auto-Fix'}
                                </button>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    <div className="sa-card" style={{ padding:'18px 20px' }}>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:10, marginBottom:12 }}>
                        <h3 style={{ fontSize:15, fontWeight:800, color:'#0F172A', margin:0 }}>Runtime Error Memory ({bugScan.runtimeErrors?.length || 0} unique)</h3>
                        {(bugScan.runtimeErrors?.length || 0) > 0 && (
                          <button type="button" onClick={() => runBugAutoFix('clear_error_memory')}
                            style={{ background:'#F1F5F9', color:'#334155', border:'1px solid #CBD5E1', borderRadius:8, padding:'6px 12px', fontSize:11.5, fontWeight:700, cursor:'pointer' }}>
                            Clear Memory
                          </button>
                        )}
                      </div>
                      {(bugScan.runtimeErrors || []).length === 0 ? (
                        <div style={{ fontSize:12.5, color:'#64748B' }}>No client-side JS errors captured yet.</div>
                      ) : (
                        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                          {bugScan.runtimeErrors.slice(0, 10).map((err, i) => (
                            <div key={i} style={{ padding:'10px 12px', borderRadius:10, background:'#F8FAFC', border:'1px solid #E2E8F0' }}>
                              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:8, flexWrap:'wrap' }}>
                                <span style={{ fontSize:12.5, fontWeight:800, color:'#DC2626', wordBreak:'break-word' }}>{err.message}</span>
                                <span style={{ fontSize:11, fontWeight:700, color:'#475569' }}>{err.count}x · {err.url}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}

                {/* Support Memory Chat */}
                <div className="sa-card" style={{ padding:'18px 20px' }}>
                  <h3 style={{ fontSize:15, fontWeight:800, color:'#0F172A', margin:'0 0 12px' }}>Ask Support Memory Bot</h3>
                  <div style={{ maxHeight:240, overflowY:'auto', display:'flex', flexDirection:'column', gap:8, padding:'10px', background:'#F8FAFC', borderRadius:10, border:'1px solid #E2E8F0', marginBottom:10 }}>
                    {botMessages.map((m, idx) => (
                      <div key={idx} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', maxWidth:'88%', padding:'9px 12px', borderRadius:10, fontSize:12.5, lineHeight:1.5, whiteSpace:'pre-wrap', background: m.role === 'user' ? '#0F766E' : '#FFFFFF', color: m.role === 'user' ? '#FFFFFF' : '#0F172A', border: m.role === 'user' ? 'none' : '1px solid #E2E8F0' }}>
                        {m.text}
                      </div>
                    ))}
                  </div>
                  <form onSubmit={askBugBot} style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                    <input value={botQuestion} onChange={e => setBotQuestion(e.target.value)} placeholder="Type area of concern e.g. 'auth', 'fixtures', 'suspensions', 'endpoints'..."
                      style={{ flex:'1 1 220px', padding:'9px 12px', borderRadius:8, border:'1px solid #CBD5E1', fontSize:13 }} />
                    <button type="submit" style={{ background:'#0F172A', color:'#fff', border:'none', borderRadius:8, padding:'9px 16px', fontSize:12.5, fontWeight:700, cursor:'pointer' }}>
                      Test &amp; Reply
                    </button>
                  </form>
                </div>
              </div>
              )
            })()}

            {section === 'analytics' && (() => {
              const pathsList     = getAggregatedStats(clicks, c => getCleanPath(c.url))
              const referrersList = getAggregatedStats(clicks, c => formatReferrerHost(c.referrer))
              const countriesList = getAggregatedStats(clicks, c => c.country || 'GH')
              const browsersList  = getAggregatedStats(clicks, c => getDetailedBrowserName(c.user_agent))
              const osList        = getAggregatedStats(clicks, c => getOSName(c.user_agent))
              const deviceList    = getAggregatedStats(clicks, c => getDeviceCategory(c.user_agent))

              // Weekly trend: last 7 days buckets
              const todayStr = new Date().toISOString().split('T')[0]
              const weekDays = Array.from({ length: 7 }, (_, i) => {
                const d = new Date()
                d.setDate(d.getDate() - (6 - i))
                d.setHours(0, 0, 0, 0)
                return { label: d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' }), date: d.toISOString().split('T')[0], count: 0 }
              })
              clicks.forEach(c => {
                const cDay = c.created_at ? c.created_at.split('T')[0] : ''
                const slot = weekDays.find(d => d.date === cDay)
                if (slot) slot.count++
              })
              const weekMax = Math.max(...weekDays.map(d => d.count), 1)

              // Week-over-week trend
              const now = Date.now()
              const last7 = clicks.filter(c => now - new Date(c.created_at).getTime() < 7 * 86400000).length
              const prev7 = clicks.filter(c => { const age = now - new Date(c.created_at).getTime(); return age >= 7 * 86400000 && age < 14 * 86400000 }).length
              const trendPct = prev7 === 0 ? null : Math.round(((last7 - prev7) / prev7) * 100)

              // Hourly heatmap for today
              const hourBuckets = Array.from({ length: 24 }, (_, h) => ({ hour: h, count: 0 }))
              clicks.filter(c => (c.created_at || '').startsWith(todayStr)).forEach(c => {
                const h = new Date(c.created_at).getHours()
                hourBuckets[h].count++
              })
              const hourMax = Math.max(...hourBuckets.map(b => b.count), 1)

              return (
                <div style={{ display:'flex', flexDirection:'column', gap:20 }}>

                  {/* Top Bar / Header */}
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', paddingBottom:12, borderBottom:'1px solid #D4EDDE' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:12, flexWrap:'wrap' }}>
                      <h2 style={{ fontSize:18, fontWeight:800, color:'#0F2218', margin:0, letterSpacing:'-0.02em' }}>Analytics &amp; Traffic</h2>
                      <span style={{ fontSize:11, color:'#0D9488', background:'#F0FDFA', border:'1px solid #CCFBF1', padding:'3px 12px', borderRadius:99, fontWeight:700 }}>
                        {clicks.length} total events tracked
                      </span>
                      {trendPct !== null && (
                        <span style={{ fontSize:11, padding:'3px 10px', borderRadius:99, fontWeight:700,
                          background: trendPct >= 0 ? '#DCFCE7' : '#FEE2E2',
                          color: trendPct >= 0 ? '#15803D' : '#B91C1C' }}>
                          {trendPct >= 0 ? '▲' : '▼'} {Math.abs(trendPct)}% vs prev week
                        </span>
                      )}
                    </div>
                    <Btn onClick={loadClicks} disabled={analyticsLoading} variant="primary" style={{ fontSize:12, padding:'6px 14px' }}>
                      {analyticsLoading ? 'Refreshing...' : <><IconRefresh size={13} /> Refresh Data</>}
                    </Btn>
                  </div>

                  {/* KPI METRIC CARDS */}
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(160px, 1fr))', gap:14 }}>
                    {[
                      { label:'Total Events',    val:clicks.length,       note:'All recorded page visits',    Icon:IconBarChart },
                      { label:'Last 7 Days',     val:last7,               note:`${prev7} in previous 7 days`, Icon:IconBarChart },
                      { label:'Unique Paths',    val:pathsList.length,    note:'Distinct pages visited',      Icon:IconLink },
                      { label:'Traffic Sources', val:referrersList.length,note:'Distinct referrers',          Icon:IconGlobe },
                      { label:'Countries',       val:countriesList.length,note:'Visitor locations detected',  Icon:IconMapPin },
                      { label:'Device Types',    val:deviceList.length,   note:'Device categories seen',      Icon:IconBarChart },
                    ].map(({ label, val, note, Icon }) => (
                      <div key={label} className="sa-card" style={{ padding:'16px 20px', display:'flex', flexDirection:'column', gap:4 }}>
                        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                          <span style={{ fontSize:11, fontWeight:700, color:'#5A7A68', textTransform:'uppercase', letterSpacing:'0.06em' }}>{label}</span>
                          <span style={{ color:'#0D9488', display:'flex', alignItems:'center' }}><Icon /></span>
                        </div>
                        <div style={{ fontSize:22, fontWeight:800, color:'#0F2218', letterSpacing:'-0.03em' }}>{val}</div>
                        <div style={{ fontSize:11, color:'#5A7A68' }}>{note}</div>
                      </div>
                    ))}
                  </div>

                  {/* WEEKLY TREND BAR CHART */}
                  <div className="sa-card">
                    <div style={{ fontSize:13, fontWeight:800, color:'#0F2218', marginBottom:14, display:'flex', alignItems:'center', gap:8 }}>
                      <span>Traffic Trend — Last 7 Days</span>
                      <span style={{ fontSize:11, background:'#F0FDFA', color:'#0D9488', padding:'2px 8px', borderRadius:6, fontWeight:700, border:'1px solid #CCFBF1' }}>WEEKLY</span>
                    </div>
                    <div style={{ display:'flex', alignItems:'flex-end', gap:8, height:90 }}>
                      {weekDays.map(d => (
                        <div key={d.date} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
                          <div style={{ fontSize:10, fontWeight:700, color:'#0D9488', minHeight:14 }}>{d.count > 0 ? d.count : ''}</div>
                          <div
                            title={`${d.label}: ${d.count} visits`}
                            style={{
                              width:'100%', borderRadius:6,
                              background: d.date === todayStr
                                ? 'linear-gradient(180deg,#0D9488 0%,#14B8A6 100%)'
                                : 'linear-gradient(180deg,#6EE7B7 0%,#A7F3D0 100%)',
                              height: Math.max(4, Math.round((d.count / weekMax) * 56)),
                              transition:'height 0.3s ease',
                              boxShadow: d.date === todayStr ? '0 2px 8px rgba(13,148,136,0.4)' : 'none',
                            }}
                          />
                          <div style={{ fontSize:10, color:'#5A7A68', textAlign:'center', whiteSpace:'nowrap' }}>{d.label.split(' ')[0]}</div>
                          <div style={{ fontSize:9, color:'#5A7A68', textAlign:'center' }}>{d.label.split(' ')[1]}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* TOP ROW: PATHS & REFERRERS */}
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(340px, 1fr))', gap:16 }}>

                    <div className="sa-card">
                      <div style={{ fontSize:11, fontWeight:800, color:'#5A7A68', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:12, display:'flex', justifyContent:'space-between' }}>
                        <span>Top Visited Paths</span><span>CLICKS</span>
                      </div>
                      <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                        {pathsList.length === 0 ? (
                          <div style={{ padding:'20px 0', textAlign:'center', color:'#5A7A68', fontSize:12 }}>No path data recorded yet</div>
                        ) : pathsList.slice(0, 10).map((item, idx) => (
                          <div key={item.name} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', background:'#F0FBF4', padding:'8px 14px', borderRadius:10, border:'1px solid #D4EDDE', position:'relative', overflow:'hidden' }}>
                            <div style={{ position:'absolute', top:0, left:0, bottom:0, width:`${item.pct}%`, background:'rgba(13,148,136,0.08)', pointerEvents:'none' }} />
                            <span style={{ fontSize:12, fontFamily:'monospace', fontWeight:700, color:'#0F766E', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:'75%', zIndex:1 }}>
                              {idx + 1}. {item.name}
                            </span>
                            <span style={{ fontSize:12, fontWeight:800, color:'#0D9488', fontFamily:'monospace', background:'#FFFFFF', padding:'2px 8px', borderRadius:6, border:'1px solid #D4EDDE', zIndex:1 }}>
                              {item.count}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="sa-card">
                      <div style={{ fontSize:11, fontWeight:800, color:'#5A7A68', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:12, display:'flex', justifyContent:'space-between' }}>
                        <span>Traffic Referrers</span><span>VISITORS</span>
                      </div>
                      <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                        {referrersList.length === 0 ? (
                          <div style={{ padding:'20px 0', textAlign:'center', color:'#5A7A68', fontSize:12 }}>No referrer data yet</div>
                        ) : referrersList.slice(0, 10).map(item => (
                          <div key={item.name} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', background:'#F0FBF4', padding:'8px 14px', borderRadius:10, border:'1px solid #D4EDDE', position:'relative', overflow:'hidden' }}>
                            <div style={{ position:'absolute', top:0, left:0, bottom:0, width:`${item.pct}%`, background:'rgba(13,148,136,0.08)', pointerEvents:'none' }} />
                            <span style={{ fontSize:12, fontWeight:600, color:'#0F2218', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:'75%', zIndex:1 }}>
                              {item.name === 'direct' ? '🔗 Direct / Bookmark' : item.name}
                            </span>
                            <span style={{ fontSize:12, fontWeight:800, color:'#0D9488', fontFamily:'monospace', background:'#FFFFFF', padding:'2px 8px', borderRadius:6, border:'1px solid #D4EDDE', zIndex:1 }}>
                              {item.count}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>

                  {/* COUNTRIES, BROWSERS, OS, DEVICES */}
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))', gap:16 }}>

                    {[
                      { title:'Countries', data:countriesList, renderName: item => (
                        <span style={{ display:'flex', alignItems:'center', gap:8 }}>
                          <span style={{ fontSize:10, fontWeight:800, background:'#0D9488', color:'#fff', borderRadius:4, padding:'1px 5px', fontFamily:'monospace' }}>{getCountryCode(item.name)}</span>
                          <span>{getCountryFullName(item.name)}</span>
                        </span>
                      )},
                      { title:'Browsers', data:browsersList, renderName: item => item.name },
                      { title:'Operating Systems', data:osList, renderName: item => item.name },
                      { title:'Device Types', data:deviceList, renderName: item => (
                        <span>{item.name === 'Mobile' ? '📱 ' : item.name === 'Tablet' ? '📟 ' : '🖥️ '}{item.name}</span>
                      )},
                    ].map(({ title, data, renderName }) => (
                      <div key={title} className="sa-card">
                        <div style={{ fontSize:11, fontWeight:800, color:'#5A7A68', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:14, display:'flex', justifyContent:'space-between' }}>
                          <span>{title}</span><span>SHARE</span>
                        </div>
                        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                          {data.length === 0 ? (
                            <div style={{ padding:'20px 0', textAlign:'center', color:'#5A7A68', fontSize:12 }}>No data yet</div>
                          ) : data.slice(0, 8).map(item => (
                            <div key={item.name} style={{ position:'relative', overflow:'hidden', background:'#F0FBF4', borderRadius:10, padding:'8px 14px', display:'flex', justifyContent:'space-between', alignItems:'center', border:'1px solid #D4EDDE' }}>
                              <div style={{ position:'absolute', top:0, left:0, bottom:0, width:`${item.pct}%`, background:'rgba(13,148,136,0.12)', pointerEvents:'none' }} />
                              <span style={{ fontSize:12, fontWeight:700, color:'#0F2218', zIndex:1 }}>{renderName(item)}</span>
                              <span style={{ fontSize:12, fontWeight:800, color:'#0D9488', fontFamily:'monospace', zIndex:1 }}>{item.pct}%</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                  </div>

                  {/* TODAY HOURLY HEATMAP */}
                  <div className="sa-card">
                    <div style={{ fontSize:13, fontWeight:800, color:'#0F2218', marginBottom:14 }}>
                      Hourly Traffic — Today &nbsp;
                      <span style={{ fontSize:12, fontWeight:600, color:'#0D9488' }}>
                        ({clicks.filter(c => (c.created_at||'').startsWith(todayStr)).length} visits today)
                      </span>
                    </div>
                    <div style={{ display:'flex', alignItems:'flex-end', gap:3, height:60, overflowX:'auto', paddingBottom:4 }}>
                      {hourBuckets.map(b => (
                        <div key={b.hour} style={{ flex:'0 0 auto', width:26, display:'flex', flexDirection:'column', alignItems:'center', gap:2 }}>
                          <div
                            title={`${String(b.hour).padStart(2,'0')}:00 — ${b.count} visits`}
                            style={{
                              width:'100%', borderRadius:4,
                              background: b.count > 0 ? `rgba(13,148,136,${0.2 + 0.8*(b.count/hourMax)})` : '#E8F5E9',
                              height: Math.max(3, Math.round((b.count/hourMax)*40)),
                              transition:'height 0.3s',
                            }}
                          />
                          <div style={{ fontSize:7, color:'#5A7A68', textAlign:'center' }}>{b.hour}h</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* SEQUENTIAL RECENT TRAFFIC LOG */}
                  <div className="sa-card">
                    <div style={{ fontSize:14, fontWeight:800, color:'#0F2218', marginBottom:14, display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
                      <span>Recent Traffic Activity Log</span>
                      <span style={{ fontSize:11, background:'#F0FDFA', color:'#0D9488', padding:'2px 8px', borderRadius:6, fontWeight:700, border:'1px solid #CCFBF1' }}>SEQUENTIAL</span>
                      <span style={{ fontSize:11, color:'#5A7A68' }}>Newest first · {clicks.length} total recorded</span>
                    </div>
                    {analyticsLoading ? (
                      <div style={{ padding:30, textAlign:'center', color:'#5A7A68', fontSize:12 }}>Loading recent events...</div>
                    ) : clicks.length === 0 ? (
                      <div style={{ padding:30, textAlign:'center', color:'#5A7A68', fontSize:12 }}>No click events recorded yet.</div>
                    ) : (
                      <div className="sa-table-wrap">
                        <table className="sa-table">
                          <thead>
                            <tr>
                              <th className="sa-th" style={{ width:36 }}>#</th>
                              <th className="sa-th">Target Path</th>
                              <th className="sa-th">Referrer</th>
                              <th className="sa-th">Browser / OS</th>
                              <th className="sa-th">Device</th>
                              <th className="sa-th">Location</th>
                              <th className="sa-th" style={{ textAlign:'right' }}>Time</th>
                            </tr>
                          </thead>
                          <tbody>
                            {clicks.slice(0, 50).map((c, idx) => (
                              <tr key={c.id} style={{ transition:'background 0.15s' }}>
                                <td className="sa-td" style={{ fontSize:10, color:'#9CA3AF', fontFamily:'monospace' }}>{idx + 1}</td>
                                <td className="sa-td" style={{ fontFamily:'monospace', fontSize:12, color:'#0D9488', fontWeight:700 }}>
                                  {getCleanPath(c.url)}
                                </td>
                                <td className="sa-td" style={{ fontSize:12, fontWeight:600, color:'#1E4433' }}>
                                  {formatReferrerHost(c.referrer)}
                                </td>
                                <td className="sa-td" style={{ fontSize:12, color:'#5A7A68' }}>
                                  {getDetailedBrowserName(c.user_agent)} ({getOSName(c.user_agent)})
                                </td>
                                <td className="sa-td" style={{ fontSize:12, color:'#5A7A68' }}>
                                  {getDeviceCategory(c.user_agent)}
                                </td>
                                <td className="sa-td" style={{ fontSize:12, fontWeight:700, color:'#0F2218' }}>
                                  <span style={{ display:'inline-flex', alignItems:'center', gap:6 }}>
                                    <span style={{ fontSize:10, fontWeight:800, background:'#0D9488', color:'#fff', borderRadius:4, padding:'1px 5px', fontFamily:'monospace', letterSpacing:'0.05em' }}>{getCountryCode(c.country)}</span>
                                    <span>{getCountryFullName(c.country)}</span>
                                  </span>
                                </td>
                                <td className="sa-td" style={{ fontSize:11, color:'#5A7A68', textAlign:'right', fontFamily:'monospace' }}>
                                  {timeAgo(c.created_at)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {clicks.length > 50 && (
                          <div style={{ padding:'10px 16px', textAlign:'center', fontSize:12, color:'#5A7A68', borderTop:'1px solid #D4EDDE' }}>
                            Showing 50 of {clicks.length} sequential events. All {clicks.length} are included in stats above.
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                </div>
              )
            })()}

            {/* ── DATABASE & ROOTS MAINTENANCE ── */}
            {section === 'maintenance' && (() => {
              // Current team resolution
              const currentTeam = teams.find(t => t.id === selectedDbTeamId) || activeTeams[0] || teams[0] || null
              const currentSub = currentTeam ? getSubForTeam(currentTeam.id) : null
              const subBadge = getSubBadge(currentSub)

              // Athletes for selected team
              const teamAthletes = currentTeam 
                ? athletes.filter(a => a.team_id === currentTeam.id || (currentTeam.name && a.club?.toLowerCase() === currentTeam.name.toLowerCase()))
                : []

              const withPhoneCount = teamAthletes.filter(a => !!a.phone).length
              const missingPhoneCount = teamAthletes.length - withPhoneCount

              const filteredAthletes = teamAthletes.filter(a => {
                if (athletePhoneFilter === 'with_phone' && !a.phone) return false
                if (athletePhoneFilter === 'missing_phone' && a.phone) return false
                if (!dbTeamSearch.trim()) return true
                const q = dbTeamSearch.toLowerCase()
                return a.name?.toLowerCase().includes(q) || a.position?.toLowerCase().includes(q) || String(a.back_number || '').includes(q) || a.phone?.includes(q)
              })

              // Staff / User accounts for selected team
              const teamStaff = currentTeam
                ? profiles.filter(p => p.team_id === currentTeam.id || (currentTeam.name && p.club_name?.toLowerCase() === currentTeam.name.toLowerCase()))
                : []

              // Contracts & Injuries for selected team
              const teamContracts = currentTeam
                ? contracts.filter(c => c.team_id === currentTeam.id || teamAthletes.some(a => a.id === c.athlete_id))
                : []
              const teamInjuries = currentTeam
                ? injuries.filter(inj => inj.team_id === currentTeam.id || teamAthletes.some(a => a.id === inj.athlete_id))
                : []

              // Global Orphan Records (roots disconnected)
              const orphanAthletes = athletes.filter(a => !a.team_id || !teams.some(t => t.id === a.team_id))
              const orphanProfiles = profiles.filter(p => p.role !== 'superadmin' && (!p.team_id || !teams.some(t => t.id === p.team_id)))
              const totalOrphans = orphanAthletes.length + orphanProfiles.length

              // Raw DB filter
              const filteredDbRows = filterRawTeamId === 'all'
                ? dbRows
                : dbRows.filter(r => r.team_id === filterRawTeamId || (dbTable === 'teams' && r.id === filterRawTeamId))

              return (
                <div style={{ display:'flex', flexDirection:'column', gap:20 }}>

                  {/* Mode Bar */}
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:10, flexWrap:'wrap', background:'#fff', border:'1px solid #e2e8f0', borderRadius:14, padding:'8px 12px', boxShadow:'0 1px 3px rgba(0,0,0,0.03)' }}>
                    <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                      <button
                        onClick={() => setDbViewMode('team')}
                        style={{
                          background: dbViewMode==='team' ? '#0d9488' : '#f8fafc',
                          color: dbViewMode==='team' ? '#fff' : '#475569',
                          border: dbViewMode==='team' ? '1px solid #0d9488' : '1px solid #e2e8f0',
                          borderRadius: 8, padding: '7px 14px', fontSize: 12, fontWeight: 700,
                          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, transition: 'all 0.15s'
                        }}>
                        <IconDatabase size={14} />
                        <span>Team Database Hub</span>
                        <span style={{ fontSize:10, background: dbViewMode==='team'?'rgba(255,255,255,0.25)':'#e2e8f0', color: dbViewMode==='team'?'#fff':'#475569', borderRadius:99, padding:'1px 6px' }}>{teams.length}</span>
                      </button>

                      <button
                        onClick={() => setDbViewMode('orphans')}
                        style={{
                          background: dbViewMode==='orphans' ? '#e11d48' : '#f8fafc',
                          color: dbViewMode==='orphans' ? '#fff' : (totalOrphans > 0 ? '#e11d48' : '#475569'),
                          border: dbViewMode==='orphans' ? '1px solid #e11d48' : (totalOrphans > 0 ? '1px solid #fecdd3' : '1px solid #e2e8f0'),
                          borderRadius: 8, padding: '7px 14px', fontSize: 12, fontWeight: 700,
                          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, transition: 'all 0.15s'
                        }}>
                        <IconAlertTriangle size={14} />
                        <span>Unassigned &amp; Orphan Roots</span>
                        {totalOrphans > 0 && (
                          <span style={{ fontSize:10, background: dbViewMode==='orphans'?'rgba(255,255,255,0.25)':'#ffe4e6', color: dbViewMode==='orphans'?'#fff':'#e11d48', borderRadius:99, padding:'1px 6px', fontWeight:800 }}>
                            {totalOrphans}
                          </span>
                        )}
                      </button>

                      <button
                        onClick={() => setDbViewMode('raw')}
                        style={{
                          background: dbViewMode==='raw' ? '#0f172a' : '#f8fafc',
                          color: dbViewMode==='raw' ? '#fff' : '#475569',
                          border: dbViewMode==='raw' ? '1px solid #0f172a' : '1px solid #e2e8f0',
                          borderRadius: 8, padding: '7px 14px', fontSize: 12, fontWeight: 700,
                          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, transition: 'all 0.15s'
                        }}>
                        <IconTable size={14} />
                        <span>Raw Table Inspector</span>
                      </button>

                      <button
                        onClick={() => setDbViewMode('cleanup')}
                        style={{
                          background: dbViewMode==='cleanup' ? '#fff1f2' : '#f8fafc',
                          color: dbViewMode==='cleanup' ? '#e11d48' : '#64748b',
                          border: dbViewMode==='cleanup' ? '1px solid #fecdd3' : '1px solid #e2e8f0',
                          borderRadius: 8, padding: '7px 14px', fontSize: 12, fontWeight: 700,
                          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, transition: 'all 0.15s'
                        }}>
                        <IconSettings size={14} />
                        <span>System Maintenance &amp; Tools</span>
                      </button>
                    </div>

                    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <Btn onClick={() => { loadProfiles(); loadTeams(); if(dbViewMode==='raw') loadTable(dbTable) }} style={{ padding:'6px 12px', fontSize:11 }}>
                        <><IconRefresh size={13} /> Sync All Roots</>
                      </Btn>
                    </div>
                  </div>

                  {/* ── MODE 1: TEAM DATABASE HUB ── */}
                  {dbViewMode === 'team' && (
                    <div style={{ display:'flex', flexDirection:'column', gap:18 }}>

                      {/* Team Selector Row */}
                      <div>
                        <div style={{ fontSize:11, fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:8, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                          <span>Select Team to Inspect Connected Database &amp; Roots</span>
                          <span style={{ color:'#0d9488', fontWeight:700 }}>{teams.length} clubs loaded</span>
                        </div>

                        <div style={{ display:'flex', gap:10, overflowX:'auto', paddingBottom:6, scrollbarWidth:'thin' }}>
                          {teams.map(t => {
                            const isSelected = (currentTeam?.id === t.id)
                            const tAthletes = athletes.filter(a => a.team_id === t.id || (t.name && a.club?.toLowerCase() === t.name.toLowerCase()))
                            const tStaff = profiles.filter(p => p.team_id === t.id || (t.name && p.club_name?.toLowerCase() === t.name.toLowerCase()))
                            const tSub = getSubForTeam(t.id)
                            const tBadge = getSubBadge(tSub)

                            return (
                              <div
                                key={t.id}
                                onClick={() => setSelectedDbTeamId(t.id)}
                                style={{
                                  flex: '0 0 240px',
                                  background: isSelected ? '#F0FDFA' : '#fff',
                                  border: isSelected ? '2px solid #0D9488' : '1px solid #e2e8f0',
                                  borderRadius: 12,
                                  padding: '12px 14px',
                                  cursor: 'pointer',
                                  boxShadow: isSelected ? '0 4px 14px rgba(13,148,136,0.15)' : '0 1px 3px rgba(0,0,0,0.03)',
                                  transition: 'all 0.15s',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 12,
                                }}
                                onMouseEnter={e => { if(!isSelected) e.currentTarget.style.borderColor = '#99F6E4' }}
                                onMouseLeave={e => { if(!isSelected) e.currentTarget.style.borderColor = '#e2e8f0' }}
                              >
                                <ClubLogoImg url={t.logo_url} name={t.name} size={42} />
                                <div style={{ minWidth:0, flex:1 }}>
                                  <div style={{ fontWeight:800, fontSize:13, color: isSelected ? '#0f766e' : '#0f172a', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                                    {t.name}
                                  </div>
                                  <div style={{ display:'flex', alignItems:'center', gap:6, marginTop:3 }}>
                                    <span style={{ fontSize:10, color:'#0d9488', fontWeight:700, display:'inline-flex', alignItems:'center', gap:3 }}>
                                      <IconUser size={11} /> {tAthletes.length}
                                    </span>
                                    <span style={{ fontSize:10, color:'#64748b', fontWeight:600, display:'inline-flex', alignItems:'center', gap:3 }}>
                                      <IconUsers size={11} /> {tStaff.length}
                                    </span>
                                    <span style={{ fontSize:9, background:tBadge.bg, color:tBadge.color, borderRadius:4, padding:'1px 5px', fontWeight:700 }}>
                                      {tBadge.plan}
                                    </span>
                                  </div>
                                </div>
                                {isSelected && (
                                  <div style={{ width:8, height:8, borderRadius:'50%', background:'#0d9488', flexShrink:0 }} />
                                )}
                              </div>
                            )
                          })}
                        </div>
                      </div>

                      {/* Selected Team Content */}
                      {currentTeam ? (
                        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
                          {/* Team Master Header Card */}
                          <div className="sa-card" style={{ background:'linear-gradient(180deg, #FFFFFF, #F8FAFC)', border:'1.5px solid #CCFBF1' }}>
                            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:16, borderBottom:'1px solid #f1f5f9', paddingBottom:16 }}>
                              <div style={{ display:'flex', alignItems:'center', gap:14 }}>
                                <ClubLogoImg url={currentTeam.logo_url} name={currentTeam.name} size={56} />
                                <div>
                                  <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
                                    <h1 style={{ fontSize:20, fontWeight:900, color:'#0f172a', margin:0 }}>
                                      {currentTeam.name}
                                    </h1>
                                    <span style={{ fontSize:11, fontWeight:800, background:'#0F766E15', color:'#0F766E', padding:'2px 8px', borderRadius:6, border:'1px solid #0F766E30' }}>
                                      {currentTeam.short_name || 'CLUB'}
                                    </span>
                                    <span style={{ display:'inline-flex', alignItems:'center', gap:4, fontSize:10, fontWeight:700, background:'#d1fae5', color:'#059669', padding:'2px 8px', borderRadius:99 }}>
                                      <IconShieldCheck size={12} color="#059669" /> Verified Club Roots
                                    </span>
                                  </div>

                                  <div style={{ display:'flex', alignItems:'center', gap:10, marginTop:6, flexWrap:'wrap' }}>
                                    <span style={{ fontSize:11, color:'#64748b', fontFamily:'monospace', background:'#f1f5f9', padding:'2px 8px', borderRadius:6, display:'inline-flex', alignItems:'center', gap:6 }}>
                                      <span>UUID:</span>
                                      <span style={{ fontWeight:700, color:'#0f172a' }}>{currentTeam.id}</span>
                                      <button
                                        onClick={() => { navigator.clipboard.writeText(currentTeam.id); showToast('Copied Team UUID!') }}
                                        style={{ background:'none', border:'none', cursor:'pointer', color:'#0d9488', fontSize:11, padding:0, fontWeight:700, display:'inline-flex', alignItems:'center', gap:2 }}
                                        title="Copy Team ID">
                                        <IconCopy size={11} /> Copy
                                      </button>
                                    </span>
                                    <span style={{ fontSize:11, color:'#64748b' }}>
                                      Added: {new Date(currentTeam.created_at || Date.now()).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' })}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Quick Team Roots Actions */}
                              <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
                                <Btn onClick={() => openSubModal(currentTeam)} style={{ fontSize:11, background:'#F0FDFA', color:'#0D9488', border:'1px solid #99F6E4' }}>
                                  <IconCreditCard size={13} /> Edit Subscription
                                </Btn>
                                <Btn onClick={() => openLogoModal(currentTeam)} style={{ fontSize:11 }}>
                                  <IconCamera size={13} /> Update Logo
                                </Btn>
                                <Btn onClick={() => handleQuickUnlimited(currentTeam.id, currentTeam.name)} style={{ fontSize:11, background:'#FEF3C7', color:'#92400E', border:'1px solid #F59E0B' }}>
                                  <IconCrown size={13} /> Grant VIP
                                </Btn>
                                <Btn onClick={() => deleteTeamDirect(currentTeam.id, currentTeam.name)} variant="danger" style={{ fontSize:11 }}>
                                  <IconTrash size={13} /> Wipe Team &amp; Roots
                                </Btn>
                              </div>
                            </div>

                            {/* 5 Connected Database Metrics */}
                            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(160px, 1fr))', gap:12, marginTop:14 }}>
                              <div style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:10, padding:'12px 16px' }}>
                                <div style={{ fontSize:10, fontWeight:700, color:'#64748b', textTransform:'uppercase', display:'flex', alignItems:'center', gap:5 }}><IconUser size={12} /> Athletes Database</div>
                                <div style={{ fontSize:22, fontWeight:900, color:'#0f172a', marginTop:2 }}>{teamAthletes.length}</div>
                                <div style={{ fontSize:11, color:'#0d9488', fontWeight:600 }}>Active registered players</div>
                              </div>

                              <div style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:10, padding:'12px 16px' }}>
                                <div style={{ fontSize:10, fontWeight:700, color:'#64748b', textTransform:'uppercase', display:'flex', alignItems:'center', gap:5 }}><IconUsers size={12} /> Staff &amp; Admins</div>
                                <div style={{ fontSize:22, fontWeight:900, color:'#0f172a', marginTop:2 }}>{teamStaff.length}</div>
                                <div style={{ fontSize:11, color:'#2563eb', fontWeight:600 }}>Authorized accounts</div>
                              </div>

                              <div style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:10, padding:'12px 16px' }}>
                                <div style={{ fontSize:10, fontWeight:700, color:'#64748b', textTransform:'uppercase', display:'flex', alignItems:'center', gap:5 }}><IconCreditCard size={12} /> Subscription Status</div>
                                <div style={{ fontSize:16, fontWeight:900, color:subBadge.color, marginTop:4 }}>{subBadge.plan}</div>
                                <div style={{ fontSize:11, color:'#64748b' }}>{subBadge.end !== '—' ? `Ends ${subBadge.end}` : 'Unlimited access'}</div>
                              </div>

                              <div style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:10, padding:'12px 16px' }}>
                                <div style={{ fontSize:10, fontWeight:700, color:'#64748b', textTransform:'uppercase', display:'flex', alignItems:'center', gap:5 }}><IconFileText size={12} /> Contracts &amp; Medical</div>
                                <div style={{ fontSize:22, fontWeight:900, color:'#0f172a', marginTop:2 }}>
                                  {teamContracts.length} <span style={{ fontSize:12, fontWeight:500, color:'#64748b' }}>ctrs</span> · {teamInjuries.length} <span style={{ fontSize:12, fontWeight:500, color:'#64748b' }}>inj</span>
                                </div>
                                <div style={{ fontSize:11, color: teamInjuries.length > 0 ? '#e11d48' : '#059669', fontWeight:600 }}>
                                  {teamInjuries.length > 0 ? `${teamInjuries.length} medical logs` : 'Squad healthy'}
                                </div>
                              </div>

                              <div style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:10, padding:'12px 16px' }}>
                                <div style={{ fontSize:10, fontWeight:700, color:'#64748b', textTransform:'uppercase', display:'flex', alignItems:'center', gap:5 }}>
                                  <IconMessageSquare size={12} /> SMS Gateway
                                </div>
                                <div style={{ fontSize:15, fontWeight:900, color: (currentTeam?.name?.toLowerCase().includes('young apostle') || currentTeam?.short_name === 'YAFC') ? '#059669' : '#2563eb', marginTop:4 }}>
                                  {(currentTeam?.name?.toLowerCase().includes('young apostle') || currentTeam?.short_name === 'YAFC') ? 'YAFC Dedicated' : 'ApexTrack Master'}
                                </div>
                                <div style={{ fontSize:11, color:'#64748b', display:'flex', alignItems:'center', gap:4, marginTop:2 }}>
                                  <span style={{ width:7, height:7, borderRadius:'50%', background:'#10b981', display:'inline-block' }} />
                                  <span>Live Delivery Active</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Connected Database Sub-Tabs */}
                          <div className="sa-card" style={{ padding:0, overflow:'hidden' }}>
                            {/* Sub-tab Navigation */}
                            <div style={{ display:'flex', borderBottom:'1px solid #e2e8f0', background:'#f8fafc', padding:'6px 12px', gap:6, flexWrap:'wrap' }}>
                              {[
                                { id:'athletes', label:`Athletes Database (${teamAthletes.length})` },
                                { id:'staff', label:`Staff & Admin Database (${teamStaff.length})` },
                                { id:'subscription', label:`Subscription & Quotas` },
                                { id:'records', label:`Contracts & Injuries (${teamContracts.length + teamInjuries.length})` },
                                { id:'backup', label:`Backup & Recovery Hub` },
                              ].map(tab => (
                                <button
                                  key={tab.id}
                                  onClick={() => setDbTeamSubTab(tab.id)}
                                  style={{
                                    background: dbTeamSubTab===tab.id ? '#fff' : 'transparent',
                                    color: dbTeamSubTab===tab.id ? '#0d9488' : '#64748b',
                                    border: dbTeamSubTab===tab.id ? '1px solid #e2e8f0' : '1px solid transparent',
                                    borderBottom: dbTeamSubTab===tab.id ? '2px solid #0d9488' : '1px solid transparent',
                                    borderRadius: '8px 8px 0 0',
                                    padding: '8px 16px',
                                    fontSize: 12,
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    transition: 'all 0.15s',
                                  }}>
                                  <span style={{ display:'inline-flex', alignItems:'center', gap:6 }}>{tab.icon} {tab.label}</span>
                                </button>
                              ))}
                            </div>

                            {/* SUB-TAB 1: ATHLETES */}
                            {dbTeamSubTab === 'athletes' && (
                              <div style={{ padding:18 }}>
                                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14, flexWrap:'wrap', gap:10 }}>
                                  <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap' }}>
                                    <div style={{ position:'relative', minWidth:260 }}>
                                      <input
                                        className="sa-custom-input"
                                        placeholder="Search athletes in this club by name, position, jersey #…"
                                        value={dbTeamSearch}
                                        onChange={e => setDbTeamSearch(e.target.value)}
                                        style={{ paddingLeft:32, fontSize:12 }}
                                      />
                                      <span style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'#94a3b8', display:'flex', alignItems:'center' }}><IconSearch size={14} /></span>
                                    </div>

                                    {/* Phone Filter Toggle Pills */}
                                    <div style={{ display:'flex', gap:6, alignItems:'center', flexWrap:'wrap' }}>
                                      {[
                                        { id: 'all', label: `All (${teamAthletes.length})` },
                                        { id: 'with_phone', label: `With Phone (${withPhoneCount})`, color: '#059669', bg: '#D1FAE5' },
                                        { id: 'missing_phone', label: `Missing Phone (${missingPhoneCount})`, color: '#DC2626', bg: '#FEE2E2' },
                                      ].map(filter => (
                                        <button
                                          key={filter.id}
                                          type="button"
                                          onClick={() => setAthletePhoneFilter(filter.id)}
                                          style={{
                                            padding: '4px 10px',
                                            borderRadius: 20,
                                            fontSize: 11,
                                            fontWeight: 700,
                                            cursor: 'pointer',
                                            border: athletePhoneFilter === filter.id ? `1.5px solid ${filter.color || '#0d9488'}` : '1px solid #e2e8f0',
                                            background: athletePhoneFilter === filter.id ? (filter.bg || '#F0FDFA') : '#fff',
                                            color: athletePhoneFilter === filter.id ? (filter.color || '#0F766E') : '#64748B',
                                            transition: 'all 0.15s',
                                          }}>
                                          {filter.label}
                                        </button>
                                      ))}
                                    </div>
                                  </div>

                                  <span style={{ fontSize:12, color:'#64748b', fontWeight:600 }}>
                                    Showing {filteredAthletes.length} of {teamAthletes.length} athletes
                                  </span>
                                </div>

                                {filteredAthletes.length === 0 ? (
                                  <div style={{ padding:40, textAlign:'center', color:'#94a3b8', fontSize:13 }}>
                                    {teamAthletes.length === 0 
                                      ? `No athletes have been registered for ${currentTeam.name} yet.`
                                      : 'No athletes match your search.'}
                                  </div>
                                ) : (
                                  <div className="sa-table-wrap">
                                    <table className="sa-table">
                                      <thead>
                                        <tr>
                                          <th className="sa-th">Athlete Name</th>
                                          <th className="sa-th">Position</th>
                                          <th className="sa-th">Age</th>
                                          <th className="sa-th">Status</th>
                                          <th className="sa-th">Contact / Phone</th>
                                          <th className="sa-th">Registered</th>
                                          <th className="sa-th" style={{ textAlign:'right' }}>Actions</th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {filteredAthletes.map(a => (
                                          <tr key={a.id} style={{ transition:'background 0.15s' }}>
                                            <td className="sa-td">
                                              <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                                                {a.photo_url ? (
                                                  <img src={a.photo_url} alt={a.name} style={{ width:32, height:32, borderRadius:'50%', objectFit:'cover', border:'1px solid #e2e8f0' }} onError={e => e.target.style.display='none'} />
                                                ) : (
                                                  <Avatar name={a.name} size={32} />
                                                )}
                                                <div>
                                                  <div style={{ fontWeight:700, fontSize:13, color:'#0f172a' }}>{a.name}</div>
                                                  <div style={{ fontSize:10, color:'#94a3b8', fontFamily:'monospace' }}>{a.id.slice(0, 8)}…</div>
                                                </div>
                                                {a.back_number && (
                                                  <span style={{ fontSize:10, fontWeight:800, background:'#f1f5f9', color:'#475569', borderRadius:4, padding:'1px 5px' }}>
                                                    #{a.back_number}
                                                  </span>
                                                )}
                                              </div>
                                            </td>
                                            <td className="sa-td">
                                              <PositionBadge pos={a.position} />
                                            </td>
                                            <td className="sa-td" style={{ fontSize:12, color:'#334155' }}>
                                              {a.age ? `${a.age} yrs` : '—'}
                                            </td>
                                            <td className="sa-td">
                                              <span style={{
                                                display:'inline-block',
                                                padding:'2px 8px',
                                                borderRadius:99,
                                                fontSize:10,
                                                fontWeight:700,
                                                background: a.status==='Injured' ? '#FEE2E2' : a.status==='Suspended' ? '#FEF3C7' : '#D1FAE5',
                                                color: a.status==='Injured' ? '#DC2626' : a.status==='Suspended' ? '#D97706' : '#059669',
                                              }}>
                                                {a.status || 'Active'}
                                              </span>
                                            </td>
                                            <td className="sa-td" style={{ fontSize:12, fontFamily:'monospace' }}>
                                              {a.phone ? (
                                                <span style={{ color:'#0f172a', fontWeight:600 }}>{a.phone}</span>
                                              ) : (
                                                <span style={{
                                                  display:'inline-flex',
                                                  alignItems:'center',
                                                  gap:4,
                                                  background:'#FEE2E2',
                                                  color:'#DC2626',
                                                  borderRadius:4,
                                                  padding:'2px 6px',
                                                  fontSize:10,
                                                  fontWeight:700
                                                }}>
                                                  No Phone
                                                </span>
                                              )}
                                            </td>
                                            <td className="sa-td" style={{ fontSize:11, color:'#64748b' }}>
                                              {a.created_at ? new Date(a.created_at).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' }) : '—'}
                                            </td>
                                            <td className="sa-td" style={{ textAlign:'right' }}>
                                              <div style={{ display:'inline-flex', gap:6 }}>
                                                <Btn
                                                  onClick={() => {
                                                    setReassignTarget({ type:'athlete', id:a.id, name:a.name, currentTeamId:currentTeam.id })
                                                    setTargetReassignTeamId('')
                                                    setReassignModal(true)
                                                  }}
                                                  style={{ fontSize:10, padding:'3px 8px' }}>
                                                  <IconArrowRight size={11} /> Move Club
                                                </Btn>
                                                <Btn
                                                  variant="danger"
                                                  onClick={() => handleDeleteAthleteDirect(a.id, a.name)}
                                                  style={{ fontSize:10, padding:'3px 8px' }}
                                                  disabled={acting}>
                                                  Delete
                                                </Btn>
                                              </div>
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* SUB-TAB 2: STAFF & ACCOUNTS */}
                            {dbTeamSubTab === 'staff' && (
                              <div style={{ padding:18 }}>
                                {teamStaff.length === 0 ? (
                                  <div style={{ padding:40, textAlign:'center', color:'#94a3b8', fontSize:13 }}>
                                    No user accounts or staff are linked to {currentTeam.name}.
                                  </div>
                                ) : (
                                  <div className="sa-table-wrap">
                                    <table className="sa-table">
                                      <thead>
                                        <tr>
                                          <th className="sa-th">Staff Member</th>
                                          <th className="sa-th">Email</th>
                                          <th className="sa-th">Assigned Role</th>
                                          <th className="sa-th">Status</th>
                                          <th className="sa-th">Access</th>
                                          <th className="sa-th" style={{ textAlign:'right' }}>Actions</th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {teamStaff.map(p => (
                                          <tr key={p.id} style={{ transition:'background 0.15s' }}>
                                            <td className="sa-td">
                                              <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                                                <Avatar name={p.full_name} size={32} />
                                                <div>
                                                  <div style={{ fontWeight:700, fontSize:13, color:'#0f172a' }}>{p.full_name || '—'}</div>
                                                  <div style={{ fontSize:10, color:'#94a3b8', fontFamily:'monospace' }}>{p.id.slice(0, 8)}…</div>
                                                </div>
                                              </div>
                                            </td>
                                            <td className="sa-td" style={{ fontSize:12, color:'#334155', fontFamily:'monospace' }}>
                                              {p.email}
                                            </td>
                                            <td className="sa-td">
                                              <RoleBadge role={p.role || 'admin'} />
                                            </td>
                                            <td className="sa-td">
                                              <Pill status={p.registration_status || 'pending'} />
                                            </td>
                                            <td className="sa-td">
                                              <Btn onClick={() => toggleActive(p)} variant={p.is_active?'success':'danger'} style={{ fontSize:10, padding:'3px 8px' }}>
                                                {p.is_active ? 'Active' : 'Blocked'}
                                              </Btn>
                                            </td>
                                            <td className="sa-td" style={{ textAlign:'right' }}>
                                              <div style={{ display:'inline-flex', gap:6 }}>
                                                <Btn
                                                  onClick={() => {
                                                    setReassignTarget({ type:'profile', id:p.id, name:p.full_name||p.email, currentTeamId:currentTeam.id })
                                                    setTargetReassignTeamId('')
                                                    setReassignModal(true)
                                                  }}
                                                  style={{ fontSize:10, padding:'3px 8px' }}>
                                                  <IconArrowRight size={11} /> Move Club
                                                </Btn>
                                                <Btn
                                                  variant="danger"
                                                  onClick={() => deleteUserDirect(p.id, p.full_name || p.email)}
                                                  style={{ fontSize:10, padding:'3px 8px' }}
                                                  disabled={acting}>
                                                  Delete
                                                </Btn>
                                              </div>
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* SUB-TAB 3: SUBSCRIPTION & QUOTAS */}
                            {dbTeamSubTab === 'subscription' && (
                              <div style={{ padding:22, display:'flex', flexDirection:'column', gap:18 }}>
                                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(260px, 1fr))', gap:16 }}>
                                  <div style={{ background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:12, padding:18 }}>
                                    <div style={{ fontSize:11, fontWeight:700, color:'#64748b', textTransform:'uppercase' }}>Current Plan Tier</div>
                                    <div style={{ display:'flex', alignItems:'center', gap:10, marginTop:6 }}>
                                      <span style={{ fontSize:22, fontWeight:900, color:'#0f172a' }}>{subBadge.plan}</span>
                                      <span style={{ background:subBadge.bg, color:subBadge.color, fontSize:11, fontWeight:800, borderRadius:99, padding:'2px 10px' }}>
                                        {subBadge.label}
                                      </span>
                                    </div>
                                    <div style={{ fontSize:12, color:'#64748b', marginTop:8 }}>
                                      Expiry: <strong style={{ color:'#0f172a' }}>{subBadge.end}</strong> {subBadge.days !== null ? `(${subBadge.days} days remaining)` : ''}
                                    </div>
                                    <div style={{ marginTop:14, display:'flex', gap:8, flexWrap:'wrap' }}>
                                      <Btn onClick={() => openSubModal(currentTeam)} style={{ fontSize:11, background:'#0d9488', color:'#fff', border:'none' }}>
                                        <IconCreditCard size={13} /> Modify Plan Limits
                                      </Btn>
                                      <Btn onClick={() => handleQuickUnlimited(currentTeam.id, currentTeam.name)} style={{ fontSize:11, background:'#FEF3C7', color:'#92400E', border:'1px solid #F59E0B' }}>
                                        <IconCrown size={13} /> Grant Unlimited VIP
                                      </Btn>
                                    </div>
                                  </div>

                                  <div style={{ background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:12, padding:18, display:'flex', flexDirection:'column', gap:14 }}>
                                    <div>
                                      <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, fontWeight:700, color:'#0f172a', marginBottom:4 }}>
                                        <span>Athlete Capacity Usage</span>
                                        <span>{teamAthletes.length} / {currentSub?.athlete_limit >= 999 ? 'Unlimited' : (currentSub?.athlete_limit || 999)}</span>
                                      </div>
                                      <div style={{ height:8, borderRadius:99, background:'#e2e8f0', overflow:'hidden' }}>
                                        <div style={{
                                          height:'100%',
                                          width: `${Math.min(100, Math.round((teamAthletes.length / (currentSub?.athlete_limit || 999)) * 100))}%`,
                                          background: '#0d9488',
                                          borderRadius: 99
                                        }} />
                                      </div>
                                    </div>

                                    <div>
                                      <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, fontWeight:700, color:'#0f172a', marginBottom:4 }}>
                                        <span>Staff Seats Usage</span>
                                        <span>{teamStaff.length} / {currentSub?.staff_limit >= 99 ? 'Unlimited' : (currentSub?.staff_limit || 99)}</span>
                                      </div>
                                      <div style={{ height:8, borderRadius:99, background:'#e2e8f0', overflow:'hidden' }}>
                                        <div style={{
                                          height:'100%',
                                          width: `${Math.min(100, Math.round((teamStaff.length / (currentSub?.staff_limit || 99)) * 100))}%`,
                                          background: '#2563eb',
                                          borderRadius: 99
                                        }} />
                                      </div>
                                    </div>

                                    {currentSub?.notes && (
                                      <div style={{ fontSize:11, color:'#64748b', background:'#fff', padding:'8px 12px', borderRadius:8, border:'1px solid #e2e8f0' }}>
                                        <strong>Admin Notes:</strong> {currentSub.notes}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* SUB-TAB 4: CONTRACTS & INJURIES */}
                            {dbTeamSubTab === 'records' && (
                              <div style={{ padding:20, display:'flex', flexDirection:'column', gap:20 }}>
                                <div>
                                  <h3 style={{ fontSize:14, fontWeight:800, color:'#0f172a', marginBottom:10 }}>Contracts Log ({teamContracts.length})</h3>
                                  {teamContracts.length === 0 ? (
                                    <div style={{ padding:20, textAlign:'center', color:'#94a3b8', fontSize:12, background:'#f8fafc', borderRadius:8 }}>
                                      No contracts on file for this team.
                                    </div>
                                  ) : (
                                    <div className="sa-table-wrap">
                                      <table className="sa-table">
                                        <thead>
                                          <tr>
                                            <th className="sa-th">Player</th>
                                            <th className="sa-th">Contract Status</th>
                                            <th className="sa-th">Period</th>
                                            <th className="sa-th">Salary</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {teamContracts.map(c => {
                                            const ath = athletes.find(a => a.id === c.athlete_id)
                                            return (
                                              <tr key={c.id}>
                                                <td className="sa-td" style={{ fontWeight:700, color:'#0f172a' }}>{ath?.name || c.athlete_id?.slice(0,8)}</td>
                                                <td className="sa-td"><span style={{ background:'#d1fae5', color:'#059669', borderRadius:99, padding:'2px 8px', fontSize:10, fontWeight:700 }}>{c.status || 'Active'}</span></td>
                                                <td className="sa-td" style={{ fontSize:11, color:'#64748b' }}>{c.start_date || '—'} → {c.end_date || '—'}</td>
                                                <td className="sa-td" style={{ fontSize:11, fontWeight:700, color:'#0f172a' }}>{c.salary ? `GHS ${c.salary}` : '—'}</td>
                                              </tr>
                                            )
                                          })}
                                        </tbody>
                                      </table>
                                    </div>
                                  )}
                                </div>

                                <div>
                                  <h3 style={{ fontSize:14, fontWeight:800, color:'#0f172a', marginBottom:10 }}>Medical &amp; Injury Logs ({teamInjuries.length})</h3>
                                  {teamInjuries.length === 0 ? (
                                    <div style={{ padding:20, textAlign:'center', color:'#94a3b8', fontSize:12, background:'#f8fafc', borderRadius:8 }}>
                                      Squad is fully fit! No medical injuries recorded.
                                    </div>
                                  ) : (
                                    <div className="sa-table-wrap">
                                      <table className="sa-table">
                                        <thead>
                                          <tr>
                                            <th className="sa-th">Player</th>
                                            <th className="sa-th">Injury Type</th>
                                            <th className="sa-th">Severity</th>
                                            <th className="sa-th">Status</th>
                                            <th className="sa-th">Recovery Target</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {teamInjuries.map(inj => {
                                            const ath = athletes.find(a => a.id === inj.athlete_id)
                                            return (
                                              <tr key={inj.id}>
                                                <td className="sa-td" style={{ fontWeight:700, color:'#0f172a' }}>{ath?.name || inj.athlete_id?.slice(0,8)}</td>
                                                <td className="sa-td" style={{ fontSize:12, color:'#e11d48', fontWeight:600 }}>{inj.injury_type || 'Injury'}</td>
                                                <td className="sa-td" style={{ fontSize:11, color:'#64748b' }}>{inj.severity || 'Moderate'}</td>
                                                <td className="sa-td"><span style={{ background:'#fee2e2', color:'#dc2626', borderRadius:99, padding:'2px 8px', fontSize:10, fontWeight:700 }}>{inj.status || 'Under Treatment'}</span></td>
                                                <td className="sa-td" style={{ fontSize:11, color:'#64748b' }}>{inj.recovery_date || 'TBD'}</td>
                                              </tr>
                                            )
                                          })}
                                        </tbody>
                                      </table>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}

                            {/* SUB-TAB 5: MULTI-TENANT BACKUP & DISASTER RECOVERY */}
                            {dbTeamSubTab === 'backup' && (
                              <div style={{ padding:24, display:'flex', flexDirection:'column', gap:20 }}>
                                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:12 }}>
                                  <div>
                                    <h3 style={{ fontSize:16, fontWeight:800, color:'#0f172a', display:'flex', alignItems:'center', gap:8 }}>
                                      <IconDatabase size={18} color="#0d9488" />
                                      Multi-Tenant Backup &amp; Disaster Recovery Hub
                                    </h3>
                                    <p style={{ fontSize:13, color:'#64748b', marginTop:4, maxWidth:620 }}>
                                      Export full encrypted JSON snapshots for individual clubs or entire platform databases. Restore snapshots safely to recover lost records or clone tenant data.
                                    </p>
                                  </div>

                                  <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                                    <label style={{
                                      background:'#fff',
                                      color:'#0f172a',
                                      border:'1.5px solid #cbd5e1',
                                      borderRadius:8,
                                      padding:'8px 14px',
                                      fontSize:12,
                                      fontWeight:700,
                                      cursor:'pointer',
                                      display:'inline-flex',
                                      alignItems:'center',
                                      gap:6,
                                      boxShadow:'0 1px 2px rgba(0,0,0,0.05)'
                                    }}>
                                      <IconUpload size={14} color="#0d9488" />
                                      <span>Upload &amp; Restore Snapshot</span>
                                      <input type="file" accept=".json" onChange={handleSelectRestoreFile} style={{ display:'none' }} />
                                    </label>
                                  </div>
                                </div>

                                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(320px, 1fr))', gap:16, marginTop:6 }}>
                                  {/* Card 1: Selected Club Backup */}
                                  <div style={{ background:'#fff', border:'1.5px solid #ccfbf1', borderRadius:14, padding:20, display:'flex', flexDirection:'column', justifyContent:'space-between', gap:16, boxShadow:'0 2px 8px rgba(13,148,136,0.06)' }}>
                                    <div>
                                      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:8 }}>
                                        <span style={{ fontSize:11, fontWeight:800, textTransform:'uppercase', color:'#0d9488', letterSpacing:'0.06em' }}>Tenant-Level Snapshot</span>
                                        <span style={{ background:'#f0fdfa', color:'#0f766e', border:'1px solid #99f6e4', borderRadius:99, padding:'2px 8px', fontSize:10, fontWeight:700 }}>Single Club</span>
                                      </div>
                                      <h4 style={{ fontSize:16, fontWeight:800, color:'#0f172a' }}>{currentTeam.name}</h4>
                                      <p style={{ fontSize:12, color:'#64748b', marginTop:4 }}>
                                        Includes {teamAthletes.length} athletes, {teamStaff.length} staff accounts, {teamContracts.length} contracts, {teamInjuries.length} injury records, and full media asset manifests.
                                      </p>
                                    </div>

                                    <Btn
                                      onClick={() => handleExportBackup(currentTeam.id)}
                                      disabled={backupLoading}
                                      style={{ width:'100%', justifyContent:'center', background:'#0d9488', color:'#fff', border:'none', padding:'10px 14px', fontWeight:700, gap:8 }}>
                                      <IconDownload size={14} />
                                      {backupLoading ? 'Generating Snapshot…' : `Download ${currentTeam.short_name || 'Club'} Backup (.json)`}
                                    </Btn>
                                  </div>

                                  {/* Card 2: Full Multi-Tenant System Backup */}
                                  <div style={{ background:'#fff', border:'1.5px solid #e2e8f0', borderRadius:14, padding:20, display:'flex', flexDirection:'column', justifyContent:'space-between', gap:16, boxShadow:'0 2px 8px rgba(0,0,0,0.04)' }}>
                                    <div>
                                      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:8 }}>
                                        <span style={{ fontSize:11, fontWeight:800, textTransform:'uppercase', color:'#2563eb', letterSpacing:'0.06em' }}>Platform-Wide Snapshot</span>
                                        <span style={{ background:'#eff6ff', color:'#1d4ed8', border:'1px solid #bfdbfe', borderRadius:99, padding:'2px 8px', fontSize:10, fontWeight:700 }}>All Clubs</span>
                                      </div>
                                      <h4 style={{ fontSize:16, fontWeight:800, color:'#0f172a' }}>Entire System Database</h4>
                                      <p style={{ fontSize:12, color:'#64748b', marginTop:4 }}>
                                        Complete archive of all {teams.length} clubs, {athletes.length} registered athletes, {profiles.length} platform users, and global relational database states.
                                      </p>
                                    </div>

                                    <Btn
                                      onClick={() => handleExportBackup(null)}
                                      disabled={backupLoading}
                                      style={{ width:'100%', justifyContent:'center', background:'#0f172a', color:'#fff', border:'none', padding:'10px 14px', fontWeight:700, gap:8 }}>
                                      <IconDownload size={14} />
                                      {backupLoading ? 'Generating Snapshot…' : 'Download Complete Platform Backup (.json)'}
                                    </Btn>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="sa-card" style={{ padding:48, textAlign:'center', color:'#94a3b8' }}>
                          No team selected. Click on a club above to inspect its database.
                        </div>
                      )}
                    </div>
                  )}

                  {/* ── MODE 2: UNASSIGNED & ORPHAN ROOTS ── */}
                  {dbViewMode === 'orphans' && (
                    <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
                      {totalOrphans === 0 ? (
                        <div className="sa-card" style={{ padding:40, textAlign:'center', background:'#f0fdf4', border:'1.5px solid #bbf7d0' }}>
                          <div style={{ display:'flex', justifyContent:'center', marginBottom:10, color:'#166534' }}><IconShieldCheck size={36} color="#166534" /></div>
                          <h3 style={{ fontSize:16, fontWeight:800, color:'#166534' }}>All Roots are Perfectly Healthy!</h3>
                          <p style={{ fontSize:13, color:'#15803d', marginTop:4 }}>
                            Every single athlete and user account in the database is correctly linked to a verified team. No orphans found.
                          </p>
                        </div>
                      ) : (
                        <>
                          <div style={{ background:'#fff1f2', border:'1px solid #fecdd3', borderRadius:12, padding:'14px 18px', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:10 }}>
                            <div>
                              <div style={{ fontSize:14, fontWeight:800, color:'#be123c' }}>
                                Found {totalOrphans} Disconnected Records
                              </div>
                              <div style={{ fontSize:12, color:'#9f1239', marginTop:2 }}>
                                {orphanAthletes.length} unassigned athlete{orphanAthletes.length!==1?'s':''} · {orphanProfiles.length} unassigned user account{orphanProfiles.length!==1?'s':''}
                              </div>
                            </div>
                            <span style={{ fontSize:11, color:'#64748b' }}>
                              You can link them to a team in 1 click or remove them.
                            </span>
                          </div>

                          {/* Orphan Athletes */}
                          {orphanAthletes.length > 0 && (
                            <div className="sa-card">
                              <h3 style={{ fontSize:14, fontWeight:800, color:'#0f172a', marginBottom:12, display:'flex', alignItems:'center', gap:6 }}>
                                <IconAlertTriangle size={15} color="#e11d48" /> Unassigned Athletes ({orphanAthletes.length})
                              </h3>
                              <div className="sa-table-wrap">
                                <table className="sa-table">
                                  <thead>
                                    <tr>
                                      <th className="sa-th">Athlete Name</th>
                                      <th className="sa-th">Position</th>
                                      <th className="sa-th">Age</th>
                                      <th className="sa-th">Phone</th>
                                      <th className="sa-th">Current Team ID</th>
                                      <th className="sa-th" style={{ textAlign:'right' }}>Fix Root</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {orphanAthletes.map(a => (
                                      <tr key={a.id}>
                                        <td className="sa-td" style={{ fontWeight:700, color:'#0f172a' }}>{a.name}</td>
                                        <td className="sa-td"><PositionBadge pos={a.position} /></td>
                                        <td className="sa-td">{a.age || '—'}</td>
                                        <td className="sa-td" style={{ fontFamily:'monospace', fontSize:11 }}>{a.phone || '—'}</td>
                                        <td className="sa-td" style={{ fontFamily:'monospace', fontSize:10, color:'#e11d48' }}>
                                          {a.team_id ? a.team_id.slice(0, 8) + '… (Missing Team)' : 'null (Unassigned)'}
                                        </td>
                                        <td className="sa-td" style={{ textAlign:'right' }}>
                                          <div style={{ display:'inline-flex', gap:6 }}>
                                            <Btn
                                              onClick={() => {
                                                setReassignTarget({ type:'athlete', id:a.id, name:a.name })
                                                setTargetReassignTeamId('')
                                                setReassignModal(true)
                                              }}
                                              style={{ fontSize:10, padding:'3px 8px', background:'#f0fdfa', color:'#0d9488', border:'1px solid #99f6e4' }}>
                                              <IconPlus size={11} /> Link to Team
                                            </Btn>
                                            <Btn
                                              variant="danger"
                                              onClick={() => handleDeleteAthleteDirect(a.id, a.name)}
                                              style={{ fontSize:10, padding:'3px 8px' }}
                                              disabled={acting}>
                                              Delete
                                            </Btn>
                                          </div>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}

                          {/* Orphan Profiles */}
                          {orphanProfiles.length > 0 && (
                            <div className="sa-card">
                              <h3 style={{ fontSize:14, fontWeight:800, color:'#0f172a', marginBottom:12, display:'flex', alignItems:'center', gap:6 }}>
                                <IconAlertTriangle size={15} color="#e11d48" /> Unassigned Accounts ({orphanProfiles.length})
                              </h3>
                              <div className="sa-table-wrap">
                                <table className="sa-table">
                                  <thead>
                                    <tr>
                                      <th className="sa-th">Account Name</th>
                                      <th className="sa-th">Email</th>
                                      <th className="sa-th">Role</th>
                                      <th className="sa-th">Team Root Status</th>
                                      <th className="sa-th" style={{ textAlign:'right' }}>Fix Root</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {orphanProfiles.map(p => (
                                      <tr key={p.id}>
                                        <td className="sa-td" style={{ fontWeight:700, color:'#0f172a' }}>{p.full_name || '—'}</td>
                                        <td className="sa-td" style={{ fontFamily:'monospace', fontSize:11 }}>{p.email}</td>
                                        <td className="sa-td"><RoleBadge role={p.role || 'admin'} /></td>
                                        <td className="sa-td" style={{ fontSize:11, color:'#e11d48' }}>
                                          {p.club_name ? `Club "${p.club_name}" unlinked` : 'No team assigned'}
                                        </td>
                                        <td className="sa-td" style={{ textAlign:'right' }}>
                                          <div style={{ display:'inline-flex', gap:6 }}>
                                            <Btn
                                              onClick={() => {
                                                setReassignTarget({ type:'profile', id:p.id, name:p.full_name||p.email })
                                                setTargetReassignTeamId('')
                                                setReassignModal(true)
                                              }}
                                              style={{ fontSize:10, padding:'3px 8px', background:'#f0fdfa', color:'#0d9488', border:'1px solid #99f6e4' }}>
                                              <IconPlus size={11} /> Link to Team
                                            </Btn>
                                            <Btn
                                              variant="danger"
                                              onClick={() => deleteUserDirect(p.id, p.full_name || p.email)}
                                              style={{ fontSize:10, padding:'3px 8px' }}
                                              disabled={acting}>
                                              Delete
                                            </Btn>
                                          </div>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}

                  {/* ── MODE 3: RAW TABLE INSPECTOR ── */}
                  {dbViewMode === 'raw' && (
                    <div className="sa-card">
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14, paddingBottom:12, borderBottom:'1px solid #f1f5f9', flexWrap:'wrap', gap:10 }}>
                        <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap' }}>
                          <span style={{ fontSize:10, fontWeight:700, color:'#64748b', letterSpacing:'0.06em' }}>INSPECT TABLE:</span>
                          <select value={dbTable} onChange={e => setDbTable(e.target.value)}
                            style={{ padding:'6px 12px', background:'#f0fdfa', border:'1px solid #99f6e4', borderRadius:8, fontSize:12, color:'#0d9488', outline:'none', fontFamily:'monospace', fontWeight:700 }}>
                            {TABLES.map(t => <option key={t} value={t}>{t}</option>)}
                          </select>

                          {/* Filter by Team */}
                          <span style={{ fontSize:10, fontWeight:700, color:'#64748b', letterSpacing:'0.06em', marginLeft:8 }}>FILTER TEAM:</span>
                          <select value={filterRawTeamId} onChange={e => setFilterRawTeamId(e.target.value)}
                            style={{ padding:'6px 12px', background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:8, fontSize:12, color:'#0f172a', outline:'none', fontWeight:600 }}>
                            <option value="all">All Teams (No filter)</option>
                            {teams.map(t => (
                              <option key={t.id} value={t.id}>{t.name}</option>
                            ))}
                          </select>
                        </div>
                        <Btn onClick={() => loadTable(dbTable)} style={{ padding:'5px 14px', fontSize:11 }}><IconRefresh size={12} /> Refresh Table</Btn>
                      </div>

                      {dbLoading ? (
                        <div style={{ padding:40, textAlign:'center', color:'#94a3b8', fontSize:13 }}>Reading table schema…</div>
                      ) : filteredDbRows.length === 0 ? (
                        <div style={{ padding:40, textAlign:'center', color:'#94a3b8', fontSize:13 }}>
                          {dbRows.length === 0 ? 'Table is empty or columns unreadable.' : 'No rows match the selected team filter.'}
                        </div>
                      ) : (
                        <div className="sa-table-wrap">
                          <table className="sa-table" style={{ minWidth:'auto' }}>
                            <thead>
                              <tr>
                                <th className="sa-th" style={{ background:'#F0FDFA', color:'#0D9488', fontWeight:800 }}>Resolved Team / Club</th>
                                {dbCols.map(c => (
                                  <th key={c} className="sa-th" style={{ whiteSpace:'nowrap', background: c==='full_name'||c==='name'?'#f8fafc':undefined }}>
                                    {c}
                                  </th>
                                ))}
                                <th className="sa-th" style={{ whiteSpace:'nowrap' }}>Root Status</th>
                                {['profiles', 'teams', 'athletes'].includes(dbTable) && (
                                  <th className="sa-th" style={{ textAlign:'right', whiteSpace:'nowrap' }}>Direct Actions</th>
                                )}
                              </tr>
                            </thead>
                            <tbody>
                              {filteredDbRows.map((row, i) => {
                                const rowStatus = getRowStatus(dbTable, row, profiles, teams)
                                const isOrphan = rowStatus?.isOrphan
                                const rowBg = isOrphan ? '#fff5f5' : ''
                                
                                // Resolve team name
                                const rowTeamId = row.team_id || (dbTable === 'teams' ? row.id : null)
                                const matchingTeam = rowTeamId ? teams.find(t => t.id === rowTeamId) : (row.club_name ? teams.find(t => t.name?.toLowerCase() === row.club_name.toLowerCase()) : null)

                                return (
                                  <tr key={i}
                                    style={{ background: rowBg, borderLeft: isOrphan ? '4px solid #ef4444' : undefined }}
                                    onMouseEnter={e => e.currentTarget.style.background = isOrphan ? '#fee2e2' : '#f0fdfa'}
                                    onMouseLeave={e => e.currentTarget.style.background = rowBg}>
                                    
                                    {/* Dedicated Resolved Team Column */}
                                    <td className="sa-td" style={{ background:'#F0FDFA20', whiteSpace:'nowrap' }}>
                                      {matchingTeam ? (
                                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                                          <ClubLogoImg url={matchingTeam.logo_url} name={matchingTeam.name} size={24} />
                                          <span style={{ fontWeight:700, color:'#0F766E', fontSize:12 }}>{matchingTeam.name}</span>
                                        </div>
                                      ) : row.club_name || row.club ? (
                                        <span style={{ fontWeight:600, color:'#64748B', fontSize:12 }}>{row.club_name || row.club}</span>
                                      ) : (
                                        <span style={{ fontStyle:'italic', color:'#CBD5E1', fontSize:11 }}>No team</span>
                                      )}
                                    </td>

                                    {dbCols.map(c => {
                                      const isName = c === 'full_name' || c === 'name'
                                      const isId = c === 'id' || c?.endsWith('_id')
                                      const isRole = c === 'role'
                                      const val = row[c]
                                      const resolved = isId ? resolveIdName(c, val) : null

                                      return (
                                        <td key={c} className="sa-td" style={{ 
                                          maxWidth: isName || resolved ? 240 : 160, 
                                          overflow:'hidden', 
                                          textOverflow:'ellipsis', 
                                          whiteSpace:'nowrap', 
                                          fontFamily: isId && !resolved ? 'monospace' : 'inherit', 
                                          fontSize:11,
                                          background: isName ? '#f8fafc' : undefined,
                                          color: val===null ? '#cbd5e1' : isName ? '#0f172a' : isId ? '#0d9488' : '#334155',
                                          fontWeight: isName || resolved ? 700 : undefined,
                                        }}>
                                          {val === null ? (
                                            <span style={{ fontStyle:'italic', color:'#cbd5e1' }}>null</span>
                                          ) : isRole ? (
                                            <RoleBadge role={String(val)} />
                                          ) : resolved ? (
                                            <span title={val} style={{ display: 'inline-flex', flexDirection: 'column', gap: 2 }}>
                                              <span style={{ color: '#0f172a', fontWeight: 700 }}>
                                                {resolved.icon} {resolved.name}
                                              </span>
                                              {resolved.club && (
                                                <span style={{ fontSize: 9, color: '#0d9488', fontWeight: 600 }}>
                                                  ({resolved.club})
                                                </span>
                                              )}
                                              <span style={{ fontSize: 9, color: '#94a3b8', fontFamily: 'monospace', fontWeight: 400 }}>
                                                {val.slice(0, 8)}…
                                              </span>
                                            </span>
                                          ) : (
                                            String(val)
                                          )}
                                        </td>
                                      )
                                    })}

                                    {/* Root Status Column */}
                                    <td className="sa-td" style={{ whiteSpace:'nowrap' }}>
                                      {rowStatus ? (
                                        <span style={{ display:'inline-block', background: rowStatus.bg, color: rowStatus.color, borderRadius:99, padding:'2px 8px', fontSize:10, fontWeight:700 }}>
                                          {rowStatus.label}
                                        </span>
                                      ) : (
                                        <span style={{ display:'inline-block', background: '#d1fae5', color: '#059669', borderRadius:99, padding:'2px 8px', fontSize:10, fontWeight:700 }}>
                                          Healthy
                                        </span>
                                      )}
                                    </td>

                                    {/* Direct Actions Column */}
                                    {['profiles', 'teams', 'athletes'].includes(dbTable) && (
                                      <td className="sa-td" style={{ textAlign:'right', whiteSpace:'nowrap' }}>
                                        {dbTable === 'profiles' && row.role !== 'superadmin' && (
                                          <Btn variant="danger" style={{ padding: '3px 8px', fontSize: 10 }} onClick={() => deleteUserDirect(row.id, row.full_name || row.email)} disabled={acting}>
                                            Delete User
                                          </Btn>
                                        )}
                                        {dbTable === 'teams' && (
                                          <Btn variant="danger" style={{ padding: '3px 8px', fontSize: 10 }} onClick={() => deleteTeamDirect(row.id, row.name)} disabled={acting}>
                                            Wipe Team
                                          </Btn>
                                        )}
                                        {dbTable === 'athletes' && (
                                          <Btn variant="danger" style={{ padding: '3px 8px', fontSize: 10 }} onClick={() => handleDeleteAthleteDirect(row.id, row.name)} disabled={acting}>
                                            Delete Athlete
                                          </Btn>
                                        )}
                                      </td>
                                    )}
                                  </tr>
                                )
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ── MODE 4: SYSTEM MAINTENANCE & CLEANUP ── */}
                  {dbViewMode === 'cleanup' && (
                    <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
                      <div className="sa-maint-grid">
                        {/* Delete User by Selection or ID */}
                        <div className="sa-card" style={{ border:'1px solid #fecdd3' }}>
                          <h2 style={{ fontSize:14, fontWeight:800, color:'#e11d48', marginBottom:6, display:'flex', alignItems:'center', gap:6 }}>
                            <span style={{ display:'inline-flex', alignItems:'center', gap:6 }}><IconTrash size={15} /> Delete User Roots &amp; Auth</span>
                          </h2>
                          <p style={{ fontSize:12, color:'#64748b', marginBottom:12, lineHeight:1.5 }}>
                            Purge an administrator or coach and wipe their Auth account.
                          </p>
                          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                            <select
                              value={targetUserId}
                              onChange={e => setTargetUserId(e.target.value)}
                              style={{ width:'100%', padding:'8px 12px', background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:8, fontSize:12, color:'#0f172a', outline:'none' }}>
                              <option value="">— Select an account to delete —</option>
                              {profiles.filter(p => p.role !== 'superadmin').map(p => (
                                <option key={p.id} value={p.id}>
                                  {p.full_name || p.email} ({p.club_name || 'No club'}) - {p.email}
                                </option>
                              ))}
                            </select>
                            <div style={{ display:'flex', gap:8 }}>
                              <input className="sa-custom-input" placeholder="Or paste User UUID manually…" value={targetUserId} onChange={e => setTargetUserId(e.target.value)} style={{ flex:1, fontSize:11 }} />
                              <Btn variant="danger" onClick={handleDeleteUserById} disabled={deletingUserById || !targetUserId.trim()} style={{ flexShrink:0 }}>
                                {deletingUserById?'Deleting…':'Delete User'}
                              </Btn>
                            </div>
                          </div>
                        </div>

                        {/* Delete Team by Selection or ID */}
                        <div className="sa-card" style={{ border:'1px solid #fecdd3' }}>
                          <h2 style={{ fontSize:14, fontWeight:800, color:'#e11d48', marginBottom:6, display:'flex', alignItems:'center', gap:6 }}>
                            <span style={{ display:'inline-flex', alignItems:'center', gap:6 }}><IconTrash size={15} /> Delete Team, Athletes &amp; Roots</span>
                          </h2>
                          <p style={{ fontSize:12, color:'#64748b', marginBottom:12, lineHeight:1.5 }}>
                            Purge a club completely — all athletes, contracts, coaches, subscriptions, and profiles.
                          </p>
                          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                            <select
                              value={targetTeamId}
                              onChange={e => setTargetTeamId(e.target.value)}
                              style={{ width:'100%', padding:'8px 12px', background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:8, fontSize:12, color:'#0f172a', outline:'none' }}>
                              <option value="">— Select a team to wipe —</option>
                              {teams.map(t => (
                                <option key={t.id} value={t.id}>
                                  {t.name} ({t.short_name || 'CLUB'}) - ID: {t.id.slice(0, 8)}…
                                </option>
                              ))}
                            </select>
                            <div style={{ display:'flex', gap:8 }}>
                              <input className="sa-custom-input" placeholder="Or paste Team UUID manually…" value={targetTeamId} onChange={e => setTargetTeamId(e.target.value)} style={{ flex:1, fontSize:11 }} />
                              <Btn variant="danger" onClick={handleDeleteTeamById} disabled={deletingTeamById || !targetTeamId.trim()} style={{ flexShrink:0 }}>
                                {deletingTeamById?'Wiping…':'Wipe Team'}
                              </Btn>
                            </div>
                          </div>
                        </div>

                        {/* Table & System Cleanup */}
                        <div className="sa-card">
                          <h2 style={{ fontSize:14, fontWeight:800, color:'#0f172a', marginBottom:6, display:'flex', alignItems:'center', gap:6 }}>
                            <span style={{ display:'inline-flex', alignItems:'center', gap:6 }}><IconSettings size={15} /> Table &amp; System Cleanup</span>
                          </h2>
                          <p style={{ fontSize:12, color:'#64748b', marginBottom:12, lineHeight:1.5 }}>
                            Wipe specific table data or trigger a system-wide clean (superadmin preserved).
                          </p>
                          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                            <select value={selectedClearTable} onChange={e => setSelectedClearTable(e.target.value)}
                              style={{ flex:1, minWidth:120, padding:'8px 12px', background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:8, fontSize:12, color:'#0f172a', outline:'none' }}>
                              {['athletes','coaches','injuries','contracts','transfers','subscriptions','teams','profiles'].map(t => (
                                <option key={t} value={t}>{t}</option>
                              ))}
                            </select>
                            <Btn variant="danger" onClick={() => handleClearTable(selectedClearTable)} disabled={clearingTable} style={{ fontSize:11 }}>
                              {clearingTable?'Clearing…':<><IconTrash size={12} /> Clear Table</>}
                            </Btn>
                            <Btn variant="danger" onClick={handleClearAll} disabled={clearingAll} style={{ fontSize:11, background:'#7f1d1d', color:'#fecaca', border:'1px solid #991b1b40' }}>
                              <><IconTrash size={12} /> Nuclear Wipe</>
                            </Btn>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              )
            })()}

            {/* ── SYSTEM & SUPERADMIN SETTINGS ── */}
            {section === 'settings' && (() => {
              return (
                <div style={{ display:'flex', flexDirection:'column', gap:20, animation:'fadeIn 0.2s ease' }}>
                  
                  {/* Top Bar Banner */}
                  <div className="sa-card" style={{ background:'linear-gradient(135deg, #0F2218 0%, #162E1E 50%, #0F766E 100%)', color:'#FFFFFF', padding:'24px', border:'none' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:16 }}>
                      <div>
                        <div style={{ display:'inline-flex', alignItems:'center', gap:6, background:'rgba(45,212,191,0.15)', border:'1px solid rgba(45,212,191,0.35)', padding:'4px 10px', borderRadius:99, fontSize:11, fontWeight:700, color:'#2DD4BF', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:10 }}>
                          <IconShieldCheck size={13} color="#2DD4BF" /> Root Platform Authority
                        </div>
                        <h2 style={{ fontSize:22, fontWeight:800, color:'#FFFFFF', letterSpacing:'-0.02em', lineHeight:1.2 }}>
                          System &amp; Superadmin Settings
                        </h2>
                        <p style={{ fontSize:13, color:'rgba(255,255,255,0.75)', marginTop:6, maxWidth:600, lineHeight:1.5 }}>
                          Manage system-wide superadministrators, security credentials, and Apextrack GH platform settings.
                        </p>
                      </div>
                      <Btn
                        variant="primary"
                        onClick={() => setAddSuperadminModal(true)}
                        style={{ background:'#2DD4BF', color:'#0F2218', fontWeight:800, padding:'10px 18px', fontSize:13, boxShadow:'0 4px 14px rgba(45,212,191,0.3)', border:'none' }}
                      >
                        <IconPlus size={15} /> Add Superadmin User
                      </Btn>
                    </div>
                  </div>

                  {/* Superadmin User Accounts Table Card */}
                  <div className="sa-card">
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16, flexWrap:'wrap', gap:10 }}>
                      <div>
                        <h3 style={{ fontSize:15, fontWeight:800, color:'#0F172A', display:'flex', alignItems:'center', gap:8 }}>
                          <IconUsers size={16} /> Super Administrator Roster
                          <span style={{ fontSize:11, fontWeight:700, background:'#0F766E15', color:'#0F766E', padding:'2px 8px', borderRadius:99 }}>
                            {superadmins.length} Total
                          </span>
                        </h3>
                        <p style={{ fontSize:12, color:'#64748B', marginTop:3 }}>
                          Users with complete platform authority across all football clubs, data roots, and system commands.
                        </p>
                      </div>
                      <Btn onClick={loadSuperadmins} disabled={superadminsLoading} style={{ fontSize:12 }}>
                        <IconRefresh size={13} /> Refresh List
                      </Btn>
                    </div>

                    {superadminsLoading ? (
                      <div style={{ padding:40, textAlign:'center', color:'#64748B', fontSize:13 }}>
                        <div style={{ width:28, height:28, border:'3px solid #E2E8F0', borderTopColor:'#0D9488', borderRadius:'50%', animation:'spin 0.8s linear infinite', margin:'0 auto 12px' }} />
                        Loading Superadministrators…
                      </div>
                    ) : (
                      <div className="sa-table-wrap">
                        <table className="sa-table" style={{ width:'100%', borderCollapse:'collapse' }}>
                          <thead>
                            <tr style={{ borderBottom:'1px solid #E2E8F0', background:'#F8FAFC', textAlign:'left', fontSize:11, color:'#64748B', textTransform:'uppercase', letterSpacing:'0.06em' }}>
                              <th style={{ padding:'12px 16px' }}>Administrator</th>
                              <th style={{ padding:'12px 16px' }}>Contact Phone</th>
                              <th style={{ padding:'12px 16px' }}>Status</th>
                              <th style={{ padding:'12px 16px' }}>Created</th>
                              <th style={{ padding:'12px 16px', textAlign:'right' }}>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {superadmins.map(s => {
                              const isSelf = s.id === currentSuperadminId
                              return (
                                <tr key={s.id} style={{ borderBottom:'1px solid #F1F5F9', transition:'background 0.15s' }}>
                                  <td style={{ padding:'14px 16px' }}>
                                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                                      <Avatar name={s.full_name || s.email} size={36} />
                                      <div>
                                        <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                                          <span style={{ fontSize:13, fontWeight:700, color:'#0F172A' }}>
                                            {s.full_name || 'Superadmin'}
                                          </span>
                                          {isSelf && (
                                            <span style={{ fontSize:10, fontWeight:800, background:'#0F766E20', color:'#0F766E', padding:'1px 6px', borderRadius:4 }}>
                                              YOU
                                            </span>
                                          )}
                                        </div>
                                        <div style={{ fontSize:11, color:'#64748B', marginTop:2 }}>
                                          {s.email}
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                  <td style={{ padding:'14px 16px', fontSize:12, color:'#334155' }}>
                                    {s.phone || <span style={{ color:'#94A3B8' }}>— Not set —</span>}
                                  </td>
                                  <td style={{ padding:'14px 16px' }}>
                                    <span style={{
                                      display:'inline-flex',
                                      alignItems:'center',
                                      gap:5,
                                      padding:'3px 9px',
                                      borderRadius:99,
                                      fontSize:11,
                                      fontWeight:700,
                                      background: s.is_active !== false ? '#ECFDF5' : '#FEF2F2',
                                      color: s.is_active !== false ? '#059669' : '#DC2626'
                                    }}>
                                      <span style={{ width:6, height:6, borderRadius:'50%', background: s.is_active !== false ? '#10B981' : '#EF4444' }} />
                                      {s.is_active !== false ? 'Active' : 'Suspended'}
                                    </span>
                                  </td>
                                  <td style={{ padding:'14px 16px', fontSize:12, color:'#64748B' }}>
                                    {s.created_at ? new Date(s.created_at).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' }) : '—'}
                                  </td>
                                  <td style={{ padding:'14px 16px', textAlign:'right' }}>
                                    <div style={{ display:'inline-flex', alignItems:'center', gap:6 }}>
                                      <Btn
                                        onClick={() => { setPwTargetUser(s); setPwModal(true) }}
                                        style={{ fontSize:11, padding:'5px 10px' }}
                                        title="Reset Password"
                                      >
                                        <IconSettings size={12} /> Reset PW
                                      </Btn>
                                      {!isSelf && (
                                        <>
                                          <Btn
                                            onClick={() => handleToggleSuperadminActive(s)}
                                            style={{ fontSize:11, padding:'5px 10px', background: s.is_active !== false ? '#FFFBEB' : '#ECFDF5', color: s.is_active !== false ? '#B45309' : '#059669', border:'1px solid rgba(0,0,0,0.06)' }}
                                          >
                                            {s.is_active !== false ? 'Suspend' : 'Activate'}
                                          </Btn>
                                          <Btn
                                            variant="danger"
                                            onClick={() => handleDeleteSuperadmin(s)}
                                            style={{ fontSize:11, padding:'5px 10px' }}
                                            title="Delete Superadmin"
                                          >
                                            <IconTrash size={12} />
                                          </Btn>
                                        </>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              )
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Dual Grid: Current Profile & Security */}
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(320px, 1fr))', gap:20 }}>
                    
                    {/* My Profile */}
                    <div className="sa-card">
                      <h3 style={{ fontSize:15, fontWeight:800, color:'#0F172A', marginBottom:4, display:'flex', alignItems:'center', gap:8 }}>
                        <IconUser size={16} /> My Account Information
                      </h3>
                      <p style={{ fontSize:12, color:'#64748B', marginBottom:16 }}>
                        Update your administrator profile contact details.
                      </p>

                      <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                        <div>
                          <label style={{ display:'block', fontSize:11, fontWeight:700, color:'#475569', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:5 }}>
                            Email Address (Sign-In ID)
                          </label>
                          <input
                            type="text"
                            disabled
                            value={currentSuperadminProfile?.email || ''}
                            style={{ ...inputStyle, background:'#F1F5F9', color:'#64748B', cursor:'not-allowed' }}
                          />
                        </div>

                        <div>
                          <label style={{ display:'block', fontSize:11, fontWeight:700, color:'#475569', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:5 }}>
                            Full Name
                          </label>
                          <input
                            type="text"
                            value={myProfileName}
                            onChange={e => setMyProfileName(e.target.value)}
                            placeholder="e.g. Samuel Wobil"
                            style={inputStyle}
                          />
                        </div>

                        <div>
                          <label style={{ display:'block', fontSize:11, fontWeight:700, color:'#475569', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:5 }}>
                            Phone Number (SMS / WhatsApp Alerts)
                          </label>
                          <input
                            type="text"
                            value={myProfilePhone}
                            onChange={e => setMyProfilePhone(e.target.value)}
                            placeholder="e.g. +233548126092"
                            style={inputStyle}
                          />
                        </div>

                        <Btn
                          variant="primary"
                          onClick={handleUpdateMyProfile}
                          disabled={profileSaving}
                          style={{ marginTop:6, justifyContent:'center' }}
                        >
                          {profileSaving ? 'Saving Changes…' : 'Save Profile Changes'}
                        </Btn>
                      </div>
                    </div>

                    {/* Change Password */}
                    <div className="sa-card">
                      <h3 style={{ fontSize:15, fontWeight:800, color:'#0F172A', marginBottom:4, display:'flex', alignItems:'center', gap:8 }}>
                        <IconShieldCheck size={16} /> Update Password
                      </h3>
                      <p style={{ fontSize:12, color:'#64748B', marginBottom:16 }}>
                        Ensure your account uses a secure 8+ character password.
                      </p>

                      <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                        <div>
                          <label style={{ display:'block', fontSize:11, fontWeight:700, color:'#475569', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:5 }}>
                            New Secure Password
                          </label>
                          <input
                            type="password"
                            placeholder="Minimum 8 characters"
                            value={myNewPassword}
                            onChange={e => setMyNewPassword(e.target.value)}
                            style={inputStyle}
                          />
                        </div>

                        <div>
                          <label style={{ display:'block', fontSize:11, fontWeight:700, color:'#475569', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:5 }}>
                            Confirm New Password
                          </label>
                          <input
                            type="password"
                            placeholder="Re-enter password"
                            value={myConfirmPassword}
                            onChange={e => setMyConfirmPassword(e.target.value)}
                            style={inputStyle}
                          />
                        </div>

                        <Btn
                          variant="primary"
                          onClick={handleChangeMyPassword}
                          disabled={profileSaving || !myNewPassword}
                          style={{ marginTop:6, justifyContent:'center' }}
                        >
                          {profileSaving ? 'Updating Password…' : 'Update Password'}
                        </Btn>
                      </div>
                    </div>

                  </div>

                  {/* Platform Environment & System Status */}
                  <div className="sa-card" style={{ background:'#F8FAFC', border:'1px solid #E2E8F0' }}>
                    <h3 style={{ fontSize:14, fontWeight:800, color:'#0F172A', marginBottom:4, display:'flex', alignItems:'center', gap:8 }}>
                      <IconGlobe size={16} /> Apextrack GH Platform Environment
                    </h3>
                    <p style={{ fontSize:12, color:'#64748B', marginBottom:16 }}>
                      System configurations, multi-tenant database topology, and global platform parameters.
                    </p>

                    <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:14 }}>
                      <div style={{ background:'#FFFFFF', border:'1px solid #E2E8F0', borderRadius:10, padding:14 }}>
                        <div style={{ fontSize:11, color:'#64748B', textTransform:'uppercase', fontWeight:700, letterSpacing:'0.06em' }}>Official Engine</div>
                        <div style={{ fontSize:15, fontWeight:800, color:'#0F172A', marginTop:4 }}>Apextrack GH</div>
                        <div style={{ fontSize:11, color:'#0F766E', fontWeight:600, marginTop:2 }}>Ghana &amp; West Africa 🇬🇭</div>
                      </div>

                      <div style={{ background:'#FFFFFF', border:'1px solid #E2E8F0', borderRadius:10, padding:14 }}>
                        <div style={{ fontSize:11, color:'#64748B', textTransform:'uppercase', fontWeight:700, letterSpacing:'0.06em' }}>Platform Version</div>
                        <div style={{ fontSize:15, fontWeight:800, color:'#0F172A', marginTop:4 }}>v1.0.5 Release</div>
                        <div style={{ fontSize:11, color:'#64748B', marginTop:2 }}>Desktop &amp; Web Engine</div>
                      </div>

                      <div style={{ background:'#FFFFFF', border:'1px solid #E2E8F0', borderRadius:10, padding:14 }}>
                        <div style={{ fontSize:11, color:'#64748B', textTransform:'uppercase', fontWeight:700, letterSpacing:'0.06em' }}>Multi-Tenant Isolation</div>
                        <div style={{ fontSize:15, fontWeight:800, color:'#059669', marginTop:4 }}>Postgres RLS</div>
                        <div style={{ fontSize:11, color:'#64748B', marginTop:2 }}>Strict tenant security</div>
                      </div>

                      <div style={{ background:'#FFFFFF', border:'1px solid #E2E8F0', borderRadius:10, padding:14 }}>
                        <div style={{ fontSize:11, color:'#64748B', textTransform:'uppercase', fontWeight:700, letterSpacing:'0.06em' }}>Official Support</div>
                        <div style={{ fontSize:13, fontWeight:700, color:'#0F172A', marginTop:4 }}>admin@apextrackgh.com</div>
                        <div style={{ fontSize:11, color:'#64748B', marginTop:2 }}>WhatsApp: 0554074984</div>
                      </div>
                    </div>
                  </div>

                </div>
              )
            })()}

          </main>
        </div>
      </div>

      {/* PROVISION MODAL */}
      {addModal && (
        <div style={{ position:'fixed', inset:0, background:'rgba(15,23,42,0.5)', backdropFilter:'blur(8px)', zIndex:500, display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}>
          <div className="sa-card" style={{ width:'100%', maxWidth:440, display:'flex', flexDirection:'column', gap:16 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', borderBottom:'1px solid #f1f5f9', paddingBottom:12 }}>
              <h3 style={{ fontSize:15, fontWeight:800, color:'#0f172a' }}>+ Provision Administrator</h3>
              <button onClick={() => setAddModal(false)} style={{ background:'none', border:'none', color:'#94a3b8', fontSize:20, cursor:'pointer', lineHeight:1 }}>×</button>
            </div>
            {[
              { label:'Full Name', key:'name', value:newName, set:setNewName, placeholder:'e.g. John Doe', type:'text' },
              { label:'Email Address', key:'email', value:newEmail, set:setNewEmail, placeholder:'e.g. john@example.com', type:'email' },
              { label:'Secure Password', key:'password', value:newPassword, set:setNewPassword, placeholder:'Min. 8 characters', type:'password' },
              { label:'Club / Team Name', key:'club', value:newClub, set:setNewClub, placeholder:'e.g. Accra Lions FC', type:'text' },
            ].map(({ label, key, value, set, placeholder, type }) => (
              <div key={key}>
                <label style={{ display:'block', fontSize:10, fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:6 }}>{label}</label>
                <input className="sa-custom-input" type={type} placeholder={placeholder} value={value} onChange={e => set(e.target.value)} />
              </div>
            ))}
            <div style={{ display:'flex', gap:8, borderTop:'1px solid #f1f5f9', paddingTop:14 }}>
              <Btn onClick={() => setAddModal(false)} style={{ flex:1, justifyContent:'center' }}>Cancel</Btn>
              <Btn variant="primary" onClick={handleAddAdmin} disabled={addingAdmin} style={{ flex:2, justifyContent:'center' }}>
                {addingAdmin?'Provisioning…':'Provision Account'}
              </Btn>
            </div>
          </div>
        </div>
      )}

      {/* SUBSCRIPTION & PLAN MANAGEMENT MODAL */}
      {subModal && subTeam && (
        <div style={{ position:'fixed', inset:0, background:'rgba(15,23,42,0.6)', backdropFilter:'blur(8px)', zIndex:600, display:'flex', alignItems:'center', justifyContent:'center', padding:16, overflowY:'auto' }}>
          <div className="sa-card" style={{ width:'100%', maxWidth:580, maxHeight:'90vh', overflowY:'auto', display:'flex', flexDirection:'column', gap:18, boxShadow:'0 24px 60px rgba(0,0,0,0.3)', border:'1.5px solid #0D9488' }}>
            
            {/* Header */}
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', borderBottom:'1px solid #f1f5f9', paddingBottom:14 }}>
              <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                <ClubLogoImg url={subTeam.logo_url} name={subTeam.name} size={48} />
                <div>
                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <h3 style={{ fontSize:17, fontWeight:800, color:'#0f172a' }}>{subTeam.name}</h3>
                    <span style={{ fontSize:10, fontWeight:700, background:'#0F766E15', color:'#0F766E', padding:'2px 8px', borderRadius:99, border:'1px solid #0F766E30' }}>
                      {subTeam.short_name || 'CLUB'}
                    </span>
                  </div>
                  <p style={{ fontSize:12, color:'#64748b', marginTop:2 }}>
                    Manage subscription tier, athlete capacity, staff seats, and expiration
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSubModal(false)}
                style={{ background:'#f1f5f9', border:'none', color:'#64748b', width:28, height:28, borderRadius:'50%', fontSize:16, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', lineHeight:1 }}
              >
                ×
              </button>
            </div>

            {/* Quick 1-Click Action Presets */}
            <div>
              <div style={{ fontSize:11, fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:8, display:'flex', alignItems:'center', gap:5 }}>
                <IconZap size={13} /> Quick Presets
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(160px, 1fr))', gap:8 }}>
                
                {/* Unlimited Captain Preset */}
                <button
                  type="button"
                  onClick={() => handleQuickUnlimited(subTeam.id, subTeam.name)}
                  disabled={subSaving}
                  style={{
                    background: 'linear-gradient(135deg, #FEF3C7, #FDE68A)',
                    border: '1.5px solid #F59E0B',
                    borderRadius: 12,
                    padding: '12px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 16px rgba(245,158,11,0.25)' }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none' }}
                >
                  <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:13, fontWeight:800, color:'#92400E' }}>
                    <span style={{ display:'inline-flex', alignItems:'center', gap:5 }}><IconCrown size={14} /> Unlimited Captain</span>
                  </div>
                  <div style={{ fontSize:10, color:'#B45309', marginTop:4, lineHeight:1.3 }}>
                    Unlimited athletes &amp; staff · Lifetime validity (2099)
                  </div>
                  <div style={{ fontSize:10, fontWeight:800, color:'#78350F', marginTop:6 }}>
                    Apply 1-Click &rarr;
                  </div>
                </button>

                {/* 30-Day Trial Preset */}
                <button
                  type="button"
                  onClick={() => {
                    setSubPlan('trial')
                    setSubStatus('trial')
                    setSubAthleteLimit(999)
                    setSubStaffLimit(99)
                    const d = new Date()
                    d.setDate(d.getDate() + 30)
                    setSubEndDate(d.toISOString().split('T')[0])
                  }}
                  style={{
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    borderRadius: 12,
                    padding: '12px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = '#0D9488'; e.currentTarget.style.background = '#F0FDFA' }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.background = '#F8FAFC' }}
                >
                  <div style={{ fontSize:12, fontWeight:800, color:'#0F172A', display:'flex', alignItems:'center', gap:5 }}>
                    <IconCalendar size={13} /> 30-Day Trial
                  </div>
                  <div style={{ fontSize:10, color:'#64748B', marginTop:4, lineHeight:1.3 }}>
                    Full platform trial · 30-day countdown
                  </div>
                  <div style={{ fontSize:10, fontWeight:700, color:'#0D9488', marginTop:6 }}>
                    Select Preset
                  </div>
                </button>

                {/* Starting XI Preset */}
                <button
                  type="button"
                  onClick={() => {
                    setSubPlan('starting_xi')
                    setSubStatus('active')
                    setSubAthleteLimit(40)
                    setSubStaffLimit(15)
                    const d = new Date()
                    d.setMonth(d.getMonth() + 1)
                    setSubEndDate(d.toISOString().split('T')[0])
                  }}
                  style={{
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    borderRadius: 12,
                    padding: '12px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = '#0D9488'; e.currentTarget.style.background = '#F0FDFA' }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.background = '#F8FAFC' }}
                >
                  <div style={{ fontSize:12, fontWeight:800, color:'#0F172A', display:'flex', alignItems:'center', gap:5 }}>
                    <IconActivity size={13} /> Starting XI
                  </div>
                  <div style={{ fontSize:10, color:'#64748B', marginTop:4, lineHeight:1.3 }}>
                    40 athletes limit · 1 month validity
                  </div>
                  <div style={{ fontSize:10, fontWeight:700, color:'#0D9488', marginTop:6 }}>
                    Select Preset
                  </div>
                </button>
              </div>
            </div>

            {/* Custom Subscription Form */}
            <form onSubmit={handleSaveSub} style={{ display:'flex', flexDirection:'column', gap:14, borderTop:'1px solid #f1f5f9', paddingTop:14 }}>
              
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                <div>
                  <label style={{ display:'block', fontSize:10, fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:6 }}>
                    Plan Tier
                  </label>
                  <select
                    className="sa-custom-input"
                    value={subPlan}
                    onChange={e => {
                      const p = e.target.value
                      setSubPlan(p)
                      if (p === 'captain') {
                        setSubAthleteLimit(999999)
                        setSubStaffLimit(99999)
                      } else if (p === 'starting_xi') {
                        setSubAthleteLimit(40)
                        setSubStaffLimit(15)
                      }
                    }}
                    style={{ fontWeight:700, color:'#0f172a' }}
                  >
                    <option value="captain">Captain (Unlimited Tier)</option>
                    <option value="starting_xi">Starting XI (Standard Tier)</option>
                    <option value="trial">Free Trial</option>
                  </select>
                </div>

                <div>
                  <label style={{ display:'block', fontSize:10, fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:6 }}>
                    Status
                  </label>
                  <select
                    className="sa-custom-input"
                    value={subStatus}
                    onChange={e => setSubStatus(e.target.value)}
                    style={{ fontWeight:700 }}
                  >
                    <option value="active">Active (Access Granted)</option>
                    <option value="trial">Trial Mode</option>
                    <option value="expired">Expired (Requires Upgrade)</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              {/* Limits */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                <div>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
                    <label style={{ fontSize:10, fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.06em' }}>
                      Athlete Limit
                    </label>
                    <button
                      type="button"
                      onClick={() => setSubAthleteLimit(999999)}
                      style={{ background:'none', border:'none', color:'#0D9488', fontSize:10, fontWeight:800, cursor:'pointer', padding:0 }}
                    >
                      Set Unlimited
                    </button>
                  </div>
                  <input
                    type="number"
                    className="sa-custom-input"
                    value={subAthleteLimit}
                    onChange={e => setSubAthleteLimit(e.target.value)}
                    placeholder="e.g. 40 or 999999"
                  />
                  <span style={{ fontSize:10, color:'#94a3b8', marginTop:3, display:'block' }}>
                    {Number(subAthleteLimit) >= 999 ? 'Unlimited Athlete Profiles' : `Up to ${subAthleteLimit} Athletes`}
                  </span>
                </div>

                <div>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
                    <label style={{ fontSize:10, fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.06em' }}>
                      Staff Limit
                    </label>
                    <button
                      type="button"
                      onClick={() => setSubStaffLimit(99999)}
                      style={{ background:'none', border:'none', color:'#0D9488', fontSize:10, fontWeight:800, cursor:'pointer', padding:0 }}
                    >
                      Set Unlimited
                    </button>
                  </div>
                  <input
                    type="number"
                    className="sa-custom-input"
                    value={subStaffLimit}
                    onChange={e => setSubStaffLimit(e.target.value)}
                    placeholder="e.g. 15 or 99999"
                  />
                  <span style={{ fontSize:10, color:'#94a3b8', marginTop:3, display:'block' }}>
                    {Number(subStaffLimit) >= 99 ? 'Unlimited Staff Accounts' : `Up to ${subStaffLimit} Staff`}
                  </span>
                </div>
              </div>

              {/* Expiry Date */}
              <div>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
                  <label style={{ fontSize:10, fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.06em' }}>
                    Expiration / Renewal Date
                  </label>
                  <div style={{ display:'flex', gap:6 }}>
                    <button
                      type="button"
                      onClick={() => {
                        const d = new Date()
                        d.setDate(d.getDate() + 30)
                        setSubEndDate(d.toISOString().split('T')[0])
                      }}
                      style={{ background:'#f1f5f9', border:'none', borderRadius:6, padding:'2px 8px', fontSize:10, fontWeight:700, color:'#475569', cursor:'pointer' }}
                    >
                      +30 Days
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const d = new Date()
                        d.setFullYear(d.getFullYear() + 1)
                        setSubEndDate(d.toISOString().split('T')[0])
                      }}
                      style={{ background:'#f1f5f9', border:'none', borderRadius:6, padding:'2px 89', fontSize:10, fontWeight:700, color:'#475569', cursor:'pointer' }}
                    >
                      +1 Year
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSubEndDate('2099-12-31')
                      }}
                      style={{ background:'#FEF3C7', border:'1px solid #FDE68A', borderRadius:6, padding:'2px 8px', fontSize:10, fontWeight:800, color:'#92400E', cursor:'pointer' }}
                    >
                      <span style={{ display:'inline-flex', alignItems:'center', gap:4 }}><IconCrown size={11} /> Lifetime (2099)</span>
                    </button>
                  </div>
                </div>
                <input
                  type="date"
                  className="sa-custom-input"
                  value={subEndDate}
                  onChange={e => setSubEndDate(e.target.value)}
                  style={{ fontWeight:600 }}
                />
              </div>

              {/* Internal Notes */}
              <div>
                <label style={{ display:'block', fontSize:10, fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:6 }}>
                  Superadmin Notes (Internal)
                </label>
                <input
                  type="text"
                  className="sa-custom-input"
                  placeholder="e.g. VIP Testing account, Paid via MoMo offline, etc."
                  value={subNotes}
                  onChange={e => setSubNotes(e.target.value)}
                />
              </div>

              {/* Modal Buttons */}
              <div style={{ display:'flex', gap:10, borderTop:'1px solid #f1f5f9', paddingTop:14, marginTop:4 }}>
                <Btn
                  type="button"
                  onClick={() => setSubModal(false)}
                  style={{ flex:1, justifyContent:'center' }}
                >
                  Cancel
                </Btn>
                <Btn
                  type="submit"
                  variant="primary"
                  disabled={subSaving}
                  style={{ flex:2, justifyContent:'center', gap:8, background:'linear-gradient(135deg, #0F766E, #0D9488)' }}
                >
                  {subSaving ? 'Saving Changes…' : 'Save Subscription Changes →'}
                </Btn>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CLUB LOGO UPLOAD MODAL */}
      {logoModal && logoTarget && (
        <div style={{ position:'fixed', inset:0, background:'rgba(15,23,42,0.6)', backdropFilter:'blur(8px)', zIndex:650, display:'flex', alignItems:'center', justifyContent:'center', padding:16, overflowY:'auto' }}>
          <div className="sa-card" style={{ width:'100%', maxWidth:480, display:'flex', flexDirection:'column', gap:18, boxShadow:'0 24px 60px rgba(0,0,0,0.3)', border:'1.5px solid #0D9488' }}>
            
            {/* Header */}
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', borderBottom:'1px solid #f1f5f9', paddingBottom:12 }}>
              <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                <div style={{ width:36, height:36, borderRadius:10, background:'#F0FDFA', color:'#0D9488', display:'flex', alignItems:'center', justifyContent:'center', border:'1px solid #99F6E4' }}>
                  <IconCamera />
                </div>
                <div>
                  <h3 style={{ fontSize:16, fontWeight:800, color:'#0f172a' }}>Update Club Logo</h3>
                  <p style={{ fontSize:11, color:'#64748b', marginTop:2 }}>
                    {logoTarget.name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setLogoModal(false)}
                style={{ background:'#f1f5f9', border:'none', color:'#64748b', width:28, height:28, borderRadius:'50%', fontSize:16, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', lineHeight:1 }}
              >
                ×
              </button>
            </div>

            {/* Logo Preview & Upload */}
            <form onSubmit={handleSaveClubLogo} style={{ display:'flex', flexDirection:'column', gap:16 }}>
              
              {/* Preview Circle */}
              <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'12px 0', gap:8 }}>
                <div style={{ width:84, height:84, borderRadius:'50%', border:'2px dashed #0D9488', padding:3, display:'flex', alignItems:'center', justifyContent:'center', background:'#F0FDFA' }}>
                  {logoPreview ? (
                    <img
                      src={logoPreview}
                      alt="Logo Preview"
                      style={{ width:'100%', height:'100%', borderRadius:'50%', objectFit:'cover' }}
                      onError={() => setLogoPreview(null)}
                    />
                  ) : (
                    <Avatar name={logoTarget.name} size={74} />
                  )}
                </div>
                <span style={{ fontSize:11, color:'#64748b', fontWeight:600 }}>
                  {logoFile ? `Selected: ${logoFile.name}` : (logoTarget.current_logo ? 'Current Club Logo' : 'No Logo Uploaded Yet')}
                </span>
              </div>

              {/* File Picker Box */}
              <div>
                <label style={{ display:'block', fontSize:10, fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:6 }}>
                  Choose Image File from Computer
                </label>
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/webp, image/svg+xml, image/gif"
                  onChange={e => {
                    const f = e.target.files?.[0]
                    if (f) {
                      setLogoFile(f)
                      setLogoPreview(URL.createObjectURL(f))
                    }
                  }}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    borderRadius: 10,
                    fontSize: 12,
                    color: '#334155',
                    cursor: 'pointer'
                  }}
                />
                <span style={{ fontSize:10, color:'#94a3b8', marginTop:3, display:'block' }}>
                  Supports PNG, JPG, WebP, SVG (Recommended: square 400x400)
                </span>
              </div>

              {/* Or Direct Image URL */}
              <div>
                <label style={{ display:'block', fontSize:10, fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:6 }}>
                  Or Direct Image URL
                </label>
                <input
                  type="url"
                  className="sa-custom-input"
                  placeholder="https://example.com/logo.png"
                  value={logoUrlInput}
                  onChange={e => {
                    setLogoUrlInput(e.target.value)
                    if (e.target.value.trim().startsWith('http')) {
                      setLogoPreview(e.target.value.trim())
                      setLogoFile(null)
                    }
                  }}
                />
              </div>

              {/* Modal Buttons */}
              <div style={{ display:'flex', gap:10, borderTop:'1px solid #f1f5f9', paddingTop:14, marginTop:4 }}>
                <Btn
                  type="button"
                  onClick={() => setLogoModal(false)}
                  style={{ flex:1, justifyContent:'center' }}
                >
                  Cancel
                </Btn>
                <Btn
                  type="submit"
                  variant="primary"
                  disabled={logoSaving || (!logoFile && !logoUrlInput.trim())}
                  style={{ flex:2, justifyContent:'center', gap:8, background:'linear-gradient(135deg, #0F766E, #0D9488)' }}
                >
                  {logoSaving ? 'Uploading Logo…' : 'Upload & Save Logo →'}
                </Btn>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REASSIGN TEAM MODAL */}
      {reassignModal && reassignTarget && (
        <div style={{ position:'fixed', inset:0, background:'rgba(15,23,42,0.6)', backdropFilter:'blur(8px)', zIndex:700, display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}>
          <div className="sa-card" style={{ width:'100%', maxWidth:440, display:'flex', flexDirection:'column', gap:16, border:'1.5px solid #0d9488', boxShadow:'0 24px 60px rgba(0,0,0,0.3)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', borderBottom:'1px solid #f1f5f9', paddingBottom:12 }}>
              <div>
                <h3 style={{ fontSize:16, fontWeight:800, color:'#0f172a' }}>
                  Reassign {reassignTarget.type === 'athlete' ? 'Athlete' : 'User'} to Team
                </h3>
                <p style={{ fontSize:12, color:'#64748b', marginTop:2 }}>
                  Move <strong>{reassignTarget.name}</strong> to a different club database
                </p>
              </div>
              <button onClick={() => setReassignModal(false)} style={{ background:'none', border:'none', color:'#94a3b8', fontSize:20, cursor:'pointer' }}>×</button>
            </div>

            <div>
              <label style={{ display:'block', fontSize:11, fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:6 }}>
                Target Club / Team
              </label>
              <select
                value={targetReassignTeamId}
                onChange={e => setTargetReassignTeamId(e.target.value)}
                style={{ width:'100%', padding:'10px 14px', background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:10, fontSize:13, color:'#0f172a', outline:'none' }}>
                <option value="">— Select destination team —</option>
                {teams.map(t => (
                  <option key={t.id} value={t.id}>{t.name} ({t.short_name || 'CLUB'})</option>
                ))}
              </select>
            </div>

            <div style={{ display:'flex', gap:8, borderTop:'1px solid #f1f5f9', paddingTop:14 }}>
              <Btn onClick={() => setReassignModal(false)} style={{ flex:1, justifyContent:'center' }}>Cancel</Btn>
              <Btn variant="primary" onClick={handleReassignItem} disabled={acting || !targetReassignTeamId} style={{ flex:2, justifyContent:'center' }}>
                {acting ? 'Reassigning…' : <><IconArrowRight size={12} /> Confirm Move</>}
              </Btn>
            </div>
          </div>
        </div>
      )}

      {/* RESTORE BACKUP MODAL */}
      {restoreModal && restoreJson && restoreSummary && (
        <div style={{ position:'fixed', inset:0, background:'rgba(15,23,42,0.6)', backdropFilter:'blur(8px)', zIndex:700, display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}>
          <div className="sa-card" style={{ width:'100%', maxWidth:500, display:'flex', flexDirection:'column', gap:16, border:'1.5px solid #0d9488', boxShadow:'0 24px 60px rgba(0,0,0,0.3)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', borderBottom:'1px solid #f1f5f9', paddingBottom:12 }}>
              <div>
                <h3 style={{ fontSize:16, fontWeight:800, color:'#0f172a', display:'flex', alignItems:'center', gap:6 }}>
                  <IconDatabase size={16} color="#0d9488" />
                  Confirm Backup Snapshot Restoration
                </h3>
                <p style={{ fontSize:12, color:'#64748b', marginTop:2 }}>
                  Snapshot exported on: <strong>{new Date(restoreJson.export_date).toLocaleString('en-GB')}</strong>
                </p>
              </div>
              <button onClick={() => setRestoreModal(false)} style={{ background:'none', border:'none', color:'#94a3b8', fontSize:20, cursor:'pointer' }}>×</button>
            </div>

            <div style={{ background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:10, padding:14 }}>
              <div style={{ fontSize:12, fontWeight:700, color:'#334155', marginBottom:8 }}>
                Records identified for safe restoration:
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(2, 1fr)', gap:8, fontSize:12, color:'#475569' }}>
                <div>• Clubs/Teams: <strong>{restoreSummary.teams}</strong></div>
                <div>• Athletes: <strong>{restoreSummary.athletes}</strong></div>
                <div>• Staff Profiles: <strong>{restoreSummary.profiles}</strong></div>
                <div>• Contracts: <strong>{restoreSummary.contracts}</strong></div>
                <div>• Injuries: <strong>{restoreSummary.injuries}</strong></div>
                <div>• Training Sessions: <strong>{restoreSummary.training_sessions}</strong></div>
                <div>• Notice Board: <strong>{restoreSummary.notices}</strong></div>
              </div>
            </div>

            <div style={{ fontSize:11, color:'#dc2626', background:'#fef2f2', border:'1px solid #fecdd3', padding:'8px 12px', borderRadius:8, display:'flex', alignItems:'center', gap:6 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink:0 }}><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              <span>Records will be safely merged and updated. Existing database records with matching IDs will be overwritten with snapshot data.</span>
            </div>

            <div style={{ display:'flex', gap:8, borderTop:'1px solid #f1f5f9', paddingTop:14 }}>
              <Btn onClick={() => setRestoreModal(false)} style={{ flex:1, justifyContent:'center' }}>Cancel</Btn>
              <Btn variant="primary" onClick={handleExecuteRestore} disabled={restoring} style={{ flex:2, justifyContent:'center', background:'#0d9488', color:'#fff', fontWeight:700 }}>
                {restoring ? 'Restoring Database…' : 'Proceed with Restoration →'}
              </Btn>
            </div>
          </div>
        </div>
      )}

      {/* ADD SUPERADMIN MODAL */}
      {addSuperadminModal && (
        <div style={{ position:'fixed', inset:0, background:'rgba(15,23,42,0.6)', backdropFilter:'blur(8px)', zIndex:650, display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}>
          <div className="sa-card" style={{ width:'100%', maxWidth:460, display:'flex', flexDirection:'column', gap:16, border:'1.5px solid #0D9488', boxShadow:'0 24px 60px rgba(0,0,0,0.3)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', borderBottom:'1px solid #F1F5F9', paddingBottom:12 }}>
              <div>
                <h3 style={{ fontSize:16, fontWeight:800, color:'#0F172A', display:'flex', alignItems:'center', gap:8 }}>
                  <IconPlus size={16} /> Add Super Administrator
                </h3>
                <p style={{ fontSize:11, color:'#64748B', marginTop:2 }}>
                  Provision a user with complete system root access across all clubs
                </p>
              </div>
              <button onClick={() => setAddSuperadminModal(false)} style={{ background:'none', border:'none', color:'#94A3B8', fontSize:20, cursor:'pointer', lineHeight:1 }}>×</button>
            </div>

            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
              <div>
                <label style={{ display:'block', fontSize:11, fontWeight:700, color:'#475569', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:5 }}>
                  Full Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Kwame Mensah"
                  value={newSuperadminName}
                  onChange={e => setNewSuperadminName(e.target.value)}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={{ display:'block', fontSize:11, fontWeight:700, color:'#475569', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:5 }}>
                  Email Address *
                </label>
                <input
                  type="email"
                  placeholder="e.g. kwame@apextrackgh.com"
                  value={newSuperadminEmail}
                  onChange={e => setNewSuperadminEmail(e.target.value)}
                  style={inputStyle}
                />
              </div>

              <div>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:5 }}>
                  <label style={{ fontSize:11, fontWeight:700, color:'#475569', textTransform:'uppercase', letterSpacing:'0.06em' }}>
                    Secure Password *
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const randomPw = 'Apex-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-' + Math.random().toString(36).slice(2, 8)
                      setNewSuperadminPassword(randomPw)
                    }}
                    style={{ background:'none', border:'none', color:'#0D9488', fontSize:11, fontWeight:700, cursor:'pointer' }}
                  >
                    Generate Secure Password
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Min. 8 characters"
                  value={newSuperadminPassword}
                  onChange={e => setNewSuperadminPassword(e.target.value)}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={{ display:'block', fontSize:11, fontWeight:700, color:'#475569', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:5 }}>
                  Phone Number (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. +233548126092"
                  value={newSuperadminPhone}
                  onChange={e => setNewSuperadminPhone(e.target.value)}
                  style={inputStyle}
                />
              </div>

              <div style={{ background:'#F0FDF4', border:'1px solid #BBF7D0', padding:'10px 14px', borderRadius:8, fontSize:11, color:'#166534', lineHeight:1.4 }}>
                <strong>Root Authority Notice:</strong> Superadmins bypass all tenant and module restrictions. Keep credentials strictly confidential.
              </div>
            </div>

            <div style={{ display:'flex', gap:8, borderTop:'1px solid #F1F5F9', paddingTop:14 }}>
              <Btn onClick={() => setAddSuperadminModal(false)} style={{ flex:1, justifyContent:'center' }}>Cancel</Btn>
              <Btn variant="primary" onClick={handleAddSuperadmin} disabled={addingSuperadmin} style={{ flex:2, justifyContent:'center' }}>
                {addingSuperadmin ? 'Creating Superadmin…' : 'Create Superadmin Account'}
              </Btn>
            </div>
          </div>
        </div>
      )}

      {/* RESET SUPERADMIN PASSWORD MODAL */}
      {pwModal && pwTargetUser && (
        <div style={{ position:'fixed', inset:0, background:'rgba(15,23,42,0.6)', backdropFilter:'blur(8px)', zIndex:650, display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}>
          <div className="sa-card" style={{ width:'100%', maxWidth:420, display:'flex', flexDirection:'column', gap:16, border:'1.5px solid #0D9488' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', borderBottom:'1px solid #F1F5F9', paddingBottom:12 }}>
              <div>
                <h3 style={{ fontSize:15, fontWeight:800, color:'#0F172A' }}>Reset Superadmin Password</h3>
                <p style={{ fontSize:11, color:'#64748B', marginTop:2 }}>{pwTargetUser.email}</p>
              </div>
              <button onClick={() => { setPwModal(false); setPwTargetUser(null) }} style={{ background:'none', border:'none', color:'#94A3B8', fontSize:20, cursor:'pointer', lineHeight:1 }}>×</button>
            </div>

            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <label style={{ fontSize:11, fontWeight:700, color:'#475569', textTransform:'uppercase', letterSpacing:'0.06em' }}>
                  New Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const randomPw = 'Apex-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-' + Math.random().toString(36).slice(2, 8)
                    setTargetNewPassword(randomPw)
                  }}
                  style={{ background:'none', border:'none', color:'#0D9488', fontSize:11, fontWeight:700, cursor:'pointer' }}
                >
                  Generate
                </button>
              </div>
              <input
                type="text"
                placeholder="Min. 8 characters"
                value={targetNewPassword}
                onChange={e => setTargetNewPassword(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div style={{ display:'flex', gap:8, borderTop:'1px solid #F1F5F9', paddingTop:14 }}>
              <Btn onClick={() => { setPwModal(false); setPwTargetUser(null) }} style={{ flex:1, justifyContent:'center' }}>Cancel</Btn>
              <Btn variant="primary" onClick={handleResetSuperadminPassword} disabled={savingPassword || !targetNewPassword} style={{ flex:2, justifyContent:'center' }}>
                {savingPassword ? 'Resetting…' : 'Confirm Password Reset'}
              </Btn>
            </div>
          </div>
        </div>
      )}
    </>
  )
}