import React, { useMemo, useState, createContext, useContext } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  FileText,
  ReceiptText,
  Coins,
  Users,
  ClipboardList,
  Briefcase,
  BarChart3,
  Settings,
  ChevronRight,
  Search,
  Plus,
  Download,
  Edit,
  Trash2,
  Store,
  Globe,
  Mail,
  MessageSquare,
  CreditCard,
  ShieldCheck,
} from "lucide-react";

// ---------------- THEME ----------------
// Dynamic theme driven by Settings (user can set any colors)
const BRAND = {
  // These will be overridden by CSS vars defined at runtime from settings
  bg: "bg-[var(--bg)]",
  panel: "bg-[var(--panel)]",
  border: "border-[var(--border)]",
  text: "text-[var(--text)]",
  sub: "text-[var(--sub)]",
  goldText: "bg-gradient-to-r from-[var(--primaryFrom)] via-[var(--primaryVia)] to-[var(--primaryTo)] bg-clip-text text-transparent",
  goldBg: "bg-gradient-to-r from-[var(--primaryFrom)] via-[var(--primaryVia)] to-[var(--primaryTo)]",
};

const CARD_CLASS = `rounded-2xl ${BRAND.panel} ${BRAND.border} border shadow-sm`;
const BTN = {
  base: "inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm",
  ghost: `rounded-xl border ${BRAND.border} ${BRAND.panel} hover:bg-black/10`,
  solid: `${BRAND.goldBg} text-black hover:brightness-110`,
  subtle: `border ${BRAND.border} ${BRAND.panel} hover:bg-black/10`,
};

// ---------------- CONTEXT: SETTINGS ----------------
const defaultSettings = {
  currency: "ZAR",
  vatPercent: 15,
  sendEmails: true,
  sendWhatsApp: true,
  company: { name: "GAT619 Axis", logoUrl: "", website: "www.gat619axis.com" },
  // THEME variables (editable by users)
  theme: {
    bg: "#0a0a0a",
    panel: "#0f0f10",
    border: "#1e1f22",
    text: "#e5e7eb",
    sub: "#9ca3af",
    primaryFrom: "#C69C43",
    primaryVia: "#E5C35A",
    primaryTo: "#C69C43",
  },
  billing: {
    method: "debit",
    accountHolder: "",
    bankName: "",
    accountNumber: "",
    branchCode: "",
    mandateAccepted: false,
    provider: "",
  },
  integrations: {
    emailProvider: "",
    whatsappPhoneNumberId: "",
    whatsappTokenSet: false,
  },
};

const SettingsCtx = createContext({
  settings: defaultSettings,
  setSettings: (s: any) => {},
});

const useSettings = () => useContext(SettingsCtx);

// ---------------- NAV ----------------
const NAV = [
  { key: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="h-5 w-5" /> },
  { key: "builder", label: "Builder", icon: <Edit className="h-5 w-5" /> },
  { key: "invoices", label: "Invoices", icon: <ReceiptText className="h-5 w-5" /> },
  { key: "quotes", label: "Quotes", icon: <FileText className="h-5 w-5" /> },
  { key: "products", label: "Products", icon: <Store className="h-5 w-5" /> },
  { key: "expenses", label: "Expenses", icon: <Coins className="h-5 w-5" /> },
  { key: "bookkeeping", label: "Bookkeeping", icon: <ClipboardList className="h-5 w-5" /> },
  { key: "crm", label: "CRM", icon: <Users className="h-5 w-5" /> },
  { key: "payslips", label: "Payslips", icon: <ClipboardList className="h-5 w-5" /> },
  { key: "letters", label: "Letters", icon: <Briefcase className="h-5 w-5" /> },
  { key: "reports", label: "Reports", icon: <BarChart3 className="h-5 w-5" /> },
  { key: "settings", label: "Settings", icon: <Settings className="h-5 w-5" /> },
];

// ---------------- UTIL ----------------
function StatCard({ title, value, hint }: { title: string; value: string; hint?: string }) {
  return (
    <div className={`${CARD_CLASS} p-5`}>
      <div className={`text-sm ${BRAND.sub}`}>{title}</div>
      <div className="mt-1 text-2xl font-semibold tracking-tight text-white">{value}</div>
      {hint && <div className={`mt-1 text-xs ${BRAND.sub}`}>{hint}</div>}
    </div>
  );
}

function Section({ title, children, actions }: any) {
  return (
    <div className={`${CARD_CLASS} p-5`}>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold tracking-tight text-white">{title}</h3>
        <div className="flex items-center gap-2">{actions}</div>
      </div>
      {children}
    </div>
  );
}

// ---------------- MOCK DATA ----------------
const mockInvoices = Array.from({ length: 10 }).map((_, i) => ({
  id: `INV-${1000 + i}`,
  client: ["Acme Ltd", "Bluebyte", "Nexus Co", "Sunrise Studio"][i % 4],
  date: `2025-08-${(i + 7).toString().padStart(2, "0")}`,
  due: `2025-09-${(i + 3).toString().padStart(2, "0")}`,
  status: ["Draft", "Sent", "Paid", "Overdue"][i % 4],
  currency: i % 3 === 0 ? "USD" : "ZAR",
  subtotal: 1000 + i * 120,
}));

// VAT
const money = (n: number, ccy: string) => `${ccy} ${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function withVat(subtotal: number, vatPercent: number) {
  const vat = +(subtotal * (vatPercent / 100)).toFixed(2);
  return { vat, total: +(subtotal + vat).toFixed(2) };
}

// ---------------- VIEWS ----------------
function DashboardView() {
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
      <StatCard title="Outstanding" value="ZAR 24,600" hint="Across 7 invoices" />
      <StatCard title="Paid (30d)" value="ZAR 58,900" hint="12 invoices" />
      <StatCard title="Quotes awaiting" value="5" hint="Follow up today" />
      <StatCard title="Expenses (30d)" value="ZAR 12,340" hint="Under budget by 8%" />
    </div>
  );
}

function InvoicesView() {
  const { settings } = useSettings();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [selected, setSelected] = useState<string[]>([]);

  const rows = useMemo(() => {
    return mockInvoices.filter((r) => {
      const q = query.toLowerCase();
      const hit =
        r.id.toLowerCase().includes(q) ||
        r.client.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q) ||
        r.currency.toLowerCase().includes(q);
      const ok = status === "All" || r.status === status;
      return hit && ok;
    });
  }, [query, status]);

  const toggleSel = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <div className="space-y-5">
      <Section
        title="Invoices"
        actions={
          <div className="flex items-center gap-2">
            <button className={`${BTN.ghost}`}>
              <Download className="h-4 w-4" /> Export CSV
            </button>
            <button className={`${BTN.solid}`}>
              <Plus className="h-4 w-4" /> New Invoice
            </button>
          </div>
        }
      >
        <div className="mb-4 grid gap-3 sm:grid-cols-4">
          <div className={`flex items-center gap-2 rounded-xl border ${BRAND.border} ${BRAND.panel} px-3`}>
            <Search className="h-4 w-4 text-gray-400" />
            <input
              placeholder="Search by client, number, status…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-10 w-full bg-transparent outline-none text-gray-200 placeholder-gray-500"
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={`h-10 rounded-xl border ${BRAND.border} ${BRAND.panel} px-3 text-gray-200`}
          >
            {['All','Draft','Sent','Paid','Overdue'].map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <div className="flex items-center gap-2">
            <button disabled={!selected.length} className={`${BTN.subtle} flex-1 disabled:opacity-40`}>
              Mark as Sent
            </button>
            <button disabled={!selected.length} className={`${BTN.subtle} flex-1 disabled:opacity-40`}>
              Record Payment
            </button>
          </div>
          <div className={`${CARD_CLASS} flex items-center justify-between px-3`}>
            <div className={`text-xs ${BRAND.sub}`}>Default VAT</div>
            <div className="text-sm text-white font-medium">{settings.vatPercent}%</div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-200">
            <thead>
              <tr className={`border-b ${BRAND.border} text-xs uppercase tracking-wider ${BRAND.sub}`}>
                <th className="p-3"><input type="checkbox" onChange={(e) =>
                  setSelected(e.target.checked ? rows.map(r=>r.id) : [])
                } checked={!!rows.length && selected.length === rows.length} /></th>
                <th className="p-3">Invoice</th>
                <th className="p-3">Client</th>
                <th className="p-3">Date</th>
                <th className="p-3">Due</th>
                <th className="p-3">Status</th>
                <th className="p-3">Currency</th>
                <th className="p-3 text-right">Subtotal</th>
                <th className="p-3 text-right">VAT</th>
                <th className="p-3 text-right">Total</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const { vat, total } = withVat(r.subtotal, r.currency === 'USD' ? 0 : defaultSettings.vatPercent);
                return (
                  <tr key={r.id} className={`border-b ${BRAND.border} last:border-0 hover:bg-white/5`}>
                    <td className="p-3">
                      <input type="checkbox" checked={selected.includes(r.id)} onChange={()=>toggleSel(r.id)} />
                    </td>
                    <td className="p-3 font-medium text-white">{r.id}</td>
                    <td className="p-3">{r.client}</td>
                    <td className="p-3">{r.date}</td>
                    <td className="p-3">{r.due}</td>
                    <td className="p-3">
                      <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs ${
                        r.status === 'Paid' ? 'bg-green-900/30 text-green-300' :
                        r.status === 'Overdue' ? 'bg-red-900/30 text-red-300' :
                        r.status === 'Sent' ? 'bg-blue-900/30 text-blue-300' : 'bg-gray-800 text-gray-300'
                      }`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="p-3">{r.currency}</td>
                    <td className="p-3 text-right">{money(r.subtotal, r.currency)}</td>
                    <td className="p-3 text-right">{money(vat, r.currency)}</td>
                    <td className="p-3 text-right font-medium">{money(total, r.currency)}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <button className={`${BTN.subtle}`} title="Edit">
                          <Edit className="h-4 w-4" />
                        </button>
                        <button className={`${BTN.subtle}`} title="Delete">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  );
}

function ProductsView() {
  const [items, setItems] = useState([
    { id: "P-1001", name: "Consulting Hour", price: 650, currency: "ZAR", vat: true },
    { id: "P-1002", name: "Logo Design", price: 120, currency: "USD", vat: false },
  ]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("ZAR");
  const [vat, setVat] = useState(true);

  const add = () => {
    if (!name || !price) return;
    setItems((x) => [...x, { id: `P-${1000 + x.length + 1}`, name, price: +price, currency, vat }]);
    setName(""); setPrice(""); setCurrency("ZAR"); setVat(true);
  };

  return (
    <div className="space-y-5">
      <Section title="Products & Prices" actions={<></>}>
        <div className="mb-3 grid gap-3 md:grid-cols-4">
          <input value={name} onChange={(e)=>setName(e.target.value)} placeholder="Product/Service name" className={`h-10 rounded-xl border ${BRAND.border} ${BRAND.panel} px-3 text-gray-200 placeholder-gray-500`} />
          <input value={price} onChange={(e)=>setPrice(e.target.value)} placeholder="Price" type="number" className={`h-10 rounded-xl border ${BRAND.border} ${BRAND.panel} px-3 text-gray-200 placeholder-gray-500`} />
          <select value={currency} onChange={(e)=>setCurrency(e.target.value)} className={`h-10 rounded-xl border ${BRAND.border} ${BRAND.panel} px-3 text-gray-200`}>
            <option>ZAR</option>
            <option>USD</option>
          </select>
          <div className="flex items-center gap-2">
            <label className={`text-sm ${BRAND.sub}`}><input type="checkbox" checked={vat} onChange={(e)=>setVat(e.target.checked)} className="mr-2"/> VAT applies</label>
            <button onClick={add} className={`${BTN.solid} ml-auto`}>Add</button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-200">
            <thead>
              <tr className={`border-b ${BRAND.border} ${BRAND.sub} text-xs uppercase`}>
                <th className="p-3">Code</th>
                <th className="p-3">Name</th>
                <th className="p-3">Price</th>
                <th className="p-3">Currency</th>
                <th className="p-3">VAT</th>
              </tr>
            </thead>
            <tbody>
              {items.map(it => (
                <tr key={it.id} className={`border-b ${BRAND.border} last:border-0`}>
                  <td className="p-3 text-white font-medium">{it.id}</td>
                  <td className="p-3">{it.name}</td>
                  <td className="p-3">{it.price}</td>
                  <td className="p-3">{it.currency}</td>
                  <td className="p-3">{it.vat ? 'Yes' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  );
}

function BookkeepingView() {
  return (
    <div className="space-y-5">
      <Section title="Bookkeeping Overview" actions={<></>}>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          <StatCard title="MTD Revenue" value="ZAR 32,450" />
          <StatCard title="MTD Expenses" value="ZAR 9,870" />
          <StatCard title="Receivables" value="ZAR 24,600" />
          <StatCard title="Payables" value="ZAR 6,120" />
        </div>
        <div className={`mt-5 rounded-xl border ${BRAND.border} ${BRAND.panel} p-4 text-sm ${BRAND.sub}`}>
          Journals, chart of accounts, bank feeds & reconciliations will live here. (Scaffolded for v1.)
        </div>
      </Section>
    </div>
  );
}

function SettingsView() {
  const { settings, setSettings } = useSettings();

  const patch = (path: string, value: any) => {
    const parts = path.split(".");
    const next: any = { ...settings };
    let cur = next;
    for (let i = 0; i < parts.length - 1; i++) cur = cur[parts[i]];
    cur[parts[parts.length - 1]] = value;
    setSettings(next);
    try { localStorage.setItem("gat619_settings", JSON.stringify(next)); } catch {}
  };

  const colorInput = (label: string, key: string) => (
    <label className="flex items-center justify-between gap-3 text-sm">
      <span className={`${BRAND.sub}`}>{label}</span>
      <input type="color" value={(settings as any).theme[key]} onChange={(e)=>patch(`theme.${key}`, e.target.value)} />
    </label>
  );

  return (
    <div className="space-y-5">
      <Section title="Branding & Theme (pick ANY colors)" actions={<></>}>
        <div className="grid gap-3 md:grid-cols-3">
          <div className={`${CARD_CLASS} p-4`}>
            <div className={`text-xs ${BRAND.sub}`}>Company</div>
            <input value={settings.company.name} onChange={(e)=>patch('company.name', e.target.value)} className={`mt-2 h-10 w-full rounded-xl border ${BRAND.border} ${BRAND.panel} px-3 ${BRAND.text}`} />
            <input placeholder="Logo URL" value={settings.company.logoUrl} onChange={(e)=>patch('company.logoUrl', e.target.value)} className={`mt-2 h-10 w-full rounded-xl border ${BRAND.border} ${BRAND.panel} px-3 ${BRAND.text}`} />
            <input placeholder="Website" value={settings.company.website} onChange={(e)=>patch('company.website', e.target.value)} className={`mt-2 h-10 w-full rounded-xl border ${BRAND.border} ${BRAND.panel} px-3 ${BRAND.text}`} />
          </div>
          <div className={`${CARD_CLASS} p-4 space-y-2`}>
            <div className={`text-xs ${BRAND.sub}`}>Theme Colors</div>
            {colorInput("Background", "bg")}
            {colorInput("Panel", "panel")}
            {colorInput("Border", "border")}
            {colorInput("Text", "text")}
            {colorInput("Subtext", "sub")}
            {colorInput("Primary From", "primaryFrom")}
            {colorInput("Primary Via", "primaryVia")}
            {colorInput("Primary To", "primaryTo")}
          </div>
          <div className={`${CARD_CLASS} p-4`}>
            <div className={`text-xs ${BRAND.sub}`}>Taxes & Currency</div>
            <select value={settings.currency} onChange={(e)=>patch('currency', e.target.value)} className={`mt-2 h-10 rounded-xl border ${BRAND.border} ${BRAND.panel} px-3 ${BRAND.text}`}>
              <option>ZAR</option>
              <option>USD</option>
            </select>
            <div className="mt-2 flex items-center gap-2">
              <input type="number" value={settings.vatPercent} onChange={(e)=>patch('vatPercent', +e.target.value)} className={`h-10 w-24 rounded-xl border ${BRAND.border} ${BRAND.panel} px-3 ${BRAND.text}`} />
              <span className={`${BRAND.sub}`}>VAT % (ZAR)</span>
            </div>
          </div>
        </div>
      </Section>

      <Section title="Billing (Debit Order / Card / EFT)" actions={<span className={`text-xs ${BRAND.sub}`}>Stored securely via your provider</span>}>
        <div className="grid gap-3 md:grid-cols-3">
          <div className={`${CARD_CLASS} p-4`}>
            <div className={`text-xs ${BRAND.sub}`}>Preferred Method</div>
            <select value={settings.billing.method} onChange={(e)=>patch('billing.method', e.target.value)} className={`mt-2 h-10 rounded-xl border ${BRAND.border} ${BRAND.panel} px-3 ${BRAND.text}`}>
              <option value="debit">Bank Debit (DebiCheck)</option>
              <option value="card">Card (Recurring)</option>
              <option value="eft">EFT / Instant EFT</option>
            </select>
            <input placeholder="Account holder" value={settings.billing.accountHolder} onChange={(e)=>patch('billing.accountHolder', e.target.value)} className={`mt-2 h-10 w-full rounded-xl border ${BRAND.border} ${BRAND.panel} px-3 ${BRAND.text}`} />
            <input placeholder="Bank name" value={settings.billing.bankName} onChange={(e)=>patch('billing.bankName', e.target.value)} className={`mt-2 h-10 w-full rounded-xl border ${BRAND.border} ${BRAND.panel} px-3 ${BRAND.text}`} />
            <input placeholder="Account number" value={settings.billing.accountNumber} onChange={(e)=>patch('billing.accountNumber', e.target.value)} className={`mt-2 h-10 w-full rounded-xl border ${BRAND.border} ${BRAND.panel} px-3 ${BRAND.text}`} />
            <input placeholder="Branch code" value={settings.billing.branchCode} onChange={(e)=>patch('billing.branchCode', e.target.value)} className={`mt-2 h-10 w-full rounded-xl border ${BRAND.border} ${BRAND.panel} px-3 ${BRAND.text}`} />
            <label className="mt-2 block text-xs">
              <input type="checkbox" className="mr-2" checked={settings.billing.mandateAccepted} onChange={(e)=>patch('billing.mandateAccepted', e.target.checked)} />
              I authorise recurring debits according to the mandate
            </label>
          </div>

          <div className={`${CARD_CLASS} p-4`}>
            <div className={`text-xs ${BRAND.sub}`}>Provider Setup</div>
            <select value={settings.billing.provider} onChange={(e)=>patch('billing.provider', e.target.value)} className={`mt-2 h-10 rounded-xl border ${BRAND.border} ${BRAND.panel} px-3 ${BRAND.text}`}>
              <option value="">Select provider…</option>
              <option>Peach Payments</option>
              <option>PayFast</option>
              <option>PayGate / DPO</option>
              <option>Stitch</option>
              <option>Stripe (USD)</option>
            </select>
            <div className={`mt-2 text-xs ${BRAND.sub}`}>Store API keys in server env, never in the browser.</div>
          </div>

          <div className={`${CARD_CLASS} p-4`}>
            <div className={`text-xs ${BRAND.sub}`}>Integrations</div>
            <div className="mt-2 flex items-center gap-2">
              <Mail className="h-4 w-4" />
              <input placeholder="Email provider (e.g. Resend/SendGrid)" value={settings.integrations.emailProvider} onChange={(e)=>patch('integrations.emailProvider', e.target.value)} className={`h-10 flex-1 rounded-xl border ${BRAND.border} ${BRAND.panel} px-3 ${BRAND.text}`} />
            </div>
            <div className="mt-2 flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              <input placeholder="WhatsApp Phone Number ID" value={settings.integrations.whatsappPhoneNumberId} onChange={(e)=>patch('integrations.whatsappPhoneNumberId', e.target.value)} className={`h-10 flex-1 rounded-xl border ${BRAND.border} ${BRAND.panel} px-3 ${BRAND.text}`} />
            </div>
            <label className={`mt-2 block text-sm`}>
              <input className="mr-2" type="checkbox" checked={settings.integrations.whatsappTokenSet} onChange={(e)=>patch('integrations.whatsappTokenSet', e.target.checked)} /> Token added to server
            </label>
          </div>
        </div>
      </Section>
    </div>
  );
}

const Placeholder = ({ title }: { title: string }) => (
  <div className={`${CARD_CLASS} p-10 text-center ${BRAND.sub}`}>
    <div className="text-sm">{title}</div>
    <div className="mt-1 text-xs">(This module is a placeholder. We'll flesh it out next.)</div>
  </div>
);

// ---------------- NO-CODE BUILDER (drag & drop) ----------------
function BuilderView() {
  const starter = [
    { id: 'w1', type: 'stat', title: 'Revenue', value: 'ZAR 32,450' },
    { id: 'w2', type: 'stat', title: 'Expenses', value: 'ZAR 9,870' },
    { id: 'w3', type: 'list', title: 'Recent Invoices', items: ['INV-1001', 'INV-1002', 'INV-1003'] },
  ];
  const [widgets, setWidgets] = useState(starter);

  const onDragStart = (e: any, id: string) => {
    e.dataTransfer.setData('text/plain', id);
  };
  const onDrop = (e: any, idx: number) => {
    const id = e.dataTransfer.getData('text/plain');
    const from = widgets.findIndex(w => w.id === id);
    if (from < 0) return;
    const arr = widgets.slice();
    const [moved] = arr.splice(from, 1);
    arr.splice(idx, 0, moved);
    setWidgets(arr);
  };

  return (
    <div className="space-y-5">
      <Section title="Drag & Drop Builder" actions={<span className={`text-xs ${BRAND.sub}`}>Drag cards to reorder. Click text to edit.</span>}>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {widgets.map((w, i) => (
            <div key={w.id}
                 draggable
                 onDragStart={(e)=>onDragStart(e, w.id)}
                 onDragOver={(e)=>e.preventDefault()}
                 onDrop={(e)=>onDrop(e, i)}
                 className={`${CARD_CLASS} p-4 cursor-move`}
            >
              {w.type === 'stat' && (
                <div>
                  <input className={`text-sm ${BRAND.sub} bg-transparent outline-none`} value={w.title} onChange={(e)=>{
                    const arr = widgets.slice(); arr[i] = { ...w, title: e.target.value }; setWidgets(arr);
                  }} />
                  <input className={`mt-1 w-full text-2xl font-semibold text-white bg-transparent outline-none`} value={w.value} onChange={(e)=>{
                    const arr = widgets.slice(); arr[i] = { ...w, value: e.target.value }; setWidgets(arr);
                  }} />
                </div>
              )}
              {w.type === 'list' && (
                <div>
                  <input className={`text-sm ${BRAND.sub} bg-transparent outline-none`} value={w.title} onChange={(e)=>{ const arr = widgets.slice(); arr[i] = { ...w, title: e.target.value }; setWidgets(arr); }} />
                  <ul className="mt-2 list-disc pl-6 text-gray-300">
                    {w.items.map((it: any, j: number) => (
                      <li key={j}>
                        <input className={`bg-transparent outline-none`} value={it} onChange={(e)=>{
                          const arr = widgets.slice(); const ww:any = { ...w }; ww.items = [...w.items]; ww.items[j] = e.target.value; arr[i]=ww; setWidgets(arr);
                        }} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

export default function GAT619AxisShell() {
  const [active, setActive] = useState("dashboard");
  const saved = (()=>{ try { return JSON.parse(localStorage.getItem("gat619_settings")||"null"); } catch { return null; } })();
  const [settings, setSettings] = useState(saved || defaultSettings);

  // write CSS variables to document root so Tailwind arbitrary vars respond
  const cssVars: React.CSSProperties = {
    ['--bg' as any]: settings.theme.bg,
    ['--panel' as any]: settings.theme.panel,
    ['--border' as any]: settings.theme.border,
    ['--text' as any]: settings.theme.text,
    ['--sub' as any]: settings.theme.sub,
    ['--primaryFrom' as any]: settings.theme.primaryFrom,
    ['--primaryVia' as any]: settings.theme.primaryVia,
    ['--primaryTo' as any]: settings.theme.primaryTo,
  };

  return (
    <SettingsCtx.Provider value={{ settings, setSettings }}>
      <div className={`min-h-screen ${BRAND.bg}`} style={cssVars}>
        {/* App Shell */}
        <div className="mx-auto flex max-w-7xl gap-5 p-4">
          {/* Sidebar */}
          <aside className={`sticky top-4 h-[calc(100vh-2rem)] w-64 rounded-2xl ${BRAND.panel} ${BRAND.border} border p-3 shadow-sm`}>
            <div className="mb-4 flex items-center justify-between rounded-xl bg-black/30 p-3">
              <div className="flex items-center gap-3">
                <div className={`h-9 w-9 rounded-full ${BRAND.goldBg} grid place-items-center`}> 
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs uppercase tracking-widest text-gray-400">GAT619</div>
                  <div className={`text-lg font-bold ${BRAND.goldText}`}>Axis</div>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-500" />
            </div>

            <nav className="space-y-1">
              {NAV.map((item) => (
                <button
                  key={item.key}
                  onClick={() => setActive(item.key)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-gray-300 hover:bg-white/5 ${
                    active === item.key ? "bg-white/10 text-white font-medium" : ""
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>

            <div className={`mt-4 rounded-xl border ${BRAND.border} bg-black/30 p-3 text-xs ${BRAND.sub}`}>
              <div className="font-medium text-gray-300">Next up</div>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Connect database (Supabase)</li>
                <li>Auth & roles</li>
                <li>Invoice editor + PDF</li>
              </ul>
            </div>
          </aside>

          {/* Main */}
          <main className="flex-1 space-y-5">
            {/* Top bar */}
            <div className="flex items-center justify-between">
              <div className="text-2xl font-semibold tracking-tight text-white">
                {NAV.find((n) => n.key === active)?.label}
              </div>
              <div className="flex items-center gap-2">
                <div className={`flex items-center gap-2 rounded-xl border ${BRAND.border} ${BRAND.panel} px-3`}>
                  <Search className="h-4 w-4 text-gray-400" />
                  <input placeholder="Global search…" className="h-10 w-56 bg-transparent outline-none text-gray-200 placeholder-gray-500" />
                </div>
                <select value={settings.currency} onChange={(e)=>setSettings({ ...settings, currency: e.target.value })} className={`h-10 rounded-xl border ${BRAND.border} ${BRAND.panel} px-3 text-gray-200`}>
                  <option>ZAR</option>
                  <option>USD</option>
                </select>
                <button className={`${BTN.subtle}`}>Help</button>
                <button className={`${BTN.solid}`}>Create</button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                {active === "dashboard" && <DashboardView />}
                {active === "builder" && <BuilderView />}
                {active === "invoices" && <InvoicesView />}
                {active === "quotes" && <Placeholder title="Quotes module" />}
                {active === "products" && <ProductsView />}
                {active === "expenses" && <Placeholder title="Expenses module" />}
                {active === "bookkeeping" && <BookkeepingView />}
                {active === "crm" && <Placeholder title="CRM module" />}
                {active === "payslips" && <Placeholder title="Payslips module" />}
                {active === "letters" && <Placeholder title="Letters module" />}
                {active === "settings" && <SettingsView />}
                {active === "reports" && (
                  <div className="grid gap-5 md:grid-cols-2">
                    <StatCard title="Revenue (MTD)" value="ZAR 32,450" />
                    <StatCard title="Expenses (MTD)" value="ZAR 9,870" />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </SettingsCtx.Provider>
  );
}
