import emailjs from "@emailjs/browser";

const SERVICE_ID = "service_sspupe7";
const TEMPLATE_ID = "template_3h94486";

// ======================================================
// ADD YOUR EMAILJS PUBLIC KEY HERE
// ======================================================

const PUBLIC_KEY = "IHCGku5nuLc7TtP0j";

// ======================================================
// TYPES
// ======================================================

export type EmailDish = {
  name: string;
  quantity: number;
  price: number | string;
};

export type ConfirmationEmailData = {
  email: string;
  customer_name: string;
  order_id: string;
  payment_method: string;
  reservation_date: string;
  reservation_time: string;
  guests: string | number;
  dishes: EmailDish[];
  subtotal: number | string;
  tax: number | string;
  total_amount: number | string;
};

// ======================================================
// HELPERS
// ======================================================

function toNumber(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const cleaned = value.replace(/[₹,\s]/g, "");
    const parsed = Number(cleaned);

    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return 0;
}

function formatAmount(value: unknown): string {
  return toNumber(value).toFixed(2);
}

// ======================================================
// SEND CONFIRMATION EMAIL
// ======================================================

export async function sendConfirmationEmail(
  data: ConfirmationEmailData
): Promise<boolean> {
  try {
    // ----------------------------------------------
    // Validate required information
    // ----------------------------------------------

    if (!data.email) {
      console.error("EmailJS: Customer email is missing.");
      return false;
    }

    if (!data.order_id) {
      console.error("EmailJS: Order ID is missing.");
      return false;
    }

    // ----------------------------------------------
    // Initialize EmailJS
    // ----------------------------------------------

    emailjs.init({
      publicKey: PUBLIC_KEY,
    });

    // ----------------------------------------------
    // Prepare dishes for EmailJS loop
    // ----------------------------------------------

    const dishes = Array.isArray(data.dishes)
      ? data.dishes.map((dish) => ({
          name: String(dish.name || "Dish"),
          quantity: Number(dish.quantity) || 1,
          price: formatAmount(dish.price),
        }))
      : [];

    // ----------------------------------------------
    // Prepare template parameters
    // ----------------------------------------------

    const templateParams = {
      email: String(data.email),

      customer_name: String(
        data.customer_name || "Guest"
      ),

      order_id: String(data.order_id),

      payment_method: String(
        data.payment_method || "Payment Confirmed"
      ),

      reservation_date: String(
        data.reservation_date || "-"
      ),

      reservation_time: String(
        data.reservation_time || "-"
      ),

      guests: String(
        data.guests ?? "-"
      ),

      dishes,

      subtotal: formatAmount(data.subtotal),

      tax: formatAmount(data.tax),

      total_amount: formatAmount(data.total_amount),
    };

    // ----------------------------------------------
    // Debug information
    // ----------------------------------------------

    console.log(
      "EmailJS: Sending confirmation email with:",
      templateParams
    );

    // ----------------------------------------------
    // Send Email
    // ----------------------------------------------

    const response = await emailjs.send(
      SERVICE_ID,
      TEMPLATE_ID,
      templateParams
    );

    console.log(
      "EmailJS: Email sent successfully.",
      response.status,
      response.text
    );

    return true;
  } catch (error) {
    console.error(
      "EmailJS: Failed to send confirmation email.",
      error
    );

    return false;
  }
}