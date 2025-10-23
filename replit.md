# HomeLab Monitor

A comprehensive home lab and network monitoring application with Google SSO authentication, 2FA security, and webhook notifications.

## Overview

HomeLab Monitor helps you keep track of your self-hosted services and home network devices with real-time status monitoring, uptime tracking, and instant alerts through popular platforms like Discord, Slack, Telegram, Mattermost, and Microsoft Teams.

## Features

### Authentication & Security
- Google OAuth authentication via Replit Auth (supports Google, GitHub, X, Apple, email/password)
- Two-Factor Authentication (2FA) using TOTP (compatible with Google Authenticator, Authy)
- Secure session management with PostgreSQL-backed sessions
- Protected API routes with automatic token refresh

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

Required:
- DATABASE_URL: PostgreSQL connection string (auto-provided)
- SESSION_SECRET: Session encryption key (auto-provided)
- REPL_ID: Replit application ID (auto-provided)
- REPLIT_DOMAINS: Allowed domains (auto-provided)

## Development

Run `npm run dev` to start both the backend and frontend in development mode. The application will be available on port 5000.

Database changes are automatically applied using `npm run db:push`.

## Deployment

The application can be:
- Published on Replit with automatic HTTPS and custom domains
- Self-hosted on any platform with Node.js and PostgreSQL support
- Deployed in a LXC container on Proxmox for home lab environments

For self-hosting, ensure all environment variables are properly configured and PostgreSQL is accessible.

## User Preferences

- Primary authentication: Google OAuth via Replit Auth
- Notifications: Webhook-based (Discord, Slack, Telegram, Teams, Mattermost)
- Design: Dark mode by default, mobile-responsive
- Target deployment: Can be self-hosted on Proxmox LXC containers
