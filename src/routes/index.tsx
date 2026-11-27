import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { balanceOf, dict, parseVoice, rupee, sampleCustomers, sampleEntries, speechLang, type Customer, type Entry, type Lang } from "../lib/khata";

type Tab = "dashboard" | "customers" | "entries" | "payments";
const tabs: Tab[] = ["dashboard", "customers", "entries", "payments"];

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): { tab?: Tab } => {
    const v = s["tab"];
    return typeof v === "string" && (tabs as string[]).includes(v) ? { tab: v as Tab } : {};
  },
  head: () => ({
    meta: [
      { title: "Khata Voice – Credit Ledger" },
      { name: "description", content: "Speak to record credit and payments in Telugu, Hindi or English." },
      { property: "og:title", content: "Khata Voice – Credit Ledger" },
      { property: "og:description", content: "Speak to record credit and payments in Telugu, Hindi or English." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const icons: Record<Tab, string> = { dashboard: "▦", customers: "👥", entries: "📒", payments: "₹" };

function Index() {
  const tab = Route.useSearch().tab ?? "dashboard";
  const navigate = Route.useNavigate();
  const [lang, setLang] = useState<Lang>("en");
  const [customers, setCustomers] = useState<Customer[]>(sampleCustomers);
  const [entries, setEntries] = useState<Entry[]>(sampleEntries);
  const [draft, setDraft] = useState<Omit<Entry, "id" | "date"> | null>(null);
  const [heard, setHeard] = useState("");
  const [listening, setListening] = useState(false);
  const [viewing, setViewing] = useState<string | null>(null);
  const recRef = useRef<{ stop: () => void } | null>(null);
  const t = dict[lang];
  const name = (id: string) => customers.find((c) => c.id === id)?.name ?? "—";

  const credited = entries.filter((e) => e.type === "credit").reduce((s, e) => s + e.amount, 0);
  const collected = entries.filter((e) => e.type === "payment").reduce((s, e) => s + e.amount, 0);

  function openDraft(type: Entry["type"], customerId = "") {
    setHeard("");
    setDraft({ customerId, type, amount: 0, note: "" });
  }

  function startMic() {
    const w = window as unknown as Record<string, unknown>;
    const SR = (w["SpeechRecognition"] ?? w["webkitSpeechRecognition"]) as (new () => any) | undefined;
    if (!SR) {
      setHeard(t.noSpeech);
      setDraft({ customerId: "", type: "credit", amount: 0, note: "" });
      return;
    }
    if (listening) { recRef.current?.stop(); return; }
    const rec = new SR();
    rec.lang = speechLang[lang];
    rec.interimResults = false;
    rec.onresult = (ev: any) => {
      const text: string = ev.results[0][0].transcript;
      setHeard(text);
      setDraft({ ...parseVoice(text, customers), note: "" });
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  }

  function saveDraft() {
    if (!draft || !draft.customerId || draft.amount <= 0) return;
    setEntries((p) => [{ ...draft, id: "e" + Date.now(), date: new Date().toISOString().slice(0, 10) }, ...p]);
    setDraft(null);
  }

  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));

  const Row = ({ e }: { e: Entry }) => (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-4 py-3">
      <div className="min-w-0">
        <p className="truncate font-semibold">{name(e.customerId)}</p>
        <p className="truncate text-xs text-muted-foreground">{e.date}{e.note ? " · " + e.note : ""}</p>
      </div>
      <span className={"font-bold " + (e.type === "credit" ? "text-credit" : "text-paid")}>
        {e.type === "credit" ? "+" : "−"}{rupee(e.amount)}
      </span>
    </li>
  );

  const viewed = customers.find((c) => c.id === viewing);

  return (
    <div className="mx-auto min-h-screen max-w-md bg-background pb-40 font-sans">
      <header className="sticky top-0 z-10 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 bg-primary px-4 py-3 text-primary-foreground">
        <h1 className="truncate text-xl font-extrabold">{t.app}</h1>
        <div className="flex shrink-0 rounded-full bg-primary-foreground/20 p-1 text-sm">
          {(["te", "hi", "en"] as Lang[]).map((l) => (
            <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l}
              className={"rounded-full px-3 py-1 font-semibold " + (lang === l ? "bg-primary-foreground text-primary" : "")}>
              {l === "te" ? "తె" : l === "hi" ? "हि" : "EN"}
            </button>
          ))}
        </div>
      </header>

      <main className="space-y-4 p-4">
        {tab === "dashboard" && (<>
          <div className="rounded-2xl bg-card p-5 shadow-sm">
            <p className="text-sm text-muted-foreground">{t.totalDue}</p>
            <p className="text-4xl font-extrabold text-credit">{rupee(credited - collected)}</p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[[t.credited, rupee(credited), "text-credit"], [t.collected, rupee(collected), "text-paid"], [t.activeCustomers, String(customers.length), ""]].map(([l, v, c]) => (
              <div key={l} className="rounded-xl bg-card p-3 shadow-sm">
                <p className="text-xs text-muted-foreground">{l}</p>
                <p className={"text-lg font-bold " + c}>{v}</p>
              </div>
            ))}
          </div>
          <section className="rounded-2xl bg-card shadow-sm">
            <h2 className="px-4 pt-4 font-bold">{t.topDues}</h2>
            <ul className="divide-y">
              {[...customers].sort((a, b) => balanceOf(entries, b.id) - balanceOf(entries, a.id)).slice(0, 3).map((c) => (
                <li key={c.id} className="flex justify-between px-4 py-3"><span>{c.name}</span><span className="font-bold text-credit">{rupee(balanceOf(entries, c.id))}</span></li>
              ))}
            </ul>
          </section>
          <section className="rounded-2xl bg-card shadow-sm">
            <h2 className="px-4 pt-4 font-bold">{t.recent}</h2>
            <ul className="divide-y">{sorted.slice(0, 5).map((e) => <Row key={e.id} e={e} />)}</ul>
          </section>
        </>)}

        {tab === "customers" && (<>
          <AddCustomer t={t} onAdd={(c) => setCustomers((p) => [...p, c])} />
          <ul className="divide-y rounded-2xl bg-card shadow-sm">
            {customers.map((c) => {
              const b = balanceOf(entries, c.id);
              return (
                <li key={c.id}>
                  <button onClick={() => setViewing(c.id)} className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 text-left">
                    <span className="flex size-10 items-center justify-center rounded-full bg-secondary font-bold">{c.name[0]}</span>
                    <span className="min-w-0"><span className="block truncate font-semibold">{c.name}</span><span className="block truncate text-xs text-muted-foreground">{c.phone} · {c.village}</span></span>
                    <span className={"text-right font-bold " + (b > 0 ? "text-credit" : "text-paid")}>{b > 0 ? rupee(b) : t.settled}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>)}

        {tab === "entries" && (<>
          <button onClick={() => openDraft("credit")} className="w-full rounded-xl border-2 border-dashed border-primary py-3 font-semibold text-primary">+ {t.newEntry}</button>
          <ul className="divide-y rounded-2xl bg-card shadow-sm">{sorted.filter((e) => e.type === "credit").map((e) => <Row key={e.id} e={e} />)}</ul>
        </>)}

        {tab === "payments" && (<>
          <button onClick={() => openDraft("payment")} className="w-full rounded-xl border-2 border-dashed border-paid py-3 font-semibold text-paid">+ {t.recordPayment}</button>
          <ul className="divide-y rounded-2xl bg-card shadow-sm">{sorted.filter((e) => e.type === "payment").map((e) => <Row key={e.id} e={e} />)}</ul>
        </>)}
      </main>

      <div className="fixed inset-x-0 bottom-16 z-20 flex flex-col items-center gap-1">
        <button onClick={startMic} aria-label={t.tapToSpeak}
          className={"flex size-16 items-center justify-center rounded-full bg-primary text-3xl text-primary-foreground shadow-lg " + (listening ? "animate-pulse ring-8 ring-primary/30" : "")}>🎤</button>
        <span className="rounded-full bg-card px-3 py-0.5 text-xs font-semibold shadow-sm">{listening ? t.listening : t.tapToSpeak}</span>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto grid max-w-md grid-cols-4 border-t bg-card">
        {tabs.map((k) => (
          <button key={k} onClick={() => navigate({ search: { tab: k } })}
            className={"flex flex-col items-center py-2 text-xs " + (tab === k ? "font-bold text-primary" : "text-muted-foreground")}>
            <span className="text-lg">{icons[k]}</span>{t[k]}
          </button>
        ))}
      </nav>

      {draft && (
        <div className="fixed inset-0 z-30 flex items-end bg-foreground/40" onClick={() => setDraft(null)}>
          <div className="mx-auto w-full max-w-md space-y-3 rounded-t-3xl bg-card p-5" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold">{t.newEntry}</h3>
            {heard && <p className="rounded-lg bg-secondary p-2 text-sm"><b>{t.heard}:</b> “{heard}”</p>}
            {!heard && <p className="text-xs text-muted-foreground">{t.voiceHint}</p>}
            <div className="grid grid-cols-2 gap-2">
              {(["credit", "payment"] as const).map((ty) => (
                <button key={ty} onClick={() => setDraft({ ...draft, type: ty })}
                  className={"rounded-lg border-2 py-2 font-semibold " + (draft.type === ty ? (ty === "credit" ? "border-credit text-credit" : "border-paid text-paid") : "border-border text-muted-foreground")}>{t[ty]}</button>
              ))}
            </div>
            <label className="block text-sm">{t.customer}
              <select value={draft.customerId} onChange={(e) => setDraft({ ...draft, customerId: e.target.value })} className="mt-1 w-full rounded-lg border bg-background p-2">
                <option value="">{t.select}</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <label className="block text-sm">{t.amount}
              <input type="number" inputMode="numeric" value={draft.amount || ""} onChange={(e) => setDraft({ ...draft, amount: Number(e.target.value) })} className="mt-1 w-full rounded-lg border bg-background p-2" />
            </label>
            <label className="block text-sm">{t.note}
              <input value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} className="mt-1 w-full rounded-lg border bg-background p-2" />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => setDraft(null)} className="rounded-lg border py-3">{t.cancel}</button>
              <button onClick={saveDraft} disabled={!draft.customerId || draft.amount <= 0} className="rounded-lg bg-primary py-3 font-bold text-primary-foreground disabled:opacity-50">{t.save}</button>
            </div>
          </div>
        </div>
      )}

      {viewed && (
        <div className="fixed inset-0 z-30 flex items-end bg-foreground/40" onClick={() => setViewing(null)}>
          <div className="mx-auto max-h-[80vh] w-full max-w-md overflow-auto rounded-t-3xl bg-card p-5" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-bold">{viewed.name}</h3>
            <p className="text-sm text-muted-foreground">{viewed.phone} · {viewed.village}</p>
            <p className="mt-2">{t.balance}: <b className="text-credit">{rupee(balanceOf(entries, viewed.id))}</b></p>
            <div className="my-3 grid grid-cols-2 gap-2">
              <button onClick={() => { setViewing(null); openDraft("credit", viewed.id); }} className="rounded-lg border-2 border-credit py-2 font-semibold text-credit">+ {t.credit}</button>
              <button onClick={() => { setViewing(null); openDraft("payment", viewed.id); }} className="rounded-lg border-2 border-paid py-2 font-semibold text-paid">{t.recordPayment}</button>
            </div>
            <h4 className="font-bold">{t.history}</h4>
            <ul className="divide-y">{sorted.filter((e) => e.customerId === viewed.id).map((e) => <Row key={e.id} e={e} />)}</ul>
          </div>
        </div>
      )}
    </div>
  );
}

function AddCustomer({ t, onAdd }: { t: (typeof dict)["en"]; onAdd: (c: Customer) => void }) {
  const [f, setF] = useState({ name: "", phone: "", village: "" });
  return (
    <form className="space-y-2 rounded-2xl bg-card p-4 shadow-sm" onSubmit={(e) => {
      e.preventDefault();
      if (!f.name.trim()) return;
      onAdd({ id: "c" + Date.now(), ...f });
      setF({ name: "", phone: "", village: "" });
    }}>
      <p className="font-bold">{t.addCustomer}</p>
      {(["name", "phone", "village"] as const).map((k) => (
        <input key={k} aria-label={t[k]} placeholder={t[k]} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className="w-full rounded-lg border bg-background p-2" />
      ))}
      <button className="w-full rounded-lg bg-primary py-2 font-bold text-primary-foreground">{t.addCustomer}</button>
    </form>
  );
}
