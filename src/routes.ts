import { GAMES, PACKS, SUBSCRIPTIONS, rs } from "./catalog";
import { GUIDE_PAGES } from "./guides";

export const origin = "https://cheap-topup-nepal.vercel.app";
export type View = { kind: "home" | "checkout" | "track" | "admin" | "guides" }
  | { kind: "game"; slug: string; pack?: string }
  | { kind: "sub"; slug: string }
  | { kind: "page"; slug: string };
export type Route = {
  path: string; view: View; title: string; description: string;
  image: string; priority: string; changefreq: string;
};

const PAY = "Pay with eSewa, Khalti, FonePay or IME Pay";
const gameFrom = (slug: string) => Math.min(...PACKS.filter((p) => p.game === slug).map((p) => p.price));
const subFrom = (slug: string) =>
  Math.min(...(SUBSCRIPTIONS.find((s) => s.slug === slug)?.plans.map((p) => p.price) ?? [0]));

// Search-intent phrases people in Nepal actually type, per game.
const GAME_SEO: Record<string, { phrase: string; image: string }> = {
  "free-fire": { phrase: "Free Fire Diamond Top Up in Nepal", image: "free-fire" },
  "pubg-mobile": { phrase: "PUBG Mobile UC Top Up in Nepal", image: "pubg-mobile" },
  "mobile-legends": { phrase: "Mobile Legends Diamond Top Up in Nepal (MLBB)", image: "mobile-legends" },
  "roblox": { phrase: "Roblox Robux Top Up in Nepal", image: "roblox" },
  "blood-strike": { phrase: "Blood Strike Gold Top Up in Nepal", image: "game-blood-strike" },
  "wuthering-waves": { phrase: "Wuthering Waves Lunites Top Up in Nepal", image: "game-wuthering-waves" },
  "where-winds-meet": { phrase: "Where Winds Meet Echo Beads Top Up in Nepal", image: "game-where-winds-meet" },
  "mobile-legends-global": { phrase: "Mobile Legends Global Diamond Top Up in Nepal", image: "game-mobile-legends-global" },
  "pubg-china": { phrase: "PUBG UC Top Up in Nepal", image: "game-pubg-china" },
  "tiktok-coins": { phrase: "TikTok Coins Top Up in Nepal", image: "game-tiktok-coins" },
};

export const SUB_SEO: Record<string, { phrase: string; image: string; intro: string; faqs: { q: string; a: string }[] }> = {
  "netflix": {
    phrase: "Netflix Subscription Price in Nepal", image: "kanxo-sub-netflix",
    intro: "Watch Netflix in Nepal without an international card. Choose a shared profile, a private profile on 1 screen, or a full account with 5 profiles — account details are delivered on WhatsApp after payment.",
    faqs: [
      { q: "How much is Netflix in Nepal on Cheap TopUp Nepal?", a: "Plans start from Rs. 299 for a shared profile for 1 month. A private profile (1 screen) is Rs. 450 and a full account with 5 profiles is Rs. 1,550 for 1 month." },
      { q: "How do I receive my Netflix account?", a: "After you send your order on WhatsApp and payment is confirmed, your Netflix account/profile details are sent to you on WhatsApp. No password of yours is ever needed." },
      { q: "How can I pay for Netflix in Nepal?", a: "eSewa, Khalti, FonePay or IME Pay. You see the full order preview first, then get payment details on WhatsApp." },
    ],
  },
  "capcut-pro": {
    phrase: "CapCut Pro Price in Nepal", image: "kanxo-sub-capcut",
    intro: "Get CapCut Pro in Nepal for 1 month — activated on your own email, or a ready pre-activated account if you want to start editing right away.",
    faqs: [
      { q: "How much is CapCut Pro in Nepal?", a: "CapCut Pro starts from Rs. 399 for 1 month with a pre-activated account, or Rs. 499 for 1 month activated on your own email." },
      { q: "Own email or pre-activated account — which should I choose?", a: "Choose own email if you want CapCut Pro on your existing account and projects. Choose the pre-activated account for the lowest price and fastest start." },
      { q: "How can I pay for CapCut Pro in Nepal?", a: "eSewa, Khalti, FonePay or IME Pay. Check the order preview first, then send your order on WhatsApp for payment details." },
    ],
  },
  "spotify-premium": {
    phrase: "Spotify Premium Price in Nepal", image: "kanxo-sub-spotify-green",
    intro: "Enjoy Spotify Premium in Nepal with a pre-activated account delivered on WhatsApp — ad-free music, offline downloads and high-quality audio without an international card.",
    faqs: [
      { q: "How much is Spotify Premium in Nepal?", a: "The 1-month pre-activated plan is listed on this page in Rs. (check the current price above — offers change), and a 3-month plan with 1-month warranty is Rs. 399." },
      { q: "How do I receive Spotify Premium?", a: "Your pre-activated Spotify Premium account details are sent on WhatsApp after payment is confirmed." },
      { q: "How can I pay for Spotify Premium in Nepal?", a: "eSewa, Khalti, FonePay or IME Pay. You see the full order preview before paying." },
    ],
  },
  "prime-video": {
    phrase: "Amazon Prime Video Price in Nepal", image: "sub-prime-video",
    intro: "Watch Amazon Prime Video in Nepal from Rs. 99 a month. Pick your duration and warranty — delivery is on WhatsApp after payment.",
    faqs: [
      { q: "How much is Amazon Prime Video in Nepal?", a: "Prime Video starts from Rs. 99 for 1 month. Plans with full warranty, 6-month duration and full account options are listed on this page." },
      { q: "How do I receive Prime Video?", a: "Account details are delivered on WhatsApp after payment is confirmed. Your own password is never needed." },
      { q: "How can I pay for Prime Video in Nepal?", a: "eSewa, Khalti, FonePay or IME Pay, after checking your order preview." },
    ],
  },
  "youtube-premium": {
    phrase: "YouTube Premium Price in Nepal", image: "kanxo-sub-youtube",
    intro: "Get YouTube Premium in Nepal — ad-free videos, background play and YouTube Music. Join a family group on your own email, or take a full account and add up to 4 members.",
    faqs: [
      { q: "How much is YouTube Premium in Nepal?", a: "YouTube Premium starts from Rs. 150 for 1 month in a family group on your own email. A full account where you can add 4 members is Rs. 499 for 1 month." },
      { q: "Do you need my Google password?", a: "No, never. For the family-group plan we only need your email address to send the invitation." },
      { q: "How can I pay for YouTube Premium in Nepal?", a: "eSewa, Khalti, FonePay or IME Pay. Check the order preview, then send your order on WhatsApp." },
    ],
  },
  "canva-pro": {
    phrase: "Canva Pro Price in Nepal", image: "kanxo-sub-canva",
    intro: "Get Canva Pro in Nepal activated on your own email — premium templates, background remover, brand kit and AI tools for design, study and business.",
    faqs: [
      { q: "How much is Canva Pro in Nepal?", a: "Canva Pro starts from Rs. 299 on Cheap TopUp Nepal. Individual, AI and Business plans with their durations are listed on this page." },
      { q: "How is Canva Pro activated?", a: "Canva Pro is activated on your email — enter the email you use for Canva when ordering. Your password is never needed." },
      { q: "How can I pay for Canva Pro in Nepal?", a: "eSewa, Khalti, FonePay or IME Pay, after checking your order preview." },
    ],
  },
};

export const routes: Route[] = [
  { path: "/", view: { kind: "home" }, image: "free-fire", priority: "1.0", changefreq: "daily",
    title: "Game Top Up Nepal – Free Fire Diamonds, PUBG UC, TikTok Coins & Netflix | Cheap TopUp Nepal",
    description: `Cheap TopUp Nepal: Free Fire diamonds from ${rs(gameFrom("free-fire"))}, PUBG UC, Mobile Legends diamonds, TikTok Coins, Netflix from ${rs(subFrom("netflix"))} and Spotify Premium. ${PAY}. Order preview before payment, no password ever.` },
  { path: "/guides", view: { kind: "guides" }, image: "free-fire", priority: "0.7", changefreq: "weekly",
    title: "Game Top-Up Guides Nepal – Player ID, Payment & Delivery | Cheap TopUp Nepal",
    description: "How to top up Free Fire, PUBG, Mobile Legends and TikTok Coins in Nepal: find your Player ID, compare pack prices in Rs., pay with eSewa, Khalti, FonePay or IME Pay." },
  ...GAMES.filter((g) => !g.comingSoon).map((g) => {
    const seo = GAME_SEO[g.slug] ?? { phrase: `${g.name} ${g.currency} Top-Up in Nepal`, image: g.slug };
    const from = gameFrom(g.slug);
    return {
      path: "/games/" + g.slug, view: { kind: "game" as const, slug: g.slug },
      image: seo.image, priority: g.popular ? "0.9" : "0.8", changefreq: "weekly",
      title: `${seo.phrase} – From ${rs(from)} | Cheap TopUp Nepal`,
      description: `${g.description} Prices from ${rs(from)} in Nepal, delivery ${g.delivery.toLowerCase()} to your ${g.idLabel} — no password needed. ${PAY}.`,
    };
  }),
  ...SUBSCRIPTIONS.map((s) => {
    const seo = SUB_SEO[s.slug];
    const from = subFrom(s.slug);
    return {
      path: "/subscriptions/" + s.slug, view: { kind: "sub" as const, slug: s.slug },
      image: seo?.image ?? s.slug, priority: "0.9", changefreq: "weekly",
      title: `${seo?.phrase ?? s.name + " Price in Nepal"} – From ${rs(from)} | Cheap TopUp Nepal`,
      description: `${s.name} in Nepal from ${rs(from)}. ${s.note}. ${PAY} — order preview before payment, delivery via WhatsApp.`,
    };
  }),
  ...GUIDE_PAGES.map((p) => ({
    path: "/guides/" + p.slug, view: { kind: "page" as const, slug: p.slug },
    image: p.gameSlug ? (GAME_SEO[p.gameSlug]?.image ?? "free-fire") : "free-fire",
    priority: p.gameSlug ? "0.7" : "0.5", changefreq: "monthly",
    title: p.gameSlug
      ? `${p.title} – Prices, Payment & Delivery | Cheap TopUp Nepal`
      : `${p.title} | Cheap TopUp Nepal`,
    description: p.meta,
  })),
];

export const routeFor = (view: View) => routes.find((r) => r.view.kind === view.kind &&
  (!("slug" in view) || ("slug" in r.view && r.view.slug === view.slug)));
export const pathFor = (view: View): string =>
  routeFor(view)?.path ??
  (view.kind === "checkout" ? "/checkout" : view.kind === "track" ? "/track" : view.kind === "admin" ? "/admin" : "/");
export const viewAt = (path: string): View => {
  const clean = path.replace(/\/$/, "") || "/";
  if (clean === "/checkout") return { kind: "checkout" };
  if (clean === "/track") return { kind: "track" };
  if (clean === "/admin") return { kind: "admin" };
  return routes.find((r) => r.path === clean)?.view ?? { kind: "home" };
};

const org = {
  "@type": "Organization", name: "Cheap TopUp Nepal", url: origin + "/",
  logo: origin + "/favicon.svg",
  contactPoint: { "@type": "ContactPoint", telephone: "+977-9840661406", contactType: "customer support", areaServed: "NP", availableLanguage: ["en", "ne"] },
};
const breadcrumb = (items: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({
    "@type": "ListItem", position: i + 1, name, item: origin + path,
  })),
});
const faqPage = (faqs: { q: string; a: string }[]) => ({
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

// Honest structured data only: real catalog prices, real visible FAQs.
// No ratings, reviews or sold counts anywhere.
export function jsonLd(route: Route, imageUrl: string): object[] {
  const url = origin + route.path;
  const out: object[] = [];
  if (route.path === "/") {
    out.push({ "@context": "https://schema.org", "@type": "WebSite", name: "Cheap TopUp Nepal", url, inLanguage: "en-NP", publisher: org });
    out.push({ "@context": "https://schema.org", ...org });
    out.push({
      "@context": "https://schema.org", "@type": "ItemList", name: "Game top-ups and subscriptions in Nepal",
      itemListElement: routes.filter((r) => r.view.kind === "game" || r.view.kind === "sub")
        .map((r, i) => ({ "@type": "ListItem", position: i + 1, name: r.title.split(" – ")[0], url: origin + r.path })),
    });
    return out;
  }
  if (route.view.kind === "game") {
    const g = GAMES.find((x) => x.slug === (route.view as { slug: string }).slug);
    if (g) {
      const packs = PACKS.filter((p) => p.game === g.slug);
      const prices = packs.map((p) => p.price);
      out.push({
        "@context": "https://schema.org", "@type": "Product",
        name: `${g.name} ${g.currency} Top-Up in Nepal`, description: route.description,
        image: imageUrl, brand: { "@type": "Brand", name: g.publisher }, category: "Game top-up",
        offers: {
          "@type": "AggregateOffer", priceCurrency: "NPR",
          lowPrice: Math.min(...prices), highPrice: Math.max(...prices), offerCount: packs.length,
          availability: "https://schema.org/InStock", url,
          offers: packs.map((p) => ({ "@type": "Offer", name: `${g.name} ${p.name}`, price: p.price, priceCurrency: "NPR", availability: "https://schema.org/InStock", url })),
        },
      });
      const guide = GUIDE_PAGES.find((p) => p.gameSlug === g.slug);
      if (guide?.faqs?.length) out.push({ "@context": "https://schema.org", ...faqPage(guide.faqs) });
      out.push({ "@context": "https://schema.org", ...breadcrumb([["Home", "/"], [g.name, route.path]]) });
    }
    return out;
  }
  if (route.view.kind === "sub") {
    const s = SUBSCRIPTIONS.find((x) => x.slug === (route.view as { slug: string }).slug);
    if (s) {
      const prices = s.plans.map((p) => p.price);
      out.push({
        "@context": "https://schema.org", "@type": "Product",
        name: `${s.name} in Nepal`, description: route.description,
        image: imageUrl, brand: { "@type": "Brand", name: s.brand }, category: "Subscription",
        offers: {
          "@type": "AggregateOffer", priceCurrency: "NPR",
          lowPrice: Math.min(...prices), highPrice: Math.max(...prices), offerCount: s.plans.length,
          availability: s.soldOut ? "https://schema.org/OutOfStock" : "https://schema.org/InStock", url,
          offers: s.plans.map((p) => ({ "@type": "Offer", name: `${s.name} – ${p.label}`, price: p.price, priceCurrency: "NPR", availability: s.soldOut ? "https://schema.org/OutOfStock" : "https://schema.org/InStock", url })),
        },
      });
      const faqs = SUB_SEO[s.slug]?.faqs;
      if (faqs?.length) out.push({ "@context": "https://schema.org", ...faqPage(faqs) });
      out.push({ "@context": "https://schema.org", ...breadcrumb([["Home", "/"], [s.name, route.path]]) });
    }
    return out;
  }
  if (route.view.kind === "page") {
    const p = GUIDE_PAGES.find((x) => x.slug === (route.view as { slug: string }).slug);
    if (p?.faqs?.length) out.push({ "@context": "https://schema.org", ...faqPage(p.faqs) });
    out.push({ "@context": "https://schema.org", ...breadcrumb([["Home", "/"], ["Guides", "/guides"], [p?.title ?? "Guide", route.path]]) });
    return out;
  }
  out.push({ "@context": "https://schema.org", ...breadcrumb([["Home", "/"], ["Guides", "/guides"]]) });
  return out;
}
