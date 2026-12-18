import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { data, error } = await supabase.from("products").select("id,name,category,selling_price,commission,status,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(500);
    if (error) throw error;
    return NextResponse.json({ products: data });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not load products." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body = await request.json();
    const rows = Array.isArray(body.products) ? body.products : [body];
    if (!rows.length || rows.length > 500) return NextResponse.json({ error: "Send between 1 and 500 products." }, { status: 400 });
    const clean = rows.map((p: any) => ({
      user_id: user.id, provider: typeof p.provider === "string" ? p.provider.slice(0,40) : "manual",
      name: typeof p.name === "string" ? p.name.trim().slice(0,250) : "",
      category: typeof p.category === "string" ? p.category.trim().slice(0,120) : null,
      description: typeof p.description === "string" ? p.description.slice(0,5000) : null,
      selling_price: Number.isFinite(Number(p.price)) && Number(p.price) >= 0 ? Number(p.price) : null,
      commission: Number.isFinite(Number(p.commission)) && Number(p.commission) >= 0 ? Number(p.commission) : null,
      currency_code: "PKR", status: p.status === "Ready" ? "ready" : "draft",
    }));
    if (clean.some((p: { name: string }) => !p.name)) return NextResponse.json({ error: "Every product must have a name." }, { status: 400 });
    const { data, error } = await supabase.from("products").insert(clean).select("id,name,category,selling_price,commission,status,created_at");
    if (error) throw error;
    return NextResponse.json({ products: data }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not save products." }, { status: 503 });
  }
}
