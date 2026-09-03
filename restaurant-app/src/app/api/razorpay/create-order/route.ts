import { NextResponse } from "next/server";
import Razorpay from "razorpay";

/* ============================================================
   RAZORPAY ORDER CREATION

   This route creates a Razorpay order.

   IMPORTANT:
   The Razorpay secret is used ONLY on the server.
   It is never sent to the browser.
============================================================ */

export async function POST(request: Request) {
  try {
    /* ========================================================
       CHECK RAZORPAY ENVIRONMENT VARIABLES
    ======================================================== */

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      console.error(
        "Razorpay environment variables are missing."
      );

      return NextResponse.json(
        {
          error:
            "Razorpay configuration is missing on the server.",
        },
        { status: 500 }
      );
    }

    /* ========================================================
       READ REQUEST
    ======================================================== */

    const body = await request.json();

    const amount = Number(body.amount);

    /* ========================================================
       VALIDATE AMOUNT
    ======================================================== */

    if (
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return NextResponse.json(
        {
          error: "Invalid payment amount.",
        },
        { status: 400 }
      );
    }

    /*
      Razorpay expects the amount in the smallest
      currency unit.

      Example:

      ₹100 = 10000 paise
    */

    const amountInPaise = Math.round(
      amount * 100
    );

    /* ========================================================
       INITIALIZE RAZORPAY
    ======================================================== */

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    /* ========================================================
       CREATE RAZORPAY ORDER
    ======================================================== */

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `ember_${Date.now()}`,
    });

    /* ========================================================
       SEND ORDER TO CLIENT
    ======================================================== */

    return NextResponse.json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
    });
  } catch (error) {
    console.error(
      "Razorpay order creation failed:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          "Unable to create Razorpay order.",
      },
      { status: 500 }
    );
  }
}