import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const now = new Date();
    const activeSlot = await prisma.billboardSlot.findFirst({
      where: {
        status: "PAID",
        startTime: { lte: now },
        endTime: { gt: now },
      },
      select: { personName: true, headline: true, quote: true, senderName: true, imageUrl: true },
    });

    return NextResponse.json(activeSlot || null, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to fetch active billboard" }, { status: 500 });
  }
}
