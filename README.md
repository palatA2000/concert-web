# Concert Web

Frontend web application for concert reservation management, built with Next.js App Router and TypeScript.

## 1. Local Setup

### Prerequisites
- Node.js (LTS, recommended v20+)
- `pnpm`

### Environment configuration
Create `.env.local` in the project root:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
```

Notes:
- This value is used by the shared Axios client.
- Trailing slashes are handled automatically.

### Install and run
```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`.

### Production commands
```bash
pnpm build
pnpm start
```

### Lint
```bash
pnpm lint
```

## 2. Architecture Overview

The app follows a route-first, feature-folder architecture under `app/`:

- `app/layout.tsx`, `app/page.tsx`
  - Root layout and landing page.
- `app/auth/*`
  - Authentication UI, auth service (`login`, `register`, `getMe`), and token helpers.
- `app/concerts/*`
  - Main reservation area, admin/user role-based rendering, history page, and concert services.
- `app/lib/axios.ts`
  - Shared HTTP client with:
    - `Authorization` header injection from `localStorage`
    - global `401` handling that clears auth state
- `proxy.ts`
  - Server-side route guard for `/auth` and `/concerts/:path*` using `/auth/me`.

### Data and auth flow
1. User logs in/registers on `/auth`.
2. Access token is stored in `localStorage` and mirrored to a cookie.
3. `proxy.ts` checks cookie token via `/auth/me` to protect routes.
4. Feature services in `app/auth/services` and `app/concerts/services` call backend APIs.
5. UI components render role-specific behavior:
   - Admin: dashboard stats, create concert, delete concert, history view.
   - User/Customer: active concerts with reserve/cancel actions.

## 3. Libraries

### Runtime dependencies
- `next`, `react`, `react-dom`: framework/runtime for the App Router application.
- `axios`: API communication layer (shared client, interceptors, error shaping).
- `sweetalert2`: confirmation dialogs and toast notifications.
- `lucide-react`: icon set for UI elements.

### Development dependencies
- `typescript`: static typing and strict TS configuration.
- `tailwindcss`, `@tailwindcss/postcss`: utility-first styling and PostCSS integration.
- `eslint`, `eslint-config-next`: linting and Next.js best-practice rules.
- `@types/node`, `@types/react`, `@types/react-dom`: TypeScript type definitions.
