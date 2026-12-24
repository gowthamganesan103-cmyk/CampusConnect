# CampusConnect

A responsive frontend demo for a campus-to-career platform. Student, recruiter, and admin experiences run entirely in the browser; this project does not include a backend or production authentication.

## Run locally

```sh
npm install
npm run dev
```

Vite prints a local URL after startup. For a production build and the focused test suite:

```sh
npm run build
npm test
```

## Demo access

On the sign-in page, choose Student, Recruiter, or Admin. Any valid email address and a password of at least eight characters will start a demo session. Registration is available for students and recruiters. Passwords are never stored. Profile, listing, application, saved opportunity, notification, and theme demo data is stored in this browser’s `localStorage`; student profiles, applications, saved opportunities, and notifications are scoped to the signed-in email. Older unscoped data remains assigned to the Alex Morgan demo account. Data is not sent to a server.

## Main areas

- **Public:** landing, about, and contact.
- **Authentication:** role selection, student/recruiter registration, password visibility, validation, remember-email, and a non-sending password-reset demo.
- **Student:** overview and charts, searchable/filterable/sortable job and internship listings, saved opportunities, account-scoped applications and status detail, profile editing with full-name validation, and resume filename demo. Submitted applications appear in the recruiter applicant queue.
- **Recruiter:** overview and analytics, job/internship posting create/edit/delete, and applicant search, filtering, profile views, shortlist, and reject actions. Applicant status changes are reflected in the linked student application.
- **Admin:** overview and charts, community management, account approval, listing removal, and application status management.
- **Shared:** responsive navigation, light/dark theme, notifications, toast feedback, and confirmation dialogs.

## Structure

```text
src/
  components/   shared UI primitives
  context/      demo data, theme, and toast providers
  data/         sample listings, profiles, and applications
  layouts/      dashboard navigation and role access
  pages/        public, auth, student, recruiter, and admin routes
  services/     browser-only localStorage service
  styles/       responsive design system
  test/         test setup
  utils/        browser storage and formatting helpers
```

All counts and chart trends labeled as illustrative are sample data. Resume files are validated in the browser but are not uploaded or persisted; only the filename is saved. The app is for frontend demonstration and must not be used to handle real credentials or applicant data.
