# Deployment Checklist - CodeStore Platform

## Pre-Deployment Verification ✅

### 1. Environment Setup
- [ ] Node.js 18+ installed
- [ ] MongoDB 4.4+ installed and running
- [ ] npm dependencies installed (`npm install`)
- [ ] `.env.local` file configured with production values

### 2. Environment Variables
```env
MONGODB_URI=mongodb://localhost:27017/codestore
NODE_ENV=production
UPLOAD_DIR=/var/www/codestore/uploads
NEXT_PUBLIC_BASE_URL=https://your-domain.com
```

### 3. Build and Test
- [ ] Run `npm run build` successfully
- [ ] Test production build with `npm start`
- [ ] Verify all pages load correctly
- [ ] Test file upload functionality
- [ ] Test repository creation
- [ ] Test search functionality
- [ ] Verify syntax highlighting works
- [ ] Check robots.txt at `/robots.txt`
- [ ] Check sitemap at `/sitemap.xml`

### 4. Database Setup
- [ ] MongoDB is accessible
- [ ] Database user created with proper permissions
- [ ] Collections will be auto-created on first use
- [ ] Indexes will be created automatically

### 5. File Storage
- [ ] Create upload directory: `mkdir -p /var/www/codestore/uploads`
- [ ] Set proper permissions: `chmod 755 /var/www/codestore/uploads`
- [ ] Ensure sufficient disk space (100GB recommended)

## Hostinger VPS Deployment Steps

### Step 1: Connect to VPS
```bash
ssh root@your-vps-ip
```

### Step 2: Update System
```bash
apt update && apt upgrade -y
```

### Step 3: Install Node.js
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
apt-get install -y nodejs
node --version  # Verify installation
```

### Step 4: Install MongoDB
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
apt-get update
apt-get install -y mongodb-org
systemctl start mongod
systemctl enable mongod
systemctl status mongod  # Verify running
```

### Step 5: Clone and Setup Application
```bash
# Create application directory
mkdir -p /var/www/codestore
cd /var/www/codestore

# Clone your repository (or upload files)
git clone <your-repo-url> .

# Install dependencies
npm install

# Create uploads directory
mkdir -p uploads
chmod 755 uploads
```

### Step 6: Configure Environment
```bash
# Create .env.local file
nano .env.local
```

Paste:
```env
MONGODB_URI=mongodb://localhost:27017/codestore
NODE_ENV=production
UPLOAD_DIR=/var/www/codestore/uploads
NEXT_PUBLIC_BASE_URL=https://your-domain.com
```

### Step 7: Build Application
```bash
npm run build
```

### Step 8: Install and Configure PM2
```bash
# Install PM2 globally
npm install -g pm2

# Start application
pm2 start npm --name "codestore" -- start

# Save PM2 configuration
pm2 save

# Setup auto-start on boot
pm2 startup
# Follow the command output instructions

# Check status
pm2 status
pm2 logs codestore  # View logs
```

### Step 9: Install and Configure Nginx (Recommended)
```bash
# Install Nginx
apt-get install -y nginx

# Create Nginx configuration
nano /etc/nginx/sites-available/codestore
```

Paste:
```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Increase timeout for large uploads
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }
    
    # Increase max upload size
    client_max_body_size 500M;
}
```

Enable site:
```bash
ln -s /etc/nginx/sites-available/codestore /etc/nginx/sites-enabled/
nginx -t  # Test configuration
systemctl restart nginx
```

### Step 10: Install SSL Certificate (Let's Encrypt)
```bash
# Install Certbot
apt-get install -y certbot python3-certbot-nginx

# Obtain certificate
certbot --nginx -d your-domain.com -d www.your-domain.com

# Test auto-renewal
certbot renew --dry-run
```

### Step 11: Configure Firewall
```bash
# Allow SSH, HTTP, HTTPS
ufw allow 22
ufw allow 80
ufw allow 443
ufw enable
ufw status
```

### Step 12: Setup Monitoring
```bash
# PM2 Monitoring
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7

# System monitoring
apt-get install -y htop
```

## Post-Deployment Verification

### 1. Test Public Access
- [ ] Visit https://your-domain.com
- [ ] Verify home page loads
- [ ] Create a test repository
- [ ] Upload test files
- [ ] Verify file preview works
- [ ] Test download functionality

### 2. Test SEO Features
- [ ] Access https://your-domain.com/robots.txt
- [ ] Access https://your-domain.com/sitemap.xml
- [ ] Verify meta tags in page source
- [ ] Test with Google Search Console

### 3. Test AI Integration
- [ ] Create a public repository
- [ ] Share URL with ChatGPT
- [ ] Verify AI can access and read files

### 4. Performance Check
- [ ] Page load times < 2 seconds
- [ ] File uploads work for large files (100MB+)
- [ ] Search returns results quickly
- [ ] No memory leaks (check with `pm2 monit`)

## Maintenance Tasks

### Daily
- [ ] Check PM2 status: `pm2 status`
- [ ] Monitor disk space: `df -h`
- [ ] Check logs: `pm2 logs codestore --lines 100`

### Weekly
- [ ] Review MongoDB logs
- [ ] Check for failed uploads
- [ ] Backup database
- [ ] Monitor storage usage

### Monthly
- [ ] System updates: `apt update && apt upgrade`
- [ ] Renew SSL certificates (auto via certbot)
- [ ] Clean up old file versions
- [ ] Review and optimize MongoDB indexes

## Backup Strategy

### Database Backup
```bash
# Create backup script
nano /root/backup-codestore.sh
```

Paste:
```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/var/backups/codestore"
mkdir -p $BACKUP_DIR

# Backup MongoDB
mongodump --db=codestore --out=$BACKUP_DIR/mongodb_$DATE

# Backup uploads directory
tar -czf $BACKUP_DIR/uploads_$DATE.tar.gz /var/www/codestore/uploads

# Keep only last 7 backups
find $BACKUP_DIR -mtime +7 -delete

echo "Backup completed: $DATE"
```

Make executable and schedule:
```bash
chmod +x /root/backup-codestore.sh

# Add to crontab (daily at 2 AM)
crontab -e
# Add: 0 2 * * * /root/backup-codestore.sh
```

### Restore from Backup
```bash
# Restore MongoDB
mongorestore --db=codestore /var/backups/codestore/mongodb_YYYYMMDD_HHMMSS/codestore

# Restore uploads
tar -xzf /var/backups/codestore/uploads_YYYYMMDD_HHMMSS.tar.gz -C /
```

## Troubleshooting

### Application Won't Start
```bash
# Check logs
pm2 logs codestore

# Restart application
pm2 restart codestore

# Check Node.js version
node --version  # Should be 18+
```

### MongoDB Connection Issues
```bash
# Check MongoDB status
systemctl status mongod

# View MongoDB logs
tail -f /var/log/mongodb/mongod.log

# Restart MongoDB
systemctl restart mongod
```

### Nginx Issues
```bash
# Test configuration
nginx -t

# View error logs
tail -f /var/log/nginx/error.log

# Restart Nginx
systemctl restart nginx
```

### Disk Space Full
```bash
# Check disk usage
df -h

# Find large files
du -sh /var/www/codestore/* | sort -h

# Clean up old versions
# Manual cleanup or implement retention policy
```

## Security Considerations

- [ ] Change default MongoDB port or bind to localhost only
- [ ] Use strong passwords for all services
- [ ] Keep system and packages updated
- [ ] Configure fail2ban for SSH protection
- [ ] Regular security audits
- [ ] Monitor access logs
- [ ] Implement rate limiting for uploads

## Performance Optimization

### MongoDB Tuning
```javascript
// Connect to MongoDB shell
mongosh

// Check indexes
use codestore
db.files.getIndexes()
db.repositories.getIndexes()

// Monitor query performance
db.setProfilingLevel(1, { slowms: 100 })
```

### PM2 Configuration
```bash
# Optimize PM2
pm2 set pm2:max_memory_restart 500M
pm2 set pm2:autodump true
pm2 set pm2:kill_timeout 3000
```

## Success Metrics

- [ ] Application uptime > 99.9%
- [ ] Average response time < 500ms
- [ ] File upload success rate > 95%
- [ ] Zero data loss incidents
- [ ] AI tools can successfully crawl public repositories

## Support Resources

- Application logs: `pm2 logs codestore`
- Nginx logs: `/var/log/nginx/`
- MongoDB logs: `/var/log/mongodb/`
- System logs: `journalctl -xe`

---

**Deployment Complete! 🚀**

Your CodeStore platform is now live and ready to serve as your personal code repository for AI-assisted development.
