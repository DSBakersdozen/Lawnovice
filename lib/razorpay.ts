import crypto from "node:crypto";
import Razorpay from "razorpay";
import { env } from "@/lib/config";

export function getRazorpayClient() {
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    throw new Error("Razorpay credentials are not configured");
  }

  return new Razorpay({
    key_id: env.RAZORPAY_KEY_ID,
    key_secret: env.RAZORPAY_KEY_SECRET
  });
}

export function verifyRazorpayWebhook(body: string, signature: string, secret = env.RAZORPAY_WEBHOOK_SECRET) {
  if (!secret) {
    throw new Error("Razorpay webhook secret is not configured");
  }

  const expected = crypto.createHmac("sha256", secret).update(body).digest("hex");

  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export function verifyRazorpayCheckoutSignature({
  orderId,
  paymentId,
  signature,
  secret = env.RAZORPAY_KEY_SECRET
}: {
  orderId: string;
  paymentId: string;
  signature: string;
  secret?: string;
}) {
  if (!secret) {
    throw new Error("Razorpay key secret is not configured");
  }

  const expected = crypto.createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");

  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}
