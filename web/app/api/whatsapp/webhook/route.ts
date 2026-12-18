import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { generateText } from "@/lib/gemini";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a); const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const mode = params.get("hub.mode");
  const token = params.get("hub.verify_token");
  const challenge = params.get("hub.challenge");
  const expected = process.env.WHATSAPP_VERIFY_TOKEN;
  if (mode === "subscribe" && expected && token && safeEqual(token, expected) && challenge) {
    return new NextResponse(challenge, { status: 200, headers: { "Content-Type": "text/plain" } });
  }
  return NextResponse.json({ error: "Webhook verification failed." }, { status: 403 });
}

export async function POST(request: NextRequest) {
  const appSecret = process.env.WHATSAPP_APP_SECRET;
  const signature = request.headers.get("x-hub-signature-256");
  if (!appSecret || !signature?.startsWith("sha256=")) return NextResponse.json({ error: "Webhook signature is not configured or missing." }, { status: 401 });
  const raw = await request.text();
  const expected = "sha256=" + createHmac("sha256", appSecret).update(raw).digest("hex");
  if (!safeEqual(signature, expected)) return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });

  let payload: any;
  try { payload = JSON.parse(raw); } catch { return NextResponse.json({ error: "Invalid JSON." }, { status: 400 }); }
  const messages = (payload.entry || []).flatMap((entry: any) => entry.changes || []).flatMap((change: any) => change.value?.messages || []);
  // Acknowledge status-only webhook events. Automatic replies are opt-in and only respond to inbound text messages.
  if (process.env.WHATSAPP_AUTO_REPLY !== "true") return NextResponse.json({ received: true, processed: 0 });
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneId || !process.env.GEMINI_API_KEY) return NextResponse.json({ received: true, processed: 0, warning: "Auto-reply is enabled but provider credentials are incomplete." });

  let processed = 0;
  for (const message of messages.slice(0, 5)) {
    if (message.type !== "text" || !message.from || !message.text?.body) continue;
    try {
      const answer = await generateText([
        "You are a polite customer support assistant for a Pakistan-based online reseller.",
        "Reply in concise natural Roman Urdu. Answer only from the customer's message and the store facts below.",
        "Do not invent product availability, prices, delivery dates, refunds, warranties, or order status.",
        "If details are missing, ask one short clarifying question or say a human team member will confirm.",
        "Store facts: No product or order database is connected yet; do not claim you checked an order.",
        "Customer message: " + String(message.text.body).slice(0, 1500),
      ].join("\n"), 0.3);
      const version = process.env.META_GRAPH_API_VERSION || "v24.0";
      const response = await fetch(`https://graph.facebook.com/${version}/${phoneId}/messages`, {
        method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ messaging_product: "whatsapp", recipient_type: "individual", to: message.from, type: "text", text: { preview_url: false, body: answer.slice(0, 3500) } }),
        signal: AbortSignal.timeout(20000),
      });
      if (response.ok) processed++;
    } catch (error) {
      // Do not expose customer message contents or credentials in server logs.
      console.error("WhatsApp auto-reply failed:", error instanceof Error ? error.message : "unknown error");
    }
  }
  return NextResponse.json({ received: true, processed });
}
