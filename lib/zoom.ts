import { env } from "@/lib/config";

type ZoomTokenResponse = {
  access_token: string;
};

type CreateZoomMeetingInput = {
  topic: string;
  startsAt: Date;
  durationMinutes: number;
};

export async function getZoomAccessToken() {
  if (!env.ZOOM_ACCOUNT_ID || !env.ZOOM_CLIENT_ID || !env.ZOOM_CLIENT_SECRET) {
    throw new Error("Zoom Server-to-Server OAuth credentials are not configured");
  }

  const basic = Buffer.from(`${env.ZOOM_CLIENT_ID}:${env.ZOOM_CLIENT_SECRET}`).toString("base64");
  const response = await fetch(
    `https://zoom.us/oauth/token?grant_type=account_credentials&account_id=${env.ZOOM_ACCOUNT_ID}`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${basic}`
      }
    }
  );

  if (!response.ok) {
    throw new Error(`Zoom token request failed with ${response.status}`);
  }

  const data = (await response.json()) as ZoomTokenResponse;

  return data.access_token;
}

export async function createZoomMeeting(input: CreateZoomMeetingInput) {
  const accessToken = await getZoomAccessToken();
  const response = await fetch("https://api.zoom.us/v2/users/me/meetings", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      topic: input.topic,
      type: 2,
      start_time: input.startsAt.toISOString(),
      duration: input.durationMinutes,
      timezone: "Asia/Kolkata",
      settings: {
        waiting_room: true,
        join_before_host: false
      }
    })
  });

  if (!response.ok) {
    throw new Error(`Zoom meeting creation failed with ${response.status}`);
  }

  return (await response.json()) as {
    id: number;
    topic: string;
    join_url: string;
    start_url: string;
    password?: string;
  };
}
