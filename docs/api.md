# FitZone API reference

Base path: `/api`. JSON request/response bodies except the Razorpay webhook. Session routes use the `fitzone_session` HttpOnly cookie. Admin routes require a signed-in user with the server-managed `admin` role.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | Public | API and MongoDB connectivity status |
| POST | `/auth/register` | Public, rate-limited | Register a member; role is never accepted from the client |
| POST | `/auth/login` | Public, rate-limited | Sign in and issue a secure session cookie |
| POST | `/auth/logout` | Public | Clear session cookie |
| GET | `/auth/me` | Member | Current session user |
| POST | `/auth/forgot-password` | Public, rate-limited | Request one-time reset email; response avoids account enumeration |
| POST | `/auth/reset-password` | Public, rate-limited | Consume a valid one-time reset token |
| GET/PUT | `/auth/profile` | Member | View/update name and phone |
| GET | `/membership-plans/plans` or `/memberships/plans` | Public | Active plans and checkout readiness |
| GET | `/memberships/current` | Member | Current active membership and remaining days |
| GET | `/memberships/history` | Member | Membership history |
| GET | `/memberships/pass` | Member | Issue/read current active membership QR token |
| POST | `/memberships/pass/rotate` | Member | Revoke previous QR token and issue another |
| POST | `/payments/create-order` | Member, rate-limited | Create Razorpay order from server-side plan price |
| POST | `/payments/verify` | Member, rate-limited | Verify signature, captured status, amount, currency, and activate once |
| POST | `/payments/cancel` | Member | Record failed/cancelled checkout attempt |
| POST | `/payments/webhook` | Razorpay | Verify raw-body signature and reconcile captured payments |
| GET | `/payments/history` | Member | Payment history |
| POST | `/contact` | Public, rate-limited | Validate and store contact inquiry |
| GET | `/admin/dashboard` | Admin | Live dashboard metrics and recent activity |
| GET | `/admin/users?q=` | Admin | Search/list users |
| PATCH | `/admin/users/:id/status` | Admin | Activate/suspend member |
| GET | `/admin/memberships` | Admin | List membership records |
| GET | `/admin/payments` | Admin | List payment records |
| GET/POST | `/admin/plans` | Admin | List/create plans |
| PUT/DELETE | `/admin/plans/:id` | Admin | Update/deactivate plans; deactivation preserves history |
| GET | `/admin/inquiries` | Admin | List contact inquiries |
| PATCH | `/admin/inquiries/:id/status` | Admin | Update inquiry status |
| GET | `/admin/check-in/:token` | Admin | Validate an opaque member pass token |

## Payment invariants

- The server loads the active plan and amount; the browser cannot choose an amount.
- Razorpay secrets never leave the server.
- Checkout success is not trusted by itself. Signature, provider-captured status, order ID, amount, and INR currency are verified before membership activation.
- MongoDB transaction and unique payment references prevent duplicate activation. Webhook signatures use the raw request body; repeated delivery is idempotent.
- Configure Razorpay to send captured-payment events to `/api/payments/webhook` and use the same webhook secret in `RAZORPAY_WEBHOOK_SECRET`.
