import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getVerifiedCustomer } from "@/lib/supabase/customer";

const verifySchema = z.object({
  orderId: z.string().min(1),
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export async function POST(req: Request) {
  const customer = await getVerifiedCustomer();
  if (!customer) return NextResponse.json({ verified: false, error: "Please sign in to verify your payment." }, { status: 401 });
  const { supabase, user } = customer;
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keySecret) {
    return NextResponse.json(
      {
        verified: false,
        error: "RAZORPAY_KEY_SECRET is not configured on the server.",
      },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { verified: false, error: "Invalid payment verification payload." },
        { status: 400 }
      );
    }

    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = parsed.data;

    const generatedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const isAuthentic = crypto.timingSafeEqual(
      Buffer.from(generatedSignature, "hex"),
      Buffer.from(razorpay_signature, "hex")
    );

    if (!isAuthentic) {
      return NextResponse.json(
        { verified: false, error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    {
      const { data: updated, error } = await supabase
        .from("orders")
        .update({
          payment_status: "paid",
          order_status: "confirmed",
          razorpay_order_id,
          razorpay_payment_id,
          razorpay_signature,
          updated_at: new Date().toISOString(),
        })
        .eq("order_number", orderId)
        .eq("user_id", user.id)
        .select("id")
        .maybeSingle();
      if (error || !updated) return NextResponse.json({ verified: false, error: "Unable to update your order. Please contact support if payment was debited." }, { status: 409 });
    }

    return NextResponse.json({ verified: true, orderNumber: orderId });
  } catch {
    return NextResponse.json(
      { verified: false, error: "Unable to verify payment signature." },
      { status: 500 }
    );
  }
}
