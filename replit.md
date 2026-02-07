# REST Express Application (DEXXTER PRO)

## Overview
A full-stack license management system built with Express.js backend and React (Vite) frontend. The app uses MongoDB (via Mongoose) for data storage and includes admin panel, reseller management, device/key management, dynamic key generation configuration, admin activity logging, multi-APK online update management with version control, and authentication features.

## Architecture
- **Backend**: Express.js with TypeScript, Mongoose ORM for MongoDB
- **Frontend**: React with Vite, TailwindCSS, shadcn/ui components
- **Database**: MongoDB (requires `MONGODB_URI` environment variable)
- **Authentication**: Passport.js with local strategy, session-based auth
- **Real-time**: WebSocket for live config updates to resellers

## Project Structure
- `server/` - Backend Express application
  - `index.ts` - Server entry point
  - `routes.ts` - API route definitions
  - `database.ts` - MongoDB connection setup
  - `mongodb-storage.ts` - Storage implementation
  - `storage.ts` - Storage interface
  - `models/` - Mongoose models (Admin, AdminLog, Device, Key, KeyGenerationConfig, Reseller, Token, OnlineUpdate)
- `client/src/` - Frontend React application
  - `App.tsx` - Main app component with routing
  - `pages/admin/` - Admin pages (dashboard, resellers, create-keys, key-config, logs, online-update, tokens, database-backup, api)
  - `pages/reseller/` - Reseller pages (dashboard, generate, keys, api)
  - `layouts/` - Admin and reseller layout components
  - `components/` - Reusable UI components (shadcn/ui)
- `shared/` - Shared types and schemas

## Key Features
- **Dynamic Key Config**: Admin configurable game options (max 3), device limits (max 3), pricing tiers (max 5) with WebSocket broadcast
- **Admin Activity Logs**: Tracks all admin actions (login/logout, key management, reseller operations, config changes) with IP addresses and timestamps
- **Credits System**: Track total credits distributed to resellers vs used/remaining
- **Dashboard**: Overview with stats cards and last 10 activity logs
- **Multi-APK Online Updates**: Manage version updates for multiple APKs with:
  - App/APK name identification
  - Semantic versioning (x.y.z format)
  - Changelog tracking per version
  - Download URLs for APK files
  - Force update flag for mandatory updates
  - Active/inactive toggle per update
  - Public API endpoints: `GET /api/updates` (all or filtered by app), `GET /api/updates/check` (check for latest version)

## Running the Project
- Development: `npm run dev` (starts Express + Vite on port 5000)
- Build: `npm run build`

## Required Environment Variables
- `MONGODB_URI` - MongoDB connection string (required)
- `SESSION_SECRET` - Session encryption key

## Key Activation System
- Keys are created in "NOT ACTIVATED" state with no expiry countdown
- The `expiryDays` field stores the intended validity duration
- When a device first registers against a key (via POST /api/verify), the key is activated:
  - `activatedAt` is set to the current time
  - `expiryDate` is calculated as `now + expiryDays`
- Once activated, the key counts down normally until expiry
- Status flow: NOT ACTIVATED → ACTIVE → EXPIRED (or REVOKED at any time)

## Recent Changes
- Added reseller key reset feature: resellers can reset activated keys back to NOT ACTIVATED state, clearing devices and activation (Feb 2026)
- Added reseller profile page with account details, key status breakdown, games distribution, and statistics (Feb 2026)
- Added Pause/Unpause All Keys feature: admin can freeze expiry countdown on all active keys, blocking verification until unpaused. Expiry dates auto-extend by paused duration on unpause. (Feb 2026)
- Implemented activation-based key expiry: keys only start counting down when a device first uses them (Feb 2026)
- Removed all hardcoded game enums from Mongoose model, routes, and schemas for fully dynamic game support (Feb 2026)
- Upgraded online updates to multi-APK version management with semantic versioning, changelogs, download URLs, and force update support (Feb 2026)
- Added admin activity logging system with IP tracking (Feb 2026)
- Added Credits Distributed stats card to dashboard (Feb 2026)
- Added dynamic key generation configuration (Feb 2026)
- Migrated to Replit environment (Feb 2026)
