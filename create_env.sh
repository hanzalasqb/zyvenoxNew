#!/bin/bash
# Automatic .env generator for Zyvenox Lab

cd ~/zyvenox-lab || exit 1

echo "Generating random JWT secret..."
JWT_SECRET=$(openssl rand -hex 32)
echo "JWT Secret generated: $JWT_SECRET"

echo -n "Enter your RDS password (for user 'zyvenox'): "
read -s RDS_PASS
echo ""

if [ -z "$RDS_PASS" ]; then
  echo "Password cannot be empty!"
  exit 1
fi

# URL encode password using node
ENCODED_PASS=$(node -e "console.log(encodeURIComponent(process.argv[1]))" "$RDS_PASS")

cat << EOF > .env
DATABASE_URL=mysql://zyvenox:${ENCODED_PASS}@zyvenox-db.cvgmgam6edov.eu-west-1.rds.amazonaws.com:3306/zyvenox_lab
JWT_SECRET=${JWT_SECRET}
NODE_ENV=production
PORT=3000
EOF

chmod 600 .env
echo "Successfully created and secured .env file!"
