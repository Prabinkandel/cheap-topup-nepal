// Guides & Information pages — original Cheap TopUp Nepal wording.
// Prices and ID help come straight from catalog.ts so they can never drift.
import { useState } from "react";
import {
  ArrowLeft, ArrowRight, BookOpen, Clock, Crown, FileText, Gamepad2, HelpCircle,
  Info, KeyRound, MessageCircle, RotateCcw, Search, ShieldCheck, Wallet, X,
} from "lucide-react";
import { GAMES, PACKS, SUBSCRIPTIONS, WHATSAPP_NUMBER, rs } from "./catalog";

const waLink = (text: string) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

export interface GuideSection {
  h: string;
  body?: string[];
  steps?: string[];
  table?: { head: string[]; rows: string[][] };
}
export interface GuidePage {
  slug: string;
  title: string;
  meta: string;
  group: "Guides" | "Information";
  blurb: string;
  intro: string;
  sections: GuideSection[];
  faqs?: { q: string; a: string }[];
  gameSlug?: string;
}

const orderSteps = (idName: string): string[] => [
  "Open the game on Cheap TopUp Nepal and choose the pack you want.",
  `Enter your ${idName} carefully. Double-check every digit — the top-up goes to exactly this account.`,
  "Tap Buy Now or Add to Cart, then check the order preview: pack, ID and total in Rs.",
  "Send the order on WhatsApp and pay with eSewa, Khalti, FonePay or IME Pay. Payment details are shared on WhatsApp after your preview.",
  "Once payment is confirmed, your top-up is delivered to your account. Keep your order code. This browser saves a local record; ask on WhatsApp for live delivery updates.",
];

const gameGuides: GuidePage[] = GAMES.filter(g => !g.comingSoon).map((g) => {
  const packs = PACKS.filter((p) => p.game === g.slug).sort((a, b) => a.sort - b.sort);

  const idName = g.zoneLabel ? `${g.idLabel} and ${g.zoneLabel}` : g.idLabel;
  return {
    slug: `how-to-top-up-${g.slug}`,
    title: `How to Top Up ${g.name} in Nepal`,
    meta: `Buy ${g.name} ${g.currency} in Nepal from ${packs.length ? rs(Math.min(...packs.map((p) => p.price))) : ""}. Pay with eSewa, Khalti, FonePay or IME Pay — delivered to your ${idName}, no password needed.`,
    group: "Guides",
    blurb: `${g.currency} from ${packs.length ? rs(Math.min(...packs.map((p) => p.price))) : ""} · ${g.delivery} delivery`,
    intro: `${g.description} On Cheap TopUp Nepal you order with only your ${idName} — we never ask for your password or login. Delivery: ${g.delivery}.`,
    gameSlug: g.slug,
    sections: [
      ...(g.slug === "free-fire" ? [{
        h: "Diamonds, memberships or level passes?",
        body: [
          "Diamonds opens first. Choose a one-time amount, such as 100 Diamonds, if you want a currency top-up. The price under each pack is in Nepalese rupees.",
          "Choose Memberships to compare Weekly Lite, Weekly, Monthly and the combined plan. Check the duration and claim schedule in Free Fire before ordering.",
          "Choose Passes for a specific level from 6 to 30. Check your level and whether you already own the pass before buying. All shows every option together."
        ],
      }] : []),
      { h: `Step by step: ${g.name} top-up`, steps: orderSteps(idName) },
      {
        h: `${g.name} price list (NPR)`,
        body: ["All packs and current prices are listed below."],
        table: {
          head: ["Pack", "Price"],
          rows: packs.map((p) => [p.name, p.orig ? `${rs(p.price)} (was ${rs(p.orig)})` : rs(p.price)]),
        },
      },
      { h: `Where to find your ${g.idLabel}`, body: [g.idHelp] },
      {
        h: "Before you pay",
        body: [
          "Check the order preview once more: correct pack, correct ID, correct total. A completed top-up sent to a wrong ID cannot be reversed.",
          "If you notice a mistake, message us on WhatsApp immediately with your order code — if processing has not started, we can fix it.",
        ],
      },
    ],
    faqs: [
      { q: `How long does ${g.name} delivery take?`, a: `${g.name} delivery on Cheap TopUp Nepal is ${g.delivery.toLowerCase()} after payment is confirmed on WhatsApp. You can follow your order on the Track Order page with your order code.` },
      { q: `Do you need my ${g.name} password?`, a: `No. We only need your ${idName}. Never share your password, OTP or login details with anyone.` },
      { q: "How do I pay?", a: "eSewa, Khalti, FonePay or IME Pay only — WhatsApp is not a payment method, it is only used to send your order and receive payment details. All prices are in Nepali Rupees and you see the full order preview before paying." },
    ],
  };
});

const infoPages: GuidePage[] = [
  {
    slug: "how-to-find-your-player-id",
    title: "How to Find Your Player ID",
    meta: "Find your Free Fire UID, PUBG Character ID, Mobile Legends User ID + Zone ID, Roblox username and more — exact steps for every game on Cheap TopUp Nepal.",
    group: "Guides",
    blurb: "UID, Character ID, Zone ID — for every game",
    intro: "Every game uses its own ID name. Find yours below, copy it exactly, and paste it when you order. We never need your password.",
    sections: GAMES.map((g) => ({
      h: `${g.name} — ${g.zoneLabel ? `${g.idLabel} + ${g.zoneLabel}` : g.idLabel}`,
      body: [g.idHelp],
    })),
    faqs: [
      { q: "What if I enter the wrong ID?", a: "Message us on WhatsApp immediately with your order code. If the top-up has not been processed yet we can correct it. Completed top-ups to a wrong ID cannot be reversed, so always check the order preview before paying." },
    ],
  },
  {
    slug: "payment-guide",
    title: "Payment Guide — eSewa, Khalti, FonePay & IME Pay",
    meta: "How to pay for game top-ups in Nepal with eSewa, Khalti, FonePay or IME Pay on Cheap TopUp Nepal. Order preview first, payment details on WhatsApp.",
    group: "Guides",
    blurb: "Pay safely after your order preview",
    intro: "You always see the full order preview before any payment. No payment is taken on this website — payment details are shared on WhatsApp once your order is sent.",
    sections: [
      {
        h: "How payment works",
        steps: [
          "Choose your pack, enter your Player ID and check the order preview: pack, ID and total in Rs.",
          "Pick your payment method at checkout: eSewa, Khalti, FonePay or IME Pay. WhatsApp is not a payment option.",
          "Send the order on WhatsApp. We reply with the payment details for the method you chose.",
          "Pay the exact total shown in your preview, then send the payment screenshot or reference on WhatsApp.",
          "Once payment is confirmed, your top-up is processed and you can ask for an update on WhatsApp with your order code.",
        ],
      },
      {
        h: "Paying with eSewa",
        body: ["Open your eSewa app, choose Send Money or Scan & Pay as instructed on WhatsApp, enter the exact amount from your order preview, and confirm. Send the success screenshot on WhatsApp so we can match your payment to your order code."],
      },
      {
        h: "Paying with Khalti",
        body: ["Open your Khalti app, send the exact preview total to the details shared on WhatsApp, and share the transaction screenshot or reference. Always confirm the receiver name shown in Khalti before you tap confirm."],
      },
      {
        h: "Paying with FonePay",
        body: ["Use your bank or wallet app's FonePay QR option with the QR/details shared on WhatsApp. Pay the exact amount — a different amount can delay confirmation — and send the success screen on WhatsApp."],
      },
      {
        h: "Paying with IME Pay",
        body: ["Open IME Pay, send the exact preview total to the details shared on WhatsApp, and share the payment confirmation. Keep your order code in the remarks if the app asks for one."],
      },
      {
        h: "Stay safe",
        body: [
          "Only pay to the details sent from our WhatsApp number +977 9840661406 for your order. If anyone asks you to pay somewhere else, or asks for your game password or OTP, do not pay — message us first.",
          "All prices on Cheap TopUp Nepal are in Nepali Rupees (NPR). There is no extra charge beyond the total in your order preview.",
        ],
      },
    ],
    faqs: [
      { q: "Do I pay before or after the preview?", a: "After. You check the full order preview first, send it on WhatsApp, and only then pay. No payment is taken on this website." },
      { q: "I paid but my top-up has not arrived. What now?", a: "Send your order code and payment screenshot on WhatsApp. Most top-ups arrive within the delivery time shown on the game page; we will check your order status right away." },
    ],
  },
  {
    slug: "delivery-time",
    title: "Delivery Time",
    meta: "How fast Cheap TopUp Nepal delivers Free Fire, PUBG, Mobile Legends, Roblox and subscription orders after payment confirmation.",
    group: "Guides",
    blurb: "How fast your top-up arrives",
    intro: "Delivery starts as soon as your payment is confirmed on WhatsApp. Times below are for each game; subscriptions are delivered to your email or WhatsApp as described on the plan.",
    sections: [
      {
        h: "Delivery time by game",
        table: {
          head: ["Game", "Delivery after payment"],
          rows: GAMES.map((g) => [g.name, g.delivery]),
        },
      },
      {
        h: "Subscriptions",
        body: ["Subscription plans are activated on your email or sent on WhatsApp, depending on the plan you choose. The plan name tells you which one — for example, Canva Pro and YouTube Premium activate on your email, while Netflix, Prime Video, CapCut Pro and Spotify account details are sent on WhatsApp."],
      },
      {
        h: "If delivery is delayed",
        body: [
          "First, check your order status on the Track Order page with your order code.",
          "If the delivery time has passed, message us on WhatsApp with your order code and payment screenshot. If we are unable to deliver your order, you get a full refund to your original payment method within 24 hours.",
        ],
      },
    ],
  },
  {
    slug: "subscriptions-guide",
    title: "How Subscriptions Work",
    meta: "Netflix, Capcut Pro, Spotify Premium, Canva Pro and YouTube Premium in Nepal — plans, prices and how activation works on Cheap TopUp Nepal.",
    group: "Guides",
    blurb: "Netflix, Prime Video, Spotify, Canva, YouTube & Capcut plans",
    intro: "Pick a plan, enter your email if requested, check the preview, send the order on WhatsApp and pay with eSewa, Khalti, FonePay or IME Pay. How you receive it depends on the plan, as listed below.",
    sections: SUBSCRIPTIONS.map((s) => ({
      h: s.name,
      body: [s.note],
      table: {
        head: ["Plan", "Price"],
        get rows() { return s.plans.map((p) => [p.label, p.orig ? `${rs(p.price)} (was ${rs(p.orig)})` : rs(p.price)]); },
      },
    })),
    faqs: [
      { q: "Which email should I enter?", a: "Enter the email where you want activation or delivery details. For plans activated on your own email, use the exact email of your account — a typo means the plan goes to the wrong place." },
    ],
  },
  {
    slug: "faq",
    title: "Frequently Asked Questions",
    meta: "Answers about delivery time, payment methods, Player IDs, refunds and order tracking on Cheap TopUp Nepal.",
    group: "Information",
    blurb: "Delivery, payment, IDs, refunds",
    intro: "Quick answers to the questions we hear most. Still stuck? Message us on WhatsApp at +977 9840661406.",
    sections: [],
    faqs: [
      { q: "How long does delivery take?", a: "Free Fire top-ups are usually instant after payment is confirmed on WhatsApp. Other games are delivered within the time shown on each game (5–30 minutes). Subscriptions are activated on your email or sent on WhatsApp as described on the plan. Track any order with your order code." },
      { q: "Is it safe? Will my account get banned?", a: "Yes, it is completely safe. We only use official ID-based top-up channels. We never ask for your password or login details." },
      { q: "Which ID do I enter for my game?", a: "Every game has its own ID name: Free Fire — UID, PUBG Mobile / PUBG UC — Character ID, Mobile Legends / Mobile Legends Global — User ID + Zone ID (the bracket number), Roblox — Username, Blood Strike / Where Winds Meet — Player ID, Wuthering Waves — Player ID + Zone ID. See our How to Find Your Player ID guide for exact steps." },
      { q: "What if I entered the wrong ID or username?", a: "Contact us on WhatsApp immediately with your order code. If the top-up has not been processed yet we can correct it. Completed top-ups to a wrong ID cannot be reversed — so always check the order preview before paying." },
      { q: "Which payment methods do you accept?", a: "eSewa, Khalti, FonePay and IME Pay only. WhatsApp is not a payment method — it is only used to send your order and receive payment details. All prices are in Nepali Rupees and no payment is taken on this website." },
      { q: "How do I track my order?", a: "Use the Track Order page with the order code you received at checkout. It shows your order status, items and total." },
      { q: "Can I get a refund?", a: "If we are unable to deliver your order for any reason, you get a full refund to your original payment method within 24 hours. See the Refund Policy page for details." },
      { q: "Do you need my password?", a: "Never. Game top-ups need only your Player ID, and only some subscription plans require an email. Anyone asking for your password or OTP is not us." },
    ],
  },
  {
    slug: "refund-policy",
    title: "Refund Policy",
    meta: "Cheap TopUp Nepal refund policy: full refund if we cannot deliver, what happens with a wrong Player ID, and how to request a refund.",
    group: "Information",
    blurb: "When and how refunds are given",
    intro: "If we cannot deliver what you paid for, you get your money back. This page explains exactly when refunds apply.",
    sections: [
      {
        h: "Full refund if we cannot deliver",
        body: ["If we are unable to deliver your order for any reason — for example the pack is unavailable or delivery fails on our side — you get a full refund to your original payment method within 24 hours."],
      },
      {
        h: "Wrong Player ID or email",
        body: [
          "If you notice a wrong ID, username or email, message us on WhatsApp immediately with your order code. If processing has not started, we will correct the details or refund you in full.",
          "Once a top-up has been delivered to the ID you entered, it cannot be reversed or moved to another account, so completed orders with a wrong ID cannot be refunded. Always check the order preview before paying.",
        ],
      },
      {
        h: "Delivered orders",
        body: ["Digital top-ups and activated subscriptions that have been delivered as ordered cannot be returned or refunded, because the currency or plan is already on the account."],
      },
      {
        h: "How to request a refund",
        steps: [
          "Message us on WhatsApp at +977 9840661406 with your order code.",
          "Tell us what went wrong and send your payment screenshot if we ask for it.",
          "Approved refunds are sent back to your original payment method within 24 hours.",
        ],
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms of Service",
    meta: "Terms for ordering game top-ups and subscriptions from Cheap TopUp Nepal: pricing, Player ID responsibility, delivery and refunds.",
    group: "Information",
    blurb: "The rules for ordering with us",
    intro: "By placing an order on Cheap TopUp Nepal you agree to the terms below. They are written in plain language so you know exactly where you stand.",
    sections: [
      {
        h: "Orders and pricing",
        body: [
          "All prices are in Nepali Rupees (NPR) and are shown on each product page. The total in your order preview is the amount you pay — there are no extra charges.",
          "An order is confirmed once payment is received and confirmed on WhatsApp. Until then, prices and pack availability can change.",
        ],
      },
      {
        h: "Your Player ID and email",
        body: [
          "You are responsible for entering the correct Player ID, Zone ID, username or email. Delivery is made to exactly the details in your order preview.",
          "We never ask for your password, OTP or login details, and you should never share them with anyone claiming to be us.",
        ],
      },
      {
        h: "Delivery",
        body: ["Delivery times are shown on each game page and start after payment confirmation. Subscriptions are activated or sent as described on the plan. If we cannot deliver, our Refund Policy applies."],
      },
      {
        h: "Refunds and cancellations",
        body: ["Orders that have not been processed yet can be corrected or cancelled with a full refund. Delivered top-ups and activated subscriptions cannot be reversed. See the Refund Policy page for the full details."],
      },
      {
        h: "Fair use",
        body: ["Do not use Cheap TopUp Nepal for fraud, chargeback abuse or resale of delivered accounts against the plan terms. We may refuse or cancel orders that appear fraudulent, with a refund of any payment received for undelivered items."],
      },
    ],
  },
  {
    slug: "privacy",
    title: "Privacy Policy",
    meta: "What information Cheap TopUp Nepal collects when you order — name, WhatsApp number, Player ID, email — and how it is used.",
    group: "Information",
    blurb: "What we collect and why",
    intro: "We collect only what we need to deliver your order and support you afterwards. We do not sell your information.",
    sections: [
      {
        h: "What we collect",
        body: [
          "When you order, we collect your name, WhatsApp number, optional email, the Player ID or email for delivery, and your order details (pack, price, payment method, order code).",
          "Payment itself happens in your eSewa, Khalti, FonePay or IME Pay app — we never see or store your payment password or PIN.",
        ],
      },
      {
        h: "How we use it",
        body: [
          "Your Player ID or email is used only to deliver your top-up or subscription. Your WhatsApp number is used to confirm payment, deliver account details where the plan requires it, and help with support or refunds.",
          "Order records are kept so you can track your order with your order code and so we can resolve any issue with a past order.",
        ],
      },
      {
        h: "What we never do",
        body: [
          "We never ask for your game password, OTP or login details.",
          "We do not sell or rent your personal information to anyone.",
          "Order tracking shows only status, items and total — your name, number and full Player ID are not shown publicly.",
        ],
      },
      {
        h: "Your choices",
        body: ["Message us on WhatsApp at +977 9840661406 if you want us to correct or delete your order information. We will help as long as it does not conflict with keeping records of completed transactions."],
      },
    ],
  },
  {
    slug: "contact",
    title: "Contact Us",
    meta: "Contact Cheap TopUp Nepal on WhatsApp +977 9840661406 for order help, payment questions, delivery status and refunds.",
    group: "Information",
    blurb: "WhatsApp +977 9840661406",
    intro: "The fastest way to reach us is WhatsApp. Send your order code with your message and we can check your order right away.",
    sections: [
      {
        h: "WhatsApp",
        body: ["Message us at +977 9840661406 for order help, payment details, delivery status, wrong-ID corrections and refund requests. Tap the WhatsApp button below to start a chat."],
      },
      {
        h: "Before you message",
        body: [
          "For an existing order, include your order code (it starts with ST-) and, if payment is the issue, your payment screenshot.",
          "For a new order, just place it on the website first — you will see the full preview before paying, and the order is sent to us on WhatsApp.",
          "You can also check your order status any time on the Track Order page, no message needed.",
        ],
      },
    ],
  },
  {
    slug: "about",
    title: "About Cheap TopUp Nepal",
    meta: "Cheap TopUp Nepal — Cheap Gaming Top-Up in Nepal. Game top-ups and premium subscriptions in NPR, paid with eSewa, Khalti, FonePay or IME Pay.",
    group: "Information",
    blurb: "Cheap Gaming Top-Up in Nepal",
    intro: "Cheap TopUp Nepal makes game top-ups and premium subscriptions simple for players in Nepal: clear Rs. prices, an order preview before you pay, and delivery straight to your Player ID.",
    sections: [
      {
        h: "What we sell",
        body: [
          `Game top-ups for ${GAMES.map((g) => g.name).join(", ")}, plus premium subscriptions: ${SUBSCRIPTIONS.map((s) => s.name).join(", ")}.`,
          "Every order needs only your Player ID or email — never your password.",
        ],
      },
      {
        h: "How ordering works",
        steps: orderSteps("Player ID"),
      },
      {
        h: "Payment and delivery",
        body: ["Pay with eSewa, Khalti, FonePay or IME Pay — WhatsApp is only for sending your order and support. Free Fire is usually instant; other games arrive within the time shown on the game page. Track every order with your order code."],
      },
    ],
  },
];

export const GUIDE_PAGES: GuidePage[] = [...gameGuides, ...infoPages];
export const guideBySlug = (slug: string) => GUIDE_PAGES.find((p) => p.slug === slug);

const ICONS: Record<string, typeof BookOpen> = {
  "how-to-find-your-player-id": KeyRound,
  "payment-guide": Wallet,
  "delivery-time": Clock,
  "subscriptions-guide": Crown,
  faq: HelpCircle,
  "refund-policy": RotateCcw,
  terms: FileText,
  privacy: ShieldCheck,
  contact: MessageCircle,
  about: Info,
};
const iconFor = (p: GuidePage) => ICONS[p.slug] ?? (p.gameSlug ? Gamepad2 : BookOpen);

export function GuidesHub({ onBack }: { onBack: () => void }) {
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const matches = GUIDE_PAGES.filter(
    (p) => !q || `${p.title} ${p.blurb}`.toLowerCase().includes(q),
  );
  return (
    <main className="mx-auto max-w-7xl px-3 pb-4 sm:px-4">
      <button type="button" onClick={onBack} className="mt-4 flex items-center gap-1.5 text-sm font-bold text-[var(--dim)]">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Back to store
      </button>
      <h1 className="font-display mt-2.5 flex items-center gap-2 text-2xl font-extrabold tracking-tight text-[var(--ink-deep)] sm:text-3xl">
        <span aria-hidden className="h-6 w-1.5 rounded-full bg-[var(--accent)]" /> Guides &amp; Information
      </h1>
      <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
        How to top up each game, find your Player ID, pay with eSewa, Khalti, FonePay or IME Pay — plus delivery, refunds, terms and contact.
      </p>
      <nav aria-label="Quick help" className="mt-4 flex flex-wrap gap-2">
        {[["how-to-find-your-player-id","Find player ID"],["payment-guide","How to pay"],["subscriptions-guide","Subscription plans"],["contact","Get help"]].map(([slug,title])=>(
          <a key={slug} href={"/guides/"+slug} className="rounded-full border border-[var(--border)] bg-white px-3 py-2 text-sm font-bold hover:bg-[var(--accent-soft)]">{title}</a>
        ))}
      </nav>
      <div className="mt-4 flex max-w-lg items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] py-1.5 pl-1.5 pr-4 transition focus-within:border-[var(--ink)]">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)]">
          <Search className="h-5 w-5 text-[var(--on-accent)]" aria-hidden />
        </span>
        <input type="search" enterKeyHint="search" aria-label="Search guides" value={query}
          onChange={(e) => setQuery(e.target.value)} placeholder="Search guides — Free Fire, refund, eSewa…"
          className="w-full bg-transparent py-2 text-base outline-none placeholder:text-[var(--dim)] [&::-webkit-search-cancel-button]:hidden" />
        {query && <button type="button" aria-label="Clear guide search" onClick={() => setQuery("")}><X className="h-5 w-5 text-[var(--dim)]" aria-hidden /></button>}
      </div>

      {(["Guides", "Information"] as const).map((group) => {
        const pages = matches.filter((p) => p.group === group);
        if (!pages.length) return null;
        return (
          <section key={group} aria-label={group} className="pt-7">
            <h2 className="font-display flex items-center gap-2 text-lg font-extrabold tracking-tight text-[var(--ink-deep)]">
              <span aria-hidden className="h-5 w-1.5 rounded-full bg-[var(--accent)]" /> {group}
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {pages.map((p) => {
                const Icon = iconFor(p);
                return (
                  <a key={p.slug} href={"/guides/" + p.slug} aria-label={p.title}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left shadow-[var(--shadow-soft)] transition hover:border-[var(--ink)] active:scale-[0.99]">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent-soft)]">
                      <Icon className="h-5 w-5 text-[var(--accent-text)]" aria-hidden />
                    </span>
                    <span className="font-display mt-2.5 block text-[15px] font-extrabold leading-snug text-[var(--ink-deep)]">{p.title}</span>
                    <span className="mt-1 block text-[13px] leading-relaxed text-[var(--dim)]">{p.blurb}</span>
                    <span className="mt-2 flex items-center gap-1 text-[13px] font-extrabold text-[var(--accent-text)]">
                      Read guide <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </span>
                  </a>
                );
              })}
            </div>
          </section>
        );
      })}
      {matches.length === 0 && (
        <p className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-8 text-center text-sm text-[var(--dim)]">
          No guide found for “{query.trim()}”. Try Free Fire, payment or refund.
        </p>
      )}
    </main>
  );
}

export function GuidePageView({ slug, onBack, onGuides }: {
  slug: string; onBack: () => void; onGuides: () => void;
}) {
  const page = guideBySlug(slug);

  if (!page) {
    return (
      <main className="mx-auto max-w-3xl px-3 pb-4 sm:px-4">
        <p className="mt-10 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-8 text-center text-sm text-[var(--dim)]">
          This page was not found.
        </p>
        <button type="button" onClick={onGuides} className="font-display mt-4 w-full rounded-lg bg-[var(--accent)] py-3.5 font-extrabold text-[var(--on-accent)]">
          Browse all guides
        </button>
      </main>
    );
  }
  const game = page.gameSlug ? GAMES.find((g) => g.slug === page.gameSlug) : undefined;
  const related = GUIDE_PAGES.filter((p) => p.slug !== page.slug && p.group === page.group).slice(0, 4);
  return (
    <main className="mx-auto max-w-3xl px-3 pb-4 sm:px-4">
      <nav aria-label="Breadcrumb" className="mt-4 flex flex-wrap items-center gap-1.5 text-sm font-bold text-[var(--dim)]">
        <a href="/" onClick={(e) => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); onBack(); } }} className="flex items-center gap-1.5 py-1.5"><ArrowLeft className="h-4 w-4" aria-hidden /> Store</a>
        <span aria-hidden>/</span>
        <a href="/guides" onClick={(e) => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); onGuides(); } }} className="py-1.5">Guides &amp; Information</a>
        <span aria-hidden>/</span>
        <span aria-current="page" className="text-[var(--ink)]">{page.title}</span>
      </nav>

      <article className="mt-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-soft)] sm:p-7">
        {game && (
          <div className="mb-4 flex items-center gap-3">
            <img src={game.image} alt={`${game.name} top up`} width={384} height={384} decoding="async"
              className="h-16 w-16 shrink-0 rounded-2xl object-cover" />
            <div className="min-w-0">
              <p className="text-[13px] font-bold text-[var(--dim)]">{game.publisher} · {game.currency}</p>
              <p className="flex items-center gap-1 text-[13px] font-semibold text-[var(--accent-text)]">
                <Clock className="h-3.5 w-3.5" aria-hidden /> Delivery: {game.delivery}
              </p>
            </div>
          </div>
        )}
        <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-[var(--ink-deep)] sm:text-3xl">{page.title}</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-[var(--dim)]">{page.intro}</p>

        {game && <a href={"/games/"+game.slug} className="mt-4 inline-block rounded-xl bg-[var(--accent)] px-4 py-3 font-bold">View {game.name} packs →</a>}
        {page.sections.length > 1 && <nav aria-label="On this page" className="mt-5 rounded-xl bg-[var(--peach-soft)] p-4">
          <h2 className="font-bold">On this page</h2>
          {page.sections.map((s,i)=><a className="block py-2.5 text-sm font-semibold text-[var(--accent-text)] underline underline-offset-4" key={s.h} href={"#section-"+i}>{s.h}</a>)}
        </nav>}
        {page.sections.map((s,i) => (
          <section id={"section-"+i} style={{scrollMarginTop:100}} key={s.h} aria-label={s.h} className="mt-6">
            <h2 className="font-display text-lg font-extrabold tracking-tight text-[var(--ink-deep)]">{s.h}</h2>
            {s.body?.map((para) => (
              <p key={para.slice(0, 40)} className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">{para}</p>
            ))}
            {s.steps && (
              <ol className="mt-2.5 grid gap-2">
                {s.steps.map((step, i) => (
                  <li key={step.slice(0, 40)} className="flex gap-3 rounded-xl bg-[var(--peach-soft)] px-3.5 py-3 text-sm leading-relaxed text-[var(--text)]">
                    <span className="font-display flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[13px] font-extrabold text-[var(--on-accent)]">{i + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            )}
            {s.table && (
              <div className="mt-2.5 overflow-hidden rounded-xl border border-[var(--border)]">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-[var(--ink)] text-white">
                      {s.table.head.map((h) => <th key={h} scope="col" className="px-3.5 py-2.5 font-bold">{h}</th>)}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {s.table.rows.map((row) => (
                      <tr key={row.join("|")}>
                        {row.map((cell, i) => (
                          <td key={i} className={`px-3.5 py-2.5 align-top ${i === row.length - 1 ? "font-display whitespace-nowrap font-extrabold text-[var(--accent-text)]" : "break-words font-medium"}`}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))}

        {page.faqs && page.faqs.length > 0 && (
          <section aria-label="Frequently asked questions" className="mt-7">
            <h2 className="font-display text-lg font-extrabold tracking-tight text-[var(--ink-deep)]">Frequently asked questions</h2>
            <div className="mt-2.5 divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)]">
              {page.faqs.map((f) => (
                <details key={f.q} className="group px-4">
                  <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 py-3.5 text-sm font-semibold">
                    {f.q}
                    <ArrowRight className="h-4 w-4 shrink-0 text-[var(--dim)] transition group-open:rotate-90" aria-hidden />
                  </summary>
                  <p className="pb-3.5 text-sm leading-relaxed text-[var(--dim)]">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        <div className="mt-7 grid gap-2 sm:grid-cols-2">
          {game ? (
            <a href={"/games/" + game.slug}
              className="font-display rounded-lg bg-[var(--accent)] py-3.5 font-extrabold text-[var(--on-accent)]">
              Top up {game.name} now
            </a>
          ) : (
            <button type="button" onClick={onBack}
              className="font-display rounded-lg bg-[var(--accent)] py-3.5 font-extrabold text-[var(--on-accent)]">
              Browse top-ups
            </button>
          )}
          <a href={waLink(["Namaste Cheap TopUp Nepal! 🙏", "Malaai yo baarema question chha:", "", `📄 Page: ${page.title}`, "Question: ", "", "Dhanyabad!"].join("\n"))} target="_blank" rel="noreferrer"
            className="font-display flex items-center justify-center gap-2 rounded-lg bg-[var(--wa)] py-3.5 font-extrabold text-white">
            <MessageCircle className="h-5 w-5" aria-hidden /> Ask on WhatsApp
          </a>
        </div>
      </article>

      <section aria-label="Related pages" className="pt-7">
        <h2 className="font-display flex items-center gap-2 text-lg font-extrabold tracking-tight text-[var(--ink-deep)]">
          <span aria-hidden className="h-5 w-1.5 rounded-full bg-[var(--accent)]" /> More {page.group.toLowerCase()}
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {related.map((p) => {
            const Icon = iconFor(p);
            return (
              <a key={p.slug} href={"/guides/" + p.slug} aria-label={p.title}
                className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left shadow-[var(--shadow-soft)] transition hover:border-[var(--ink)] active:scale-[0.99]">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)]">
                  <Icon className="h-5 w-5 text-[var(--accent-text)]" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="font-display block text-sm font-extrabold leading-snug text-[var(--ink-deep)]">{p.title}</span>
                  <span className="mt-0.5 block truncate text-[13px] text-[var(--dim)]">{p.blurb}</span>
                </span>
                <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-[var(--dim)]" aria-hidden />
              </a>
            );
          })}
        </div>
        <a href="/guides" onClick={(e) => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); onGuides(); } }} className="mt-4 inline-block py-2.5 text-sm font-extrabold text-[var(--accent-text)]">
          View all guides &amp; information →
        </a>
      </section>

      <section aria-label="Popular top-ups" className="pt-7">
        <h2 className="font-display flex items-center gap-2 text-lg font-extrabold tracking-tight text-[var(--ink-deep)]">
          <span aria-hidden className="h-5 w-1.5 rounded-full bg-[var(--accent)]" /> Popular top-ups in Nepal
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {GAMES.filter((g) => g.popular || g.slug === "tiktok-coins").map((g) => (
            <a key={g.slug} href={"/games/" + g.slug} className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-bold text-[var(--ink)] shadow-[var(--shadow-soft)] transition hover:border-[var(--ink)]">
              {g.name} {g.currency} top up
            </a>
          ))}
          {SUBSCRIPTIONS.map((sub) => (
            <a key={sub.slug} href={"/subscriptions/" + sub.slug} className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-bold text-[var(--ink)] shadow-[var(--shadow-soft)] transition hover:border-[var(--ink)]">
              {sub.name} price
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
