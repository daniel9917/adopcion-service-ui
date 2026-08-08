# Adopción Service UI

Adopción Service UI is a React and TypeScript frontend for a pet adoption service. It connects to a backend service and supports browsing the pet catalog, viewing pet details, submitting adoption applications, and reviewing applications as an organization staff member or as a regular user.

## Overview

The app provides the user-facing web experience for the adoption service:

- a searchable, paginated catalog of pets rendered as responsive cards
- a pet detail view with an image carousel and status badge
- an adoption application form (auth-gated; prompted to sign in when not authenticated)
- registration and login (email/password, JWT session stored in localStorage)
- a personal "My applications" listing for regular users
- an organization "Applications dashboard" listing all applications
- an application detail view with:
  - the applicant's message and submission/update timestamps
  - the pet and applicant information cards
  - a conversation history panel for posting notes
  - an application review panel (organization staff only)
  - pastel status badges

## Tech Stack

- React 18
- TypeScript
- Vite
- CSS for styling (`src/styles.css`)
- React Router for routing
- Fetch API for backend communication

## Project Structure

```text
src/
  App.tsx                     # App shell, routes, shared layout
  main.tsx
  styles.css                  # All global styles
  components/
    Navbar.tsx                # Persistent top navigation
    AppHeader.tsx             # Catalog hero header
    PetSearch.tsx             # Catalog search/filters
    PetList.tsx               # Pet grid
    PetCard.tsx               # Pet card in the catalog
    PetDetail.tsx             # Pet detail page
    ImageCarousel.tsx         # Reusable image carousel
    AdoptionForm.tsx          # Adoption application form
    LoginModal.tsx            # Inline login modal
    RegisterForm.tsx          # Registration page
    RequireRole.tsx           # Role guard for organization routes
    ApplicationsDashboardPage.tsx  # ORG admin listing (all applications)
    MyApplicationsPage.tsx    # Regular user listing (own applications)
    ApplicationsTable.tsx     # Shared applications table
    ApplicationDetailPage.tsx # Application detail page
    ApplicationReviewPanel.tsx# ORG status review panel
    ConversationHistoryPanel.tsx # Notes/conversation panel
    StatusBadge.tsx           # Application status badge
    Pagination.tsx            # Reusable pagination control
  hooks/
    usePets.ts                # Pet list + images fetching
    usePetDetail.ts           # Pet detail + images fetching
    useCreateApplication.ts   # Application submission
    useApplications.ts        # Application listings
    useApplicationDetail.ts   # Application detail data
    useApplicationActions.ts  # Notes + review actions
  context/
    AuthContext.tsx           # Auth session, login/logout, modal state
  lib/
    api.ts                    # Fetch wrapper (auth header, error parsing)
  types/
    pet.ts                    # Pet types
    application.ts            # Application types + statuses
    auth.ts                   # Auth types
```

## Routes

| Route | Access | Description |
| --- | --- | --- |
| `/` | public | Pet catalog with search |
| `/pets/:petId` | public | Pet details |
| `/pets/:petId/adopt` | authenticated | Adoption application form |
| `/register` | public | Create a REGULAR account |
| `/my-applications` | authenticated (any) | Own applications list |
| `/admin/applications` | ORGANIZATION | All applications (dashboard) |
| `/applications/:applicationId` | owner or ORGANIZATION | Application detail |

## Application Statuses

Application statuses are rendered as pastel badges in the tables, the application detail header card, and the review panel:

| Status | Badge color | Background / Text |
| --- | --- | --- |
| `PENDING` | light yellow | `#fef9c3` / `#854d0e` |
| `NEEDS_INFO` | pastel orange | `#ffedd5` / `#9a3412` |
| `APPROVED` | pastel blue | `#dbeafe` / `#1e40af` |
| `REJECTED` | pastel red | `#fee2e2` / `#991b1b` |
| `COMPLETED` | pastel green | `#dcfce7` / `#166534` |

Pet statuses use their own badge colors: `AVAILABLE` (green), `ADOPTED` (red), `PENDING` (amber).

## Prerequisites

Before running the app locally, make sure you have:

- Node.js 18 or newer
- npm
- a running backend service exposing the API on port 8080

The Vite development server proxies API requests from `/api` to the backend service.

## Installation

Install the project dependencies:

```bash
npm install
```

## Development

Start the local development server:

```bash
npm run dev
```

Then open the app in your browser at:

```text
http://localhost:5173
```

## Production Build

Create a production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Available Scripts

- `npm run dev` — start the Vite development server
- `npm run build` — type-check and build the app for production
- `npm run preview` — preview the production build locally

## Contributing

1. Create a feature branch from `main`
2. Make your changes and test them locally
3. Open a pull request with a clear summary of the work

## License

This project does not currently include a license file. If you plan to distribute or reuse it publicly, add an appropriate license before release.
