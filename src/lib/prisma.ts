import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  return new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });
}

// In development, refresh cached PrismaClient automatically if new models were pushed & generated
const cached = globalForPrisma.prisma;
const hasLatestDelegates =
  cached !== undefined &&
  "loginActivity" in cached &&
  "reportSupport" in cached &&
  "reportFeedback" in cached;

export const prisma = hasLatestDelegates ? cached : createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;
