# Master Guide: Connecting Windows Environment to AWS RDS & Deploying Zyvenox Lab

This master guide provides a step-by-step workflow tailored for Windows developers to connect a local Windows development machine to your online AWS RDS MySQL database (`zyvenox-db`), run Drizzle database migrations, and deploy the application to AWS production.

---

## Part 1: Connecting Windows Local Environment to AWS RDS MySQL

### Step 1: Configure AWS RDS Security Group Inbound Rules
To allow your Windows machine (or AWS deployment environment) to communicate with your RDS instance (`zyvenox-db.cvgmgam6edov.eu-west-1.rds.amazonaws.com`):
1. Log into the **AWS RDS Console**.
2. Click on your database `zyvenox-db` and select the attached **VPC Security Group**.
3. Edit **Inbound Rules** and add a rule:
   - **Type**: `MYSQL/Aurora` (Port `3306`)
   - **Source**: `My IP` (or `0.0.0.0/0` if deploying from dynamic cloud builders, though `My IP` is recommended for local Windows management).

### Step 2: Test Network Connectivity from Windows PowerShell
Open **Windows PowerShell** and run a TCP test to verify port `3306` is reachable [1]:
```powershell
Test-NetConnection zyvenox-db.cvgmgam6edov.eu-west-1.rds.amazonaws.com -Port 3306
```
*Ensure `TcpTestSucceeded : True` appears in the output.*

### Step 3: Configure Environment Variables on Windows
Create or update your `.env` file in your project root on Windows (`E:\zyvenox-lab-latest\zyvenox-lab\.env`):
```env
DATABASE_URL=mysql://zyvenox_app:Zyvenox%40123456@zyvenox-db.cvgmgam6edov.eu-west-1.rds.amazonaws.com:3306/zyvenox_lab
JWT_SECRET=ca7413adbfbe3763b1c6d18bae21333f4570600661e344abe6b999d66d7987fa
NODE_ENV=development
```
*(Note: Special characters in passwords, such as `@`, must be URL-encoded as `%40` in connection strings).*

### Step 4: Run Drizzle Database Migrations from Windows PowerShell
In your Windows PowerShell terminal inside the project directory, run [2]:
```powershell
pnpm db:push
```
*Drizzle Kit will read `drizzle/schema.ts` and automatically provision all 12 agency tables (`client_users`, `project_briefs`, `portfolio_items`, etc.) directly on your AWS RDS MySQL database.*

---

## Part 2: Deploying Zyvenox Lab to AWS Production

### Step 1: Create a Production Dockerfile
Create a file named `Dockerfile` in the root of your project directory:
```dockerfile
FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --prod --frozen-lockfile
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/drizzle ./drizzle
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

### Step 2: Build and Push to AWS ECR / Deploy via App Runner
1. **AWS App Runner (Easiest)**:
   - Push your repository to GitHub.
   - Go to the **AWS App Runner Console** -> **Create service**.
   - Connect your GitHub repository, select **Node.js 22** or **Dockerfile**.
   - Set Build command: `pnpm build`
   - Set Start command: `node dist/index.js`
   - Add environment variables (`DATABASE_URL`, `JWT_SECRET`, `NODE_ENV=production`).
   - Click **Create & deploy**.

2. **AWS EC2 (Ubuntu LTS)**:
   - Launch an EC2 instance, install Node.js 22 and pnpm.
   - Clone your repository, configure `.env`, run `pnpm install`, `pnpm db:push`, `pnpm build`.
   - Start with PM2: `pm2 start dist/index.js --name "zyvenox-lab"`

---

## References

- [1] Microsoft Documentation: Test-NetConnection Cmdlet (`https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection`)
- [2] Drizzle ORM Documentation: Migrating and Pushing Schemas (`https://orm.drizzle.team/docs/migrations`)

---
*(Document authored by **Manus AI**)*
