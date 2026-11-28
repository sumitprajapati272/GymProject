import { useState } from 'react'
import { Link, NavLink, useSearchParams } from 'react-router-dom'
import useSWR from 'swr'
import { ArrowRight, Search, Users, CreditCard, Dumbbell, MessageSquareText, ShieldCheck } from 'lucide-react'
import { api, apiError, fetcher } from '../lib/api.js'

const adminLinks = [['Overview', '/admin'], ['Members', '/admin/users'], ['Memberships', '/admin/memberships'], ['Payments', '/admin/payments'], ['Plans', '/admin/plans'], ['Inquiries', '/admin/inquiries']]

function AdminShell({ eyebrow, title, children }) {
  return <main className="page-width portal-page"><aside className="portal-sidebar"><div className="section-kicker">FITZONE / ADMIN</div><nav aria-label="Admin navigation">{adminLinks.map(([label, href]) => <NavLink key={href} to={href} end={href === '/admin'} className={({ isActive }) => isActive ? 'active' : undefined}>{label}</NavLink>)}</nav></aside><section className="portal-content"><div className="section-kicker">{eyebrow}</div><h1>{title}</h1>{children}</section></main>
}

function AdminData({ data, error, isLoading, children }) {
  if (isLoading) return <p className="loading-state" role="status">Loading administrator data…</p>
  if (error) return <p className="form-error" role="alert">{apiError(error, 'Administrator data could not be loaded.')}</p>
  return children(data)
}

function formatDate(date) { return date ? new Date(date).toLocaleDateString() : '—' }
function money(paise) { return `₹${((paise || 0) / 100).toLocaleString('en-IN')}` }

export function AdminDashboardPage() {
  const { data, error, isLoading } = useSWR('/admin/dashboard', fetcher)
  const metrics = data?.metrics
  const tiles = metrics ? [
    ['Registered members', metrics.users, Users], ['Active memberships', metrics.activeMemberships, Dumbbell], ['Expired memberships', metrics.expiredMemberships, ShieldCheck], ['Successful payments', metrics.successfulPayments, CreditCard], ['Open inquiries', metrics.openInquiries, MessageSquareText],
  ] : []
  return <AdminShell eyebrow="ADMIN / LIVE OVERVIEW" title="FITZONE OPERATIONS."><AdminData data={data} error={error} isLoading={isLoading}>{() => <><div className="metrics-grid">{tiles.map(([label, value, Icon]) => <article className="metric-card" key={label}><Icon size={18} /><span>{label}</span><strong>{value}</strong></article>)}</div><div className="admin-split"><section className="admin-panel"><h2>Recent members</h2>{(data.recentUsers || []).map((member) => <div className="list-row" key={member._id}><div><strong>{member.name}</strong><span>{member.email}</span></div><time>{formatDate(member.createdAt)}</time></div>)}{!data.recentUsers?.length && <p className="quiet-note">No member accounts yet.</p>}</section><section className="admin-panel"><h2>Recent payments</h2>{(data.recentPayments || []).map((payment) => <div className="list-row" key={payment._id}><div><strong>{payment.userId?.name || 'Member'}</strong><span>{payment.planId?.name || 'Plan'} · {money(payment.amountPaise)}</span></div><span className={`status-pill status-${payment.status}`}>{payment.status}</span></div>)}{!data.recentPayments?.length && <p className="quiet-note">No payments have been recorded.</p>}</section></div></>}</AdminData></AdminShell>
}

export function AdminUsersPage() {
  const [query, setQuery] = useState('')
  const { data, error, isLoading, mutate } = useSWR(`/admin/users?q=${encodeURIComponent(query)}`, fetcher)
  const [notice, setNotice] = useState('')
  async function toggle(user) {
    setNotice('')
    try { await api.patch(`/admin/users/${user._id}/status`, { isActive: !user.isActive }); await mutate(); }
    catch (requestError) { setNotice(apiError(requestError)) }
  }
  return <AdminShell eyebrow="ADMIN / MEMBERS" title="MEMBER MANAGEMENT."><label className="search-field"><Search size={17} /><span className="sr-only">Search members</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name or email" /></label>{notice && <p role="alert" className="form-error">{notice}</p>}<AdminData data={data} error={error} isLoading={isLoading}>{({ users }) => <div className="table-wrap"><table><thead><tr><th>Member</th><th>Phone</th><th>Role</th><th>Joined</th><th>Status</th><th>Action</th></tr></thead><tbody>{users.map((user) => <tr key={user._id}><td><strong>{user.name}</strong><br /><span className="quiet-note">{user.email}</span></td><td>{user.phone || '—'}</td><td>{user.role}</td><td>{formatDate(user.createdAt)}</td><td><span className={`status-pill ${user.isActive ? 'status-active' : 'status-suspended'}`}>{user.isActive ? 'Active' : 'Suspended'}</span></td><td><button className="table-action" type="button" onClick={() => toggle(user)}>{user.isActive ? 'Suspend' : 'Restore'}</button></td></tr>)}</tbody></table>{!users.length && <p className="quiet-note">No matching members.</p>}</div>}</AdminData></AdminShell>
}

export function AdminMembershipsPage() {
  const { data, error, isLoading } = useSWR('/admin/memberships', fetcher)
  return <AdminShell eyebrow="ADMIN / MEMBERSHIPS" title="MEMBERSHIP TRACKING."><AdminData data={data} error={error} isLoading={isLoading}>{({ memberships }) => <div className="table-wrap"><table><thead><tr><th>Member</th><th>Plan</th><th>Started</th><th>Expires</th><th>Status</th></tr></thead><tbody>{memberships.map((entry) => <tr key={entry._id}><td>{entry.userId?.name || 'Member'}<br /><span className="quiet-note">{entry.userId?.email}</span></td><td>{entry.planId?.name}</td><td>{formatDate(entry.startDate)}</td><td>{formatDate(entry.endDate)}</td><td><span className={`status-pill status-${entry.status}`}>{entry.status}</span></td></tr>)}</tbody></table>{!memberships.length && <p className="quiet-note">No memberships recorded.</p>}</div>}</AdminData></AdminShell>
}

export function AdminPaymentsPage() {
  const { data, error, isLoading } = useSWR('/admin/payments', fetcher)
  return <AdminShell eyebrow="ADMIN / PAYMENTS" title="TRANSACTION HISTORY."><AdminData data={data} error={error} isLoading={isLoading}>{({ payments }) => <div className="table-wrap"><table><thead><tr><th>Member</th><th>Plan</th><th>Amount</th><th>Order ID</th><th>Status</th><th>Date</th></tr></thead><tbody>{payments.map((payment) => <tr key={payment._id}><td>{payment.userId?.name || 'Member'}<br /><span className="quiet-note">{payment.userId?.email}</span></td><td>{payment.planId?.name || '—'}</td><td>{money(payment.amountPaise)}</td><td><code>{payment.razorpayOrderId}</code></td><td><span className={`status-pill status-${payment.status}`}>{payment.status}</span></td><td>{formatDate(payment.createdAt)}</td></tr>)}</tbody></table>{!payments.length && <p className="quiet-note">No payment records.</p>}</div>}</AdminData></AdminShell>
}

export function AdminPlansPage() {
  const { data, error, isLoading, mutate } = useSWR('/admin/plans', fetcher)
  const initial = { name: 'Basic', durationInMonths: 1, price: '', description: '', benefits: '', excludedBenefits: '', badge: '' }
  const [form, setForm] = useState(initial)
  const [editing, setEditing] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  function updateField(event) { setForm((current) => ({ ...current, [event.target.name]: event.target.value })) }
  function chooseDuration(name) { setForm((current) => ({ ...current, name, durationInMonths: name === 'Half-Yearly' ? 6 : name === 'Yearly' ? 12 : 1 })) }
  function edit(plan) {
    setEditing(plan._id)
    setForm({ name: plan.name, durationInMonths: plan.durationInMonths, price: String(plan.pricePaise / 100), description: plan.description, benefits: (plan.benefits || []).join('\n'), excludedBenefits: (plan.excludedBenefits || []).join('\n'), badge: plan.badge || '' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setNotice('')
    const payload = { name: form.name, durationInMonths: Number(form.durationInMonths), pricePaise: Math.round(Number(form.price) * 100), description: form.description, benefits: form.benefits.split('\n').map((value) => value.trim()).filter(Boolean), excludedBenefits: form.excludedBenefits.split('\n').map((value) => value.trim()).filter(Boolean), badge: form.badge.trim(), isActive: true }
    try {
      if (editing) await api.put(`/admin/plans/${editing}`, payload)
      else await api.post('/admin/plans', payload)
      setForm(initial); setEditing(''); setNotice('Plan saved.'); await mutate()
    } catch (requestError) { setNotice(apiError(requestError)) }
    finally { setBusy(false) }
  }
  async function deactivate(plan) {
    if (!window.confirm(`Deactivate ${plan.name}? Existing memberships will be preserved.`)) return
    try { await api.delete(`/admin/plans/${plan._id}`); await mutate(); setNotice('Plan deactivated.') }
    catch (requestError) { setNotice(apiError(requestError)) }
  }
  return <AdminShell eyebrow="ADMIN / PRICING" title="MEMBERSHIP PLANS."><form className="form-card plan-admin-form" onSubmit={submit}><h2>{editing ? 'Update plan' : 'Create membership plan'}</h2><div className="form-grid"><label>Plan name<select name="name" value={form.name} onChange={(event) => chooseDuration(event.target.value)}><option>Basic</option><option>Pro</option><option>Elite</option><option>Monthly</option><option>Half-Yearly</option><option>Yearly</option></select></label><label>Duration<input value={`${form.durationInMonths} month${form.durationInMonths === 1 ? '' : 's'}`} readOnly /></label><label>Price (INR)<input name="price" type="number" min="1" step="0.01" value={form.price} onChange={updateField} required /></label><label>Description<input name="description" minLength="5" maxLength="240" value={form.description} onChange={updateField} required /></label></div><label>Benefits <span className="quiet-note">(one per line)</span><textarea name="benefits" rows="4" maxLength="1000" value={form.benefits} onChange={updateField} /></label><label>Not included <span className="quiet-note">(one per line, shown struck through)</span><textarea name="excludedBenefits" rows="3" maxLength="1000" value={form.excludedBenefits} onChange={updateField} /></label><label>Badge <span className="quiet-note">(optional, e.g. MOST POPULAR)</span><input name="badge" maxLength="30" value={form.badge} onChange={updateField} /></label><div className="portal-actions"><button className="button button-orange" type="submit" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Create plan'} <ArrowRight size={16} /></button>{editing && <button className="button button-outline" type="button" onClick={() => { setEditing(''); setForm(initial) }}>Cancel edit</button>}</div>{notice && <p role="status" className="form-success">{notice}</p>}</form><AdminData data={data} error={error} isLoading={isLoading}>{({ plans }) => <div className="plan-admin-list">{plans.map((plan) => <article className="admin-panel list-row" key={plan._id}><div><strong>{plan.name} · {money(plan.pricePaise)}</strong><span>{plan.durationInMonths} month{plan.durationInMonths === 1 ? '' : 's'} · {plan.isActive ? 'Published' : 'Inactive'}</span></div><div className="portal-actions"><button className="table-action" type="button" onClick={() => edit(plan)}>Edit</button>{plan.isActive && <button className="table-action destructive-action" type="button" onClick={() => deactivate(plan)}>Deactivate</button>}</div></article>)}{!plans.length && <p className="quiet-note">Add the approved membership rates to publish plans.</p>}</div>}</AdminData></AdminShell>
}

export function AdminInquiriesPage() {
  const { data, error, isLoading, mutate } = useSWR('/admin/inquiries', fetcher)
  const [notice, setNotice] = useState('')
  async function update(inquiry, status) {
    setNotice('')
    try { await api.patch(`/admin/inquiries/${inquiry._id}/status`, { status }); await mutate() }
    catch (requestError) { setNotice(apiError(requestError)) }
  }
  return <AdminShell eyebrow="ADMIN / CONTACT" title="INQUIRY MANAGEMENT.">{notice && <p role="alert" className="form-error">{notice}</p>}<AdminData data={data} error={error} isLoading={isLoading}>{({ inquiries }) => <div className="inquiry-list">{inquiries.map((inquiry) => <article className="admin-panel inquiry-card" key={inquiry._id}><div className="member-card-top"><div><strong>{inquiry.name}</strong><p><a href={`mailto:${inquiry.email}`}>{inquiry.email}</a>{inquiry.phone && ` · ${inquiry.phone}`}</p></div><span className={`status-pill status-${inquiry.status}`}>{inquiry.status}</span></div><p className="section-kicker">{inquiry.category.toUpperCase()} · {formatDate(inquiry.createdAt)}{inquiry.membershipPlan && ` · PLAN: ${inquiry.membershipPlan.toUpperCase()}`}{inquiry.rating && ` · EXPERIENCE ${inquiry.rating}/5`}</p><p>{inquiry.message || 'No message provided.'}</p><label>Update status<select value={inquiry.status} onChange={(event) => update(inquiry, event.target.value)}><option value="new">New</option><option value="in-progress">In progress</option><option value="resolved">Resolved</option></select></label></article>)}{!inquiries.length && <p className="empty-panel">No inquiries have been submitted yet.</p>}</div>}</AdminData></AdminShell>
}

export function AdminCheckInPage() {
  const [params] = useSearchParams()
  const token = params.get('token')
  const { data, error, isLoading } = useSWR(token ? `/admin/check-in/${encodeURIComponent(token)}` : null, fetcher)
  return <AdminShell eyebrow="ADMIN / MEMBER ACCESS" title="CHECK-IN VALIDATION.">{!token ? <div className="empty-panel">Scan a FitZone member QR pass to validate access.</div> : <AdminData data={data} error={error} isLoading={isLoading}>{({ member }) => <article className="member-card checkin-card"><div className="member-card-top"><span className="section-kicker">MEMBERSHIP VALID</span><ShieldCheck size={20} aria-label="Valid membership" /></div><h2>{member.name}</h2><p>{member.email}</p><p>{member.plan} · valid through {formatDate(member.expiresAt)}</p><span className="status-pill status-active">ACTIVE</span></article>}</AdminData>}</AdminShell>
}
