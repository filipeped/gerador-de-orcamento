# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start dev server on port 8080
npm run build        # Production build
npm run lint         # Run ESLint
npm run test         # Run all tests
npm run test:watch   # Run tests in watch mode
```

Single test file: `npx vitest run src/path/to/file.test.tsx`

## Architecture

**VerdePro Proposals** - SaaS for Brazilian landscapers/gardeners to create professional proposals.

### Stack
- React 18 + TypeScript + Vite
- Tailwind CSS with shadcn/ui components
- React Router for routing
- React Query for server state
- Vitest + Testing Library for tests

### Project Structure

```
src/
├── components/
│   ├── ui/           # shadcn/ui components (50+ primitives)
│   ├── landing/      # Landing page sections
│   ├── DashboardLayout.tsx  # Main app layout with sidebar
│   └── ProtectedRoute.tsx   # Auth guard wrapper
├── contexts/
│   └── AuthContext.tsx      # Auth state (demo: localStorage-based)
├── pages/                   # Route pages
└── lib/utils.ts             # cn() helper for class merging
```

### Routing
- Public: `/`, `/login`, `/cadastro`, `/esqueci-senha`, `/termos`, `/privacidade`
- Protected (require auth): `/dashboard`, `/propostas`, `/clientes`, `/catalogo`, `/agenda`, `/configuracoes`, `/upgrade`

### Design System

Custom "JARDINEI" theme in `src/index.css` with CSS variables:
- **Primary**: Green palette (`verde-50` to `verde-900`)
- **Accent**: Gold for CTAs (`gold-400` to `gold-600`)
- **Fonts**: Inter (body), Poppins (headings)

Utility classes defined in index.css:
- Buttons: `.btn-hero`, `.btn-cta`, `.btn-whatsapp`
- Cards: `.card-elevated`, `.card-feature`, `.card-pricing`
- Status pills: `.pill-sent`, `.pill-viewed`, `.pill-accepted`, `.pill-expired`
- Gradients: `.text-gradient`, `.section-verde`

### Path Aliases

Use `@/` for imports from `src/`:
```typescript
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
```

### Adding shadcn/ui Components

```bash
npx shadcn@latest add [component-name]
```

### Authentication

Currently demo/mock implementation in `AuthContext.tsx`:
- Accepts any email/password
- Stores user in localStorage under `jardinei_auth`
- User object: `{ id, name, email, initials, plan, company }`
