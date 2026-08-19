#!/usr/bin/env bash
set -Eeuo pipefail

APP_DIR="${APP_DIR:-$HOME/zyvenox-lab}"
BACKUP_CRON="0 2 * * * cd $APP_DIR && /usr/bin/node scripts/backup.mjs >> $APP_DIR/backups/backup.log 2>&1"

cd "$APP_DIR"

sudo dnf install -y nginx mariadb105
sudo mkdir -p /etc/nginx/conf.d
sudo cp nginx/zyvenox-lab.conf /etc/nginx/conf.d/zyvenox-lab.conf
sudo nginx -t
sudo systemctl enable --now nginx

mkdir -p storage/uploads backups
chmod 700 storage storage/uploads backups
pnpm install --frozen-lockfile
pnpm check
pnpm build

pm2 startOrRestart ecosystem.config.cjs --update-env
pm2 save

( crontab -l 2>/dev/null | grep -Fv "scripts/backup.mjs" || true; echo "$BACKUP_CRON" ) | crontab -

echo "App: http://127.0.0.1:3000"
echo "Public HTTP: http://$(curl -fsS https://api.ipify.org 2>/dev/null || echo '<ec2-public-ip>')"
echo "Backup schedule installed: daily at 02:00 server time"
echo "If PM2 startup is not configured yet, run: pm2 startup systemd"
