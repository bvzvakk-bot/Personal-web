import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    app: "Markaz Automation",
    version: "0.1.0",
    integrations: {
      gemini: Boolean(process.env.GEMINI_API_KEY),
      whatsapp: Boolean(process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID),
      whatsappWebhook: Boolean(process.env.WHATSAPP_VERIFY_TOKEN && process.env.WHATSAPP_APP_SECRET),
      whatsappAutoReply: process.env.WHATSAPP_AUTO_REPLY === "true",
      meta: Boolean(process.env.META_PAGE_ACCESS_TOKEN),
      tiktok: Boolean(process.env.TIKTOK_CLIENT_KEY && process.env.TIKTOK_CLIENT_SECRET),
      supabase: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)),
    },
    note: "Provider connections require credentials, OAuth consent, and platform approval where applicable.",
  });
}
