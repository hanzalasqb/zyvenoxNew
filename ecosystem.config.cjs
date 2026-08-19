module.exports = {
  apps: [
    {
      name: "zyvenox-lab",
      cwd: "/home/ec2-user/zyvenox-lab",
      script: "dist/index.js",
      interpreter: "node",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "450M",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
    },
  ],
};
