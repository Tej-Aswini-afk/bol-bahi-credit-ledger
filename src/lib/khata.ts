export type Lang = "en" | "te" | "hi";

export type Customer = {
  id: string;
  name: string;
  phone: string;
  village: string;
};

export type Entry = {
  id: string;
  customerId: string;
  type: "credit" | "payment";
  amount: number;
  note: string;
  date: string;
};

export const sampleCustomers: Customer[] = [
  { id: "c1", name: "Ramesh", phone: "98480 12345", village: "Guntur" },
  { id: "c2", name: "Lakshmi", phone: "99633 22110", village: "Tenali" },
  { id: "c3", name: "Suresh", phone: "90001 45678", village: "Vijayawada" },
  { id: "c4", name: "Priya", phone: "98765 43210", village: "Nellore" },
];

export const sampleEntries: Entry[] = [
  { id: "e1", customerId: "c1", type: "credit", amount: 1200, note: "Rice 10kg", date: "2026-11-20" },
  { id: "e2", customerId: "c1", type: "payment", amount: 500, note: "", date: "2026-11-24" },
  { id: "e3", customerId: "c2", type: "credit", amount: 850, note: "Oil, dal", date: "2026-11-22" },
  { id: "e4", customerId: "c3", type: "credit", amount: 2300, note: "Fertilizer", date: "2026-11-18" },
  { id: "e5", customerId: "c3", type: "payment", amount: 1000, note: "", date: "2026-11-25" },
  { id: "e6", customerId: "c4", type: "credit", amount: 400, note: "Sugar", date: "2026-11-26" },
  { id: "e7", customerId: "c4", type: "payment", amount: 400, note: "", date: "2026-11-27" },
];

export function balanceOf(entries: Entry[], customerId: string) {
  return entries
    .filter((e) => e.customerId === customerId)
    .reduce(
      (total, e) => total + (e.type === "credit" ? e.amount : -e.amount),
      0,
    );
}

const payWords = [
  "paid",
  "payment",
  "received",
  "receive",
  "repaid",
  "repayment",
  "jama",
  "deposit",
  "जमा",
  "दिया",
  "दिए",
  "दी",
  "भुगतान",
  "चुकाया",
  "చెల్ల",
  "కట్ట",
  "ఇచ్చ",
  "జమ",
  "వసూల",
  "పేమెంట్",
];

export function parseVoice(text: string, customers: Customer[]) {
  const normalized = text.toLowerCase().replace(/,/g, "");

  const num = normalized.match(/\d+(\.\d+)?/);
  const amount = num ? Number(num[0]) : 0;

  const customer = customers.find((c) =>
    normalized.includes(c.name.toLowerCase()),
  );

  const type: Entry["type"] = payWords.some((word) =>
    normalized.includes(word),
  )
    ? "payment"
    : "credit";

  return {
    amount,
    customerId: customer?.id ?? "",
    type,
  };
}

export const speechLang: Record<Lang, string> = {
  en: "en-IN",
  te: "te-IN",
  hi: "hi-IN",
};

const en = {
  app: "Khata Voice",
  dashboard: "Dashboard",
  customers: "Customers",
  entries: "Entries",
  payments: "Payments",
  totalDue: "Total due",
  collected: "Collected",
  credited: "Credit given",
  activeCustomers: "Customers",
  topDues: "Highest dues",
  recent: "Recent activity",
  tapToSpeak: "Tap and speak",
  listening: "Listening…",
  voiceHint: 'Say e.g. "Ramesh 500 credit" or "Lakshmi paid 300"',
  heard: "Heard",
  customer: "Customer",
  amount: "Amount",
  note: "Note",
  credit: "Credit",
  payment: "Payment",
  save: "Save",
  cancel: "Cancel",
  addCustomer: "Add customer",
  name: "Name",
  phone: "Phone",
  village: "Village",
  balance: "Balance",
  newEntry: "New entry",
  select: "Select",
  noSpeech: "Voice input isn't supported in this browser — type below.",
  settled: "Settled",
  due: "Due",
  history: "History",
  recordPayment: "Record payment",
};

export type Dict = typeof en;

export const dict: Record<Lang, Dict> = {
  en,

  te: {
    app: "ఖాతా వాయిస్",
    dashboard: "డాష్‌బోర్డ్",
    customers: "కస్టమర్లు",
    entries: "ఎంట్రీలు",
    payments: "చెల్లింపులు",
    totalDue: "మొత్తం బాకీ",
    collected: "వసూలైనది",
    credited: "ఇచ్చిన అప్పు",
    activeCustomers: "కస్టమర్లు",
    topDues: "ఎక్కువ బాకీలు",
    recent: "ఇటీవలి లావాదేవీలు",
    tapToSpeak: "నొక్కి మాట్లాడండి",
    listening: "వింటోంది…",
    voiceHint: '"రమేష్ 500 అప్పు" లేదా "లక్ష్మి 300 కట్టింది" అని చెప్పండి',
    heard: "విన్నది",
    customer: "కస్టమర్",
    amount: "మొత్తం",
    note: "గమనిక",
    credit: "అప్పు",
    payment: "చెల్లింపు",
    save: "సేవ్",
    cancel: "రద్దు",
    addCustomer: "కస్టమర్ జోడించు",
    name: "పేరు",
    phone: "ఫోన్",
    village: "ఊరు",
    balance: "బాకీ",
    newEntry: "కొత్త ఎంట్రీ",
    select: "ఎంచుకోండి",
    noSpeech: "ఈ బ్రౌజర్‌లో వాయిస్ పనిచేయదు — కింద టైప్ చేయండి.",
    settled: "చెల్లించారు",
    due: "బాకీ",
    history: "చరిత్ర",
    recordPayment: "చెల్లింపు నమోదు",
  },

  hi: {
    app: "खाता वॉइस",
    dashboard: "डैशबोर्ड",
    customers: "ग्राहक",
    entries: "एंट्री",
    payments: "भुगतान",
    totalDue: "कुल बकाया",
    collected: "वसूला गया",
    credited: "दिया गया उधार",
    activeCustomers: "ग्राहक",
    topDues: "सबसे ज़्यादा बकाया",
    recent: "हाल की गतिविधि",
    tapToSpeak: "दबाकर बोलें",
    listening: "सुन रहा है…",
    voiceHint: '"रमेश 500 उधार" या "लक्ष्मी ने 300 जमा किए" बोलें',
    heard: "सुना गया",
    customer: "ग्राहक",
    amount: "राशि",
    note: "नोट",
    credit: "उधार",
    payment: "भुगतान",
    save: "सेव",
    cancel: "रद्द",
    addCustomer: "ग्राहक जोड़ें",
    name: "नाम",
    phone: "फ़ोन",
    village: "गाँव",
    balance: "बकाया",
    newEntry: "नई एंट्री",
    select: "चुनें",
    noSpeech: "इस ब्राउज़र में वॉइस नहीं चलता — नीचे टाइप करें।",
    settled: "चुकता",
    due: "बकाया",
    history: "इतिहास",
    recordPayment: "भुगतान दर्ज करें",
  },
};

export const rupee = (n: number) => "₹" + n.toLocaleString("en-IN");
