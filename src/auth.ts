import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validations/auth";
import { verifyTotpToken } from "@/lib/totp";
import {
  checkLoginLockout,
  clearFailedLogins,
  recordFailedLogin,
} from "@/lib/security/auth-guard";
import { authConfig } from "@/auth.config";

async function recordLoginActivity(params: {
  userId: string;
  success: boolean;
  reason?: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  try {
    await prisma.loginActivity.create({
      data: {
        userId: params.userId,
        success: params.success,
        reason: params.reason ?? null,
        ipAddress: params.ipAddress ?? null,
        userAgent: params.userAgent ?? null,
      },
    });
  } catch (err) {
    console.error("[recordLoginActivity] Non-fatal error:", err);
  }
}

const hasGoogleOAuth = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
);

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    ...(hasGoogleOAuth
      ? [
          Google({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
          }),
        ]
      : []),
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        totpCode: { label: "Kode 2FA", type: "text" },
      },
      async authorize(credentials, request) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const { email, password, totpCode } = parsed.data;

        if (checkLoginLockout(email).locked) {
          return null;
        }

        const ipAddress =
          request?.headers?.get("x-forwarded-for")?.split(",")[0]?.trim() ??
          request?.headers?.get("x-real-ip") ??
          null;
        const userAgent = request?.headers?.get("user-agent")?.slice(0, 200) ?? null;

        const user = await prisma.user.findUnique({
          where: { email },
        });

        if (!user) {
          recordFailedLogin(email);
          return null;
        }

        if (!user.isActive) {
          recordFailedLogin(email);
          await recordLoginActivity({
            userId: user.id,
            success: false,
            reason: "Akun dinonaktifkan",
            ipAddress,
            userAgent,
          });
          return null;
        }

        const isPasswordValid = await bcrypt.compare(
          password,
          user.passwordHash
        );

        if (!isPasswordValid) {
          recordFailedLogin(email);
          await recordLoginActivity({
            userId: user.id,
            success: false,
            reason: "Kata sandi salah",
            ipAddress,
            userAgent,
          });
          return null;
        }

        if (user.totpEnabled && user.totpSecret) {
          const validTotp = totpCode
            ? verifyTotpToken(user.totpSecret, totpCode)
            : false;
          if (!validTotp) {
            recordFailedLogin(email);
            await recordLoginActivity({
              userId: user.id,
              success: false,
              reason: "Kode 2FA tidak valid atau kosong",
              ipAddress,
              userAgent,
            });
            return null;
          }
        }

        clearFailedLogins(email);
        await recordLoginActivity({
          userId: user.id,
          success: true,
          reason: user.totpEnabled ? "Login kredensial + 2FA" : "Login kredensial",
          ipAddress,
          userAgent,
        });

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        const normalizedEmail = user.email?.trim().toLowerCase();
        if (!normalizedEmail) return false;

        let dbUser = await prisma.user.findUnique({
          where: { email: normalizedEmail },
        });

        if (!dbUser) {
          const randomSecret = crypto.randomBytes(32).toString("hex");
          const passwordHash = await bcrypt.hash(randomSecret, 12);
          // SECURITY INVARIANT: OAuth self-signup is strictly restricted to WARGA role.
          dbUser = await prisma.user.create({
            data: {
              email: normalizedEmail,
              name: user.name?.trim() || "Warga Cirebon",
              passwordHash,
              role: "WARGA",
            },
          });
        }

        if (!dbUser.isActive) {
          await recordLoginActivity({
            userId: dbUser.id,
            success: false,
            reason: "Login Google ditolak (akun nonaktif)",
          });
          return false;
        }

        // Prevent OAuth from bypassing TOTP 2FA on protected accounts
        if (dbUser.totpEnabled) {
          await recordLoginActivity({
            userId: dbUser.id,
            success: false,
            reason: "Login Google ditolak (akun mengaktifkan 2FA TOTP)",
          });
          return false;
        }

        await recordLoginActivity({
          userId: dbUser.id,
          success: true,
          reason: "Login Google OAuth",
        });

        user.id = dbUser.id;
        user.role = dbUser.role;
      }
      return true;
    },
  },
});
