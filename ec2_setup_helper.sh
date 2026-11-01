#!/bin/bash
# Zyvenox Lab Automated EC2 Production Setup Helper

echo "=== Zyvenox Lab EC2 Production Setup ==="

cd ~/zyvenox-lab || { echo "Directory ~/zyvenox-lab not found"; exit 1; }

# Generate random JWT secret automatically
JWT_SECRET=$(openssl rand -hex 32)
echo "Generated secure JWT_SECRET."

# Prompt for RDS password securely without echoing
read -s -p "Enter RDS password for user 'zyvenox': " RDS_PASS
echo ""

if [ -z "$RDS_PASS" ]; then
  echo "Error: Password cannot be empty."
  exit 1
fi

read -p "Enter your RDS endpoint (e.g. mydb.xxxxxx.eu-west-1.rds.amazonaws.com): " RDS_ENDPOINT
if [ -z "$RDS_ENDPOINT" ]; then
  echo "Error: RDS endpoint cannot be empty."
  exit 1
fi

# Admin panel credentials are kept only in .env (never in the source code)
read -p "Choose an admin username: " ADMIN_USERNAME
read -s -p "Choose a strong admin password (12+ characters): " ADMIN_PASSWORD
echo ""
if [ -z "$ADMIN_USERNAME" ] || [ ${#ADMIN_PASSWORD} -lt 12 ]; then
  echo "Error: admin username is required and the password must be at least 12 characters."
  exit 1
fi

# URL encode special characters in password using node
ENCODED_PASS=$(node -e "console.log(encodeURIComponent(process.argv[1]))" "$RDS_PASS")

# Write .env file
cat << EOF > .env
DATABASE_URL=mysql://zyvenox:${ENCODED_PASS}@${RDS_ENDPOINT}:3306/zyvenox_lab
JWT_SECRET=${JWT_SECRET}
ADMIN_USERNAME=${ADMIN_USERNAME}
ADMIN_PASSWORD=${ADMIN_PASSWORD}
NODE_ENV=production
PORT=3000
EOF

chmod 600 .env
echo "Created production .env file successfully."

echo "Installing dependencies..."
pnpm install

echo "Running database migrations..."
pnpm db:push

echo "Building application..."
pnpm build

echo "Starting application with PM2..."
pm2 start dist/index.js --name zyvenox-lab || pm2 restart zyvenox-lab --update-env
pm2 save

echo "=== Setup Complete! ==="
echo "Verify local endpoint: curl -I http://127.0.0.1:3000"
curl -I http://127.0.0.1:3000
