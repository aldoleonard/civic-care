import type { Prisma } from "@prisma/client";

export interface CreateNotificationInput {
  userId: string;
  reportId?: string | null;
  type:
    | "REPORT_CREATED"
    | "REPORT_VERIFIED"
    | "REPORT_IN_PROGRESS"
    | "REPORT_RESOLVED"
    | "REPORT_REJECTED"
    | "REPORT_SUPPORTED"
    | "FEEDBACK_RECEIVED";
  title: string;
  message: string;
  href: string;
}

export async function createNotificationInTx(
  tx: Prisma.TransactionClient,
  input: CreateNotificationInput
): Promise<void> {
  await tx.notification.create({
    data: {
      userId: input.userId,
      reportId: input.reportId ?? null,
      type: input.type,
      title: input.title,
      message: input.message,
      href: input.href,
    },
  });
}

export async function createNotificationsForRolesInTx(
  tx: Prisma.TransactionClient,
  roles: Array<"ADMIN" | "PETUGAS">,
  payload: Omit<CreateNotificationInput, "userId">,
  excludeUserId?: string
): Promise<void> {
  const recipients = await tx.user.findMany({
    where: {
      role: { in: roles },
      ...(excludeUserId ? { id: { not: excludeUserId } } : {}),
    },
    select: { id: true },
  });

  if (recipients.length === 0) return;

  await tx.notification.createMany({
    data: recipients.map((r) => ({
      userId: r.id,
      reportId: payload.reportId ?? null,
      type: payload.type,
      title: payload.title,
      message: payload.message,
      href: payload.href,
    })),
  });
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Optional transactional email adapter via Resend HTTP API.
 * Safely skips without throwing when RESEND_API_KEY is unset in local development.
 */
export async function sendStatusEmailIfConfigured(params: {
  toEmail: string;
  recipientName: string;
  subject: string;
  headline: string;
  body: string;
  ticketNumber?: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() || "Civic Care <onboarding@resend.dev>";

  if (!apiKey || !params.toEmail) return;

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";

  const safeHeadline = escapeHtml(params.headline);
  const safeRecipient = escapeHtml(params.recipientName);
  const safeBody = escapeHtml(params.body);
  const safeTicket = params.ticketNumber ? escapeHtml(params.ticketNumber) : "";
  const safeAppUrl = escapeHtml(appUrl);

  const html = `
    <div style="font-family: 'DM Sans', Arial, sans-serif; color: #18201D; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #DCE4DF; border-radius: 16px;">
      <p style="font-size: 13px; color: #1B614B; font-weight: 700; margin: 0 0 8px;">Civic Care Kabupaten Cirebon</p>
      <h2 style="font-size: 20px; margin: 0 0 12px; color: #0E261E;">${safeHeadline}</h2>
      <p style="font-size: 15px; line-height: 1.6; color: #4A5550; margin: 0 0 16px;">Halo ${safeRecipient},</p>
      <p style="font-size: 15px; line-height: 1.6; color: #18201D; margin: 0 0 20px;">${safeBody}</p>
      ${
        safeTicket
          ? `<p style="font-family: monospace; font-size: 13px; background: #F4F7F5; padding: 10px 14px; border-radius: 10px; color: #14362B;">Nomor Tiket: <strong>${safeTicket}</strong></p>`
          : ""
      }
      <p style="margin-top: 24px;">
        <a href="${safeAppUrl}/warga/dashboard" style="display: inline-block; background: #1B614B; color: #FFFFFF; text-decoration: none; padding: 10px 20px; border-radius: 9999px; font-weight: 600; font-size: 14px;">Pantau Laporan di Portal</a>
      </p>
    </div>
  `;

  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [params.toEmail],
        subject: params.subject,
        html,
      }),
    });
  } catch {
    // Non-blocking: in-app notification already persisted in PostgreSQL
  }
}
