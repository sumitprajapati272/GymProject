FITZONE – PRODUCT REQUIREMENTS DOCUMENT (PRD)

Version: 1.0
Project Name: FitZone
Product Type: Full-Stack Gym Membership Website
Status: Development Planning

1. Product Overview

FitZone is a modern, responsive gym membership management platform that allows users to explore gym facilities, create accounts, purchase membership plans online and manage their memberships through a personal dashboard.

The platform will also provide an admin dashboard to manage users, membership plans, payments and gym operations.

The objective is to create a professional, secure and user-friendly gym website with a seamless online membership purchasing experience.

2. Project Objectives
Build a professional gym website named FitZone.
Allow users to register and log in securely.
Display different gym membership plans.
Enable online membership purchases.
Integrate Razorpay for payment processing.
Automatically activate memberships after verified successful payments.
Allow users to track membership status and expiry dates.
Provide an admin dashboard for gym management.
Build a responsive experience for desktop, tablet and mobile.
3. Target Users
3.1 Gym Members

Users who want to explore gym facilities, purchase memberships and manage their accounts.

3.2 Gym Administrators

Gym owners or authorized staff who manage customers, memberships, plans and payments.

4. Technology Stack
Layer	Technology
Frontend	React.js
Styling	CSS / Tailwind CSS
Backend	Node.js
Backend Framework	Express.js
Database	MongoDB Atlas
ODM	Mongoose
Authentication	JWT
Password Security	Bcrypt.js
Payment Gateway	Razorpay
UI Design	Google Stitch
Coding Agent	Google Antigravity
Version Control	Git and GitHub
5. UI/UX Requirements
5.1 Design Guidelines
Premium and modern gym branding.
Black and white primary theme with orange accents.
Professional typography.
High-quality gym and fitness imagery.
Smooth animations and transitions.
Consistent buttons, cards and navigation.
Responsive layouts.
Clear call-to-action buttons.
Accessible forms and readable text.
5.2 Website Pages
Home Page
About Us
Services
Membership Plans
Login
Registration
Forgot Password
User Dashboard
User Profile
Membership History
Payment History
Contact Us
Admin Dashboard
6. Functional Requirements
6.1 Home Page

The homepage should include:

Navigation bar with FitZone logo.
Hero section with fitness-related imagery.
Get Started / Join Now button.
About FitZone section.
Gym facilities and services.
Trainer information.
Membership plan preview.
Customer testimonials.
Contact information.
Footer with social media links.
6.2 User Authentication

Users should be able to:

Register using name, email and password.
Log in using email and password.
Log out securely.
Reset forgotten passwords.
Access protected dashboard pages.
Update their profile.

Requirements:

Passwords must be hashed using Bcrypt.js.
Authentication should use JWT.
Validate user input on both frontend and backend.
Prevent unauthorized access to protected APIs.
Use secure token handling.
6.3 Membership Management

The platform will provide three membership plans.

Plan	Duration
Monthly	1 Month
Half-Yearly	6 Months
Yearly	12 Months

Each plan should display:

Plan name.
Duration.
Price.
Membership benefits.
Facilities included.
Purchase Membership button.

Prices and plan benefits must be configurable by the administrator.

Membership statuses:

Pending
Active
Expired
Cancelled

Membership activation must happen only after successful server-side payment verification.

6.4 Razorpay Payment Integration

Users should be able to purchase memberships using Razorpay.

Payment workflow:

User selects a membership plan.
Frontend sends the selected plan to the backend.
Backend validates the plan and its price.
Backend creates a Razorpay order.
Frontend opens Razorpay Checkout.
User completes the payment.
Razorpay returns payment details.
Backend verifies the payment signature.
Backend confirms payment status.
Membership becomes active after successful verification.

Additional requirements:

Store payment ID and order ID.
Store payment amount and status.
Handle failed and cancelled payments.
Prevent duplicate payment processing.
Implement Razorpay webhooks for reliable payment reconciliation.
Never expose Razorpay secret keys in frontend code.

Payment statuses:

Created
Pending
Successful
Failed
Refunded
6.5 User Dashboard

After successful login, users should access a personalized dashboard.

Dashboard features:

Welcome message.
User profile information.
Current membership plan.
Membership start date.
Membership expiry date.
Remaining membership days.
Membership status.
Payment history.
Membership purchase history.
Renew Membership option.
Edit Profile option.

If the user has no active membership, display a clear option to explore available plans.

6.6 Admin Dashboard

Only authorized administrators should access the admin dashboard.

Admin functionalities:

Dashboard Overview

Total registered users.
Active memberships.
Expired memberships.
Total successful payments.
Recent registrations.
Recent transactions.

User Management

View all registered users.
Search users.
View user details.
Manage user status.

Membership Management

View all memberships.
Create and update membership plans.
Change plan pricing.
View membership expiry.
Track active and expired memberships.

Payment Management

View transactions.
Search payments.
Check payment status.
View transaction details.
Track failed and successful payments.
7. Database Requirements

Use MongoDB Atlas with Mongoose.

Required collections:

7.1 Users

Fields:

_id
name
email
password
role (user/admin)
phone
createdAt
updatedAt
7.2 MembershipPlans

Fields:

_id
name
durationInMonths
price
description
benefits
isActive
createdAt
updatedAt
7.3 Memberships

Fields:

_id
userId
planId
startDate
endDate
status
paymentId
createdAt
updatedAt
7.4 Payments

Fields:

_id
userId
membershipId
razorpayOrderId
razorpayPaymentId
amount
currency
status
paymentMethod
createdAt
updatedAt

Add appropriate indexes, unique constraints and references.

8. Backend API Requirements
Authentication APIs
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET /api/auth/me
POST /api/auth/forgot-password
POST /api/auth/reset-password
Membership APIs
GET /api/memberships/plans
GET /api/memberships/my-membership
GET /api/memberships/history
POST /api/memberships/renew
Payment APIs
POST /api/payments/create-order
POST /api/payments/verify
POST /api/payments/webhook
GET /api/payments/history
Admin APIs
GET /api/admin/dashboard
GET /api/admin/users
GET /api/admin/memberships
GET /api/admin/payments
POST /api/admin/plans
PUT /api/admin/plans/:id
DELETE /api/admin/plans/:id

All admin endpoints must have authentication and role-based authorization.

9. Security Requirements
Hash passwords using Bcrypt.js.
Use JWT-based authentication.
Implement role-based access control.
Validate and sanitize incoming requests.
Protect sensitive environment variables.
Use HTTPS in production.
Implement rate limiting on authentication endpoints.
Configure CORS securely.
Verify Razorpay signatures on the backend.
Validate payment amounts against stored membership plans.
Implement webhook signature verification.
Prevent duplicate membership activation.
Never trust payment success information received only from the frontend.
10. Non-Functional Requirements
Performance
Fast page loading.
Optimized images.
Efficient database queries.
Responsive interactions.
Scalability
Modular backend architecture.
Reusable React components.
Maintainable API structure.
Reliability
Proper error handling.
Payment failure handling.
Consistent database updates.
Payment and membership reconciliation.
Responsiveness
Desktop support.
Tablet support.
Mobile support.
Maintainability
Separate routes, controllers, models and middleware.
Reusable frontend components.
Clear naming conventions.
Documented APIs.
11. Project Folder Structure

FitZone/ │ ├── client/ │ ├── public/ │ └── src/ │ ├── assets/ │ ├── components/ │ ├── pages/ │ ├── layouts/ │ ├── context/ │ ├── hooks/ │ ├── services/ │ ├── utils/ │ ├── App.jsx │ └── main.jsx │ ├── server/ │ ├── config/ │ ├── controllers/ │ ├── middleware/ │ ├── models/ │ ├── routes/ │ ├── services/ │ ├── utils/ │ ├── server.js │ └── .env │ ├── .gitignore └── README.md

12. Development Phases

Phase 1: UI/UX Design using Google Stitch.

Phase 2: Project initialization and environment setup using Antigravity.

Phase 3: React frontend development.

Phase 4: Node.js and Express backend development.

Phase 5: MongoDB Atlas integration.

Phase 6: User authentication and authorization.

Phase 7: Membership plan management.

Phase 8: Razorpay payment integration.

Phase 9: User and Admin dashboard development.

Phase 10: Testing, bug fixing and deployment.

13. Testing Requirements

Test the following scenarios:

Successful user registration.
Duplicate email registration.
Successful login.
Invalid login credentials.
Unauthorized dashboard access.
Membership plan selection.
Successful payment.
Failed payment.
Cancelled payment.
Invalid payment signature.
Duplicate webhook delivery.
Membership activation.
Membership expiry.
Admin access restrictions.
Mobile responsiveness.
14. Acceptance Criteria

The project will be considered ready for its initial production release when:

Users can register and log in successfully.
Users can explore all available membership plans.
Users can purchase memberships through Razorpay.
Payment verification happens securely on the backend.
Memberships activate only after verified successful payments.
Users can see membership details in their dashboards.
Users can see their payment history.
Admins can manage users, plans and transactions.
All protected APIs enforce the correct permissions.
The website works across desktop, tablet and mobile.
Critical payment and authentication test cases pass.
Production environment variables and secrets are configured securely.
15. Future Enhancements

These features are not part of the initial MVP but can be introduced later:

QR code-based gym entry.
Attendance tracking.
Personal trainer booking.
Workout plans.
Diet and nutrition tracking.
Push notifications.
Membership renewal reminders.
Referral and discount system.
Multi-branch gym management.
Mobile application.
16. Final Product Vision

FitZone aims to provide a complete digital gym membership experience where customers can discover gym facilities, purchase memberships online, make secure payments and manage their fitness memberships from one platform.

The initial release will focus on a reliable membership purchasing workflow, secure authentication, user dashboards and administrative management.

Primary Goal: Build a production-ready, scalable and professional gym membership platform using the specified technology stack.