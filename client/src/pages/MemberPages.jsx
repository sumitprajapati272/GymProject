import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import useSWR from 'swr'
import { QRCodeSVG } from 'qrcode.react'
import { ArrowRight, BadgeCheck, CalendarDays, CreditCard, Download, RotateCw, UserRound } from 'lucide-react'
import { api, apiError, fetcher } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'

const memberLinks = [['Overview', '/dashboard'], ['Profile', '/profile'], ['Membership history', '/membership-history'], ['Payment history', '/payment-history'], ['QR member pass', '/member-pass']]

function PortalShell({ title, eyebrow, children }) {
  return <main className="page-width portal-page"><aside className="portal-sidebar"><div className="section-kicker">FITZONE / MEMBER</div><nav aria-label="Member portal">{memberLinks.map(([label, href]) => <NavLink key={href} to={href} className={({ isActive }) => isActive ? 'active' : undefined}>{label}</NavLink>)}</nav></aside><section className="portal-content"><div className="section-kicker">{eyebrow}</div><h1>{title}</h1>{children}</section></main>
}

function DataState({ isLoading, error, children }) {
  if (isLoading) return <p className="loading-state" role="status">Loading your FitZone account…</p>
  if (error) return <p className="form-error" role="alert">{apiError(error, 'Your account data could not be loaded.')}</p>
  return children
}

export function DashboardPage() {
  const { user } = useAuth()
  const { data, isLoading, error } = useSWR('/memberships/current', fetcher)
  const membership = data?.membership
  return <PortalShell eyebrow="MEMBER SPACE / OVERVIEW" title={<>WELCOME, <span>{user?.name?.split(' ')[0]?.toUpperCase()}.</span></>}>
    <p className="portal-lede">Your FitZone membership, activity, and account details in one place.</p>
    <DataState isLoading={isLoading} error={error}>
      {membership ? <article className="member-card"><div className="member-card-top"><span className="section-kicker">ACTIVE MEMBERSHIP</span><span className="status-pill status-active">ACTIVE</span></div><h2>{membership.planId?.name || 'FitZone Member'}</h2><p>Valid through {new Date(membership.endDate).toLocaleDateString()}</p><div className="member-card-metrics"><div><span>Days remaining</span><strong>{membership.daysRemaining}</strong></div><div><span>Started</span><strong>{new Date(membership.startDate).toLocaleDateString()}</strong></div></div><div className="portal-actions"><Link className="button button-orange" to="/membership">Renew membership <RotateCw size={16} /></Link><Link className="button button-outline" to="/member-pass">Open member pass <ArrowRight size={16} /></Link></div></article> : <article className="empty-panel"><div className="section-kicker">YOUR NEXT CHAPTER</div><h2>No active membership yet.</h2><p>Explore current plans and choose the option that suits your training.</p><Link className="button button-orange" to="/membership">Explore memberships <ArrowRight size={16} /></Link></article>}
    </DataState>
    <div className="portal-shortcuts"><Link to="/profile"><UserRound size={18} /><span>Update your profile</span><ArrowRight size={16} /></Link><Link to="/payment-history"><CreditCard size={18} /><span>View payment history</span><ArrowRight size={16} /></Link><Link to="/membership-history"><CalendarDays size={18} /><span>Membership history</span><ArrowRight size={16} /></Link></div>
  </PortalShell>
}

export function ProfilePage() {
  const { user, refreshUser } = useAuth()
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [isError, setIsError] = useState(false)
  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setNotice('')
    setIsError(false)
    const body = Object.fromEntries(new FormData(event.currentTarget))
    try {
      const response = await api.put('/auth/profile', body)
      await refreshUser(response.data.user, false)
      setNotice('Profile updated.')
    } catch (error) { setNotice(apiError(error)); setIsError(true) }
    finally { setBusy(false) }
  }
  return <PortalShell eyebrow="MEMBER SPACE / PROFILE" title="YOUR PROFILE."><form className="form-card profile-form" onSubmit={submit}><label>Full name<input name="name" defaultValue={user?.name || ''} minLength="2" maxLength="80" required /></label><label>Email address<input type="email" value={user?.email || ''} readOnly /></label><label>Phone<input name="phone" type="tel" defaultValue={user?.phone || ''} maxLength="24" /></label><button className="button button-orange" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save profile'} <ArrowRight size={16} /></button>{notice && <p role={isError ? 'alert' : 'status'} className={isError ? 'form-error' : 'form-success'}>{notice}</p>}</form></PortalShell>
}

export function MembershipHistoryPage() {
  const { data, isLoading, error } = useSWR('/memberships/history', fetcher)
  const entries = data?.memberships || []
  return <PortalShell eyebrow="MEMBER SPACE / MEMBERSHIPS" title="YOUR MEMBERSHIP HISTORY."><DataState isLoading={isLoading} error={error}>{entries.length ? <div className="table-wrap"><table><thead><tr><th>Plan</th><th>Start</th><th>Expiry</th><th>Status</th></tr></thead><tbody>{entries.map((entry) => <tr key={entry._id}><td>{entry.planId?.name || 'Membership'}</td><td>{new Date(entry.startDate).toLocaleDateString()}</td><td>{new Date(entry.endDate).toLocaleDateString()}</td><td><span className={`status-pill status-${entry.status}`}>{entry.status}</span></td></tr>)}</tbody></table></div> : <div className="empty-panel">No membership history is available yet. <Link to="/membership">Explore plans</Link></div>}</DataState></PortalShell>
}

export function PaymentHistoryPage() {
  const { data, isLoading, error } = useSWR('/payments/history', fetcher)
  const entries = data?.payments || []
  return <PortalShell eyebrow="MEMBER SPACE / TRANSACTIONS" title="PAYMENT HISTORY."><DataState isLoading={isLoading} error={error}>{entries.length ? <div className="table-wrap"><table><thead><tr><th>Date</th><th>Plan</th><th>Amount</th><th>Status</th><th>Receipt</th></tr></thead><tbody>{entries.map((payment) => <tr key={payment._id}><td>{new Date(payment.createdAt).toLocaleDateString()}</td><td>{payment.planId?.name || 'Membership'}</td><td>₹{(payment.amountPaise / 100).toLocaleString('en-IN')}</td><td><span className={`status-pill status-${payment.status}`}>{payment.status}</span></td><td>{payment.status === 'successful' ? <button className="table-action" type="button" onClick={() => window.print()} aria-label="Print payment history"><Download size={15} /> Print</button> : '—'}</td></tr>)}</tbody></table></div> : <div className="empty-panel">No payments are recorded yet. <Link to="/membership">View memberships</Link></div>}</DataState></PortalShell>
}

export function MemberPassPage() {
  const { data, isLoading, error, mutate } = useSWR('/memberships/pass', fetcher)
  const pass = data?.pass
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  async function rotate() {
    setBusy(true)
    setMessage('')
    try { await api.post('/memberships/pass/rotate'); await mutate(); setMessage('A new QR pass has been created. The previous code is no longer valid.') }
    catch (requestError) { setMessage(apiError(requestError)); }
    finally { setBusy(false) }
  }
  return <PortalShell eyebrow="MEMBER SPACE / CHECK-IN" title="YOUR FITZONE PASS."><DataState isLoading={isLoading} error={error}>{pass ? <article className="pass-card"><div className="pass-card-copy"><div className="member-card-top"><span className="section-kicker">FITZONE MEMBER</span><BadgeCheck size={19} aria-label="Verified membership" /></div><h2>{pass.memberName}</h2><p>{pass.plan} membership</p><p>Valid through {new Date(pass.expiresAt).toLocaleDateString()}</p><code>{pass.membershipId.slice(-10).toUpperCase()}</code><button className="button button-outline" type="button" onClick={rotate} disabled={busy}>{busy ? 'Refreshing…' : 'Refresh QR pass'} <RotateCw size={15} /></button></div><div className="pass-qr"><QRCodeSVG value={`${window.location.origin}/admin/check-in?token=${encodeURIComponent(pass.token)}`} size={184} level="M" includeMargin title="FitZone member check-in QR code" /><span>SHOW AT FITZONE CHECK-IN</span></div>{message && <p role="status" className="form-success">{message}</p>}</article> : <div className="empty-panel"><p>An active membership is required to issue a QR member pass.</p><Link to="/membership" className="button button-orange">Explore plans <ArrowRight size={16} /></Link></div>}</DataState></PortalShell>
}
