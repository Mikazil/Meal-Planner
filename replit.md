# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

### Meal Planner (Android Mobile App)
- **Path**: `artifacts/meal-planner/`
- **Type**: Expo (React Native)
- **Preview path**: `/`
- **Target**: Android 14+ (API 34+)
- **Framework**: Expo SDK, Expo Router, Material Design 3 colors
- **Storage**: AsyncStorage (local, no backend)

#### Key Features
- Weekly meal plan (breakfast, lunch, dinner, snack) with time scheduling
- Cook-day marking with visual indicators
- Push notifications for meals and cooking reminders (expo-notifications v0.32)
- Water intake tracker with animated circular progress ring
- Dark mode support with full MD3 color system

#### File Structure
- `types/index.ts` — TypeScript types for MealEntry, WaterEntry, etc.
- `services/storage.ts` — AsyncStorage CRUD layer
- `services/notifications.ts` — Push notification scheduling
- `context/MealPlanContext.tsx` — React context for meal plan state
- `context/WaterContext.tsx` — React context for water tracking state
- `components/` — WaterRing, NextMealCard, MealCard, MealTypeChip
- `app/(tabs)/index.tsx` — Home/Today screen
- `app/(tabs)/week.tsx` — Weekly planner view
- `app/(tabs)/water.tsx` — Water intake tracker screen
- `app/(tabs)/settings.tsx` — Notification settings screen
- `app/meal/new.tsx` — Add meal modal
- `app/meal/[id].tsx` — Meal detail/edit screen
- `constants/colors.ts` — Full MD3 color system (light + dark)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
