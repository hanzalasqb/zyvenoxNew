# Troubleshooting AWS RDS MySQL Connection in CloudShell

If your MySQL command in CloudShell is stuck or returning a timeout/access error, check the following common causes:

## 1. Security Group Inbound Rules
AWS CloudShell runs on ephemeral AWS IPs that are **not** part of your home IP or EC2 security group rules. 
- To allow CloudShell to connect, go to your RDS Security Group (`zyvenox-db-sg`), edit inbound rules, and temporarily add **MySQL/Aurora (TCP 3306)** from **My IP** or **Anywhere (0.0.0.0/0)** while setting up.

## 2. Password Visibility
When typing or pasting your password in Linux terminals (like CloudShell), characters are intentionally hidden for security. Type or paste your password and press **Enter** once.

## 3. Alternative: Run Drizzle Migrations Directly from EC2
Instead of manual database creation via CloudShell, Zyvenox Lab includes automated Drizzle migrations. When you run `pnpm db:push` on your EC2 instance (`34.247.73.147`), Drizzle will automatically create the database and all tables if your `.env` is configured correctly [1] [2].

---
- [1] Drizzle ORM Documentation: *Connecting to MySQL and migrations*. https://orm.drizzle.team/docs/get-started-mysql
- [2] AWS RDS MySQL User Guide. https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ConnectToMySQL.html
