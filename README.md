# Adopción Service UI

Adopción Service UI is a React and TypeScript frontend for browsing pets available for adoption. It connects to a backend service, loads the pet catalog, and renders a responsive card-based listing with pet images, age information, and status badges.

## Overview

This project provides the user-facing web experience for the adoption service. The current implementation focuses on the pet listing view and shows:

- a list of available pets
- each pet's name and age in months
- a status badge for each pet
- an image when one is available
- loading, empty, and error states

## Tech Stack

- React 18
- TypeScript
- Vite
- CSS for styling
- Fetch API for backend communication

## Project Structure

```text
src/
  App.tsx                # Main application shell
  components/            # Reusable UI components
    AppHeader.tsx
    PetCard.tsx
    PetList.tsx
  hooks/
    usePets.ts           # Data fetching logic for pets and images
  types/
    pet.ts               # Shared pet type definitions
```

## Prerequisites

Before running the app locally, make sure you have:

- Node.js 18 or newer
- npm
- a running backend service exposing the pet API on port 8080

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

## Backend API Expectations

The frontend expects the backend to provide endpoints such as:

- `GET /pets`
- `GET /pets/{petId}/pictures`
- `GET /pets/{petId}/pictures/{pictureId}`

When the backend is running locally, Vite forwards requests from `/api` to `http://localhost:8080` automatically.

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
