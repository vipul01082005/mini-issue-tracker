Mini Issue Tracker — Blueprint and Phase Plan
MERN stack · JWT in HTTP-only cookies · 9 resumable phases · Drafted December 8, 2026
How to use this document
Work through the phases in order. Every phase ends at a safe stopping point: the app runs, everything built so far works, and you can commit and walk away. When you come back, find the first unchecked phase in the tracker below, copy its Resume prompt into a chat with Claude, and carry on.
Tip: make one git commit (or tag, like phase-3-done) at the end of every phase so you can always roll back.
Progress tracker
[x] Phase 0 — Project setup
[x] Phase 1 — Backend foundation
[x] Phase 2 — Authentication API
[x] Phase 3 — Issues API (CRUD, authorization, search, filters)
[x] Phase 4 — Frontend foundation and auth screens
[x] Phase 5 — Issues UI
[x] Phase 6 — Hardening and polish
[x] Phase 7 — Testing
[x] Phase 8 — Documentation and deployment
1. Stack decision
I chose MERN (MongoDB, Express, React, Node) for three reasons:
1.  The client/server split maps cleanly onto phases. The whole backend can be finished and tested in Postman before any UI exists, which is ideal if you want to stop and resume.
2.  Express middleware is a natural fit for the 'use authentication middleware' requirement.
3.  Cookie handling is explicit and easy to reason about.
If you would rather have a single codebase with Next.js (App Router + Mongoose), the phases and data model stay the same; only the folder layout changes. Ask and I will convert this plan.
Layer
Choice
Purpose
Database
MongoDB + Mongoose (Atlas or local)
Persistent storage
API
Node.js + Express
REST endpoints
Validation
Zod
Input validation on every request
Password hashing
bcryptjs
Secure password storage
Auth
jsonwebtoken + cookie-parser
JWT in an HTTP-only cookie
Security
helmet, cors, express-rate-limit
Headers, origin control, brute-force protection
Frontend
React (Vite) + React Router
SPA and route protection
HTTP client
Axios with withCredentials
Sends the cookie automatically
2. System architecture
Browser (React SPA)
   |  Axios requests, cookie sent automatically (withCredentials)
   v
Express API
   |  helmet -> cors -> json -> cookieParser -> routes -> errorHandler
   |
   |-- /api/auth/*     register, login, logout (public), me (protected)
   |-- /api/issues/*   all routes protected by requireAuth
   v
Mongoose models --> MongoDB (users, issues)
Auth flow
1.  Register or login succeeds, so the server signs a JWT containing only the user id and sets it as a cookie named token (httpOnly, sameSite, secure in production, 1 day expiry).
2.  The browser sends the cookie on every request. JavaScript on the page can never read it, which blocks token theft via XSS.
3.  On page load the client calls GET /api/auth/me to restore the session.
4.  Logout clears the cookie on the server.
Two layers of route protection
• Client ProtectedRoute: user experience only (redirects to login).
• Server requireAuth middleware: the real security. Never rely on the client layer alone.
3. Data models
User
Field
Type
Rules
name
String
required, trimmed, 2 to 50 chars
email
String
required, unique, lowercase, valid format
password
String
required, min 8 chars, stored as bcrypt hash, select: false
createdAt / updatedAt
Date
automatic timestamps
Issue
Field
Type
Rules
title
String
required, trimmed, 3 to 100 chars
description
String
optional, max 1000 chars
priority
String
enum: low, medium, high (default medium)
status
String
enum: open, in-progress, resolved (default open)
owner
ObjectId (ref User)
required, set by the server only
createdAt / updatedAt
Date
automatic timestamps
Index: { owner: 1, createdAt: -1 } so each user's list loads fast, newest first.
4. API design
Method
Endpoint
Auth
Purpose
POST
/api/auth/register
Public
Create account
POST
/api/auth/login
Public
Log in, set cookie
POST
/api/auth/logout
Public
Clear cookie
GET
/api/auth/me
Required
Return current user
GET
/api/issues
Required
List my issues (search, filters, pagination)
POST
/api/issues
Required
Create issue
GET
/api/issues/:id
Required
Get one of my issues
PATCH
/api/issues/:id
Required
Update details, priority, status
DELETE
/api/issues/:id
Required
Delete one of my issues
Query params for GET /api/issues: search (partial, case-insensitive title match), status, priority, page, limit. All combine with AND.
Response convention: success returns { success: true, data }; failure returns { success: false, message, errors? }.
Status codes: 200 OK, 201 created, 400 validation error, 401 not logged in, 404 not found (or not yours), 409 email already registered, 429 too many requests, 500 unexpected error.
5. Security and authorization rules
• Hash passwords with bcrypt (cost 10 to 12). Never return the password field in any response.
• Login failures always say 'Invalid email or password', so attackers cannot tell which part was wrong.
• JWT payload holds only the user id. The secret lives in an environment variable.
• Ownership scoping: every issue query includes the owner, for example Issue.findOne({ _id, owner: req.user.id }).
• If an issue is not found or belongs to someone else, return 404 (not 403) so its existence is never leaked.
• Validate :id as a real ObjectId before querying.
• Whitelist updatable fields (title, description, priority, status). Never accept owner from the request body.
• Escape the search string before building a regex, to prevent regex injection.
• Add helmet, a JSON body size limit, and rate limiting on login and register.
6. Project structure
mini-issue-tracker/
|-- README.md
|-- .gitignore
|-- server/
|   |-- package.json
|   |-- .env.example
|   `-- src/
|       |-- server.js              # connect DB, start listening
|       |-- app.js                 # express app, middleware, routes
|       |-- config/
|       |   |-- env.js             # read and check environment variables
|       |   `-- db.js              # mongoose connection
|       |-- models/
|       |   |-- User.js
|       |   `-- Issue.js
|       |-- controllers/
|       |   |-- auth.controller.js
|       |   `-- issue.controller.js
|       |-- routes/
|       |   |-- auth.routes.js
|       |   `-- issue.routes.js
|       |-- middleware/
|       |   |-- auth.middleware.js     # requireAuth
|       |   |-- validate.middleware.js # runs zod schemas
|       |   |-- rateLimit.middleware.js
|       |   |-- notFound.middleware.js
|       |   `-- error.middleware.js    # central error handler
|       |-- validators/
|       |   |-- auth.validator.js
|       |   `-- issue.validator.js
|       `-- utils/
|           |-- ApiError.js
|           |-- asyncHandler.js
|           `-- token.js               # sign JWT, set and clear cookie
`-- client/
    |-- package.json
    |-- vite.config.js                 # proxy /api to the server
    `-- src/
        |-- main.jsx
        |-- App.jsx                    # routes
        |-- api/
        |   |-- axios.js               # instance with withCredentials
        |   |-- auth.api.js
        |   `-- issues.api.js
        |-- context/
        |   `-- AuthContext.jsx
        |-- hooks/
        |   `-- useDebounce.js
        |-- components/
        |   |-- Navbar.jsx
        |   |-- ProtectedRoute.jsx
        |   |-- IssueCard.jsx
        |   |-- IssueForm.jsx
        |   |-- IssueFilters.jsx
        |   |-- ConfirmDialog.jsx
        |   `-- Loader.jsx
        |-- pages/
        |   |-- Login.jsx
        |   |-- Register.jsx
        |   |-- Dashboard.jsx
        |   `-- NotFound.jsx
        |-- utils/
        |   `-- constants.js           # priority and status options
        `-- styles/
Layering rule on the server: routes only wire URLs to controllers; controllers hold the logic; models hold the schema; validators and middleware run before controllers. Keep that separation and the code stays easy to read.
Environment variables (server/.env)
PORT=5000
MONGO_URI=<your MongoDB connection string>
JWT_SECRET=<long random string>
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
7. Phases
Phase 0 — Project setup (about 30 minutes)
Goal: an empty but organized repo, ready for code.
[ ] Create mini-issue-tracker/ with server/ and client/; run git init; add a root .gitignore (node_modules, .env, dist)
[ ] Create a free MongoDB Atlas cluster (or install MongoDB locally) and copy the connection string
[ ] In server/: npm init -y, set type to module, install express mongoose dotenv cors cookie-parser bcryptjs jsonwebtoken zod helmet express-rate-limit morgan, and nodemon as a dev dependency
[ ] Add dev and start scripts; create .env and .env.example
Done when: folders exist, dependencies installed, connection string ready, first commit made.
Resume prompt: I’m building a MERN Mini Issue Tracker (JWT in HTTP-only cookies, Zod validation, Vite React client). Phase 0 is done. Help me start Phase 1: backend foundation.
Phase 1 — Backend foundation
Goal: the Express server boots, connects to MongoDB and handles errors in one consistent JSON format.
[ ] config/env.js and config/db.js
[ ] app.js with helmet, cors (origin from CLIENT_URL, credentials true), express.json with a size limit, cookie-parser and morgan
[ ] utils/ApiError.js and utils/asyncHandler.js
[ ] notFound and central error middleware
[ ] GET /api/health route; server.js connects to the DB first, then listens
Done when: /api/health returns ok, an unknown URL returns a JSON 404, malformed JSON returns a JSON 400, and the console confirms the MongoDB connection.
Resume prompt: I’m building a MERN Mini Issue Tracker. Phases 0 and 1 are done (Express app, DB connection, error middleware, health route all work). Help me build Phase 2: the authentication API.
Phase 2 — Authentication API
Goal: register, login, logout and a protected /me route, all using an HTTP-only JWT cookie.
[ ] User model with a pre-save bcrypt hook and a comparePassword method
[ ] auth.validator.js (Zod schemas for register and login) and validate.middleware.js
[ ] utils/token.js: sign the JWT, set the cookie, clear the cookie
[ ] auth.controller.js: register (409 on duplicate email), login, logout, me
[ ] auth.middleware.js (requireAuth): read cookie, verify JWT, attach the user, otherwise 401
[ ] auth.routes.js mounted at /api/auth
Done when: the DB shows a hashed password; duplicate email returns 409; login sets an httpOnly cookie (check in Postman or DevTools); /me works with the cookie and returns 401 without it; logout clears the cookie.
Resume prompt: I’m building a MERN Mini Issue Tracker. Phases 0 to 2 are done (register, login, logout, /me and requireAuth middleware work with an HTTP-only cookie). Help me build Phase 3: the Issues API with ownership checks, search and filters.
Phase 3 — Issues API
Goal: full issue CRUD where every query is scoped to the logged-in user.
[ ] Issue model with enums, defaults, owner reference and the compound index
[ ] issue.validator.js: create, update (partial), query params, and :id format
[ ] issue.controller.js: list with search (escaped regex) + status + priority + pagination; create; get one; update (whitelisted fields); delete
[ ] issue.routes.js mounted at /api/issues with requireAuth on every route
Done when: with two test accounts, user B gets 404 on user A's issue for GET, PATCH and DELETE; filters work alone and combined; an invalid status or priority returns 400.
Milestone: the backend is now complete. This is a good place for a longer break.
Resume prompt: I’m building a MERN Mini Issue Tracker. The whole backend is done and tested (auth plus issues CRUD with owner scoping; API list is in my blueprint). Help me build Phase 4: the Vite React client with auth screens.
Phase 4 — Frontend foundation and auth screens
Goal: a React app where users can register, log in, stay logged in on refresh, and log out.
[ ] Create the Vite React app; install react-router-dom and axios
[ ] vite.config.js proxy so /api goes to the server (avoids CORS trouble in development)
[ ] api/axios.js with withCredentials: true; auth.api.js
[ ] AuthContext with user, loading state, login, register, logout, and session restore via /me
[ ] ProtectedRoute (and redirect logged-in users away from login and register)
[ ] Login and Register pages with client-side validation and server error messages
[ ] Navbar with a logout button; routes in App.jsx
Done when: register, login, page refresh (still logged in), and logout all work; visiting /dashboard while logged out redirects to /login.
Resume prompt: I’m building a MERN Mini Issue Tracker. Backend is complete and the React client has working auth (AuthContext, ProtectedRoute, Login, Register). Help me build Phase 5: the issues dashboard UI.
Phase 5 — Issues UI
Goal: a dashboard where users manage their issues end to end.
[ ] issues.api.js and utils/constants.js (priority and status options)
[ ] Dashboard page that loads the user's issues
[ ] IssueCard with priority and status badges, plus edit and delete buttons
[ ] IssueForm used for both create and edit (modal or separate page)
[ ] ConfirmDialog shown before every delete
[ ] IssueFilters: title search (debounced about 300 ms), status select, priority select, wired to the API query
[ ] Loading, empty and error states
Done when: create, view, edit (including status and priority) and delete-with-confirmation all work from the UI, and search and both filters work alone and together.
Resume prompt: I’m building a MERN Mini Issue Tracker. The full feature set works end to end (Phases 0 to 5 done). Help me with Phase 6: hardening and polish.
Phase 6 — Hardening and polish
Goal: make it robust and pleasant to use.
[ ] Rate limiting on login and register
[ ] Axios response interceptor: on 401, clear the user and redirect to login
[ ] Pagination controls in the UI
[ ] Toast notifications for success and error feedback
[ ] Responsive layout; trim and normalize inputs; consistent error messages
[ ] Production cookie settings reviewed (secure, sameSite)
Done when: repeated bad logins get a 429, an expired session sends the user to login gracefully, and the UI works on a phone-sized screen.
Resume prompt: I’m building a MERN Mini Issue Tracker. Phases 0 to 6 are done. Help me with Phase 7: testing, especially authorization tests between two users.
Phase 7 — Testing
Goal: prove the requirements are met, especially authorization.
[ ] Postman or Thunder Client collection covering every endpoint
[ ] Manual authorization checklist with two users (read, update and delete someone else's issue must all return 404)
[ ] Confirm every /api/issues route returns 401 without a cookie
[ ] Optional: Jest + Supertest + mongodb-memory-server for auth and ownership tests
[ ] Client smoke checklist: register, login, CRUD, filters, logout
Done when: all checks pass and no endpoint is reachable without authentication, other than register, login and logout.
Resume prompt: I’m building a MERN Mini Issue Tracker. Phases 0 to 7 are done and tested. Help me with Phase 8: README and deployment.
Phase 8 — Documentation and deployment
Goal: a project someone else can run, and a live demo.
[ ] README: overview, features, setup steps, environment variables, API table, screenshots
[ ] Deploy the API (Render or Railway) and the client (Vercel or Netlify); allow the host in the Atlas IP access list
[ ] Set CLIENT_URL and production env vars
[ ] Cross-site cookie check: if the client and API are on different domains, the cookie needs sameSite: none and secure: true, and the client must use the API's full URL. Hosting both behind one domain or a proxy rewrite is simpler.
[ ] Final end-to-end test on the live URL
Done when: register, create, edit, delete and logout all work on the deployed app.
8. Requirements coverage
Requirement
Built in
Register with name, email, password; hashed passwords
Phase 2
Login, logout, JWT in HTTP-only cookie
Phase 2 (server), Phase 4 (client)
Protected routes and APIs
Phase 2 (requireAuth), Phase 4 (ProtectedRoute)
Create, view, update, delete issues; delete confirmation
Phase 3 (API), Phase 5 (UI)
Search by title; filter by status and priority
Phase 3 (API), Phase 5 (UI)
Users only access their own issues
Phase 3, verified in Phase 7
Validation and error handling
Phases 1 to 3, polished in Phase 6
Proper project structure and readable code
Section 6, followed throughout
9. Resume kit
When you return after a break, paste this into a new chat along with the phase's Resume prompt:
Project: MERN Mini Issue Tracker (blueprint above)
Last completed phase: <number>
What works: <short list>
Known problems: <anything half-finished or broken>
Files I changed recently: <list, or paste the relevant ones>
Next: <phase number and the first unchecked task>
If you paste the files you have already written, Claude can match your naming and style exactly instead of guessing.
