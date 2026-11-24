import { NextRequest, NextResponse } from "next/server";
import { ReportStatus } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  DUPLICATE_RADIUS_METERS,
  haversineMeters,
} from "@/lib/geo-distance";

export async function GET(request: NextRequest) {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    return NextResponse.json(
      { error: "Autentikasi diperlukan." },
      { status: 401 }
    );
  }

  const sp = request.nextUrl.searchParams;
  const lat = Number.parseFloat(sp.get("lat") ?? "");
  const lng = Number.parseFloat(sp.get("lng") ?? "");
  const categoryId = sp.get("categoryId")?.trim() ?? "";

  if (!Number.isFinite(lat) || !Number.isFinite(lng) || !categoryId) {
    return NextResponse.json({ matches: [] });
  }

  // Coarse bounding box (~0.0025 deg ~ 275m) before exact Haversine filtering
  const delta = 0.0025;
  const candidates = await prisma.report.findMany({
    where: {
      categoryId,
      status: {
        in: [
          ReportStatus.SUBMITTED,
          ReportStatus.VERIFIED,
          ReportStatus.IN_PROGRESS,
        ],
      },
      latitude: { gte: lat - delta, lte: lat + delta },
      longitude: { gte: lng - delta, lte: lng + delta },
    },
    orderBy: { createdAt: "desc" },
    take: 12,
    select: {
      id: true,
      ticketNumber: true,
      title: true,
      status: true,
      latitude: true,
      longitude: true,
      createdAt: true,
      district: { select: { name: true } },
      _count: { select: { supports: true } },
      supports: {
        where: { userId: user.id },
        select: { id: true },
      },
    },
  });

  const matches = candidates
    .map((c) => ({
      id: c.id,
      ticketNumber: c.ticketNumber,
      title: c.title,
      status: c.status,
      districtName: c.district.name,
      distanceMeters: haversineMeters(lat, lng, c.latitude, c.longitude),
      supportCount: c._count.supports,
      supportedByMe: c.supports.length > 0,
      createdAt: c.createdAt.toISOString(),
    }))
    .filter((m) => m.distanceMeters <= DUPLICATE_RADIUS_METERS)
    .sort((a, b) => a.distanceMeters - b.distanceMeters)
    .slice(0, 3);

  return NextResponse.json(
    { matches },
    { headers: { "Cache-Control": "no-store" } }
  );
}
