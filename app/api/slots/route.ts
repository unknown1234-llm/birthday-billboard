import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const slots = await prisma.billboardSlot.findMany({
      where: { startTime: { gte: startOfToday, lte: endOfToday } },
      orderBy: { startTime: "asc" },
      select: { id: true, startTime: true, endTime: true, priceInINR: true, status: true },
    });

    return NextResponse.json(slots, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to fetch slots" }, { status: 500 });
  }
}
