import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import { splitPlatformFee } from "@/lib/money";
import { verifyRazorpayCheckoutSignature, verifyRazorpayWebhook } from "@/lib/razorpay";

describe("platform fee split", () => {
  it("keeps 20 percent platform fee and 80 percent lawyer net amount", () => {
    expect(splitPlatformFee(500000)).toEqual({
      platformFeePaise: 100000,
      lawyerNetAmountPaise: 400000
    });
  });
});

describe("Razorpay signatures", () => {
  it("verifies webhook signatures", () => {
    const body = JSON.stringify({ event: "payment.captured" });
    const secret = "webhook-secret";
    const signature = crypto.createHmac("sha256", secret).update(body).digest("hex");

    expect(verifyRazorpayWebhook(body, signature, secret)).toBe(true);
  });

  it("verifies checkout signatures", () => {
    const secret = "key-secret";
    const orderId = "order_123";
    const paymentId = "pay_123";
    const signature = crypto.createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");

    expect(verifyRazorpayCheckoutSignature({ orderId, paymentId, signature, secret })).toBe(true);
  });
});
