# Zyvenox Lab independent deployment

This project stores uploaded media on the application server at `storage/uploads` and serves it through the same-origin route `/api/media/:filename`. It does not use platform-managed object storage for projects, portfolio images, team avatars, or client assets. The database stores only local media paths and portfolio galleries are stored as one local path per line in the existing `additional_images` text column.

## 1. Run locally on Windows or Linux

Install Node.js 22, pnpm, and a reachable MySQL-compatible database. From the project root, create a local `.env` file. Do not commit it.

```env
DATABASE_URL=mysql://DB_USER:URL_ENCODED_DB_PASSWORD@DB_HOST:3306/zyvenox_lab
JWT_SECRET=GENERATE_A_NEW_VALUE
ADMIN_USERNAME=choose-an-admin-username
ADMIN_PASSWORD=choose-a-long-unique-password
NODE_ENV=development
PORT=3000
```

Generate a session secret with one of these commands:

```powershell
# PowerShell
$env:JWT_SECRET = (openssl rand -hex 32)
$env:JWT_SECRET
```

```bash
# Linux/macOS/EC2
openssl rand -hex 32
```

If the database password contains `@`, `#`, `:`, `/`, or `%`, URL-encode that password inside `DATABASE_URL`. Then install packages, apply the Drizzle schema, and start the local server:

```powershell
pnpm install
pnpm db:push
pnpm dev
```

Open `http://localhost:3000`. Uploaded images will be saved inside `storage/uploads` and will be available at `http://localhost:3000/api/media/<generated-filename>`.

## 2. RDS security and database connection

The RDS security group must allow inbound TCP 3306 from the EC2 instance security group, preferably by referencing the EC2 security group rather than allowing a changing home IP. The database name must exist before `pnpm db:push` runs. Confirm the connection from EC2 with:

```bash
mysql -h RDS_ENDPOINT -P 3306 -u DB_USER -p --ssl
```

Use the same values in the server `.env`:

```env
DATABASE_URL=mysql://DB_USER:URL_ENCODED_DB_PASSWORD@RDS_ENDPOINT:3306/zyvenox_lab
JWT_SECRET=GENERATE_WITH_openssl_rand_hex_32
ADMIN_USERNAME=choose-an-admin-username
ADMIN_PASSWORD=choose-a-long-unique-password
NODE_ENV=production
PORT=3000
```

Protect the file:

```bash
chmod 600 .env
```

## 3. Deploy to EC2

Copy the repository to EC2 through Git or SCP. The following assumes Amazon Linux 2023 and the `ec2-user` home directory:

```bash
git clone https://github.com/YOUR_GITHUB_OWNER/zyvenox-lab.git ~/zyvenox-lab
cd ~/zyvenox-lab
```

Create `.env` as shown above, then run:

```bash
pnpm install --frozen-lockfile
pnpm db:push
mkdir -p storage/uploads backups
chmod 700 storage storage/uploads backups
pnpm check
pnpm build
```

The production bundle must contain both `dist/index.js` and `dist/public/index.html`. Start it with the included PM2 definition:

```bash
pm2 startOrRestart ecosystem.config.cjs --update-env
pm2 save
pm2 status
curl -I http://127.0.0.1:3000
```

To enable automatic restart after a reboot, run `pm2 startup systemd`, execute the exact `sudo` command printed by PM2, and then run `pm2 save` again.

## 4. Install Nginx

From the project root on EC2:

```bash
sudo dnf install -y nginx mariadb105
sudo cp nginx/zyvenox-lab.conf /etc/nginx/conf.d/zyvenox-lab.conf
sudo nginx -t
sudo systemctl enable --now nginx
```

Nginx listens on port 80 and proxies both the application and `/api/media/` to the Node process on `127.0.0.1:3000`. Open `http://EC2_PUBLIC_IP/`; do not expose port 3000 publicly once Nginx is working. Keep SSH on port 22 restricted to your own IP.

## 5. Local database and media backups

The deterministic backup script creates a timestamped directory containing an RDS MySQL dump, a copy of `storage/uploads`, and backup metadata. It uses a temporary protected MySQL defaults file and removes that file after the dump.

```bash
cd ~/zyvenox-lab
node scripts/backup.mjs
```

Install a daily EC2 backup at 02:00 with:

```bash
(crontab -l 2>/dev/null | grep -Fv 'scripts/backup.mjs' || true; echo '0 2 * * * cd /home/ec2-user/zyvenox-lab && /usr/bin/node scripts/backup.mjs >> /home/ec2-user/zyvenox-lab/backups/backup.log 2>&1') | crontab -
```

The script keeps fourteen days of snapshots by default. Set `BACKUP_ROOT`, `UPLOADS_ROOT`, or `BACKUP_RETENTION_DAYS` in the process environment if another location or retention period is required. Copy backup directories to a separate encrypted disk or private backup host for disaster recovery; the EC2 disk alone is not an independent backup.

## 6. Admin image workflow

At `/admin12-45`, project images, portfolio media, portfolio gallery images, and team avatars now accept only JPG, JPEG, PNG, WEBP, GIF, or SVG files selected from the local computer or dropped into the upload zone. The API rejects external URLs, JSON arrays, unsupported extensions, incorrect MIME types, path traversal strings, and images above the configured size limit.

Portfolio gallery images are uploaded individually or in batches. The editor stores newline-delimited `/api/media/...` paths in the existing database text column. The public portfolio cards, project pages, modal galleries, and team profiles resolve only same-origin local media paths.

Existing records that contain expired signed URLs or remote platform-storage paths cannot be converted into local files without access to the original bytes. Re-upload those images once through the admin console; newly uploaded files are local and persistent on EC2.

## 7. Updating production

After a code update:

```bash
cd ~/zyvenox-lab
git pull origin main
pnpm install --frozen-lockfile
pnpm check
pnpm build
pm2 startOrRestart ecosystem.config.cjs --update-env
pm2 save
sudo nginx -t
sudo systemctl reload nginx
```

Verify the app and local media route:

```bash
curl -I http://127.0.0.1:3000
curl -I http://EC2_PUBLIC_IP/
curl -I http://EC2_PUBLIC_IP/api/media/KNOWN_FILENAME
pm2 logs zyvenox-lab --lines 50
```
