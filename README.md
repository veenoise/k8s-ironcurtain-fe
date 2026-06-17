# Iron Curtain — Frontend

Retro terminal-styled CTF challenge platform. Built with React 19, TypeScript, Tailwind CSS v4, Vite, and SweetAlert2.

## Screenshots

| | | |
|---|---|---|
| ![Login](screenshots/login.png) | ![Challenges](screenshots/decrypts.png) |
| ![Admin Panel](screenshots/admin.png) | ![Scoreboard](screenshots/scoreboard.png) |

## Setup

```bash
npm install
```

## Development

```bash
npm run dev
```

## Build

```bash
npm run build
```

## Lint

```bash
npm run lint
```

## Environment

| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `/api/v1` | Backend API base URL |

## Project Structure

```
src/
├── components/       # Shared UI (BootSequence, CRT overlay, scanlines, header, footer)
├── contexts/         # Auth context (JWT token, user role derived from token)
├── pages/            # Login, Challenges, AdminPanel, Scoreboard
└── services/         # API client (api.ts — all endpoints, types, auth helpers)
```

Auth uses a server-signed JWT. The `token` is stored in `localStorage`; role and username are decoded from the token on each init via `AuthContext`.
