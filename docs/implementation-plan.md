# FitZone implementation plan

1. **Audit and preserve** — inspect the original ZIP, PRD, Stitch design files, environment references, and routes. Keep the original archive as a separate backup and record the architecture mismatch.
2. **Build the Vite client** — preserve FitZone’s visual system; implement public program, contact, membership, and content pages; add account and member/admin portals using React Router and cookie-backed API access.
3. **Build the Express API** — implement MongoDB models and routes for users, plans, memberships, payments, inquiries, and admin operations; validate all user input and protect privileged routes.
4. **Integrate external services** — keep Razorpay and SMTP server credentials in environment variables; configure signed webhooks and verified payment activation; use approved FitZone prices and business data only.
5. **Verify and deliver** — run repeatable tests and production frontend build; exercise API/database/browser paths that the available configuration permits; report remaining blockers and create a clean ZIP excluding secrets and generated dependencies.
