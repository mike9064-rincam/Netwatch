# HomeLab Monitor

A comprehensive home lab and network monitoring application with flexible authentication (Google SSO or local username/password), 2FA security, and webhook notifications.

## Overview

HomeLab Monitor helps you keep track of your self-hosted services and home network devices with real-time status monitoring, uptime tracking, and instant alerts through popular platforms like Discord, Slack, Telegram, Mattermost, and Microsoft Teams.

The application supports two deployment modes:
- **Replit Mode**: Runs on Replit platform with Google OAuth via Replit Auth
- **Standalone Mode**: Runs on any Linux server with local username/password authentication

## Features

### Authentication & Security
- **Replit Mode**: Google OAuth authentication via Replit Auth (supports Google, GitHub, X, Apple, email/password)
- **Standalone Mode**: Local username/password authentication with bcrypt password hashing
- Two-Factor Authentication (2FA) using TOTP (compatible with Google Authenticator, Authy) - available in both modes
- Secure session management with PostgreSQL-backed sessions
- Protected API routes with session-based authentication

### Service Monitoring
- Real-time health checks for web services, servers, databases, and APIs
- Configurable check intervals (30s, 1min, 5min, 10min)
- Response time tracking
- Uptime percentage calculations
- Service status: UP, DOWN, DEGRADED, CHECKING
- Historical check data for analysis

### Alerts & Notifications
- Automatic alert creation for service failures and restorations
- Alert severity levels: Critical, Warning, Info
- Real-time WebSocket updates for instant status changes
- Webhook integrations for instant notifications

### Webhook Integrations
- Discord webhooks
- Slack webhooks
- Telegram bot notifications
- Mattermost webhooks
- Microsoft Teams webhooks

## Architecture

### Backend (Node.js/Express)
- RESTful API with Express
- PostgreSQL database with Drizzle ORM
- WebSocket server for real-time updates
- Background monitoring service runs every 30 seconds
- Session-based authentication with Passport.js

### Frontend (React)
- Responsive design with Tailwind CSS and Shadcn UI
- Dark mode support
- Real-time updates via WebSocket
- TanStack Query for data fetching and caching
- Wouter for client-side routing

### Database Schema
- users: User profiles and 2FA settings
- sessions: Session storage for authentication
- services: Monitored service configurations
- serviceChecks: Historical health check data
- alerts: Alert notifications
- webhookConfigs: Webhook configuration per user

## Recent Changes

### October 2025
- **Added standalone deployment support** - Application can now run on any Linux server without Replit dependencies
- Implemented local authentication fallback with username/password registration and login
- Added automatic detection of deployment mode (Replit vs Standalone)
- Updated frontend to support both authentication methods dynamically
- Created comprehensive deployment documentation (DEPLOYMENT.md) for standalone installations

### January 2025
- Initial implementation with complete authentication system
- Service monitoring with configurable intervals
- Webhook notification system for 5 major platforms
- Real-time WebSocket updates
- Responsive mobile-first UI design

## Project Structure

```
client/
  src/
    components/     # Reusable UI components
    pages/          # Page components
    hooks/          # Custom React hooks
    lib/            # Utility functions
server/
  index.ts          # Express server setup
  routes.ts         # API routes
  replitAuth.ts     # Authentication middleware
  storage.ts        # Database operations
  monitoring.ts     # Service monitoring logic
  db.ts             # Database connection
shared/
  schema.ts         # Database schema & types
```

## Environment Variables

### Replit Mode (when running on Replit):
- DATABASE_URL: PostgreSQL connection string (auto-provided)
- SESSION_SECRET: Session encryption key (auto-provided)
- REPL_ID: Replit application ID (auto-provided)
- REPLIT_DOMAINS: Allowed domains (auto-provided)

### Standalone Mode (when running on Linux servers):
Required:
- DATABASE_URL: PostgreSQL connection string
- SESSION_SECRET: Session encryption key (generate with crypto)
- PGHOST, PGPORT, PGDATABASE, PGUSER, PGPASSWORD: PostgreSQL connection details
- NODE_ENV: Set to 'production' for production deployments
- PORT: Application port (default: 5000)

**Do NOT set REPLIT_DOMAINS or REPL_ID in standalone mode** - their absence triggers standalone mode with local authentication.

## Development

Run `npm run dev` to start both the backend and frontend in development mode. The application will be available on port 5000.

Database changes are automatically applied using `npm run db:push`.

## Deployment

The application supports multiple deployment options:

### Replit Deployment
- Publish on Replit with automatic HTTPS and custom domains
- Uses Google OAuth via Replit Auth
- Automatic environment variable management

### Standalone Deployment
- Run on any Linux server (Ubuntu 20.04+, Debian, CentOS, etc.)
- Deploy in Proxmox LXC containers for home lab environments
- Support for systemd service management
- Nginx reverse proxy with Let's Encrypt SSL
- See **DEPLOYMENT.md** for comprehensive installation instructions

For standalone deployment:
1. Install Node.js 18+, PostgreSQL 14+
2. Configure environment variables (see DEPLOYMENT.md)
3. Run `npm install` and `npm run db:push`
4. Set up systemd service and Nginx reverse proxy
5. Access at http://your-server:5000 or your configured domain

## User Preferences

- Primary authentication: Google OAuth via Replit Auth
- Notifications: Webhook-based (Discord, Slack, Telegram, Teams, Mattermost)
- Design: Dark mode by default, mobile-responsive
- Target deployment: Can be self-hosted on Proxmox LXC containers
