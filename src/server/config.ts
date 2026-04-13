import "dotenv/config";

if (!process.env.KULA_API_KEY) {
  throw new Error("KULA_API_KEY is not set. Add it to your .env file.");
}

export const config = {
  port: parseInt(process.env.PORT ?? "3000", 10),
  kulaApiKey: process.env.KULA_API_KEY,
} as const;
