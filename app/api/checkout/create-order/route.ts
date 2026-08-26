import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { prisma } from "@/lib/prisma";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { slotId, personName, headline, quote, senderName, imageUrl } = body;

    if (!slotId || !personName || !headline || !imageUrl) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const slot = await prisma.billboardSlot.findUnique({ where: { id: slotId } });
    if (!slot || slot.status === "PAID") {
      return NextResponse.json({ error: "Slot is no longer available" }, { status: 409 });
    }

    const orderOptions = {
      amount: slot.priceInINR * 100,
      currency: "INR",
      receipt: `rcpt_${slotId.slice(0, 8)}`,
      notes: { slotId, personName, headline, senderName: senderName || "Anonymous" },
    };

    const razorpayOrder = await razorpay.orders.create(orderOptions);

    await prisma.billboardSlot.update({
      where: { id: slotId },
      data: { status: "RESERVED", personName, headline, quote, senderName, imageUrl, razorpayOrderId: razorpayOrder.id },
    });

    return NextResponse.json({
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error: any) {
    console.error("[RAZORPAY_CREATE_ORDER_ERROR]:", error);
    return NextResponse.json({ error: error.message || "Failed to create order" }, { status: 500 });
  }
}
