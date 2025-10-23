# HomeLab Monitor - Deployment Guide

This guide covers deploying HomeLab Monitor as a standalone application on Linux servers, including Proxmox LXC containers.

## Deployment Modes

HomeLab Monitor supports two deployment modes:

1. **Replit Mode** - Runs on Replit platform with Google OAuth via Replit Auth
2. **Standalone Mode** - Runs on any Linux server with local username/password authentication

The application automatically detects which mode to use based on environment variables.

## Standalone Deployment

### Prerequisites

- Linux server (Ubuntu 20.04+ or similar)
- Node.js 18+ and npm
- PostgreSQL 14+
- 2GB RAM minimum (4GB recommended)
- 20GB disk space

### 1. Install Dependencies

```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install Node.js 20 (LTS)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Verify installations
node --version  # Should show v20.x.x
npm --version
psql --version
```

### 2. Set Up PostgreSQL Database

```bash
# Switch to postgres user
sudo -u postgres psql

# Create database and user
CREATE DATABASE homelab_monitor;
CREATE USER homelab_user WITH ENCRYPTED PASSWORD 'your_secure_password_here';
GRANT ALL PRIVILEGES ON DATABASE homelab_monitor TO homelab_user;
\q
```

### 3. Download and Install Application

```bash
# Create application directory
sudo mkdir -p /opt/homelab-monitor
sudo chown $USER:$USER /opt/homelab-monitor
cd /opt/homelab-monitor

# Clone or copy application files
# (Upload your application files to this directory)

# Install dependencies
npm install

# Build frontend
npm run build
```

### 4. Configure Environment Variables

Create a `.env` file in the application directory:

```bash
# Database Configuration
DATABASE_URL=postgresql://homelab_user:your_secure_password_here@localhost:5432/homelab_monitor
PGHOST=localhost
PGPORT=5432
PGDATABASE=homelab_monitor
PGUSER=homelab_user
PGPASSWORD=your_secure_password_here

# Session Security
SESSION_SECRET=generate_a_random_32_character_string_here

# Application Configuration
NODE_ENV=production
PORT=5000

# DO NOT SET REPLIT_DOMAINS or REPL_ID for standalone mode
# The app will automatically use local authentication
```

**Important**: Generate a secure SESSION_SECRET:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 5. Initialize Database Schema

```bash
# Push database schema
npm run db:push
```

### 6. Create Systemd Service

Create `/etc/systemd/system/homelab-monitor.service`:

```ini
[Unit]
Description=HomeLab Monitor Service
After=network.target postgresql.service
Wants=postgresql.service

[Service]
Type=simple
User=YOUR_USERNAME
WorkingDirectory=/opt/homelab-monitor
EnvironmentFile=/opt/homelab-monitor/.env
ExecStart=/usr/bin/npm start
Restart=always
RestartSec=10
StandardOutput=syslog
StandardError=syslog
SyslogIdentifier=homelab-monitor

[Install]
WantedBy=multi-user.target
```

Replace `YOUR_USERNAME` with your actual username.

### 7. Start the Service

```bash
# Reload systemd
sudo systemctl daemon-reload

# Enable service to start on boot
sudo systemctl enable homelab-monitor

# Start the service
sudo systemctl start homelab-monitor

# Check status
sudo systemctl status homelab-monitor

# View logs
sudo journalctl -u homelab-monitor -f
```

### 8. Configure Reverse Proxy (Optional but Recommended)

#### Using Nginx

```bash
# Install Nginx
sudo apt install -y nginx

# Create Nginx configuration
sudo nano /etc/nginx/sites-available/homelab-monitor
```

Add the following configuration:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # WebSocket support
    location /ws {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_read_timeout 86400;
    }
}
```

Enable the site and restart Nginx:

```bash
sudo ln -s /etc/nginx/sites-available/homelab-monitor /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### SSL with Let's Encrypt (Recommended)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal is configured automatically
sudo certbot renew --dry-run
```

## Proxmox LXC Container Deployment

### 1. Create LXC Container

In Proxmox web interface:

1. Click "Create CT"
2. Configure:
   - **Hostname**: homelab-monitor
   - **Template**: Ubuntu 22.04
   - **CPU**: 2 cores
   - **RAM**: 2048 MB (4096 MB recommended)
   - **Disk**: 20 GB
   - **Network**: Bridge to your network
3. Start the container

### 2. Access Container and Install

```bash
# From Proxmox host, access container
pct enter <container-id>

# Follow the standard installation steps above
```

### 3. Container-Specific Configuration

If you need the service to be accessible from other machines:

```bash
# In the container's .env file, ensure:
PORT=5000

# Make sure the container's firewall allows port 5000
# Or use reverse proxy as shown above
```

## First-Time Setup

### 1. Create Admin Account

Once the application is running, navigate to `http://your-server:5000` or your configured domain.

1. Click "Register" (in standalone mode)
2. Fill in registration form:
   - **Email**: admin@yourdomain.com
   - **Password**: Choose a strong password
   - **First Name**: Admin
   - **Last Name**: User
3. Click "Create Account"
4. You'll be automatically logged in

### 2. Enable 2FA (Recommended)

1. Go to Settings page
2. Click "Enable 2FA"
3. Scan QR code with Google Authenticator or Authy
4. Enter verification code
5. Save your backup codes

### 3. Configure Webhooks

1. Go to Settings → Webhook Notifications
2. Enable and configure desired platforms:
   - Discord webhook URL
   - Slack webhook URL
   - Telegram bot token and chat ID
   - Mattermost webhook URL
   - Microsoft Teams webhook URL

### 4. Add Services to Monitor

1. Go to Services page
2. Click "Add Service"
3. Configure:
   - **Name**: Descriptive name
   - **Type**: web, server, database, or api
   - **URL**: Service endpoint
   - **Check Interval**: How often to check (30s - 10min)
4. Service will start monitoring automatically

## Maintenance

### Backup Database

```bash
# Create backup
sudo -u postgres pg_dump homelab_monitor > backup_$(date +%Y%m%d).sql

# Restore from backup
sudo -u postgres psql homelab_monitor < backup_20250123.sql
```

### Update Application

```bash
# Stop service
sudo systemctl stop homelab-monitor

# Update code
cd /opt/homelab-monitor
# Upload new files or pull from git

# Install dependencies
npm install

# Push database changes (if any)
npm run db:push

# Restart service
sudo systemctl start homelab-monitor
```

### View Logs

```bash
# Real-time logs
sudo journalctl -u homelab-monitor -f

# Last 100 lines
sudo journalctl -u homelab-monitor -n 100

# Today's logs
sudo journalctl -u homelab-monitor --since today
```

## Security Best Practices

1. **Use HTTPS** - Always use SSL/TLS in production (Let's Encrypt is free)
2. **Strong Passwords** - Use password manager, minimum 16 characters
3. **Enable 2FA** - Two-factor authentication for all accounts
4. **Firewall** - Only expose necessary ports (80, 443)
5. **Regular Updates** - Keep system and dependencies updated
6. **Database Security** - Use strong database password, limit access
7. **Session Secret** - Use cryptographically secure random string
8. **Backup Strategy** - Regular database backups to remote location

## Troubleshooting

### Service won't start

```bash
# Check logs
sudo journalctl -u homelab-monitor -n 50

# Common issues:
# 1. Database connection failed - check DATABASE_URL
# 2. Port already in use - check PORT setting
# 3. Missing environment variables - check .env file
```

### Can't login

```bash
# Check if running in correct mode
sudo journalctl -u homelab-monitor | grep "mode"
# Should show "Running in STANDALONE mode"

# Reset user password in database (if needed)
sudo -u postgres psql homelab_monitor
UPDATE users SET password_hash = NULL WHERE email = 'user@example.com';
# User can then reset password or re-register
```

### Monitoring not working

```bash
# Check monitoring service logs
sudo journalctl -u homelab-monitor | grep "Monitoring"

# Verify services table has entries
sudo -u postgres psql homelab_monitor
SELECT name, url, status FROM services;
```

### WebSocket connection issues

- Ensure reverse proxy is configured for WebSocket support
- Check firewall allows WebSocket connections
- Verify browser console for connection errors

## Environment Variables Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DATABASE_URL` | Yes | - | PostgreSQL connection string |
| `SESSION_SECRET` | Yes | - | Secret for session encryption (32+ chars) |
| `NODE_ENV` | No | development | Set to `production` for production |
| `PORT` | No | 5000 | Port to listen on |
| `PGHOST` | Yes | - | PostgreSQL host |
| `PGPORT` | Yes | - | PostgreSQL port |
| `PGDATABASE` | Yes | - | PostgreSQL database name |
| `PGUSER` | Yes | - | PostgreSQL username |
| `PGPASSWORD` | Yes | - | PostgreSQL password |
| `REPLIT_DOMAINS` | No | - | **Do NOT set** for standalone mode |
| `REPL_ID` | No | - | **Do NOT set** for standalone mode |

## Migration from Replit

To migrate from Replit to standalone deployment:

1. Export database from Replit
2. Set up standalone server as described above
3. Import database to new server
4. Users will need to use registration form (OAuth logins won't work)
5. Reconfigure webhook integrations with new domain

## Support

For issues or questions:
- Check logs first: `sudo journalctl -u homelab-monitor -f`
- Review this documentation
- Check database connectivity: `psql $DATABASE_URL`
- Verify environment variables: `systemctl show homelab-monitor | grep Environ`
