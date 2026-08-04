# Frontend plan for the pet adoption experience

This plan is based on the API contract in [docs/openapi.yaml](openapi.yaml) and focuses on the first user-facing experience: showing all available pets with their name, age in months, and image.

## 1. Goal

Create a simple, responsive frontend that lets visitors:
- browse all available pets
- see each pet's name
- see each pet's age in months
- see at least one image per pet
- later open a detail/apply flow for adoption requests

## 2. Recommended stack

For a fast, maintainable implementation, use:
- React + TypeScript
- Vite for the app shell
- React Query (or fetch + local state if scope stays small)
- CSS Modules or Tailwind for styling

This fits well with the Spring Boot backend and the OpenAPI contract.

## 3. Core pages and flows

### Page 1: Pets listing
Route: `/pets`

Purpose:
- call `GET /pets`
- render a card for each pet
- show:
  - pet name
  - age in months
  - image
  - optional status badge

### Page 2: Pet details / adoption application
Route: `/pets/:petId`

Purpose:
- show full pet information
- allow a visitor to submit an adoption application through `POST /applications`

### Page 3: Organization review dashboard (later phase)
Route: `/admin/applications`

Purpose:
- list applications
- allow staff to update application status using `PATCH /applications/{applicationId}`

## 4. API integration plan

### A. Load the pet list
Use:
- `GET /pets`

This returns the list of available pets and includes fields such as:
- `id`
- `name`
- `ageMonths`
- `status`
- `pictureCount`

### B. Load each pet image
The OpenAPI contract exposes these endpoints:
- `GET /pets/{petId}/pictures` to retrieve picture IDs
- `GET /pets/{petId}/pictures/{pictureId}` to retrieve the binary image data

Recommended behavior:
1. For each pet from `GET /pets`, call `GET /pets/{petId}/pictures`
2. Take the first picture ID if present
3. Call `GET /pets/{petId}/pictures/{pictureId}`
4. Render the image as a `img` element using the returned binary data as a blob URL

### C. Submit an application
Later, use:
- `POST /applications`

Fields:
- `petId`
- `applicantName`
- `applicantEmail`
- `applicantPhone`
- optional `message`

### D. Review applications
Later, use:
- `PATCH /applications/{applicationId}`

This will support statuses such as:
- `PENDING`
- `NEEDS_INFO`
- `APPROVED`
- `REJECTED`

## 5. Suggested component structure

- `App`
  - `Navbar`
  - `PetListPage`
    - `PetGrid`
      - `PetCard`
        - `PetImage`
        - `PetInfo`
  - `PetDetailPage`
    - `ApplicationForm`
  - `AdminApplicationsPage`
    - `ApplicationList`
    - `ApplicationReviewPanel`

## 6. UI behavior and states

The pet listing should support:
- loading state while fetching pets
- empty state when no pets are available
- error state if the API fails
- responsive layout for mobile and desktop

Each pet card should show:
- name as the main title
- age in months as a secondary detail
- image with a fixed aspect ratio
- a clear action button such as “View pet” or “Apply”

## 7. Accessibility and UX notes

- Use semantic headings and button labels
- Add alt text for pet images
- Ensure keyboard access for all interactive controls
- Use clear loading and error feedback
- Keep the first version simple and focused on browsing pets

## 8. Implementation phases

### Phase 1: Pet listing view
- scaffold React app
- implement `GET /pets` integration
- render pet cards with name, age, and image
- add loading/error/empty states

### Phase 2: Pet details and application form
- add pet detail page
- submit adoption applications through the API
- show success/error feedback

### Phase 3: Review workflow for staff
- add admin page for applications
- support status updates and review notes

## 9. Acceptance criteria

The initial frontend is complete when:
- the app loads available pets from the backend
- each pet card shows name, age in months, and an image
- the UI works on mobile and desktop
- errors and empty states are handled gracefully

---

# Phase 4: Authentication, registration, and navigation

This phase builds on the authenticated endpoints in the OpenAPI contract:
`POST /auth/login`, `POST /users`, and the token-protected `POST /applications`.

## 1. Goal

Let visitors:
- create a user account (REGULAR only)
- sign in with email and password to obtain a JWT
- have the frontend attach the token to authenticated requests
- be prompted to sign in when they try to adopt a pet
- navigate between views through a persistent menu

## 2. Auth session and shared API client

- `src/types/auth.ts` — `LoginRequest`, `LoginResponse`, `UserType`, `UserCreateRequest`, `UserResponse`, `AuthSession`
- `src/lib/api.ts` — `apiFetch(path, options)`:
  - attaches `Authorization: Bearer <token>` when a session exists
  - parses backend `ErrorResponse.message` into an `ApiError` with the HTTP status
  - on 401 clears the stored session and dispatches an `auth-expired` event
  - storage helpers for the session (localStorage key `adoption.auth`)
- `src/context/AuthContext.tsx` — `AuthProvider` exposing:
  - `session`, `isAuthenticated`, `login(email, password)`, `logout()`
  - `loginModalOpen`, `openLoginModal(pendingPath?)`, `closeLoginModal()`, `loginPendingPath`
  - restores the session from localStorage on load and treats expired tokens as logged out

## 3. Login modal

- `src/components/LoginModal.tsx` — inline modal (overlay + card) with email/password
- client-side validation, loading state, and server error display (e.g. "Invalid email or password")
- on success: optional navigation to a `pendingPath` (set when gating adoption); otherwise the user stays put

## 4. Auth-gated adoption

- `src/components/PetDetail.tsx` — "Adopt me!" becomes a button:
  - authenticated → navigate to `/pets/:petId/adopt`
  - unauthenticated → `openLoginModal('/pets/:petId/adopt')`
- `src/components/AdoptionForm.tsx` — on a 401 mid-form (expired token) reopens the login modal and preserves typed data
- `src/hooks/useCreateApplication.ts` — uses `apiFetch`; applicant comes from the token (removed hardcoded `userId`)

## 5. Registration page

- route `/register` → `src/components/RegisterForm.tsx`
- fields: name, lastName, email, password, city, phoneNumber; `userType` fixed to REGULAR
- posts to `POST /users` (public endpoint)
- on success, auto-signs in via `login()` and navigates to `/`

## 6. Navigation

- `src/components/Navbar.tsx` — sticky bar rendered above the routes on every page
- logged out: "Sign in" (opens modal) and "Sign up" (`/register`)
- logged in: user name and "Log out"
- `src/App.tsx` renders the navbar in a shared layout and owns the `LoginModal`

## 7. Out of scope

- applications list/review/status-update views (backend is ready; kept for a follow-up phase)
- token refresh on expiry
- ORGANIZATION self-registration

