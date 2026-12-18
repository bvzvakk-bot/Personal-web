"use client";

import { useEffect, useMemo, useState } from "react";
import Papa from "papaparse";

type Product = { id: number | string; name: string; category: string; price: number; commission: number; status: "Ready" | "Draft" | "Needs review" };
type Copy = { title: string; description: string; facebookCaption: string; whatsappMessage: string; tiktokCaption: string; hashtags: string[] };
const initialProducts: Product[] = [
  { id: 1, name: "Portable Mini Blender", category: "Kitchen", price: 2450, commission: 450, status: "Ready" },
  { id: 2, name: "Rechargeable LED Desk Lamp", category: "Home", price: 1890, commission: 320, status: "Draft" },
  { id: 3, name: "Wireless Neckband Earphones", category: "Electronics", price: 2150, commission: 380, status: "Needs review" },
];
const money = (n: number) => new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 }).format(n);

export default function Home() {
  const [tab, setTab] = useState("Overview");
  const [products, setProducts] = useState(initialProducts);
  const [query, setQuery] = useState("");
  const [productName, setProductName] = useState("");
  const [details, setDetails] = useState("");
  const [copy, setCopy] = useState<Copy | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [integrations, setIntegrations] = useState<Record<string, boolean> | null>(null);
  const [automation, setAutomation] = useState({ productResearch: true, contentDrafts: true, inboxAssistant: true, autoPublish: false, orderSync: false });
  const [toast, setToast] = useState("");

  useEffect(() => {
    fetch("/api/health").then(r => r.json()).then(d => setIntegrations(d.integrations)).catch(() => setIntegrations({}));
    fetch("/api/products").then(async r => { if (!r.ok) throw new Error("Database is not connected yet."); return r.json(); }).then(d => {
      const saved: Product[] = (d.products || []).map((p: any) => ({ id: p.id, name: p.name, category: p.category || "Imported", price: Number(p.selling_price || 0), commission: Number(p.commission || 0), status: p.status === "ready" ? "Ready" : p.status === "needs_review" ? "Needs review" : "Draft" }));
      setProducts(saved);
    }).catch(() => { /* Keep sample workspace visible until the Supabase project is configured. */ });
  }, []);
  const filtered = useMemo(() => products.filter(p => (p.name + p.category).toLowerCase().includes(query.toLowerCase())), [products, query]);
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(""), 3000); };
  async function generateCopy() {
    setAiError(""); setCopy(null); setAiLoading(true);
    try {
      const response = await fetch("/api/ai/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productName, details, language: "Roman Urdu" }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not generate content.");
      setCopy(data.result);
    } catch (e) { setAiError(e instanceof Error ? e.message : "Something went wrong."); }
    finally { setAiLoading(false); }
  }
  async function importCsv(file: File) {
    Papa.parse<Record<string, string>>(file, { header: true, skipEmptyLines: true, complete: async (result) => {
      const rows = result.data.map((row) => {
        const entries = Object.entries(row);
        const pick = (patterns: RegExp[]) => entries.find(([key, value]) => patterns.some(pattern => pattern.test(key.toLowerCase())) && String(value || "").trim())?.[1]?.trim() || "";
        const name = pick([/^(title|name|product|product title|item)$/i, /product.*(name|title)/i]);
        if (!name) return null;
        const priceText = pick([/selling.?price/i, /variant.?price/i, /^price$/i, /retail.?price/i]);
        const commissionText = pick([/commission/i, /profit/i, /margin/i]);
        const number = (value: string) => { const parsed = Number(value.replace(/[^0-9.]/g, "")); return Number.isFinite(parsed) ? parsed : 0; };
        return { name, category: pick([/category/i, /product.?type/i]) || "Imported", price: number(priceText), commission: number(commissionText) };
      }).filter((row): row is {name:string;category:string;price:number;commission:number} => row !== null);
      if (!rows.length) { notify("No product names found. Check that your CSV includes a product title or name column."); return; }
      try {
        const response = await fetch("/api/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ products: rows.map(row => ({ ...row, status: "Draft", provider: "markaz_csv" })) }) });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not save imported products.");
        const saved: Product[] = (data.products || []).map((item: any) => ({ id: item.id, name: item.name, category: item.category || "Imported", price: Number(item.selling_price || 0), commission: Number(item.commission || 0), status: "Draft" }));
        setProducts(current => [...saved, ...current]);
        notify(saved.length + " products saved to your database as drafts.");
      } catch (error) { notify(error instanceof Error ? error.message : "Database unavailable. Products were not saved."); }
    }, error: (error) => notify("CSV import failed: " + error.message) });
  }

  async function addDraft() {
    if (!productName.trim()) return;
    try {
      const response = await fetch("/api/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: productName.trim(), category: "New", price: 0, commission: 0, status: "Draft" }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save product.");
      const item = data.products?.[0];
      if (item) setProducts(current => [{ id: item.id, name: item.name, category: item.category || "New", price: Number(item.selling_price || 0), commission: Number(item.commission || 0), status: "Draft" }, ...current]);
      setProductName(""); setDetails(""); setCopy(null); notify("Product draft saved to your database.");
    } catch (error) { notify(error instanceof Error ? error.message : "Database unavailable. Product was not saved."); }
  }

  const nav = ["Overview", "Products", "AI Studio", "Marketing", "Inbox", "Orders", "Analytics", "Integrations", "Automation", "Settings"];
  return <main className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">M</div><div><b>Markaz</b><small>AUTOMATION</small></div></div>
      <div className="workspace"><span className="avatar">SK</span><div><b>My workspace</b><small>Reseller account</small></div><span className="chevron">⌄</span></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{nav.map((item, i) => <button key={item} className={tab === item ? "nav-item active" : "nav-item"} onClick={() => setTab(item)}><span className="nav-icon">{["⌂","▦","✦","↗","◌","▤","▥","⌘","⚡","⚙"][i]}</span>{item}{item === "Inbox" && <i className="nav-count">3</i>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="plan-card"><span className="spark">✦</span><b>AI workspace</b><p>Your business operations, in one place.</p><button onClick={() => setTab("Integrations")}>Connect services <span>→</span></button></div><div className="profile"><div className="avatar">SK</div><div><b>SK Store</b><small>Pakistan · PKR</small></div><span className="chevron">•••</span></div></div>
    </aside>

    <section className="main-area">
      <header className="topbar"><div className="crumb">Workspace <span>/</span> <b>{tab}</b></div><div className="top-actions"><span className="live-dot">System operational</span><form action="/api/auth/signout" method="post"><button className="outline-button" type="submit">Sign out</button></form><button className="icon-button" aria-label="Notifications">♧<i /></button><div className="avatar small-avatar">SK</div></div></header>
      <div className="content">
        <div className="welcome-row"><div><div className="eyebrow">FRIDAY, 18 DECEMBER 2026</div><h1>{tab === "Overview" ? "Good afternoon, SK" : tab}</h1><p>{tab === "Overview" ? "Here's what's happening with your reseller business today." : "Manage your " + tab.toLowerCase() + " operations from one workspace."}</p></div><button className="primary-button" onClick={() => setTab("AI Studio")}><span>✦</span> Create with AI</button></div>

        {tab === "Overview" && <>
          <div className="notice"><span className="notice-icon">✦</span><div><b>Your AI workspace is ready to configure</b><p>Connect your provider accounts to enable live product, messaging and publishing workflows.</p></div><button onClick={() => setTab("Integrations")}>Set up integrations <span>→</span></button></div>
          <div className="section-heading"><div><h2>Business overview</h2><p>Sample workspace data · Connect your accounts for live figures</p></div><button className="select-button">Last 30 days⌄</button></div>
          <div className="stats-grid"><Stat label="Total revenue" value="₨ 84,500" change="Demo figure" icon="↗"/><Stat label="Orders received" value="128" change="Demo figure" icon="▤"/><Stat label="Est. commission" value="₨ 18,240" change="Demo figure" icon="◈"/><Stat label="Active products" value={String(products.length)} change="In your workspace" icon="▦"/></div>
          <div className="dashboard-grid"><div className="panel"><div className="panel-head"><div><h3>Product catalogue</h3><p>Manage your selected reseller products</p></div><button className="text-button" onClick={() => setTab("Products")}>View all →</button></div><div className="table-wrap"><table><thead><tr><th>PRODUCT</th><th>SELLING PRICE</th><th>COMMISSION</th><th>STATUS</th></tr></thead><tbody>{products.slice(0,4).map(p => <tr key={p.id}><td><div className="product-cell"><div className="product-thumb">{p.category === "Kitchen" ? "▣" : p.category === "Home" ? "⌂" : "◉"}</div><div><b>{p.name}</b><small>{p.category}</small></div></div></td><td>{p.price ? money(p.price) : "—"}</td><td className="commission">{p.commission ? money(p.commission) : "—"}</td><td><Status status={p.status}/></td></tr>)}</tbody></table></div></div>
            <div className="panel activity"><div className="panel-head"><div><h3>Integration status</h3><p>Provider connection health</p></div><button className="dots">•••</button></div>{([["Markaz catalogue","Markaz",false],["WhatsApp Business","WhatsApp",integrations?.whatsapp],["Facebook Pages","Meta",integrations?.meta],["TikTok publishing","TikTok",integrations?.tiktok],["Gemini AI","Gemini",integrations?.gemini]] as const).map(([label,name,connected]) => <div className="integration-row" key={String(name)}><span className="integration-logo">{String(name).slice(0,1)}</span><span>{label}</span><span className={connected ? "connection connected" : "connection"}>{connected ? "Connected" : "Not connected"}</span></div>)}<button className="outline-button full" onClick={() => setTab("Integrations")}>Manage integrations</button></div>
          </div>
          <div className="bottom-grid"><div className="panel"><div className="panel-head"><div><h3>Automation centre</h3><p>Quick controls for your AI workflows</p></div><button className="text-button" onClick={() => setTab("Automation")}>Configure →</button></div><div className="automation-summary"><span className="pulse" /> <b>{Object.values(automation).filter(Boolean).length} workflows enabled</b><span className="muted"> · Publishing remains approval-gated</span></div><div className="mini-workflows"><span>Product research</span><span>Content drafts</span><span>Inbox assistant</span></div></div><div className="panel quick-panel"><h3>Quick action</h3><button onClick={() => setTab("AI Studio")}>✦ <span><b>Generate product content</b><small>Create channel-ready copy</small></span><strong>→</strong></button><button onClick={() => setTab("Products")}>＋ <span><b>Add a product</b><small>Build your catalogue</small></span><strong>→</strong></button></div></div>
        </>}

        {tab === "Products" && <div className="panel page-panel"><div className="panel-head"><div><h3>Your product catalogue</h3><p>Local demo records until an authorized Markaz feed is available.</p></div><div className="product-actions"><label className="outline-button upload-button">Import Markaz CSV<input type="file" accept=".csv,text/csv" onChange={e => { const file=e.target.files?.[0]; if(file) importCsv(file); e.currentTarget.value=""; }}/></label><button className="primary-button" onClick={() => setTab("AI Studio")}>＋ Add product</button></div></div><input className="search-input" placeholder="Search products..." value={query} onChange={e => setQuery(e.target.value)}/><div className="table-wrap"><table><thead><tr><th>PRODUCT</th><th>CATEGORY</th><th>SELLING PRICE</th><th>COMMISSION</th><th>STATUS</th></tr></thead><tbody>{filtered.map(p=><tr key={p.id}><td><b>{p.name}</b></td><td>{p.category}</td><td>{p.price ? money(p.price) : "—"}</td><td className="commission">{p.commission ? money(p.commission) : "—"}</td><td><Status status={p.status}/></td></tr>)}</tbody></table></div></div>}

        {tab === "AI Studio" && <div className="studio-grid"><div className="panel page-panel"><div className="panel-head"><div><h3>AI product content studio</h3><p>Generate truthful channel-specific reseller copy with Gemini.</p></div><span className="ai-badge">✦ AI POWERED</span></div><label>Product name</label><input className="form-input" value={productName} onChange={e=>setProductName(e.target.value)} placeholder="e.g. Portable mini blender"/><label>Product details (optional)</label><textarea className="form-input textarea" value={details} onChange={e=>setDetails(e.target.value)} placeholder="Paste verified specs, price, features and delivery details..."/><button className="primary-button wide" disabled={aiLoading || !productName.trim()} onClick={generateCopy}>{aiLoading ? "Generating..." : "✦ Generate marketing content"}</button>{aiError && <div className="error-box">{aiError}</div>}{copy && <div className="copy-results"><h3>{copy.title}</h3><p>{copy.description}</p>{([["Facebook",copy.facebookCaption],["WhatsApp",copy.whatsappMessage],["TikTok",copy.tiktokCaption]] as const).map(([label,value])=><div className="copy-block" key={label}><b>{label}</b><p>{value}</p><button onClick={()=>navigator.clipboard.writeText(value).then(()=>notify(label+" copy copied."))}>Copy</button></div>)}<p className="hashtags">{copy.hashtags?.join(" ")}</p><button className="outline-button" onClick={addDraft}>Save as product draft</button></div>}</div><div className="panel tips-panel"><span className="big-spark">✦</span><h3>Better product content, faster</h3><p>AI uses only the product information you provide. Verify prices, availability, delivery and claims before publishing.</p><div className="tip"><b>01 · Accurate details</b><small>Paste verified specifications to reduce made-up claims.</small></div><div className="tip"><b>02 · Channel-ready copy</b><small>Get separate captions for Facebook, WhatsApp and TikTok.</small></div><div className="tip"><b>03 · Save drafts</b><small>Generated content stays in this browser session until saved.</small></div></div></div>}

        {tab === "Integrations" && <div className="integration-grid">{([["Markaz","Product catalogue","No public reseller API has been verified. Start with authorized export/import or a partner feed.","M"],["WhatsApp Business","Customer conversations","Official Cloud API. Requires a Meta Business account, business phone number and access token.","W"],["Facebook / Meta","Pages and Messenger","Connect authorized Pages and Messenger permissions. Marketplace automation is not assumed to be available.","f"],["TikTok","Content publishing","Content Posting API with user OAuth, approved scopes and app audit for public direct posting.","♪"],["Gemini AI","Product copy generation","Server-side Gemini integration. Add GEMINI_API_KEY to enable AI Studio.","✦"],["Supabase","Database and authentication","Configure project URL and keys to enable persistent products, orders and user accounts.","S"]] as const).map(([name,desc,detail,letter])=><div className="panel integration-card" key={name}><div className="integration-card-top"><span className="integration-logo large">{letter}</span><Status status={name==="Gemini AI"&&integrations?.gemini?"Connected":"Not connected"}/></div><h3>{name}</h3><b className="muted">{desc}</b><p>{detail}</p><button className="outline-button full" onClick={()=>notify(name+" setup requires credentials and provider authorization.")}>Configure connection</button></div>)}</div>}

        {tab === "Automation" && <div className="panel page-panel"><div className="panel-head"><div><h3>Automation workflows</h3><p>Enable supported workflows. Provider actions remain inactive until connected.</p></div><span className="ai-badge">MAXIMUM MODE</span></div>{(Object.entries(automation) as Array<[keyof typeof automation, boolean]>).map(([key,value])=><div className="workflow-row" key={key}><div><b>{({productResearch:"Product discovery assistant",contentDrafts:"Generate channel content",inboxAssistant:"AI inbox suggestions",autoPublish:"Automatic social publishing",orderSync:"Order synchronization"} as Record<string,string>)[key]}</b><small>{({productResearch:"Prepare product research tasks and shortlist candidates.",contentDrafts:"Create Facebook, WhatsApp and TikTok content drafts.",inboxAssistant:"Suggest replies to customer questions.",autoPublish:"Requires connected account, approved permissions and platform-compliant consent.",orderSync:"Requires an authorized Markaz order feed or supported import."} as Record<string,string>)[key]}</small></div><button className={value?"toggle on":"toggle"} aria-pressed={value} onClick={()=>setAutomation(a=>({...a,[key]:!value}))}><span/></button></div>)}<div className="notice subtle-notice"><span className="notice-icon">!</span><div><b>Publishing and order sync are not live yet</b><p>Switches configure preferences only. They do not bypass provider authorization or create unsupported integrations.</p></div></div></div>}

        {["Marketing","Inbox","Orders","Analytics","Settings"].includes(tab) && <div className="panel empty-state"><div className="empty-icon">{tab==="Inbox"?"◌":tab==="Orders"?"▤":tab==="Analytics"?"▥":"✦"}</div><h2>{tab} workspace</h2><p>This module is scaffolded for the next development milestone. Connect the required provider and database to activate live {tab.toLowerCase()} data.</p><button className="primary-button" onClick={()=>setTab("Integrations")}>Set up integrations</button></div>}
        <footer>© 2026 Markaz Automation <span>Built for resellers in Pakistan · PKR</span></footer>
      </div>
    </section>
    {toast && <div className="toast">{toast}</div>}
  </main>;
}

function Stat({label,value,change,icon}:{label:string;value:string;change:string;icon:string}) { return <div className="panel stat-card"><div className="stat-top"><span>{label}</span><i>{icon}</i></div><strong>{value}</strong><small>{change}</small></div>; }
function Status({status}:{status:string}) { return <span className={"status "+(status==="Ready"||status==="Connected"?"good":status==="Draft"?"draft":"pending")}><i/>{status}</span>; }
