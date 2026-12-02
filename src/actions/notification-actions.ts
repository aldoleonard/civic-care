"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guard";

export async function markNotificationReadAction(
  notificationId: string
): Promise<{ success: boolean }> {
  const user = await requireAuth();
  if (!notificationId || typeof notificationId !== "string") {
    return { success: false };
  }

  await prisma.notification.updateMany({
    where: {
      id: notificationId,
      userId: user.id,
    },
    data: { isRead: true },
  });

  revalidatePath("/", "layout");
  return { success: true };
}

export async function markAllNotificationsReadAction(): Promise<{
  success: boolean;
}> {
  const user = await requireAuth();

  await prisma.notification.updateMany({
    where: {
      userId: user.id,
      isRead: false,
    },
    data: { isRead: true },
  });

  revalidatePath("/", "layout");
  return { success: true };
}
