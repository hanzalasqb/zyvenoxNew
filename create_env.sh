#!/bin/bash
# Automatic .env generator for Zyvenox Lab

cd ~/zyvenox-lab || exit 1

echo "Generating random JWT secret..."
JWT_SECRET=$(openssl rand -hex 32)
echo "JWT secret generated."

echo -n "Enter your RDS password (for user 'zyvenox'): "
read -s RDS_PASS
echo ""

if [ -z "$RDS_PASS" ]; then
  echo "Password cannot be empty!"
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

# URL encode password using node
ENCODED_PASS=$(node -e "console.log(encodeURIComponent(process.argv[1]))" "$RDS_PASS")

cat << EOF > .env
DATABASE_URL=mysql://zyvenox:${ENCODED_PASS}@${RDS_ENDPOINT}:3306/zyvenox_lab
JWT_SECRET=${JWT_SECRET}
ADMIN_USERNAME=${ADMIN_USERNAME}
ADMIN_PASSWORD=${ADMIN_PASSWORD}
NODE_ENV=production
PORT=3000
EOF

chmod 600 .env
echo "Successfully created and secured .env file!"
