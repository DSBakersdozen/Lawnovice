import { env } from "@/lib/config";

type ConnectCallInput = {
  attemptId: string;
  clientPhone: string;
  lawyerPhone: string;
};

export async function connectLegalLineCall(input: ConnectCallInput) {
  if (!env.EXOTEL_API_KEY || !env.EXOTEL_API_TOKEN || !env.EXOTEL_ACCOUNT_SID || !env.EXOTEL_CALLER_ID) {
    throw new Error("Exotel credentials are not configured");
  }

  const callbackUrl = `${env.APP_BASE_URL}/api/webhooks/exotel?attemptId=${input.attemptId}`;
  const body = new URLSearchParams({
    From: input.clientPhone,
    To: input.lawyerPhone,
    CallerId: env.EXOTEL_CALLER_ID,
    StatusCallback: callbackUrl,
    StatusCallbackContentType: "application/json"
  });

  const response = await fetch(
    `https://${env.EXOTEL_API_KEY}:${env.EXOTEL_API_TOKEN}@${env.EXOTEL_SUBDOMAIN}/v1/Accounts/${env.EXOTEL_ACCOUNT_SID}/Calls/connect.json`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body
    }
  );

  if (!response.ok) {
    throw new Error(`Exotel call request failed with ${response.status}`);
  }

  return (await response.json()) as {
    Call?: {
      Sid?: string;
      Status?: string;
    };
  };
}
