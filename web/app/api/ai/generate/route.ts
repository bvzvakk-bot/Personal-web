import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return NextResponse.json({ error: "Gemini is not configured. Add GEMINI_API_KEY to the server environment." }, { status: 503 });

  let body: { productName?: string; details?: string; language?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 }); }
  const productName = body.productName?.trim();
  if (!productName || productName.length > 160) return NextResponse.json({ error: "Provide a product name (maximum 160 characters)." }, { status: 400 });

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const prompt = [
    "You are a careful ecommerce copywriter for a Pakistan-based social-commerce reseller.",
    "Create a truthful product listing. Never invent discounts, stock, warranty, delivery promises, certifications, or product specifications.",
    "Return concise JSON with keys: title, description, facebookCaption, whatsappMessage, tiktokCaption, hashtags (array).",
    "Use the requested language. If no language is specified, use natural Roman Urdu mixed with simple English.",
    "Product name: " + productName,
    "Known product details: " + (body.details?.slice(0, 2000) || "Not provided; do not invent specifications."),
    "Language: " + (body.language || "Roman Urdu"),
  ].join("\n");

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", temperature: 0.4 } }),
      signal: AbortSignal.timeout(30000),
    });
    const data = await response.json();
    if (!response.ok) return NextResponse.json({ error: data?.error?.message || "Gemini request failed." }, { status: response.status });
    const text = data?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || "").join("") || "";
    try { return NextResponse.json({ result: JSON.parse(text), model }); }
    catch { return NextResponse.json({ error: "AI returned an unexpected response. Please retry.", raw: text.slice(0, 1000) }, { status: 502 }); }
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "AI service unavailable." }, { status: 502 });
  }
}
