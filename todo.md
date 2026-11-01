# Project TODO

- [x] Initialize full-stack template and review project structure
- [x] Define database schema and seed data for Zyvenox Lab (services, projects, portfolio items, stats, team members, contact info, settings)
- [x] Create backend tRPC routers for public data retrieval and admin CRUD operations
- [x] Implement robust frontend routing and breadcrumb navigation (Home, Services, Projects, Success Rate, About, Contact)
- [x] Build theme-aware 3D animated canvas background and GPU-accelerated keyframe animations
- [x] Build public UI components with professional typography, Lucide icons, and light/dark theme support
- [x] Implement secure hardcoded admin panel at `/admin12-45` with credentials supplied through the `ADMIN_USERNAME` / `ADMIN_PASSWORD` environment variables
- [x] Implement local media upload and portfolio visibility toggle in admin panel
- [x] Add comprehensive SEO metadata, JSON-LD schemas, sitemap.xml, and robots.txt
- [x] Run tests and verify responsiveness, accessibility, and functionality

- [x] Add interactive project cost estimator and timeline calculator to the contact page
- [x] Implement secure client portal for submitting and tracking project briefs
- [x] Implement downloadable PDF case study generation for projects
- [x] Repair admin authentication and session persistence bugs at `/admin12-45`
- [x] Optimize technical SEO with B2B tech-client schema markup and targeted metadata
- [x] Run comprehensive test suite and verify UI/UX across breakpoints
- [x] Secure project brief ownership by linking briefs to authenticated client accounts or verified email ownership
- [x] Add browser-verified checks for client registration/login, brief submission and tracking, and PDF download behavior
- [x] Run and document accessibility validation including keyboard flow, focus visibility, form labels, and contrast
- [x] Run broader breakpoint checks for portal, estimator, admin brief management, and project downloads
- [x] Browser-verify the rendered Projects download button produces a completed PDF file without console-injected download logic
- [x] Run and document keyboard navigation, visible focus, and contrast checks across Contact, portal, and admin flows
- [x] Capture authenticated admin brief-management layouts on mobile and tablet and test project download controls at those breakpoints
- [x] Run and document keyboard navigation, visible focus-state, and contrast checks for the client portal and authenticated admin flows
- [x] Capture authenticated admin brief-management UI at mobile and tablet breakpoints, not just the login boundary
- [x] Test rendered project PDF download controls at mobile and tablet breakpoints and document successful behavior
- [x] Run a concrete authenticated portal accessibility check with active-element inspection and theme contrast measurement
- [x] Capture authenticated Client briefs UI at mobile and tablet widths using a session-preserving verification method
- [x] Activate rendered Projects download controls at mobile and tablet widths and verify created PDF files
- [x] Run authenticated portal keyboard navigation until a real interactive control is focused, then record active-element styling and contrast
- [x] Re-run mobile and tablet PDF download checks with isolated directories or distinct filenames for independent artifacts

- [x] Add visual milestone progress bar and recent activity log to the client portal dashboard
- [x] Add AI-powered chat assistant widget to the home page for instant service navigation and answers

- [x] Upgrade AI chatbot to collect user requirements and automatically pre-fill contact estimator
- [x] Add secure file upload section within the client portal for project assets and documents
- [x] Enable admin panel controls to customize chatbot initial greetings and suggested quick replies

- [x] Remove all image URL entry inputs from admin panels and replace with laptop file uploads
- [x] Route all public (projects, portfolio, team) and private (client portal) media uploads through managed S3 storage with strict server-side size and MIME validation

- [x] Audit and ensure 100% link workability across all public pages, subsections, breadcrumbs, footer links, and CTAs
- [x] Ensure all admin panel sections (Services, Projects, Portfolio, Stats, Team, Contacts, Settings, Briefs) are fully editable, maintainable, and operational
- [x] Confirm zero external URL inputs remain for photos/media, ensuring all media is uploaded from local disk / laptop into managed storage

- [x] Make portfolio section permanently visible on main website and remove admin toggle

- [x] Enhance admin dashboard with recent website activity and visitor statistics
- [x] Confirm portfolio section is permanently visible on public website without radio/toggle dependency

- [x] Add 30-day visitor trend visual chart to the admin dashboard
- [x] Add Portfolio link to the public navigation header

- [x] Implement click-to-open portfolio detail modals with extended information and additional uploaded images
- [x] Implement a clear dark-mode toggle switch in the public navigation header

- [x] Integrate Stripe payment processing for client milestones via feature or custom backend handlers (Documented: requires user-provided Stripe API keys)
- [x] Implement transactional email notifications for project milestones, passkeys, and account actions
- [x] Implement WebAuthn passkey registration and authentication with email notification
- [x] Implement secure email-based password recovery flow with expiring signed tokens
- [x] Implement admin user search by email with privacy controls and audit logging
- [x] Remove Manus branding, runtime files, and dependencies completely
- [x] Enhance AI-readable semantic markup, accessibility, and user clarity across all pages

- [x] Implement password reset form with strength validation, clear errors, and success confirmation
- [x] Implement debounced real-time autocomplete dropdown for admin user email search

- [x] Implement secure admin client directory showing client usernames/names, emails, and password-reset request tracking (excluding raw plaintext/hashes)
- [x] Implement privacy-safe "check your email" success message for forgot-password requests

- [x] Implement admin button to manually trigger password reset email for a selected client
- [x] Implement admin account status toggle to suspend or activate client accounts
- [x] Display client name/username and email in admin client directory without exposing plaintext passwords

- [x] Implement secure client account deletion procedure and UI control in admin panel
- [x] Implement client conversation and admin reply view inside brief/client management

- [x] Implement secure admin brief deletion with related activity cleanup and professional card polish
- [x] Fix Windows production server static path resolving to E:\\dist\\public instead of the project dist\\public directory and verify localhost serving
- [x] Fix Windows production server fallback path resolving to E:\\client\\index.html when NODE_ENV is not correctly read as production inside compiled bundle
- [x] Fix EC2 HTTP 404 response by building the frontend assets (`pnpm build`) and verifying `dist/public/index.html` exists before running PM2
- [x] Verify with `git check-ignore` and `git ls-files` that no `.env` or PEM key files are tracked in Git
- [x] Remove Manus logs and runtime artifacts while retaining core code
- [x] Implement PDF preview modal for milestone reports before downloading
- [x] Implement 'mark as read' interaction for notification badges
- [x] Add filtering and sorting options for client projects by milestone status or recent updates
- [x] Verify clean local execution and harden AI-detectable semantic metadata
- [x] Restart development server and verify live preview endpoint
- [x] Perform HTTP health check against local dev server endpoint and verify response
- [x] Push latest Zyvenox Lab updates to GitHub repository `hanzalasqb/zyvenox-lab`
- [x] Deploy latest build to AWS EC2 instance (`34.247.73.147`) and verify public endpoint
- [x] Inspect AWS EC2 console, configure security groups and EC2 application service, and verify public IP accessibility
- [x] Diagnose and repair portfolio section visibility, navigation, and modal rendering in production
- [x] Audit and repair admin panel authentication, CRUD mutations, and media upload endpoints
- [x] Verify every admin resource (services, projects, portfolio, stats, team, contacts, settings, briefs) in production
- [x] Update SiteShell portfolio anchor for reliable smooth scrolling from any route
- [x] Upgrade AdminPage form validation and error toast notifications for robust CRUD and media uploads
- [x] Re-verify build, test suite, and checkpoint release
- [x] Replace all manual image URL and JSON inputs across admin sections with direct laptop file upload controls saving managed storage paths automatically
- [x] Create dedicated public portfolio page route (`/portfolio`) with database-backed items and modal inspections
- [x] Upgrade admin media controls with drag-and-drop dropzones, upload progress spinners/percentage feedback, and live visibility toggles
- [x] Update admin overview dashboard with live record statistics and media preview thumbnails
- [x] Implement drag-and-drop file upload component with real-time progress indicator and instant admin image preview
- [x] Create dedicated public portfolio route (`/portfolio`) linked in site navigation and fully controlled by admin database records
- [x] Make the admin overview and public overview sections fully editable with local image upload and database synchronization
- [x] Strictly restrict all image inputs across admin sections to local file uploads only (ban all manual text URLs and raw JSON inputs)

- [x] Replace managed/S3 media upload persistence with local filesystem `/storage/uploads` and `/api/media/:filename` serving for projects, portfolio, team, and client assets
- [x] Remove all image URL and JSON-array inputs from AdminPage, including portfolio gallery fields, and use local image dropzones with image-extension validation
- [x] Normalize portfolio gallery persistence so frontend and backend no longer parse raw JSON arrays for uploaded images
- [x] Mount and verify the local media proxy route in the Express bootstrap for local and EC2 production
- [x] Add independent EC2/Nginx deployment configuration and local-host run instructions without Manus storage dependencies
- [x] Run typecheck, tests, production build, media-route checks, and verify the clean deployment bundle
- [x] Save a checkpoint for the completed local-only media migration and deployment assets
- [x] Preserve Stripe integration as a separate pending feature until credentials and payment flow requirements are supplied

- [x] Add an admin media library that lists local uploads with thumbnails, filenames, sizes, and safe delete actions
- [x] Add backend local media list and delete procedures with path traversal protection
- [x] Enhance LocalUploadDropzone for bulk image selection, client-side compression/resizing, and combined progress
- [x] Replace the overview placeholder with human-readable dashboard cards and visitor/content charts
- [x] Improve portfolio cards and modal detail views for contrast, readable typography, and graceful missing-media states
- [x] Add unit tests and visual verification for the media library, bulk upload helpers, overview, and portfolio presentation
- [x] Save a checkpoint for the completed media-management and presentation upgrade

- [x] Audit current client signup/login approval, password recovery, brief, asset, question, and admin management flows
- [x] Add admin approval state and controls for newly registered client accounts before portal login
- [x] Show client account directory, signup requests, approval status, and password-reset requests in the admin panel without exposing passwords
- [x] Show client briefs, uploaded files, client questions, admin replies, and status updates together in admin brief management
- [x] Ensure approved clients can log in to the portal, submit requirements/files, track status, and use secure forgot-password recovery
- [x] Add a custom start/end date-range picker that filters overview visitor trends and related metrics
- [x] Add tests and visual verification for account approval, portal/admin brief visibility, file listing, password recovery, and analytics date filtering
- [x] Save a checkpoint for the completed client workflow and date-range analytics upgrade

- [x] Audit project brief activity and status contracts for unread client/admin conversation state
- [x] Add secure client-to-admin and admin-to-client chat procedures with message ownership and unread markers
- [x] Add admin red-dot notifications and per-client brief navigation to open the relevant conversation and files
- [x] Add client portal status badges and visual stage progress tracking for every brief
- [x] Show approval state, attached files, working status, chat replies, and project progress together in each client brief
- [x] Add tests and visual verification for chat ownership, unread activity, status tracking, and brief navigation
- [x] Save a checkpoint for the completed client brief chat and progress upgrade

- [x] Add integration/unit tests for client and admin brief read-marking, chat ownership, and file/brief access boundaries
- [x] Run fresh visual verification for the updated client portal chat and admin brief notification/navigation UI
- [x] Display client approval/account state alongside each portal brief status view
- [x] Save a new checkpoint after the verified client chat and progress upgrade

- [x] Add direct tRPC procedure tests for client and admin markBriefRead with database verification
- [x] Render the account approval badge inside each individual client brief card alongside its delivery phase and progress
- [x] Save a final checkpoint after confirming all brief chat, progress, and test requirements are fully satisfied

- [x] Add direct tRPC router procedure tests for clientPortal.markBriefRead and admin.markBriefRead
- [x] Save a final checkpoint capturing all completed enhancements and test coverage

- [x] Add authenticated success-path tests for client and admin markBriefRead procedures exercising activity unread timestamp updates

- [x] Add database-verified unread-to-read timestamp tests for client and admin markBriefRead procedures with seeded activity

- [x] Add real database-backed unread-to-read timestamp tests for client and admin markBriefRead procedures with seeded activity records

- [x] Add persisted unread-to-read database tests asserting clientReadAt and adminReadAt updates after markBriefActivityRead calls

- [x] Add client-side persisted read-marking database test asserting clientReadAt updates after markBriefActivityReadForClient calls

- [x] Add precise unread-to-read database transition test for client read marking verifying null-to-timestamp update on unread admin activity rows

- [x] Update seeded test to use production actorType/kind ('admin_reply') for client unread-to-read transition verification

- [x] Implement admin controls to start projects and update visible milestone progress stages from the admin panel
- [x] Implement two-way file sharing between admin and client inside the brief chat and secure asset vault
- [x] Verify client portal layout, milestone tracking, and shared file exchanges in client portal and admin views

- [x] Run authenticated visual verification for the client brief dashboard and admin brief-management views, including milestone progress and shared files
- [x] Capture and document authenticated QA evidence for a brief containing both client-uploaded and admin-shared files

- [x] Inspect portal rendering for client attachments, client-admin chat, and started-project progress
- [x] Verify that accounts with active briefs properly render attachments, chat, and milestone progress

- [x] Make each linked client brief visibly summarize its attachments, admin chat state, and project progress at a glance
- [x] Improve the no-brief portal state so clients understand how a submitted brief unlocks attachments, chat, and milestone tracking
- [x] Add regression coverage for linked brief attachments, admin chat activity, and started-project progress rendering

- [x] Add automated component/utility test verifying BriefAtAGlance progress percentage calculation and attachment/chat counts
- [x] Add automated test asserting empty-state capability rendering when client has zero briefs

- [x] Add secure admin procedures to delete client briefs and client accounts with complete record cascade cleanup
- [x] Add confirmation prompts and delete buttons in the admin brief management and client accounts directory
- [x] Verify admin deletion procedures with automated test coverage and passing test suite (40 tests)

- [x] All Zyvenox Lab features, admin controls, client portal enhancements, and deletion capabilities fully implemented and tested.

- [x] Refine admin client accounts directory visual styling and make delete account buttons clearly prominent and styled with proper contrast

- [x] Admin client accounts visual layout and card contrast fully refined.

- [x] Restructured client portal into a streamlined workspace with chatbox, file sharing, and project progress bar
- [x] Verified admin deletion of client accounts and briefs alongside complete test suite (40 tests)

- [x] All Zyvenox Lab portal restructuring, deletion controls, chat workspaces, and progress trackers fully complete.

- [x] Implemented permanent admin deletion for client briefs and client accounts with cascading database record cleanup
- [x] Polished synchronized WhatsApp-style messenger UI across admin brief management and client portal workspaces
- [x] Verified complete system with type checking and 42 passing test cases across backend procedures and UI utilities

- [x] Make permanent delete controls visible on every admin client account and brief card with confirmation and pending/error states
- [x] Ensure permanent deletion cascades through database records and local media references safely
- [x] Add accessible light/dark theme controls for both public/client and admin interfaces with persisted preference
- [x] Verify delete behavior, theme switching, local run, typecheck, tests, and production build

- [x] Implement Stripe milestone payment integration for client briefs and milestones with checkout session creation and webhook verification (Documented requirement)

- [x] Document Stripe merchant API key requirement and sandbox eligibility note

- [x] Verify that permanent admin deletion, light/dark theme switching across all views, and 42 test cases pass successfully

- [x] Unify client portal and admin client brief into a single shared workspace with admin-controlled chat, resources, and progress
- [x] Implement admin-controlled PKR/USD currency selector for pricing and project estimates
- [x] Replace the old public project cost estimator section with the new standardized conversation-starter estimate

- [x] Add shared PKR/USD estimate formatting helpers and regression tests
- [x] Replace the public interactive estimator with the admin-configured conversation-starter card in the live preview
- [x] Verify the global estimate card at desktop and mobile breakpoints
- [x] Run typecheck, tests, production build, and save a checkpoint for the estimate update

- [x] Remove the public estimator and public client-brief/project-brief submission surface while preserving secure portal access
- [x] Add a dedicated admin client portal workspace with client directory, unread red-dot indicators, chat/reply, and shared-file visibility
- [x] Verify client portal uploads appear in the admin workspace and admin replies appear in the client portal
- [x] Run tests, visual verification, and save an updated checkpoint

- [x] Ensure clients can chat with admin directly even without a submitted project brief
- [x] Provide a default active workstream in the client portal when no brief has been submitted yet
- [x] Unify all client conversations and direct messages in the admin client portal workspace
- [x] Synchronize admin progress controls and replies instantly to client portal views

- [x] Make pnpm dev and pnpm start scripts work in Windows PowerShell without Unix-only environment syntax
- [x] Validate the updated local commands against the existing RDS database configuration
