import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature");
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!signature || !webhookSecret) {
      return NextResponse.json({ error: "Missing signature or secret" }, { status: 400 });
    }

    const expectedSignature = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
    if (expectedSignature !== signature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const eventPayload = JSON.parse(rawBody);
    if (eventPayload.event === "payment.captured" || eventPayload.event === "order.paid") {
      const paymentEntity = eventPayload.payload.payment.entity;
      const razorpayOrderId = paymentEntity.order_id;
      const paymentId = paymentEntity.id;
      const slotId = paymentEntity.notes?.slotId;

      if (slotId) {
        await prisma.billboardSlot.update({ where: { id: slotId }, data: { status: "PAID", paymentId } });
      } else if (razorpayOrderId) {
        await prisma.billboardSlot.update({ where: { razorpayOrderId }, data: { status: "PAID", paymentId } });
      }
    }

    return NextResponse.json({ status: "ok" }, { status: 200 });
  } catch (error: any) {
    console.error("[RAZORPAY_WEBHOOK_ERROR]:", error);
    return NextResponse.json({ error: "Internal Error" }, { status: 500 });
  }
}
