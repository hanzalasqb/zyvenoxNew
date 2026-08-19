# Zyvenox Lab — Complete AWS Database Creation and Deployment Runbook

This guide covers creating your AWS RDS MySQL database, configuring your EC2 instance, synchronizing code from GitHub, running Drizzle migrations, and starting the application with PM2 [1] [2].

---

## Step 1: Create the Database on AWS RDS

Your AWS RDS MySQL instance (`zyvenox-db`) is running. Since RDS instances do not always come with a pre-created application database schema unless specified during creation, you need to create the database (e.g., `zyvenox_lab`).

### Option A: Using AWS CloudShell (Recommended & Easiest)
1. Open the [AWS Management Console](https://console.aws.amazon.com/).
2. Click the **CloudShell** icon in the top navigation bar (next to the search bar).
3. In the CloudShell terminal, connect to your RDS instance and create the database [3]:

```bash
mysql -h zyvenox-db.cvgmgam6edov.eu-west-1.rds.amazonaws.com -u zyvenox_app -p
```
*Enter your database password when prompted, then run:*
```sql
CREATE DATABASE IF NOT EXISTS zyvenox_lab CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
SHOW DATABASES;
EXIT;
```

---

## Step 2: Push Local Code Updates to GitHub

From your local machine (Windows PowerShell), make sure your latest code is pushed to GitHub [4]:

```powershell
git add .
git commit -m "feat: finalize enterprise agency platform and AWS deployment configuration"
git push origin main
```

---

## Step 3: Connect to Your AWS EC2 Instance via SSH

Open PowerShell and SSH into your EC2 instance (`34.247.73.147`) [5]:

```powershell
ssh -i "E:\zyvenoxdb.pem" ec2-user@34.247.73.147
```

---

## Step 4: Pull Latest Code and Configure Environment on EC2

Once inside your EC2 terminal (`[ec2-user@ip-... ~]$`), navigate to your project directory and pull the latest changes [6]:

```bash
cd zyvenox-lab
git pull origin main
```

Create or update your production `.env` file [7]:

```bash
cat << 'EOF' > .env
DATABASE_URL=mysql://zyvenox_app:Zyvenox%40123456@zyvenox-db.cvgmgam6edov.eu-west-1.rds.amazonaws.com:3306/zyvenox_lab
JWT_SECRET=8b10d9662248cb0c43320d267d982ca78b41ba763744b2fcc73e933fc34c696b
NODE_ENV=production
PORT=3000
EOF
```

---

## Step 5: Run Drizzle Migrations, Build, and Start with PM2

Run the following commands on EC2 to install dependencies, push database schema tables to RDS, build the production bundles, and start the app via PM2 [8] [9]:

```bash
# 1. Install dependencies
pnpm install

# 2. Run Drizzle migrations to create all 14 database tables in AWS RDS
pnpm db:push

# 3. Build the frontend and backend production bundle
pnpm build

# 4. Start the application with PM2
pm2 start dist/index.js --name "zyvenox-lab"

# 5. Save PM2 state for automatic server reboots
pm2 save
pm2 startup
```

---

## Step 6: Verify Public Accessibility

Open your browser and navigate to:
- **`http://34.247.73.147:3000`**

---

## References

- [1] AWS RDS Documentation: *Connecting to a MySQL DB instance*. https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ConnectToMySQL.html
- [2] AWS EC2 Documentation: *Linux Instance Connect*. https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-connect.html
- [3] AWS CloudShell User Guide. https://docs.aws.amazon.com/cloudshell/latest/userguide/welcome.html
- [4] GitHub Documentation: *Managing Remote Repositories*. https://docs.github.com/en/get-started/getting-started-with-git/managing-remote-repositories
- [5] Amazon Linux 2023 Guide. https://docs.aws.amazon.com/linux/al2023/ug/welcome.html
- [6] Git Reference Manual: *git-pull*. https://git-scm.com/docs/git-pull
- [7] Drizzle ORM Migration Guide. https://orm.drizzle.team/docs/migrations
- [8] PM2 Process Manager Documentation. https://pm2.keymetrics.io/docs/usage/quick-start/
