"use client";

import * as React from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/actions/notification-actions";
import { formatDateTimeWIB } from "@/lib/status-meta";
import { cn } from "@/lib/utils";

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  href: string;
  isRead: boolean;
  createdAt: string;
}

const NOTIFICATION_CACHE_TTL_MS = 15_000;
let cachedNotifications: {
  unreadCount: number;
  items: NotificationItem[];
  fetchedAt: number;
} | null = null;

export function NotificationBell() {
  const [open, setOpen] = React.useState(false);
  const [items, setItems] = React.useState<NotificationItem[]>(
    () => cachedNotifications?.items ?? []
  );
  const [unreadCount, setUnreadCount] = React.useState(
    () => cachedNotifications?.unreadCount ?? 0
  );
  const [loaded, setLoaded] = React.useState(() => cachedNotifications !== null);
  const [markingAll, setMarkingAll] = React.useState(false);
  const panelRef = React.useRef<HTMLDivElement>(null);

  const fetchNotifications = React.useCallback(async (force = false) => {
    if (
      !force &&
      cachedNotifications &&
      Date.now() - cachedNotifications.fetchedAt < NOTIFICATION_CACHE_TTL_MS
    ) {
      setUnreadCount(cachedNotifications.unreadCount);
      setItems(cachedNotifications.items);
      setLoaded(true);
      return;
    }

    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        unreadCount: number;
        items: NotificationItem[];
      };
      const nextCount = data.unreadCount ?? 0;
      const nextItems = data.items ?? [];
      cachedNotifications = {
        unreadCount: nextCount,
        items: nextItems,
        fetchedAt: Date.now(),
      };
      setUnreadCount(nextCount);
      setItems(nextItems);
      setLoaded(true);
    } catch {
      // Non-blocking UI poll
    }
  }, []);

  React.useEffect(() => {
    void fetchNotifications(false);
  }, [fetchNotifications]);

  React.useEffect(() => {
    if (!open) return;
    void fetchNotifications(true);

    const handlePointerDown = (event: MouseEvent) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, fetchNotifications]);

  const handleItemClick = async (item: NotificationItem) => {
    setOpen(false);
    if (!item.isRead) {
      setItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      await markNotificationReadAction(item.id);
    }
  };

  const handleMarkAll = async () => {
    if (unreadCount === 0 || markingAll) return;
    setMarkingAll(true);
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    await markAllNotificationsReadAction();
    setMarkingAll(false);
  };

  return (
    <div ref={panelRef} className="relative">
      <button
        type="button"
        aria-label={
          unreadCount > 0
            ? `Notifikasi (${unreadCount} belum dibaca)`
            : "Notifikasi"
        }
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "relative inline-flex h-10 w-10 items-center justify-center rounded-full border bg-white text-[#4A5550] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]",
          open
            ? "border-[#1B614B] bg-[#FAFBF9] text-[#1B614B]"
            : "border-[#DCE4DF] hover:border-[#C5D6CC] hover:bg-[#FAFBF9] hover:text-[#18201D]"
        )}
      >
        <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
        {unreadCount > 0 && (
          <svg
            width="10"
            height="10"
            viewBox="0 0 10 10"
            aria-hidden="true"
            className="absolute right-2 top-2 h-2.5 w-2.5"
          >
            <circle
              cx="5"
              cy="5"
              r="4.2"
              fill="#DC2626"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
          </svg>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="squircle-md fixed inset-x-4 top-[72px] z-50 w-auto overflow-hidden border border-[#DCE4DF] bg-white shadow-[0_14px_36px_-6px_rgba(14,38,30,0.16)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-[calc(100%+8px)] sm:w-[360px]"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[#EEF2EF] px-4 py-3.5">
            <div className="flex items-center gap-2">
              <p className="text-[15px] font-bold text-[#18201D]">Notifikasi</p>
              {unreadCount > 0 && (
                <>
                  <span aria-hidden="true" className="text-[#9AA8A1]">
                    ·
                  </span>
                  <span className="text-sm font-semibold tabular-nums text-[#1B614B]">
                    {unreadCount} baru
                  </span>
                </>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                disabled={markingAll}
                onClick={handleMarkAll}
                className="civic-link-underline-tight inline-flex items-center gap-1 text-sm font-semibold text-[#1B614B] transition-colors hover:text-[#144B3A]"
              >
                <CheckCheck className="h-4 w-4" aria-hidden="true" />
                <span>Tandai dibaca</span>
              </button>
            )}
          </div>

          <div className="civic-hover-scroll max-h-[330px] overflow-y-auto overscroll-contain divide-y divide-[#EEF2EF]">
            {!loaded ? (
              <div className="space-y-3 p-4">
                <div className="h-14 animate-pulse rounded-lg bg-[#F4F7F5]" />
                <div className="h-14 animate-pulse rounded-lg bg-[#F4F7F5]" />
              </div>
            ) : items.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <p className="text-sm font-semibold text-[#18201D]">
                  Belum Ada Notifikasi
                </p>
                <p className="mt-1 text-sm text-[#6B7671]">
                  Pembaruan status laporan dan aktivitas tiket akan muncul di
                  sini.
                </p>
              </div>
            ) : (
              items.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  role="menuitem"
                  onClick={() => handleItemClick(item)}
                  className={cn(
                    "flex h-[110px] flex-col justify-center px-4 py-3 transition-colors hover:bg-[#FAFBF9]",
                    !item.isRead && "bg-[#F4F8F6]/70"
                  )}
                >
                  <div className="flex items-start gap-2.5">
                    <span className="mt-1.5 flex shrink-0">
                      <svg
                        width="8"
                        height="8"
                        viewBox="0 0 8 8"
                        aria-hidden="true"
                        className="h-2 w-2"
                      >
                        <circle
                          cx="4"
                          cy="4"
                          r="4"
                          fill={item.isRead ? "#CBD5CE" : "#1B614B"}
                        />
                      </svg>
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold leading-snug text-[#18201D]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-sm leading-snug text-[#4A5550]">
                        {item.message}
                      </p>
                      <p className="mt-1 text-xs tabular-nums text-[#6B7671]">
                        {formatDateTimeWIB(new Date(item.createdAt))}
                      </p>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
