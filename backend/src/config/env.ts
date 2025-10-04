import { config as loadEnv } from "dotenv";
import { z } from "zod";

loadEnv();

const EnvSchema = z.object({
  // DATABASE_URL is not needed for SQLite as it's configured in schema.prisma
  PORT: z.coerce.number().int().positive().default(3000),
});

type Env = z.infer<typeof EnvSchema>;

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  // Log all issues for easier setup
  const issues = parsed.error.issues
    .map((issue: { path: Array<string | number>; message: string }) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");
  throw new Error(`Invalid environment variables: ${issues}`);
}

export const env: Env = parsed.data;

