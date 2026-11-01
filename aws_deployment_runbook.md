# Zyvenox Lab — Windows to GitHub to AWS EC2 Deployment Guide

This document provides the complete, step-by-step instructions to push the latest **Zyvenox Lab** source code to GitHub from your Windows local machine, connect securely to your AWS EC2 instance, provision your AWS RDS MySQL database, and run the production service via PM2.

---

## Phase 1: Push Local Updates to GitHub (Windows PowerShell)

Before updating your EC2 instance, ensure your latest code changes are safely committed and pushed to your GitHub repository (`hanzalasqb/zyvenox-lab`). Open PowerShell on your Windows machine in your project folder (`E:\zyvenox-lab`) and run the following commands [1]:

```powershell
# 1. Check git status to ensure all modified files are tracked
git status

# 2. Stage all changes (excluding ignored files like .env and .pem keys)
git add .

# 3. Commit your changes with a descriptive message
git commit -m "feat: complete enterprise client portal, admin controls, and AWS production runbook"

# 4. Push to your GitHub main branch
git push origin main
```

---

## Phase 2: Connect to Your AWS EC2 Instance via SSH

Open PowerShell on your Windows machine where your SSH private key (`zyvenoxdb.pem`) is saved (e.g., `E:\zyvenoxdb.pem`). First, ensure your key permissions are restricted so SSH does not reject them [2], then connect to your EC2 instance (`34.247.73.147`) [3]:

```powershell
# 1. Fix key permissions on Windows (if needed)
icacls "E:\zyvenoxdb.pem" /inheritance:r
icacls "E:\zyvenoxdb.pem" /grant:r "$($env:USERNAME):(R)"

# 2. SSH into your Amazon Linux 2023 EC2 instance
ssh -i "E:\zyvenoxdb.pem" ec2-user@34.247.73.147
```

---

## Phase 3: Clone or Pull Repository on EC2

Once logged into your EC2 terminal (`[ec2-user@ip-... ~]$`), clone your repository or pull the latest updates [4]:

```bash
# If not yet cloned:
git clone https://github.com/hanzalasqb/zyvenox-lab.git
cd zyvenox-lab

# If already cloned:
cd zyvenox-lab
git pull origin main
```

---

## Phase 4: Configure Environment Variables (`.env`)

Create or update the production `.env` file in the root of the project on EC2 [5]:

```bash
cat << 'EOF' > .env
DATABASE_URL=mysql://DB_USER:URL_ENCODED_DB_PASSWORD@YOUR_RDS_ENDPOINT:3306/zyvenox_lab
JWT_SECRET=GENERATE_WITH_openssl_rand_hex_32
ADMIN_USERNAME=choose-an-admin-username
ADMIN_PASSWORD=choose-a-long-unique-password
NODE_ENV=production
PORT=3000
EOF
```

---

## Phase 5: Install Dependencies, Build, and Apply Database Migrations

Run the following commands on EC2 to install Node.js dependencies, build the frontend and backend bundles, and execute Drizzle database migrations against your AWS RDS MySQL database [6]:

```bash
# 1. Install project dependencies via pnpm
pnpm install

# 2. Run Drizzle database migrations against AWS RDS
pnpm db:push

# 3. Build the production application bundle
pnpm build
```

---

## Phase 6: Start and Manage Production Process with PM2

Run the application using **PM2** so it runs continuously in the background and automatically restarts on system reboots [7]:

```bash
# 1. Start the application with PM2
pm2 start dist/index.js --name "zyvenox-lab"

# 2. Save the PM2 process list
pm2 save

# 3. Configure PM2 startup service
pm2 startup
```

---

## Phase 7: Verify Public Accessibility

In your browser or via `curl`, visit your public EC2 endpoint:
- **URL**: `http://34.247.73.147:3000`

---

## References

- [1] GitHub Documentation: *Pushing commits to a remote repository*. https://docs.github.com/en/get-started/using-git/pushing-commits-to-remote-repository
- [2] AWS EC2 Documentation: *Connect to your Linux instance using SSH*. https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/AccessingInstancesLinux.html
- [3] Amazon Linux 2023 User Guide. https://docs.aws.amazon.com/linux/al2023/ug/welcome.html
- [4] Drizzle ORM Documentation: *Connecting to MySQL and running migrations*. https://orm.drizzle.team/docs/get-started-mysql
- [5] PM2 Process Manager Documentation: *Ecosystem & Startup Scripts*. https://pm2.keymetrics.io/docs/usage/startup/
