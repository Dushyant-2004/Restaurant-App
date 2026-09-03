import { NextRequest, NextResponse } from "next/server";

import { z } from "zod";

import { Db, MongoClient } from "mongodb";

const mongoUri = process.env.MONGODB_URI;
const mongoDbName = process.env.MONGODB_DB ?? "restaurant";

let mongoClientPromise: Promise<MongoClient> | undefined;

async function getDatabase(): Promise<Db> {
  if (!mongoUri) {
    throw new Error("MONGODB_URI is not configured");
  }

  mongoClientPromise ??= new MongoClient(mongoUri).connect();

  return (await mongoClientPromise).db(mongoDbName);
}

/* ============================================================
   CONTACT FORM VALIDATION
============================================================ */

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(120),

  email: z
    .string()
    .trim()
    .email("Enter a valid email"),

  subject: z
    .string()
    .trim()
    .min(1, "Subject is required")
    .max(150),

  message: z
    .string()
    .trim()
    .min(1, "Message is required")
    .max(2000),
});

/* ============================================================
   EMAILJS CONFIGURATION
============================================================ */

const EMAILJS_API_URL =
  "https://api.emailjs.com/api/v1.0/email/send";

/* ============================================================
   POST — RECEIVE CONTACT MESSAGE
============================================================ */

export async function POST(req: NextRequest) {
  let body: unknown;

  /* ==========================================================
     READ JSON
  ========================================================== */

  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      {
        error: "Invalid JSON body",
      },
      {
        status: 400,
      }
    );
  }

  /* ==========================================================
     VALIDATE FORM DATA
  ========================================================== */

  const parsed = contactSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ??
          "Invalid input",
      },
      {
        status: 400,
      }
    );
  }

  const {
    name,
    email,
    subject,
    message,
  } = parsed.data;

  /* ==========================================================
     CREATE CONTACT MESSAGE
  ========================================================== */

  const contactMessage = {
    id: crypto.randomUUID(),
    name,
    email,
    subject,
    message,
    createdAt: new Date().toISOString(),
  };

  /* ==========================================================
     SAVE MESSAGE TO MONGODB
  ========================================================== */

  try {
    const db = await getDatabase();

    await db
      .collection("contactMessages")
      .insertOne(contactMessage);
  } catch (error) {
    console.error(
      "Unable to save contact message:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Unable to save your message. Please try again.",
      },
      {
        status: 500,
      }
    );
  }

  /* ==========================================================
     SEND CONTACT EMAIL THROUGH EMAILJS
  ========================================================== */

  try {
    const serviceId =
      process.env.EMAILJS_SERVICE_ID;

    const templateId =
      process.env.EMAILJS_CONTACT_TEMPLATE_ID;

    const publicKey =
      process.env.EMAILJS_PUBLIC_KEY;

    /* --------------------------------------------------------
       CHECK EMAILJS CONFIGURATION
    -------------------------------------------------------- */

    if (
      !serviceId ||
      !templateId ||
      !publicKey
    ) {
      console.error(
        "EmailJS contact configuration is missing."
      );
    } else {
      /* ------------------------------------------------------
         EMAILJS TEMPLATE PARAMETERS

         Available variables:
         {{name}}
         {{email}}
         {{subject}}
         {{message}}
      ------------------------------------------------------ */

      const emailResponse = await fetch(
        EMAILJS_API_URL,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            service_id: serviceId,

            template_id: templateId,

            user_id: publicKey,

            template_params: {
              name,
              email,
              subject,
              message,

              restaurant_name:
                "Ember & Saffron",

              restaurant_email:
                "official.embersaffron@gmail.com",
            },
          }),
        }
      );

      /* ------------------------------------------------------
         CHECK EMAILJS RESPONSE
      ------------------------------------------------------ */

      if (!emailResponse.ok) {
        const emailError =
          await emailResponse.text();

        console.error(
          "EmailJS contact email failed:",
          emailError
        );
      } else {
        console.log(
          "Contact email sent successfully."
        );
      }
    }
  } catch (error) {
    /*
      The contact message has already been saved
      successfully in MongoDB.

      Therefore an EmailJS failure should not
      make the visitor lose their message.
    */

    console.error(
      "Unable to send contact email:",
      error
    );
  }

  /* ==========================================================
     SUCCESS RESPONSE
  ========================================================== */

  return NextResponse.json(
    {
      ok: true,
      id: contactMessage.id,
    },
    {
      status: 201,
    }
  );
}

/* ============================================================
   GET — VIEW RECENT CONTACT MESSAGES
============================================================ */

export async function GET() {
  try {
    const db = await getDatabase();

    const contactMessages = await db
      .collection("contactMessages")
      .find({})
      .sort({
        createdAt: -1,
      })
      .limit(50)
      .toArray();

    return NextResponse.json({
      messages: contactMessages,
    });
  } catch (error) {
    console.error(
      "Unable to load contact messages:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Unable to load contact messages.",
      },
      {
        status: 500,
      }
    );
  }
}