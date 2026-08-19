# Fixing MySQL Error 1045 (28000): Access Denied on AWS RDS

The error `ERROR 1045 (28000): Access denied for user 'zyvenox_app'@'172.31.30.181'` proves that **network connectivity to RDS is working correctly** (it reached the server), but the username or password was rejected.

## How to Resolve This

### Option A: Check the Database Username
Your RDS instance master username might be `admin`, `root`, or `zyvenoxdb` instead of `zyvenox_app`. 
1. Open **AWS Console → RDS → Databases → zyvenox-db**.
2. Check the **Configuration** tab for **Master username**.
3. Run the mysql command using that master username:
   ```bash
   mysql -h zyvenox-db.cvgmgam6edov.eu-west-1.rds.amazonaws.com -P 3306 -u YOUR_EXACT_MASTER_USERNAME -p --ssl
   ```

### Option B: Reset the Master Password
If you are unsure of the password:
1. Open **AWS Console → RDS → Databases → zyvenox-db**.
2. Click **Modify**.
3. Under **Credentials settings**, enter a new **Master password** (e.g. `Zyvenox@12345`).
4. Check **Apply immediately**, click **Modify DB instance**, and wait until status returns to **Available**.
5. Connect with the new password.

### Once Logged In:
Create the database and exit:
```sql
CREATE DATABASE IF NOT EXISTS zyvenox_lab
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
EXIT;
```

Then update your `.env` file on EC2 with the correct username, URL-encoded password (e.g. `@` as `%40`), and database name (`zyvenox_lab`), then run:
```bash
pnpm db:push
pnpm build
pm2 start dist/index.js --name zyvenox-lab
pm2 save
```
---
- [1] AWS RDS Documentation: *Troubleshooting connection issues with your RDS DB instance*. https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_Troubleshooting.html
