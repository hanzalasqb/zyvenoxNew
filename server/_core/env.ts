export const ENV = {
  appId: process.env.VITE_APP_ID ?? "",
  cookieSecret: process.env.JWT_SECRET ?? "",
  databaseUrl: process.env.DATABASE_URL ?? "",
  isProduction: process.env.NODE_ENV === "production",
  awsRegion: process.env.AWS_REGION ?? process.env.AWS_DEFAULT_REGION ?? "eu-west-1",
  awsBucket: process.env.AWS_S3_BUCKET ?? "",
  storagePrefix: process.env.AWS_S3_PREFIX ?? "zyvenox-lab",
  aiApiUrl: process.env.AI_API_URL ?? "",
  aiApiKey: process.env.AI_API_KEY ?? "",
};
