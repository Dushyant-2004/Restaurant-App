import { NextResponse } from "next/server";
import crypto from "crypto";

/* ============================================================
   RAZORPAY PAYMENT VERIFICATION

   This route verifies that the payment response actually came
   from Razorpay and that the payment belongs to the order we
   created.

   IMPORTANT:
   The Razorpay secret is used only on the server.
============================================================ */

export async function POST(request: Request) {
  try {
    /* ========================================================
       GET SECRET KEY
    ======================================================== */

    const keySecret =
      process.env.RAZORPAY_KEY_SECRET;

    if (!keySecret) {
      console.error(
        "RAZORPAY_KEY_SECRET is missing."
      );

      return NextResponse.json(
        {
          success: false,
          error:
            "Razorpay configuration is missing.",
        },
        { status: 500 }
      );
    }

    /* ========================================================
       READ PAYMENT DETAILS
    ======================================================== */

    const body = await request.json();

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = body;

    /* ========================================================
       VALIDATE REQUIRED VALUES
    ======================================================== */

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Incomplete Razorpay payment details.",
        },
        { status: 400 }
      );
    }

    /* ========================================================
       CREATE SIGNATURE

       Razorpay signature is generated using:

       order_id + "|" + payment_id

       and the Razorpay Key Secret.
    ======================================================== */

    const generatedSignature =
      crypto
        .createHmac(
          "sha256",
          keySecret
        )
        .update(
          `${razorpay_order_id}|${razorpay_payment_id}`
        )
        .digest("hex");

    /* ========================================================
       COMPARE SIGNATURES
    ======================================================== */

    const isValid =
      generatedSignature ===
      razorpay_signature;

    if (!isValid) {
      console.error(
        "Invalid Razorpay payment signature."
      );

      return NextResponse.json(
        {
          success: false,
          verified: false,
          error:
            "Payment verification failed.",
        },
        { status: 400 }
      );
    }

    /* ========================================================
       PAYMENT VERIFIED
    ======================================================== */

    return NextResponse.json({
      success: true,
      verified: true,
      paymentId:
        razorpay_payment_id,
      orderId:
        razorpay_order_id,
      message:
        "Payment verified successfully.",
    });
  } catch (error) {
    console.error(
      "Razorpay verification error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        verified: false,
        error:
          "Unable to verify payment.",
      },
      { status: 500 }
    );
  }
}