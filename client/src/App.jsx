import { Navigate, Route, Routes } from 'react-router-dom'
import { SiteLayout } from './components/SiteLayout.jsx'
import { RouteGuard } from './components/RouteGuards.jsx'
import { HomePage } from './pages/PublicPages.jsx'
import { AuthPage, ForgotPasswordPage, ResetPasswordPage } from './pages/AuthPages.jsx'
import { DashboardPage, ProfilePage, MembershipHistoryPage, PaymentHistoryPage, MemberPassPage } from './pages/MemberPages.jsx'
import { AdminDashboardPage, AdminUsersPage, AdminMembershipsPage, AdminPaymentsPage, AdminPlansPage, AdminInquiriesPage, AdminCheckInPage } from './pages/AdminPages.jsx'

export default function App() {
  return <div className="neon-athletic"><SiteLayout><Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/about" element={<Navigate to="/#about" replace />} />
    <Route path="/services" element={<Navigate to="/#programs" replace />} />
    <Route path="/trainers" element={<Navigate to="/#trainers" replace />} />
    <Route path="/videos" element={<Navigate to="/#videos" replace />} />
    <Route path="/gallery" element={<Navigate to="/#gallery" replace />} />
    <Route path="/membership" element={<Navigate to="/#membership" replace />} />
    <Route path="/contact" element={<Navigate to="/#contact" replace />} />
    <Route path="/login" element={<AuthPage mode="login" />} />
    <Route path="/register" element={<AuthPage mode="register" />} />
    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    <Route path="/reset-password" element={<ResetPasswordPage />} />
    <Route element={<RouteGuard />}>
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/membership-history" element={<MembershipHistoryPage />} />
      <Route path="/payment-history" element={<PaymentHistoryPage />} />
      <Route path="/member-pass" element={<MemberPassPage />} />
    </Route>
    <Route element={<RouteGuard admin />}>
      <Route path="/admin" element={<AdminDashboardPage />} />
      <Route path="/admin/users" element={<AdminUsersPage />} />
      <Route path="/admin/memberships" element={<AdminMembershipsPage />} />
      <Route path="/admin/payments" element={<AdminPaymentsPage />} />
      <Route path="/admin/plans" element={<AdminPlansPage />} />
      <Route path="/admin/inquiries" element={<AdminInquiriesPage />} />
      <Route path="/admin/check-in" element={<AdminCheckInPage />} />
    </Route>
    <Route path="*" element={<main className="page-width empty-page"><p className="section-kicker">404 / NOT FOUND</p><h1>THIS ROUTE IS OFF THE MAP.</h1><a className="button button-orange" href="/">Back to FitZone</a></main>} />
  </Routes></SiteLayout></div>
}
