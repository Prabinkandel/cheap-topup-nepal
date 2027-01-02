import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft, BadgeCheck, Check, ChevronDown, Clock, Coins, Copy, Crown, Flame, Gem,
  Gift, Heart, HelpCircle, Home as HomeIcon, LayoutGrid, Minus, Monitor, PackageSearch,
  Plus, Search, ShieldCheck, ShoppingCart, Smartphone, Ticket, Trash2, Wallet, X, Zap,
} from "lucide-react";
import { api, type ApiResponse } from "./api";
import { GAMES, PACKS, SUBSCRIPTIONS, offerEnd, spotifyOffer, WHATSAPP_NUMBER, rs, type Game, type Pack, type Subscription } from "./catalog";
import { GUIDE_PAGES, GuidePageView, GuidesHub, guideBySlug } from "./guides";
import payEsewa from "./assets/pay-esewa-logo-v3.webp";
import payKhalti from "./assets/pay-khalti.webp";
import payFonepay from "./assets/pay-fonepay.webp";
import payImepay from "./assets/pay-imepay.webp";
import payWhatsapp from "./assets/pay-whatsapp.webp";
import logoMark from "./assets/logo.svg";
import tabFfDiamond from "./assets/tab-ff-diamond.webp";
import tabFfMembership from "./assets/tab-ff-membership.webp";
import tabFfLevelup from "./assets/tab-ff-levelup.webp";
import tabPubgUc from "./assets/tab-pubg-uc.webp";
import tabMlDiamond from "./assets/tab-ml-diamond.webp";

const FIELDS = { placeOrder: { customerName: { name: "customerName", maxLength: 80 }, customerWhatsapp: { name: "customerWhatsapp", maxLength: 20 }, customerEmail: { name: "customerEmail", maxLength: 120 } }, trackOrder: { code: { name: "code", maxLength: 20 } } };

interface CartItem {
  key: string; title: string; pack: string; price: number; qty: number;
  idLabel: string; idValue: string; zoneLabel: string; zoneValue: string;
  inGameName: string; image: string;
}
import { origin, pathFor, routeFor, viewAt, SUB_SEO, type View } from "./routes";

const PAYMENTS = [
  { id: "esewa", name: "eSewa", logo: payEsewa },
  { id: "khalti", name: "Khalti", logo: payKhalti },
  { id: "fonepay", name: "FonePay", logo: payFonepay },
  { id: "imepay", name: "IME Pay", logo: payImepay },
] as const;
function PaymentLogo({ pay, className = "h-6" }: { pay: (typeof PAYMENTS)[number]; className?: string }) {
  return <img src={pay.logo} alt={`${pay.name} logo`} width={240} height={80} decoding="async" loading="lazy" className={`${className} w-auto max-w-full shrink-0 object-contain`} />;
}
function WhatsAppLogo({ className = "h-5 w-5" }: { className?: string }) {
  return <img src={payWhatsapp} alt="" width={64} height={64} decoding="async" className={`${className} shrink-0 rounded-[22%] object-cover`} />;
}
type PaymentId = (typeof PAYMENTS)[number]["id"];
const paymentName = (id: string) => PAYMENTS.find((p) => p.id === id)?.name ?? (id === "whatsapp" ? "WhatsApp (old order)" : id);
const STATUS_LABEL: Record<string, string> = {
  pending: "Pending — waiting for payment", payment_received: "Payment received",
  processing: "Processing top-up", completed: "Completed", cancelled: "Cancelled",
};
const waLink = (text: string) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
// Clean WhatsApp auto-text templates — every prefilled message uses these so
// help, order and support messages always arrive neat and readable.
const WA_HELP = ["Namaste Cheap TopUp Nepal! 🙏", "Malaai help chahiyo.", "", "Product: ", "Question: ", "", "Dhanyabad!"].join("\n");
const WA_HELP_CHOOSING = ["Namaste Cheap TopUp Nepal! 🙏", "Kun pack kinne bhanera help chahiyo.", "", "Game / Product: ", "Budget: Rs. ", "", "Dhanyabad!"].join("\n");
const packsFor = (slug: string): Pack[] => PACKS.filter((p) => p.game === slug).sort((a, b) => a.sort - b.sort);
const fromPrice = (slug: string): number | null => {
  const ps = packsFor(slug);
  return ps.length ? Math.min(...ps.map((p) => p.price)) : null;
};
function LogoMark({ size = "h-11 w-11" }: { size?: string }) {
  return <img src={logoMark} alt="" width={64} height={64} decoding="async" className={`${size} shrink-0 rounded-[22%]`} />;
}
// Clear payment strip for order popups: real eSewa / Khalti / FonePay / IME Pay
// logos with names. WhatsApp is never shown as a payment method.
function PaymentStrip({ label = "We accept" }: { label?: string }) {
  return (
    <div>
      <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--dim)]">{label}</p>
      <div className="mt-1.5 grid grid-cols-4 gap-1.5" aria-label="Payment methods accepted: eSewa, Khalti, FonePay, IME Pay">
        {PAYMENTS.map((pay) => (
          <span key={pay.id} className="flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg border border-[var(--border)] bg-white px-1 py-1.5">
            <PaymentLogo pay={pay} className={pay.id === "imepay" || pay.id === "khalti" || pay.id === "esewa" ? "h-6" : "h-5"} />
            <span className="text-[10px] font-extrabold leading-none text-[var(--ink)]">{pay.name}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
const ALIASES: Record<string, string> = {
  "free-fire": "ff diamond diamonds garena weekly monthly membership",
  "pubg-mobile": "pubg uc royale pass prime bgmi",
  "mobile-legends": "ml mlbb diamond diamonds moonton weekly twilight",
  "roblox": "robux",
  "blood-strike": "bs gold strike pass",
  "wuthering-waves": "wuwa lunites lunite",
  "where-winds-meet": "wwm echo beads battle pass",
  "mobile-legends-global": "ml mlbb global diamond diamonds",
  "pubg-china": "pubg uc",
  "tiktok-coins": "tiktok coins gift live",
};
const GRID = "grid grid-cols-2 gap-2.5 min-[360px]:grid-cols-3 sm:grid-cols-4 sm:gap-3 lg:grid-cols-4 xl:grid-cols-6";
const INPUT = "mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base outline-none transition focus:border-[var(--ink)] focus:bg-[var(--surface)]";
// Repeat-buying convenience: cart, contact details and Player IDs stay on the
// customer's own device only (localStorage), never sent anywhere extra.
const loadJSON = <T,>(key: string, fallback: T): T => {
  try { const v = window.localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
};
const saveJSON = (key: string, value: unknown) => {
  try { window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ }
};

function refreshCart(items: CartItem[]): CartItem[] {
  return items.flatMap(item => {
    if (!item.key.startsWith("sub:")) return [item];
    const sub = SUBSCRIPTIONS.find(s => item.key.startsWith("sub:" + s.name + "|"));
    const plan = sub?.plans.find(p => item.key === "sub:" + sub.name + "|" + p.label);
    return sub && plan ? [{ ...item, price: plan.price, image: sub.image }] : [];
  });
}
export function App({ initialView }: { initialView?: View }) {
  const [view, setView] = useState<View>(() => initialView ?? viewAt(location.pathname));
  const [cart, setCart] = useState<CartItem[]>(() =>
    refreshCart(loadJSON<CartItem[]>("st-cart-v1", [])
      .filter((i) => i && i.key && i.title && i.price > 0))
      .map((i) => ({ ...i, image: GAMES.find((g) => g.name === i.title)?.image ?? SUBSCRIPTIONS.find((x) => x.name === i.title)?.image ?? i.image })));
  useEffect(() => {
    if (!spotifyOffer()) return;
    const expire = () => { if (!spotifyOffer()) setCart(refreshCart); };
    const timer = window.setTimeout(expire, offerEnd - Date.now() + 50);
    window.addEventListener("focus", expire);
    return () => { window.clearTimeout(timer); window.removeEventListener("focus", expire); };
  }, []);
  useEffect(() => saveJSON("st-cart-v1", cart), [cart]);
  const [recent, setRecent] = useState<string[]>(() => loadJSON<string[]>("st-recent-v1", []));
  const [favorites, setFavorites] = useState<string[]>(() => loadJSON<string[]>("ct-favorites-v1", []));
  const toggleFav = (slug: string) =>
    setFavorites((prev) => { const next = prev.includes(slug) ? prev.filter((x) => x !== slug) : [slug, ...prev]; saveJSON("ct-favorites-v1", next); return next; });
  const [cartOpen, setCartOpen] = useState(false);
  const [subSheet, setSubSheet] = useState<Subscription | null>(null);
  const [toast, setToast] = useState("");
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const showToast = (msg: string) => { setToast(msg); window.setTimeout(() => setToast(""), 2600); };
  const addToCart = (item: CartItem, silent = false) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.key === item.key && i.idValue === item.idValue && i.zoneValue === item.zoneValue);
      if (idx >= 0) {
        const next = [...prev]; const ex = next[idx];
        if (ex) next[idx] = { ...ex, qty: Math.min(20, ex.qty + item.qty) };
        return next;
      }
      return [...prev, item];
    });
    if (!silent) showToast(`Added: ${item.title} — ${item.pack}`);
  };
  const setQtyAt = (i: number, qty: number) =>
    setCart((prev) => (qty <= 0 ? prev.filter((_, j) => j !== i) : prev.map((it, j) => (j === i ? { ...it, qty: Math.min(20, qty) } : it))));
  const go = (v: View) => {
    const path = pathFor(v);
    if (path !== location.pathname || v.kind !== view.kind) history.pushState(v, "", path);
    setView(v);
    window.scrollTo({ top: 0 });
  };
  const goHome = () => go({kind: "home"});
  useEffect(() => {
    const back = (e: PopStateEvent) => {
      setSubSheet(null);
      setCartOpen(false);
      setView(e.state?.kind ? e.state : viewAt(location.pathname));
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);
  useEffect(() => {
    const route = routeFor(view);
    const title = route?.title ?? "Cheap TopUp Nepal";
    const description = route?.description ?? "";
    const url = origin + (route?.path ?? "/");
    document.title = title;
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", url);
    for (const [key,value] of Object.entries({description, "og:title":title, "og:description":description, "og:url":url})) {
      document.querySelector(`meta[name="${key}"],meta[property="${key}"]`)?.setAttribute("content", value);
    }
  }, [view]);
  const openGame = (slug: string, pack?: string) => {
    setRecent((prev) => { const next = [slug, ...prev.filter((x) => x !== slug)].slice(0, 6); saveJSON("st-recent-v1", next); return next; });
    go({ kind: "game", slug, pack });
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setCartOpen(false); setSubSheet(null); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    document.body.style.overflow = cartOpen || subSheet ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [cartOpen, subSheet]);

  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--bg)] text-[var(--text)]">
      <header className="sticky top-0 z-40 bg-[var(--bg)]/90 pt-safe backdrop-blur">
        <div className="mx-auto flex h-[60px] max-w-7xl items-center gap-2 px-3 sm:h-16 sm:gap-3 sm:px-4">
          <button type="button" onClick={goHome} className="flex min-w-0 items-center gap-2 text-left" aria-label="Cheap TopUp Nepal home">
            <LogoMark size="h-10 w-10 sm:h-11 sm:w-11" />
            <span className="min-w-0 leading-tight">
              <span className="font-display block truncate text-[14px] font-extrabold tracking-tight min-[360px]:text-[15px] sm:text-lg">
                Cheap TopUp <span className="text-[var(--accent-text)]">Nepal</span>
              </span>
              <span className="block truncate text-[9px] font-bold uppercase tracking-[0.18em] text-[var(--dim)] sm:text-[10px]">Cheap Gaming Top-Up</span>
            </span>
          </button>
          <nav aria-label="Main" className="mx-auto hidden items-center gap-1 lg:flex">
            {([["Home", "/", () => goHome(), view.kind === "home"], ["Guides", "/guides", () => go({ kind: "guides" }), view.kind === "guides" || view.kind === "page"], ["Track order", "/track", () => go({ kind: "track" }), view.kind === "track"]] as const).map(([label, href, fn, active]) => (
              <a key={label} href={href} onClick={(e) => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); fn(); } }} aria-current={active ? "page" : undefined}
                className={`rounded-lg px-3.5 py-2.5 text-sm font-semibold transition ${active ? "bg-[var(--ink)] text-white" : "text-[var(--dim)] hover:text-[var(--ink)]"}`}>
                {label}
              </a>
            ))}
            <a href={waLink(WA_HELP)} target="_blank" rel="noreferrer"
              className="flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold text-[var(--dim)] transition hover:text-[var(--text)]"><WhatsAppLogo className="h-5 w-5" /> WhatsApp</a>
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-0">
            <button type="button" onClick={() => go({ kind: "track" })}
              className="hidden items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-2 text-sm font-semibold sm:flex lg:hidden">
              <PackageSearch className="h-4 w-4" aria-hidden /> Track
            </button>
            <a href={waLink(WA_HELP)} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"
              className="flex h-10 w-10 items-center justify-center transition active:scale-95">
              <WhatsAppLogo className="h-10 w-10" />
            </a>
            <button type="button" onClick={() => setCartOpen(true)} aria-label={`Open cart, ${cartCount} items`}
              className="relative flex h-10 items-center gap-2 rounded-lg bg-[var(--accent)] px-3 font-bold text-[var(--on-accent)] transition active:scale-95 sm:px-3.5">
              <ShoppingCart className="h-5 w-5" aria-hidden />
              <span className="hidden text-sm sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--danger)] px-1 text-[11px] font-bold text-white">{cartCount}</span>
              )}
            </button>
          </div>
        </div>
      </header>

      {view.kind === "home" && <Home recent={recent} favorites={favorites} onToggleFav={toggleFav} onGame={openGame} onSub={(slug) => go({ kind: "sub", slug })} onGuide={(slug) => go({ kind: "page", slug })} onGuides={() => go({ kind: "guides" })} />}
      {view.kind === "game" && (
        <GamePage key={`${view.slug}-${view.pack ?? ""}`} slug={view.slug} initialPack={view.pack}
          isFav={favorites.includes(view.slug)} onToggleFav={() => toggleFav(view.slug)}
          onBack={goHome} onGame={openGame} onAdd={addToCart}
          onBuyNow={(item) => { addToCart(item, true); go({ kind: "checkout" }); }}
          onOpenCart={() => setCartOpen(true)} />
      )}
      {view.kind === "sub" && (
        <SubPage key={view.slug} slug={view.slug} onBack={goHome}
          onSub={(slug) => go({ kind: "sub", slug })} onGame={openGame}
          onAdd={(item) => { addToCart(item); setCartOpen(true); }}
          onBuyNow={(item) => { addToCart(item, true); go({ kind: "checkout" }); }} />
      )}
      {view.kind === "checkout" && (
        <Checkout cart={cart} total={cartTotal} onBack={goHome} onPlaced={() => setCart([])}
          onTrack={() => go({ kind: "track" })} onQty={setQtyAt}
          onRemove={(i) => setCart((p) => p.filter((_, j) => j !== i))} />
      )}
      {view.kind === "track" && <TrackPage onBack={goHome} />}
      {view.kind === "admin" && <AdminPage onBack={goHome} />}
      {view.kind === "guides" && <GuidesHub onBack={goHome} />}
      {view.kind === "page" && (
        <GuidePageView key={view.slug} slug={view.slug} onBack={goHome} onGuides={() => go({ kind: "guides" })} />
      )}

      <footer className="mt-10 border-t border-[var(--border)] bg-white text-[var(--text)]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 pb-10 pt-9 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <LogoMark size="h-11 w-11" />
              <p className="leading-tight">
                <span className="font-display block text-lg font-extrabold tracking-tight text-[var(--ink-deep)]">Cheap TopUp <span className="text-[var(--accent-text)]">Nepal</span></span>
                <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--dim)]">Cheap Gaming Top-Up</span>
              </p>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[var(--dim)]">Game top-ups and subscriptions delivered to your Player ID or email. Pay with eSewa, Khalti, FonePay or IME Pay — all prices in Nepali Rupees.</p>
            <div className="mt-3.5 flex flex-wrap gap-2">
              <a href={waLink(WA_HELP)} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-sm font-extrabold text-[var(--on-accent)]"><WhatsAppLogo className="h-5 w-5" /> WhatsApp: +977 9840661406</a>
              <button type="button" onClick={() => go({ kind: "track" })} className="rounded-lg border border-[var(--border)] px-3.5 py-2 text-sm font-semibold text-[var(--ink)]">Track order</button>
              <button type="button" onClick={() => go({ kind: "admin" })} className="rounded-lg border border-[var(--border)] px-3.5 py-2 text-sm font-semibold text-[var(--dim)]">Admin</button>
            </div>
            <p className="mt-5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[var(--dim)]">We accept</p>
            <div className="mt-2 flex flex-wrap items-center gap-2" aria-label="Payment methods accepted">
              {PAYMENTS.map((pay) => (
                <span key={pay.id} className="flex h-10 items-center rounded-lg border border-[var(--border)] bg-white px-3"><PaymentLogo pay={pay} className={pay.id === "khalti" || pay.id === "imepay" ? "h-7" : "h-6"} /></span>
              ))}
            </div>
            <p className="mt-4 flex items-start gap-1.5 text-xs leading-relaxed text-[var(--dim)]"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]" aria-hidden /> We only use official ID-based top-up channels. We never ask for your password or login details.</p>
          </div>
          <nav aria-label="Footer Popular top-ups">
            <p className="font-display flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-[var(--ink-deep)]"><span aria-hidden className="h-4 w-1 rounded-full bg-[var(--accent)]" />Popular top-ups</p>
            <ul className="mt-3 grid gap-1">
              {GAMES.filter((g) => g.popular || g.slug === "tiktok-coins").map((g) => (
                <li key={g.slug}><a href={"/games/" + g.slug} className="block py-2 text-[13px] font-medium text-[var(--dim)] transition hover:text-[var(--ink-deep)]">{g.name} {g.currency} top up</a></li>
              ))}
              {SUBSCRIPTIONS.slice(0, 4).map((sub) => (
                <li key={sub.slug}><a href={"/subscriptions/" + sub.slug} className="block py-2 text-[13px] font-medium text-[var(--dim)] transition hover:text-[var(--ink-deep)]">{sub.name} price in Nepal</a></li>
              ))}
            </ul>
          </nav>
          {(["Guides", "Information"] as const).map((group) => (
            <nav key={group} aria-label={`Footer ${group}`}>
              <p className="font-display flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-[var(--ink-deep)]"><span aria-hidden className="h-4 w-1 rounded-full bg-[var(--accent)]" />{group}</p>
              <ul className="mt-3 grid gap-1">
                {GUIDE_PAGES.filter((pg) => pg.group === group).slice(0, group === "Guides" ? 6 : 10).map((pg) => (
                  <li key={pg.slug}>
                    <a href={"/guides/"+pg.slug}
                      className="block py-2 text-left text-[13px] font-medium text-[var(--dim)] transition hover:text-[var(--ink-deep)]">{pg.title}</a>
                  </li>
                ))}
                {group === "Guides" && (
                  <li><a href="/guides" className="block py-2 text-left text-[13px] font-extrabold text-[var(--accent-text)]">All guides →</a></li>
                )}
              </ul>
            </nav>
          ))}
        </div>
        <div className="bg-[#f1ece2] pb-24 pt-3.5 sm:pb-3.5">
          <p className="mx-auto max-w-7xl px-4 text-xs font-semibold text-[var(--dim)]">© 2026 Cheap TopUp Nepal</p>
        </div>
      </footer>

      {cartCount > 0 && view.kind !== "checkout" && view.kind !== "game" && !cartOpen && (
        <div className="fixed inset-x-0 bottom-[76px] z-40 sm:bottom-0 sm:pb-safe">
          <div className="mx-auto max-w-7xl px-3 pb-2.5 sm:px-4 sm:pb-3">
            <button type="button" onClick={() => setCartOpen(true)}
              aria-label={`View cart, ${cartCount} items, total ${rs(cartTotal)}`}
              className="font-display flex w-full items-center justify-between rounded-xl bg-[var(--ink)] px-5 py-3.5 font-extrabold text-white shadow-[var(--shadow-lift)]">
              <span className="truncate">{cartCount} item{cartCount > 1 ? "s" : ""} in cart</span>
              <span className="shrink-0">{rs(cartTotal)} · Checkout →</span>
            </button>
          </div>
        </div>
      )}

      <nav aria-label="Store" className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--surface)] pb-safe sm:hidden">
        <div className="grid h-16 grid-cols-5">
          {([
            { label: "Home", icon: HomeIcon, active: view.kind === "home", fn: goHome },
            { label: "Search", icon: Search, active: false, fn: () => { goHome(); window.setTimeout(() => document.getElementById("site-search")?.focus(), 60); } },
            { label: "Track", icon: PackageSearch, active: view.kind === "track", fn: () => go({ kind: "track" }) },
          ] as const).map((n) => (
            <button key={n.label} type="button" onClick={n.fn} aria-label={n.label === "Track" ? "Track order" : n.label} aria-current={n.active ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 border-t-2 text-[10px] font-bold ${n.active ? "border-[var(--accent)] text-[var(--ink)]" : "border-transparent text-[var(--dim)]"}`}>
              <n.icon className="h-5 w-5" aria-hidden /> {n.label}
            </button>
          ))}
          <a href={waLink(WA_HELP)} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"
            className="flex flex-col items-center justify-center gap-0.5 border-t-2 border-transparent text-[10px] font-bold text-[var(--dim)]">
            <WhatsAppLogo className="h-6 w-6" /> WhatsApp
          </a>
          <button type="button" onClick={() => setCartOpen(true)} aria-label={`Open cart, ${cartCount} items`}
            className={`relative flex flex-col items-center justify-center gap-0.5 border-t-2 text-[10px] font-bold ${view.kind === "checkout" ? "border-[var(--accent)] text-[var(--ink)]" : "border-transparent text-[var(--dim)]"}`}>
            <ShoppingCart className="h-5 w-5" aria-hidden /> Cart
            {cartCount > 0 && <span className="absolute right-[20%] top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--danger)] px-1 text-[11px] font-bold text-white">{cartCount}</span>}
          </button>
        </div>
      </nav>

      {cartOpen && (
        <CartDrawer cart={cart} total={cartTotal} onClose={() => setCartOpen(false)} onQty={setQtyAt}
          onRemove={(i) => setCart((p) => p.filter((_, j) => j !== i))}
          onCheckout={() => { setCartOpen(false); go({ kind: "checkout" }); }} />
      )}
      {subSheet && (
        <SubSheet sub={subSheet} onClose={() => setSubSheet(null)}
          onAdd={(item) => { addToCart(item); setSubSheet(null); setCartOpen(true); }}
          onBuyNow={(item) => { addToCart(item, true); setSubSheet(null); go({ kind: "checkout" }); }} />
      )}
      {toast && (
        <div role="status" aria-live="polite" className="fixed inset-x-0 top-20 z-50 flex justify-center px-4 sm:top-24">
          <p className="animate-pop flex max-w-full items-center gap-2 break-words rounded-lg bg-[var(--ink-deep)] px-4 py-2.5 text-center text-sm font-bold text-white shadow-[var(--shadow-lift)]"><Check className="h-4 w-4" aria-hidden /> {toast}</p>
        </div>
      )}
    </div>
  );
}

const CATEGORIES = [
  { id: "all", label: "All", icon: LayoutGrid }, { id: "popular", label: "Popular", icon: Flame },
  { id: "mobile", label: "Mobile Games", icon: Smartphone }, { id: "pc", label: "PC Games", icon: Monitor },
  { id: "subs", label: "Subscriptions", icon: Crown }, { id: "favorites", label: "Favorites", icon: Heart },
] as const;

function Home({ recent, favorites, onToggleFav, onGame, onSub, onGuide, onGuides }: { recent: string[]; favorites: string[]; onToggleFav: (slug: string) => void; onGame: (slug: string, pack?: string) => void; onSub: (slug: string) => void; onGuide: (slug: string) => void; onGuides: () => void }) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<string>("all");
  const [sort, setSort] = useState<string>("popular");
  const q = query.trim().toLowerCase();
  const filteredGames = GAMES.filter((g) => {
    if (q && !`${g.name} ${g.currency} ${g.publisher} ${ALIASES[g.slug] ?? ""}`.toLowerCase().includes(q)) return false;
    if (cat === "subs") return false;
    if (cat === "popular") return g.popular;
    if (cat === "favorites") return favorites.includes(g.slug);
    if (cat !== "all") return g.category === cat;
    return true;
  });
  const games = [...filteredGames].sort((a, b) => {
    if (sort === "price-asc") return (fromPrice(a.slug) ?? 0) - (fromPrice(b.slug) ?? 0);
    if (sort === "price-desc") return (fromPrice(b.slug) ?? 0) - (fromPrice(a.slug) ?? 0);
    if (sort === "az") return a.name.localeCompare(b.name);
    return 0;
  });
  // Best deals: biggest real saving vs the strikethrough price already in the catalog.
  const deals = PACKS
    .filter((pk) => pk.orig !== null && pk.orig > pk.price)
    .map((pk) => ({ pack: pk, game: GAMES.find((g) => g.slug === pk.game), save: Math.round((1 - pk.price / (pk.orig ?? pk.price)) * 100) }))
    .filter((d) => d.game)
    .sort((a, b) => b.save - a.save || a.pack.price - b.pack.price)
    .filter((d, i, arr) => arr.slice(0, i).filter((x) => x.pack.game === d.pack.game).length < 2)
    .slice(0, 6);
  const subs = SUBSCRIPTIONS.filter((s) => {
    if (q) return `${s.name} ${s.brand}`.toLowerCase().includes(q);
    if (cat === "popular") return !!s.hot;
    return cat === "all" || cat === "subs";
  });
  const guideMatches = q ? GUIDE_PAGES.filter((pg) => `${pg.title} ${pg.blurb}`.toLowerCase().includes(q)).slice(0, 4) : [];
  const showGames = cat !== "subs";
  const showSubs = cat === "all" || cat === "subs" || cat === "popular" || (!!q && cat !== "favorites");
  const collage = ["free-fire", "pubg-mobile", "mobile-legends", "blood-strike"];
  const recentGames = recent.flatMap((slug) => { const g = GAMES.find((x) => x.slug === slug); return g ? [g] : []; });

  return (
    <main className="mx-auto w-full min-w-0 max-w-7xl px-3 sm:px-4">
      <section className="mt-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 pb-4 pt-4 sm:mt-5 sm:px-7 sm:py-6">
        <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] sm:gap-6">
          <div className="min-w-0">
            <p className="hidden w-fit items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[var(--ink)] sm:flex">
              <Zap className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden /> Player ID delivery · No password, ever
            </p>
            <h1 className="font-display max-w-xl text-[25px] font-extrabold leading-[1.1] tracking-tight text-[var(--ink-deep)] sm:mt-3 sm:text-5xl">
              <span className="underline decoration-[var(--accent)] decoration-4 underline-offset-4">Cheap</span> Gaming<br />Top-Up in Nepal
            </h1>
            <p className="mt-2 hidden max-w-md text-[13px] leading-relaxed text-[var(--dim)] sm:mt-2.5 sm:block sm:text-sm">
              Diamonds, UC, Robux and more — delivered straight to your Player ID. Pay with eSewa, Khalti, FonePay or IME Pay.
            </p>
            <div className="mt-4 flex max-w-lg items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] py-1.5 pl-1.5 pr-4 transition focus-within:border-[var(--ink)]">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)]">
                <Search className="h-5 w-5 text-[var(--on-accent)]" aria-hidden />
              </span>
              <input id="site-search" type="search" enterKeyHint="search" aria-label="Search games and subscriptions"
                value={query} onChange={(e) => setQuery(e.target.value)}
                placeholder="Search — Free Fire, PUBG, Netflix…"
                className="w-full bg-transparent py-2 text-base outline-none placeholder:text-[var(--dim)] [&::-webkit-search-cancel-button]:hidden" />
              {query && <button type="button" aria-label="Clear search" onClick={() => setQuery("")} className="flex h-10 w-10 shrink-0 items-center justify-center"><X className="h-5 w-5 text-[var(--dim)]" aria-hidden /></button>}
            </div>
            {!query && spotifyOffer() && (
              <a href="/subscriptions/spotify-premium" onClick={(e) => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); onSub("spotify-premium"); } }}
                aria-label="Claim Now — Spotify Premium 1 month, 3-day offer ends Jan 5, Rs. 250"
                className="mt-3 flex w-full max-w-lg items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--peach-soft)] p-2.5 text-left shadow-[var(--shadow-soft)] transition hover:border-[var(--accent)] active:scale-[0.99] sm:gap-3 sm:p-3">
                <span aria-hidden className="h-11 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                <span className="min-w-0 flex-1">
                  <span className="inline-block whitespace-nowrap rounded bg-[var(--accent)] px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-normal text-[var(--on-accent)] sm:text-[10px] sm:tracking-wide">3-Day Offer · Ends Jan 5</span>
                  <span className="font-display mt-1 block text-[13px] leading-tight font-extrabold whitespace-nowrap text-[var(--ink-deep)] sm:text-[15px]">Spotify Premium · 1 month</span>
                </span>
                <span className="shrink-0 text-right leading-tight">
                  <del className="block text-xs font-bold text-[var(--dim)]">Rs. 350</del>
                  <span className="font-display block text-base font-extrabold text-[var(--accent-text)]">Rs. 250</span>
                </span>
                <span className="flex shrink-0 items-center gap-1 rounded-full bg-[var(--ink)] px-2 py-1.5 text-[11px] font-extrabold whitespace-nowrap text-white sm:px-3.5 sm:py-2 sm:text-sm">
                  <Gift className="h-4 w-4" aria-hidden /> Claim Now
                </span>
              </a>
            )}
            {!query && (
              <div className="mt-2.5 hidden flex-wrap items-center gap-1.5 text-xs sm:flex" aria-label="Popular searches">
                <span className="font-bold text-[var(--dim)]">Popular:</span>
                {["Free Fire", "PUBG", "Netflix", "Spotify"].map((term) => (
                  <button key={term} type="button" onClick={() => setQuery(term)}
                    className="rounded-md border border-[var(--border)] px-3 py-2 font-bold text-[var(--ink)] transition hover:border-[var(--ink)] active:scale-95">{term}</button>
                ))}
              </div>
            )}
            <ul className="mt-2.5 grid max-w-lg grid-cols-3 divide-x divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--peach-soft)] py-1.5 text-center" aria-label="Why order here">
              <li className="flex flex-col items-center gap-0.5 px-1 text-[11px] font-extrabold leading-tight text-[var(--ink)] sm:flex-row sm:justify-center sm:gap-1.5 sm:text-xs">
                <Zap className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden /> Fast delivery
              </li>
              <li className="flex flex-col items-center gap-0.5 px-1 text-[11px] font-extrabold leading-tight text-[var(--ink)] sm:flex-row sm:justify-center sm:gap-1.5 sm:text-xs">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--success)]" aria-hidden /> No password, ever
              </li>
              <li className="flex flex-col items-center gap-0.5 px-1 text-[11px] font-extrabold leading-tight text-[var(--ink)] sm:flex-row sm:justify-center sm:gap-1.5 sm:text-xs">
                <Wallet className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden /> Preview before payment
              </li>
            </ul>
            <div className="mt-2.5 grid max-w-lg grid-cols-4 gap-1.5" aria-label="Payment methods accepted: eSewa, Khalti, FonePay, IME Pay">
              {PAYMENTS.map((pay) => (
                <span key={pay.id} className="flex h-11 min-w-0 items-center justify-center rounded-lg border border-[var(--border)] bg-white px-1.5">
                  <PaymentLogo pay={pay} className={pay.id === "imepay" ? "h-8" : pay.id === "khalti" ? "h-7" : pay.id === "esewa" ? "h-8" : "h-6"} />
                </span>
              ))}
            </div>
            <p className="mt-2.5 text-[11px] font-bold text-[var(--dim)] sm:text-xs">
              {GAMES.length} games · {PACKS.length} packs · {SUBSCRIPTIONS.length} subscriptions · prices from {rs(Math.min(...PACKS.map((pk) => pk.price), ...SUBSCRIPTIONS.flatMap((s) => s.plans.map((pl) => pl.price))))}
            </p>
          </div>
          <div className="hidden sm:mx-auto sm:grid sm:w-full sm:max-w-[400px] sm:grid-cols-2 sm:gap-3" aria-label="Popular top-ups">
            {collage.map((slug, i) => {
              const g = GAMES.find((x) => x.slug === slug);
              if (!g) return null;
              const from = fromPrice(slug);
              return (
                <a key={slug} href={"/games/" + slug} onClick={(e) => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); onGame(slug); } }}
                  aria-label={`${g.name} top up, from ${from !== null ? rs(from) : ""}`}
                  className="relative aspect-square overflow-hidden rounded-xl border border-[var(--border)] transition hover:border-[var(--ink)] active:scale-[0.98]">
                  <img src={g.image} alt="" width={384} height={384} decoding="async" fetchPriority={i < 2 ? "high" : "auto"} className="absolute inset-0 h-full w-full object-cover" />
                  {from !== null && (
                    <span className="absolute bottom-2 left-2 rounded bg-white/95 px-2 py-0.5 text-xs font-extrabold text-[var(--ink)] shadow-[var(--shadow-soft)]">
                      {rs(from)}+
                    </span>
                  )}
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {!q && recentGames.length > 0 && (
        <section aria-label="Recently viewed" className="mt-4">
          <h2 className="font-display flex items-center gap-2 text-sm font-extrabold tracking-tight text-[var(--ink-deep)]">
            <Clock className="h-4 w-4 text-[var(--accent-text)]" aria-hidden /> Recently viewed
          </h2>
          <div className="no-scrollbar -mx-3 mt-2 flex gap-2 overflow-x-auto px-3 pb-1 pr-6 sm:mx-0 sm:px-0">
            {recentGames.map((g) => {
              const from = fromPrice(g.slug);
              return (
                <a key={g.slug} href={"/games/" + g.slug} onClick={(e) => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); onGame(g.slug); } }}
                  aria-label={`${g.name} top up${from !== null ? `, from ${rs(from)}` : ""}`}
                  className="flex shrink-0 items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] py-2 pl-2 pr-3.5 text-left shadow-[var(--shadow-soft)] transition hover:border-[var(--ink)] active:scale-[0.98]">
                  <img src={g.image} alt="" width={384} height={384} decoding="async" loading="lazy" className="h-10 w-10 rounded-lg object-cover" />
                  <span className="leading-tight">
                    <span className="block max-w-[150px] truncate text-[13px] font-extrabold text-[var(--ink-deep)]">{g.name}</span>
                    <span className="block text-[11px] font-bold text-[var(--accent-text)]">{from !== null ? `From ${rs(from)}` : g.delivery}</span>
                  </span>
                </a>
              );
            })}
          </div>
        </section>
      )}

      <div className="min-w-0 lg:grid lg:grid-cols-[212px_minmax(0,1fr)] lg:gap-7">
        <div className="min-w-0 lg:pt-6">
          <div className="no-scrollbar -mx-3 mt-4 flex gap-2 overflow-x-auto px-3 pb-1 pr-6 lg:sticky lg:top-24 lg:mx-0 lg:mt-0 lg:flex-col lg:overflow-visible lg:px-0" role="tablist" aria-label="Product categories">
            {CATEGORIES.map((c) => (
              <button key={c.id} type="button" role="tab" aria-selected={cat === c.id} onClick={() => setCat(c.id)}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-[13px] font-bold transition active:scale-95 lg:w-full lg:py-3 lg:text-sm ${
                  cat === c.id ? "bg-[var(--ink)] text-white" : "border border-[var(--border)] bg-[var(--surface)] text-[var(--dim)] hover:text-[var(--ink)]"}`}>
                <c.icon className={`h-4 w-4 shrink-0 ${cat === c.id ? "text-[var(--accent)]" : "text-[var(--accent-text)]"}`} aria-hidden />
                {c.label}
                <span className={`rounded px-1.5 py-0.5 text-[11px] font-extrabold lg:ml-auto lg:px-2 ${cat === c.id ? "bg-white/20 text-white" : "bg-[var(--peach)] text-[var(--accent-text)]"}`}>
                  {c.id === "all" ? GAMES.length + SUBSCRIPTIONS.length : c.id === "subs" ? SUBSCRIPTIONS.length : c.id === "popular" ? GAMES.filter((g) => g.popular).length : c.id === "favorites" ? favorites.length : GAMES.filter((g) => g.category === c.id).length}
                </span>
              </button>
            ))}
          </div>
          <div className="mt-4 hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 lg:block">
            <p className="font-display text-sm font-extrabold text-[var(--ink-deep)]">Need help choosing?</p>
            <p className="mt-1 text-[13px] leading-relaxed text-[var(--dim)]">Message us on WhatsApp — we reply with pack and payment details.</p>
            <a href={waLink(WA_HELP_CHOOSING)} target="_blank" rel="noreferrer"
              className="mt-3 flex items-center justify-center gap-2 rounded-lg bg-[var(--wa)] px-4 py-2.5 text-sm font-bold text-white">
              <WhatsAppLogo className="h-5 w-5" /> WhatsApp us
            </a>
          </div>
        </div>
        <div className="min-w-0">
      {q && (
        <p className="mt-4 flex flex-wrap items-center gap-2 text-sm font-semibold text-[var(--ink-deep)]" aria-live="polite">
          {games.length + subs.length + guideMatches.length} result{games.length + subs.length + guideMatches.length === 1 ? "" : "s"} for “{query.trim()}”
          <button type="button" onClick={() => setQuery("")} className="rounded-md border border-[var(--border)] px-2.5 py-1 text-xs font-extrabold text-[var(--accent-text)]">Clear search</button>
        </p>
      )}

      {q && guideMatches.length > 0 && (
        <section aria-label="Guide results" className="pt-4">
          <h2 className="font-display flex items-center gap-2 text-base font-extrabold tracking-tight text-[var(--ink-deep)]"><span aria-hidden className="h-5 w-1.5 rounded-full bg-[var(--accent)]" />Guides</h2>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
            {guideMatches.map((pg) => (
              <a key={pg.slug} href={"/guides/" + pg.slug} onClick={(e) => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); onGuide(pg.slug); } }} aria-label={pg.title}
                className="block rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-left shadow-[var(--shadow-soft)] transition hover:border-[var(--ink)] active:scale-[0.99]">
                <span className="font-display block text-sm font-extrabold text-[var(--ink-deep)]">{pg.title}</span>
                <span className="mt-0.5 block text-[13px] text-[var(--dim)]">{pg.blurb}</span>
              </a>
            ))}
          </div>
        </section>
      )}

      {!q && cat === "all" && deals.length > 0 && (
        <section aria-label="Best deals" className="pt-4 lg:pt-6">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display flex items-center gap-2 text-lg font-extrabold tracking-tight text-[var(--ink-deep)] sm:text-xl"><span aria-hidden className="h-5 w-1.5 rounded-full bg-[var(--danger)]" />Best deals</h2>
            <p className="shrink-0 text-[11px] font-extrabold text-[var(--danger)]">Biggest savings today</p>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-6">
            {deals.map(({ pack, game, save }) => game && (
              <a key={`${pack.game}-${pack.name}`} href={"/games/" + pack.game} onClick={(e) => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); onGame(pack.game, pack.name); } }}
                aria-label={`${game.name} ${pack.name}, ${rs(pack.price)}, save ${save}%`}
                className="flex min-w-0 items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5 text-left shadow-[var(--shadow-soft)] transition hover:border-[var(--ink)] active:scale-[0.98]">
                <img src={game.image} alt="" width={384} height={384} decoding="async" loading="lazy" className="h-11 w-11 shrink-0 rounded-lg object-cover" />
                <span className="min-w-0 leading-tight">
                  <span className="block truncate text-[12px] font-extrabold text-[var(--ink-deep)]">{pack.name}</span>
                  <span className="block truncate text-[11px] font-medium text-[var(--dim)]">{game.name}</span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-1">
                    <span className="text-[12px] font-extrabold text-[var(--accent-text)]">{rs(pack.price)}</span>
                    <span className="rounded bg-[var(--danger)]/10 px-1 py-px text-[10px] font-extrabold text-[var(--danger)]">-{save}%</span>
                  </span>
                </span>
              </a>
            ))}
          </div>
        </section>
      )}

      {showGames && (
        <section aria-label="Games" className="pt-4 lg:pt-6">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display flex items-center gap-2 text-lg font-extrabold tracking-tight text-[var(--ink-deep)] sm:text-xl"><span aria-hidden className="h-5 w-1.5 rounded-full bg-[var(--accent)]" />Game top-ups</h2>
            <span className="flex shrink-0 items-center gap-1.5">
              <label className="sr-only" htmlFor="game-sort">Sort games</label>
              <select id="game-sort" value={sort} onChange={(e) => setSort(e.target.value)}
                className="min-h-11 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-[13px] font-bold text-[var(--ink)] outline-none">
                <option value="popular">Popular</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="az">Name A–Z</option>
              </select>
              <span className="rounded bg-[var(--peach-soft)] px-2 py-1 text-[11px] font-extrabold text-[var(--accent-text)]" aria-live="polite">{games.length} {games.length === 1 ? "game" : "games"}</span>
            </span>
          </div>
          {games.length === 0 ? (
            <p className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-soft)] px-4 py-8 text-center text-sm text-[var(--dim)]">
              {cat === "favorites" && !q ? "No favorites yet. Tap the heart on any game to save it here." : `No game found for “${query}”. Try Free Fire, PUBG or Mobile Legends.`}
            </p>
          ) : (
            <div className={`mt-3 ${GRID}`}>
              {games.map((g, i) => <GameTile key={g.slug} game={g} index={i} isFav={favorites.includes(g.slug)} onToggleFav={() => onToggleFav(g.slug)} onClick={() => onGame(g.slug)} />)}
            </div>
          )}
        </section>
      )}

      {showSubs && (
        <section aria-label="Subscriptions" className="pt-7 sm:pt-9">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display flex items-center gap-2 text-lg font-extrabold tracking-tight text-[var(--ink-deep)] sm:text-xl"><span aria-hidden className="h-5 w-1.5 rounded-full bg-[var(--accent)]" />Subscriptions</h2>
            <p className="shrink-0 rounded bg-[var(--peach-soft)] px-2 py-1 text-[11px] font-extrabold text-[var(--accent-text)]">{subs.length} {subs.length === 1 ? "plan" : "plans"}</p>
          </div>
          <p className="mt-0.5 text-sm text-[var(--dim)]">Pick a plan and get payment details on WhatsApp.</p>
          {subs.length === 0 ? (
            <p className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-soft)] px-4 py-8 text-center text-sm text-[var(--dim)]">No subscription found for “{query}”.</p>
          ) : (
            <div className={`mt-3 ${GRID}`}>
              {subs.map((s) => (
                <ProductCard key={s.name} image={s.image} alt={`${s.name} subscription`} name={s.name} sub={s.brand}
                  price={Math.min(...s.plans.map((p) => p.price))} delivery={s.brand === "Spotify" && spotifyOffer() ? "3-day offer" : "Via WhatsApp"}
                  badge={s.soldOut ? "soldout" : s.hot ? "hot" : null} disabled={s.soldOut}
                  ariaLabel={s.soldOut ? `${s.name} — Sold Out` : `${s.name} price in Nepal, from ${rs(Math.min(...s.plans.map((p) => p.price)))}`}
                  href={"/subscriptions/" + s.slug} onClick={() => onSub(s.slug)} />
              ))}
            </div>
          )}
        </section>
      )}

      <section aria-label="How it works" className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-soft)] sm:mt-10 sm:p-6">
        <h2 className="font-display flex items-center gap-2 text-lg font-extrabold tracking-tight text-[var(--ink-deep)] sm:text-xl"><span aria-hidden className="h-5 w-1.5 rounded-full bg-[var(--accent)]" />How it works</h2>
        <ol className="mt-4 grid gap-4 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-[var(--border)]">
          {[
            { icon: Zap, title: "Pick your pack", text: "Choose your game and pack. Prices are in Rs. — no hidden charge." },
            { icon: BadgeCheck, title: "Enter Player Details", text: "UID, Character ID, User ID + Zone — each game asks its own ID. No password, ever." },
            { icon: Wallet, title: "Preview, then pay", text: "Check the full order preview first, send it on WhatsApp, then pay." },
          ].map((s, i) => (
            <li key={s.title} className="flex gap-3 sm:px-5 sm:first:pl-0 sm:last:pr-0">
              <span className="font-display flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-sm font-extrabold text-[var(--on-accent)]">
                {i + 1}
              </span>
              <div className="min-w-0">
                <p className="font-display flex items-center gap-1.5 text-sm font-extrabold text-[var(--ink-deep)]">
                  <s.icon className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden /> {s.title}
                </p>
                <p className="mt-1 text-[13px] leading-relaxed text-[var(--dim)]">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-5 border-t border-[var(--border)] pt-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <p className="font-display text-sm font-extrabold text-[var(--ink-deep)]">We accept</p>
            <div className="grid flex-1 grid-cols-4 gap-1.5 sm:max-w-md" aria-label="Payment methods accepted: eSewa, Khalti, FonePay, IME Pay">
              {PAYMENTS.map((p) => (
                <span key={p.id} className="flex h-11 min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg border border-[var(--border)] bg-white px-1">
                  <PaymentLogo pay={p} className={p.id === "imepay" || p.id === "khalti" || p.id === "esewa" ? "h-6" : "h-5"} />
                  <span className="text-[10px] font-extrabold leading-none text-[var(--ink)]">{p.name}</span>
                </span>
              ))}
            </div>
          </div>
          <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-[var(--dim)]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]" aria-hidden />
            <span><span className="font-bold text-[var(--ink)]">Get payment details on WhatsApp.</span> Send your order, then pay with eSewa, Khalti, FonePay or IME Pay.</span>
          </p>
        </div>
      </section>

      <section aria-label="Frequently asked questions" className="pb-4 pt-7 sm:pt-9">
        <h2 className="font-display flex items-center gap-2 text-lg font-extrabold tracking-tight text-[var(--ink-deep)] sm:text-xl"><span aria-hidden className="h-5 w-1.5 rounded-full bg-[var(--accent)]" />Questions</h2>
        <div className="mt-3 divide-y divide-[var(--border)] rounded-2xl bg-[var(--surface)] shadow-[var(--shadow-soft)]">
          {FAQS.map((f) => (
            <details key={f.q} className="group px-4">
              <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 py-3.5 text-sm font-semibold sm:text-[15px]">
                {f.q}
                <ChevronDown className="h-5 w-5 shrink-0 text-[var(--dim)] transition group-open:rotate-180" aria-hidden />
              </summary>
              <p className="pb-3.5 text-sm leading-relaxed text-[var(--dim)]">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section aria-label="Guides and information" className="pb-4 pt-2">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-display flex items-center gap-2 text-lg font-extrabold tracking-tight text-[var(--ink-deep)] sm:text-xl"><span aria-hidden className="h-5 w-1.5 rounded-full bg-[var(--accent)]" />Guides &amp; information</h2>
          <a href="/guides" onClick={(e) => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); onGuides(); } }} className="shrink-0 py-2 text-sm font-extrabold text-[var(--accent-text)]">View all →</a>
        </div>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {GUIDE_PAGES.filter((pg) => ["how-to-top-up-free-fire", "how-to-find-your-player-id", "payment-guide", "refund-policy"].includes(pg.slug)).map((pg) => (
            <a key={pg.slug} href={"/guides/" + pg.slug} onClick={(e) => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); onGuide(pg.slug); } }} aria-label={pg.title}
              className="block rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 text-left shadow-[var(--shadow-soft)] transition hover:border-[var(--ink)] active:scale-[0.99]">
              <span className="font-display block text-sm font-extrabold text-[var(--ink-deep)]">{pg.title}</span>
              <span className="mt-0.5 block text-[13px] text-[var(--dim)]">{pg.blurb}</span>
            </a>
          ))}
        </div>
      </section>
        </div>
      </div>
    </main>
  );
}

const FAQS = [
  { q: "How long does delivery take?", a: "Free Fire top-ups are usually instant after payment is confirmed on WhatsApp. Other games are delivered within the time shown on each game (5–30 minutes). You can follow your order any time on the Track Order page with your order code." },
  { q: "Is it safe? Will my account get banned?", a: "Yes, it is completely safe. We only use official ID-based top-up channels. We never ask for your password or login details." },
  { q: "Which ID do I enter for my game?", a: "Every game has its own ID name: Free Fire — UID, PUBG Mobile / PUBG UC — Character ID, Mobile Legends / Mobile Legends Global — User ID + Zone ID (the bracket number), Roblox — Username, Blood Strike / Where Winds Meet — Player ID, Wuthering Waves — Player ID + Zone ID. On each game page, tap “Where to find your ID?” for exact steps." },
  { q: "What if I entered the wrong ID / username?", a: "Contact us on WhatsApp immediately with your order code. If the top-up has not been processed yet we can correct it. Completed top-ups to a wrong ID cannot be reversed — so always check the order preview before paying." },
  { q: "Which payment methods do you accept?", a: "eSewa, Khalti, FonePay and IME Pay only. Send your order on WhatsApp for payment instructions. All prices are in Nepali Rupees and no payment is taken on this page." },
  { q: "Can I get a refund?", a: "If we are unable to deliver your order for any reason, you get a full refund to your original payment method within 24 hours." },
];

function CardBadge({ kind }: { kind: "hot" | "soldout" | "soon" }) {
  const base = "absolute left-2 top-2 flex items-center gap-1 rounded px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide sm:text-[10px]";
  if (kind === "hot") return <span className={`${base} bg-[var(--danger)] text-white`}><Flame className="h-3 w-3" aria-hidden /> Hot</span>;
  if (kind === "soldout") return <span className={`${base} bg-[var(--danger)] text-white`}>Sold Out</span>;
  return <span className={`${base} bg-[var(--accent)] text-[var(--on-accent)]`}>Coming Soon</span>;
}

function ProductCard({ image, alt, name, sub, price, priceLabel, delivery, badge, disabled, eager, ariaLabel, href, onClick, isFav, onToggleFav }: {
  image: string; alt: string; name: string; sub: string; price: number | null; priceLabel?: string;
  delivery: string; badge: "hot" | "soldout" | "soon" | null; disabled?: boolean; eager?: boolean;
  ariaLabel: string; href: string; onClick: () => void; isFav?: boolean; onToggleFav?: () => void;
}) {
  return (
    <div className="relative min-w-0">
    {onToggleFav && (
      <button type="button" onClick={onToggleFav} aria-pressed={!!isFav}
        aria-label={isFav ? `Remove ${name} from favorites` : `Save ${name} to favorites`}
        className="absolute right-1.5 top-1.5 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow-[var(--shadow-soft)] transition active:scale-90">
        <Heart className={`h-4 w-4 lg:h-[18px] lg:w-[18px] ${isFav ? "fill-[var(--danger)] text-[var(--danger)]" : "text-[var(--dim)]"}`} aria-hidden />
      </button>
    )}
    <a href={href} aria-label={ariaLabel} aria-disabled={disabled || undefined}
      onClick={(e) => { if (disabled) { e.preventDefault(); return; } if (!e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); onClick(); } }}
      className="group flex h-full w-full min-w-0 flex-col rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1.5 text-left shadow-[var(--shadow-soft)] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--ink)]/50 hover:shadow-[var(--shadow-lift)] active:scale-[0.98]">
      <span className="relative block aspect-[5/4] w-full shrink-0 overflow-hidden rounded-lg bg-[var(--surface2)] lg:aspect-square">
        <img src={image} alt={alt} width={384} height={384} decoding="async"
          sizes="(max-width: 359px) 50vw, (max-width: 639px) 33vw, (max-width: 1023px) 25vw, 180px"
          loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"}
          className={`h-full w-full object-cover transition duration-300 group-hover:scale-[1.04] ${disabled || badge === "soon" ? "opacity-55 grayscale-[35%]" : ""}`} />
        {badge && <CardBadge kind={badge} />}
      </span>
      <span className="flex flex-1 flex-col px-1 pb-1 pt-2">
        <span className="line-clamp-2 block min-h-8 text-[12px] font-extrabold leading-tight text-[var(--ink-deep)] sm:min-h-9 sm:text-[13px]">{name}</span>
        <span className="mt-0.5 block truncate text-[11px] font-medium text-[var(--dim)]">{sub}</span>
        <span className="mt-auto flex flex-col items-start gap-0.5 pt-1.5 lg:gap-1 lg:pt-2.5">
          {price !== null ? (
            <span className="text-[12px] font-extrabold text-[var(--accent-text)] sm:text-[13px]">From {rs(price)}</span>
          ) : (
            <span className="text-[12px] font-extrabold text-[var(--accent-text)]">{priceLabel}</span>
          )}
          <span className="flex items-center gap-1 text-[10px] font-bold text-[var(--ink)] sm:text-[11px]">
            <Clock className="h-3 w-3 shrink-0" aria-hidden /> {delivery}
          </span>
        </span>
      </span>
    </a>
    </div>
  );
}

function GameTile({ game, index, onClick, isFav, onToggleFav }: { game: Game; index: number; onClick: () => void; isFav?: boolean; onToggleFav?: () => void }) {
  const from = fromPrice(game.slug);
  return (
    <ProductCard image={game.image} alt={`${game.name} top up`} name={game.name} sub={game.publisher} isFav={isFav} onToggleFav={onToggleFav}
      price={game.comingSoon ? null : from} priceLabel="Coming Soon" delivery={game.comingSoon ? "Coming Soon" : game.delivery}
      badge={game.comingSoon ? "soon" : game.hot ? "hot" : null} eager={index < 3}
      ariaLabel={game.comingSoon ? `${game.name} — Coming Soon` : `${game.name} ${game.currency} top up in Nepal, from ${from !== null ? rs(from) : ""}, delivery ${game.delivery}`}
      href={"/games/" + game.slug} onClick={onClick} />
  );
}

function Steps({ current }: { current: 1 | 2 | 3 }) {
  const steps = ["Choose pack", "Player Details", "Preview & pay"];
  return (
    <ol className="mt-4 flex items-center gap-1.5" aria-label={`Step ${current} of 3: ${steps[current - 1] ?? ""}`}>
      {steps.map((label, i) => (
        <li key={label} className="flex min-w-0 flex-1 items-center gap-1.5">
          <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold ${i + 1 <= current ? "bg-[var(--ink)] text-[var(--accent)]" : "bg-[var(--peach)] text-[var(--accent-text)]"}`}>{i + 1}</span>
          <span className={`truncate text-[10px] font-bold sm:text-xs ${i + 1 === current ? "text-[var(--ink-deep)]" : "text-[var(--dim)]"}`}>{label}</span>
          {i < 2 && <span aria-hidden className="h-0.5 w-2 shrink-0 rounded-full bg-[var(--border)] sm:min-w-2 sm:flex-1" />}
        </li>
      ))}
    </ol>
  );
}
function validateId(game: Game, idValue: string, zoneValue: string): string {
  const id = idValue.trim();
  if (!id) return `Enter your ${game.idLabel}.`;
  if (game.zoneLabel && !zoneValue.trim()) return `Enter your ${game.zoneLabel}.`;
  if ((game.slug === "mobile-legends" || game.slug === "mobile-legends-global") && !/^\d+$/.test(zoneValue.trim())) return "Zone ID is numbers only — the number in brackets.";
  return "";
}
const isMembership = (p: Pack) => /membership|weekly|monthly|twilight|prime|pass|subscription|chest|emblem|material|first purchase|all level/i.test(p.name);
type PackFilter = "all" | "currency" | "membership" | "passes";
function packGroup(p: Pack): PackFilter {
  if (p.game === "free-fire" && /pass|all level/i.test(p.name)) return "passes";
  return isMembership(p) ? "membership" : "currency";
}
// Real currency/pass artwork for the pack filter tabs (small PNG/WebP pics).
// Only games with a real image get one — no fake icons elsewhere.
function tabIcon(game: Game, id: PackFilter): string | null {
  if (id === "all") return game.image;
  if (game.slug === "free-fire") {
    if (id === "currency") return tabFfDiamond;
    if (id === "membership") return tabFfMembership;
    if (id === "passes") return tabFfLevelup;
  }
  if (id === "currency" && (game.slug === "pubg-mobile" || game.slug === "pubg-china")) return tabPubgUc;
  if (id === "currency" && (game.slug === "mobile-legends" || game.slug === "mobile-legends-global")) return tabMlDiamond;
  return null;
}
function PackIcon({ game, pack }: { game: Game; pack: Pack }) {
  const cls = "h-4 w-4 shrink-0 text-[var(--accent-text)]";
  if (isMembership(pack)) return <Crown className={cls} aria-hidden />;
  if (game.category === "voucher") return <Gift className={cls} aria-hidden />;
  if (/coin|robux|uc|cp|vp/i.test(game.currency)) return <Coins className={cls} aria-hidden />;
  if (/crystal/i.test(game.currency)) return <Ticket className={cls} aria-hidden />;
  return <Gem className={cls} aria-hidden />;
}

function GamePage({ slug, initialPack, isFav, onToggleFav, onBack, onGame, onAdd, onBuyNow, onOpenCart }: {
  slug: string; initialPack?: string; isFav: boolean; onToggleFav: () => void;
  onBack: () => void; onGame: (slug: string) => void; onAdd: (item: CartItem) => void;
  onBuyNow: (item: CartItem) => void; onOpenCart: () => void;
}) {
  const game = GAMES.find((g) => g.slug === slug);
  const packs = useMemo(() => packsFor(slug), [slug]);
  const [selected, setSelected] = useState<Pack | null>(() => packs.find((pk) => pk.name === initialPack) ?? null);
  const [packFilter, setPackFilter] = useState<PackFilter>(() =>
    selected ? packGroup(selected) : slug === "free-fire" ? "currency" : "all");
  const [savedPlayer] = useState(() => loadJSON<Record<string, { id: string; zone: string; name: string }>>("st-player-v1", {})[slug]);
  const [idValue, setIdValue] = useState(savedPlayer?.id ?? "");
  const [zoneValue, setZoneValue] = useState(savedPlayer?.zone ?? "");
  const [inGameName, setInGameName] = useState(savedPlayer?.name ?? "");
  useEffect(() => {
    const all = loadJSON<Record<string, { id: string; zone: string; name: string }>>("st-player-v1", {});
    all[slug] = { id: idValue, zone: zoneValue, name: inGameName };
    saveJSON("st-player-v1", all);
  }, [slug, idValue, zoneValue, inGameName]);
  const [qty, setQty] = useState(1);
  const [touched, setTouched] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const submitted = useRef(false);
  useEffect(() => {
    if (!helpOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setHelpOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [helpOpen]);

  if (!game) return (
    <main className="mx-auto max-w-7xl px-4 py-10"><p>Game not found.</p>
      <button type="button" onClick={onBack} className="mt-3 font-bold text-[var(--accent-text)]">← Back to games</button></main>
  );
  const idError = validateId(game, idValue, zoneValue);
  const valid = !!selected && !idError;
  const hint = !selected ? "Choose a pack" : idError;
  const total = selected ? selected.price * qty : 0;

  const buildItem = (): CartItem | null => {
    if (!valid || !selected) { setTouched(true); return null; }
    let id = idValue.trim();
    return { key: `${game.slug}|${selected.name}`, title: game.name, pack: selected.name, price: selected.price, qty,
      idLabel: game.idLabel, idValue: id, zoneLabel: game.zoneLabel, zoneValue: zoneValue.trim(),
      inGameName: inGameName.trim(), image: game.image };
  };
  const buy = () => { if (submitted.current) return; const it = buildItem(); if (it) { submitted.current = true; onBuyNow(it); } };
  const add = () => { const it = buildItem(); if (it) { onAdd(it); onOpenCart(); } };

  const regular = packs.filter((p) => !isMembership(p));
  const memberships = packs.filter(p => packGroup(p) === "membership");
  const passes = packs.filter(p => packGroup(p) === "passes");
  const tabs: [PackFilter, string, number][] = [
    ["currency", game.currency, regular.length],
    ["membership", passes.length ? "Memberships" : "Memberships & passes", memberships.length],
    ["passes", "Passes", passes.length],
    ["all", "All", packs.length],
  ];
  const chooseGroup = (id: PackFilter) => {
    if (selected && id !== "all" && packGroup(selected) !== id) {
      setSelected(null);
      setQty(1);
    }
    setPackFilter(id);
  };
  const unitPacks = regular.filter((p) => p.amount > 0);
  const bestPack = unitPacks.length > 2
    ? unitPacks.reduce((a, b) => (b.price / (b.amount + b.bonus) < a.price / (a.amount + a.bonus) ? b : a))
    : null;
  const related = [...GAMES.filter((g) => g.slug !== slug && g.category === game.category),
    ...GAMES.filter((g) => g.slug !== slug && g.category !== game.category)].slice(0, 6);
  const packGrid = (list: Pack[]) => (
    <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
      {list.map((p) => {
        const active = selected?.name === p.name;
        return (
          <button key={p.name} type="button" aria-pressed={active} aria-label={`${p.name}, ${rs(p.price)}`}
            onClick={() => setSelected(p)}
            className={`relative flex min-w-0 min-h-[122px] flex-col rounded-xl border-2 p-3 text-left shadow-[var(--shadow-soft)] transition active:scale-[0.98] ${
              active ? "border-[var(--accent)] bg-[var(--ink-soft)]" : "border-transparent bg-[var(--surface)] hover:border-[var(--peach)]"}`}>
            {active && <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--on-accent)]"><Check className="h-3.5 w-3.5" aria-hidden /></span>}
            <span className="flex items-center gap-1.5 pr-5">
              <PackIcon game={game} pack={p} />
              <span className="font-display min-w-0 break-words text-[13px] font-bold leading-snug sm:text-sm">{p.name}</span>
            </span>
            {p.bonus > 0 && <span className="mt-1 text-[11px] font-semibold text-[var(--success)]">{p.amount} + {p.bonus} bonus</span>}
            {p.amount > 0 && <span className="mt-0.5 text-[11px] font-medium text-[var(--dim)]">Rs. {(p.price / (p.amount + p.bonus)).toFixed(2)} per {game.currency.replace(/s$/, "")}</span>}
            {(p.badge || bestPack?.name === p.name || (p.orig !== null && p.orig > p.price)) && (
              <span className="mt-1.5 flex flex-wrap gap-1">
                {bestPack?.name === p.name && <span className="rounded bg-[var(--ink)] px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-[var(--accent)]">Best value</span>}
                {p.badge && <span className="rounded bg-[var(--accent)] px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-[var(--on-accent)]">{p.badge}</span>}
                {p.orig !== null && p.orig > p.price && <span className="rounded bg-[var(--danger)]/10 px-1.5 py-0.5 text-[9px] font-extrabold text-[var(--danger)]">Save {Math.round((1 - p.price / p.orig) * 100)}%</span>}
              </span>
            )}
            <span className="mt-auto block pt-2">
              <span className="font-display text-[15px] font-extrabold text-[var(--accent-text)]">{rs(p.price)}</span>
              {p.orig !== null && p.orig > p.price && <span className="ml-1.5 text-xs text-[var(--dim)] line-through">{rs(p.orig)}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
  return (
    <main className="mx-auto max-w-7xl px-3 pb-48 sm:px-4 sm:pb-12">
      <nav aria-label="Breadcrumb" className="mt-3 flex flex-wrap items-center gap-1.5 text-sm font-semibold text-[var(--dim)]">
        <a href="/" onClick={(e) => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); onBack(); } }} className="flex items-center gap-1.5 py-1.5"><ArrowLeft className="h-4 w-4" aria-hidden /> Home</a>
        <span aria-hidden>/</span><span aria-current="page" className="py-1.5 text-[var(--ink)]">{game.name} top up</span>
      </nav>
      <div className="mt-2.5 flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:gap-5 sm:p-5">
        <img src={game.image} alt={`${game.name} top up`} width={384} height={384} decoding="async" fetchPriority="high"
          className="h-16 w-16 shrink-0 rounded-xl object-cover min-[390px]:h-20 min-[390px]:w-20 sm:h-24 sm:w-24" />
        <div className="min-w-0">
          <h1 className="font-display break-words text-lg font-extrabold leading-tight tracking-tight text-[var(--ink-deep)] min-[390px]:text-xl sm:text-3xl">{game.slug === "pubg-china" || game.slug === "tiktok-coins" ? `${game.name} Top Up in Nepal` : `${game.name} ${game.currency} Top Up in Nepal`}</h1>
          <p className="truncate text-[13px] text-[var(--dim)]">{game.publisher} · {game.currency}</p>
          <p className="mt-1 flex items-center gap-1 text-[13px] font-semibold text-[var(--accent-text)]">
            <Clock className="h-4 w-4" aria-hidden /> Delivery: {game.delivery}
          </p>
        </div>
        <button type="button" onClick={onToggleFav} aria-pressed={isFav}
          aria-label={isFav ? `Remove ${game.name} from favorites` : `Save ${game.name} to favorites`}
          className="ml-auto flex h-10 w-10 shrink-0 items-center justify-center self-start rounded-full border border-[var(--border)] bg-[var(--surface)] transition active:scale-90">
          <Heart className={`h-5 w-5 ${isFav ? "fill-[var(--danger)] text-[var(--danger)]" : "text-[var(--dim)]"}`} aria-hidden />
        </button>
      </div>
      <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">{game.description}</p>
      {!game.comingSoon && <a href={"/guides/how-to-top-up-" + slug} className="mt-2 inline-flex items-center gap-2 text-sm font-bold text-[var(--accent-text)] underline underline-offset-4">How to top up {game.name} · Find your {game.idLabel} →</a>}
      {!game.comingSoon && <Steps current={selected ? 2 : 1} />}

      {game.comingSoon ? (
        <div className="mt-5 max-w-xl rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-soft)] p-5">
          <p className="font-display text-lg font-extrabold">Coming Soon</p>
          <p className="mt-1 text-sm text-[var(--dim)]">{game.name} is not available to order yet. Message us on WhatsApp and we will notify you when it launches.</p>
          <a href={waLink(["Namaste Cheap TopUp Nepal! 🙏", `${game.name} launch bhayepachi malaai khabar garidinu hola.`, "", "Dhanyabad!"].join("\n"))} target="_blank" rel="noreferrer"
            className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-[var(--wa)] px-5 py-3.5 font-bold text-white">
            <WhatsAppLogo className="h-6 w-6" /> Notify me on WhatsApp
          </a>
        </div>
      ) : (
        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
          <section aria-label="Choose your pack">
            <h2 className="font-display text-base font-extrabold sm:text-lg">1. Choose your pack</h2>
            {regular.length > 0 && (memberships.length + passes.length > 0) && (
              <div className="pack-tabs" role="group" aria-label="Filter packs">
                {tabs.filter(([, , count]) => count).map(([id, label, count]) => {
                  const icon = tabIcon(game, id);
                  return (
                  <button key={id} type="button" aria-pressed={packFilter === id} onClick={() => chooseGroup(id)}>
                    {icon && (
                      <span className="pack-tab-icon">
                        <img src={icon} alt="" width={36} height={36} decoding="async" loading="lazy" />
                      </span>
                    )}
                    <span className="pack-tab-text">
                      <span className="pack-tab-label">{label}</span>
                      <span className="pack-tab-count">{count}</span>
                    </span>
                  </button>
                  );
                })}
              </div>
            )}
            {(packFilter === "all" || packFilter === "currency") && packGrid(regular)}
            {memberships.length > 0 && (packFilter === "all" || packFilter === "membership") && (
              <div><h3 className="mt-4 text-sm font-bold">{passes.length ? "Memberships" : "Memberships & passes"}</h3>{packGrid(memberships)}</div>
            )}
            {passes.length > 0 && (packFilter === "all" || packFilter === "passes") && (
              <div><h3 className="mt-4 text-sm font-bold">Level passes</h3>{packGrid(passes)}</div>
            )}
          </section>

          <section aria-label="Player details and order summary" className="h-fit rounded-2xl bg-[var(--surface)] p-4 shadow-[var(--shadow-soft)] sm:p-5 lg:sticky lg:top-24">
            <h2 className="font-display text-base font-extrabold sm:text-lg">2. Player Details</h2>
            <label className="mt-3.5 block text-sm font-bold" htmlFor="player-id">{game.idLabel} *</label>
            <input id="player-id" value={idValue} onBlur={() => setTouched(true)}
              inputMode={["free-fire", "pubg-mobile", "mobile-legends", "mobile-legends-global", "pubg-china"].includes(game.slug) ? "numeric" : "text"}
              autoCapitalize="off" spellCheck={false} autoComplete="off"
              aria-invalid={touched && !!idError} aria-describedby={touched && idError ? "game-error" : undefined}
              onChange={(e) => setIdValue(e.target.value)} placeholder={game.idPlaceholder} className={INPUT} />
            {game.zoneLabel && (
              <>
                <label className="mt-3 block text-sm font-bold" htmlFor="player-zone">{game.zoneLabel} *</label>
                {game.zoneOptions ? (
                  <select id="player-zone" value={zoneValue} onBlur={() => setTouched(true)} onChange={(e) => setZoneValue(e.target.value)} className={INPUT}>
                    <option value="">Select server</option>
                    {game.zoneOptions.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : (
                  <input id="player-zone" value={zoneValue} onBlur={() => setTouched(true)} onChange={(e) => setZoneValue(e.target.value)}
                    placeholder={game.zonePlaceholder} autoComplete="off" className={INPUT} />
                )}
              </>
            )}
            <label className="mt-3 block text-sm font-bold" htmlFor="in-game-name">In-Game Name <span className="font-normal text-[var(--dim)]">(optional)</span></label>
            <input id="in-game-name" value={inGameName} onChange={(e) => setInGameName(e.target.value)}
              placeholder="Your name in the game" autoComplete="off" className={INPUT} />
            <button type="button" onClick={() => setHelpOpen(true)} className="mt-2.5 flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-text)]">
              <HelpCircle className="h-4 w-4" aria-hidden /> Where to find your {game.idLabel}?
            </button>
            {idValue.trim() && !idError && (
              <p className="mt-2.5 flex items-start gap-1.5 rounded-2xl bg-[var(--ink-soft)] px-3 py-2.5 text-[13px] font-semibold text-[var(--ink-deep)]" aria-live="polite">
                <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink)]" aria-hidden />
                <span className="min-w-0 break-words">Deliver to {game.idLabel}: <span className="font-extrabold">{idValue.trim()}</span>{zoneValue.trim() ? <> · {game.zoneLabel}: <span className="font-extrabold">{zoneValue.trim()}</span></> : null} — please double-check.</span>
              </p>
            )}
            {touched && idError && <p id="game-error" role="alert" className="mt-2.5 rounded-2xl bg-[var(--danger)]/15 px-3 py-2.5 text-sm font-semibold text-red-700">{idError}</p>}

            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm font-bold">Quantity{!selected && <span className="ml-2 text-xs font-semibold text-[var(--dim)]">Choose a pack first</span>}</span>
              <span className={`flex items-center gap-3 ${!selected ? "opacity-40" : ""}`}>
                <button type="button" aria-label="Decrease quantity" disabled={!selected} onClick={() => { if (selected) setQty((q) => Math.max(1, q - 1)); }} className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] disabled:cursor-not-allowed"><Minus className="h-4 w-4" aria-hidden /></button>
                <span className="font-display min-w-6 text-center font-extrabold" aria-live="polite">{selected ? qty : 1}</span>
                <button type="button" aria-label="Increase quantity" disabled={!selected} onClick={() => { if (selected) setQty((q) => Math.min(20, q + 1)); }} className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] disabled:cursor-not-allowed"><Plus className="h-4 w-4" aria-hidden /></button>
              </span>
            </div>

            <dl className="mt-4 space-y-1.5 border-t border-[var(--border)] pt-3 text-sm" aria-label="Order summary">
              <div className="flex items-center justify-between gap-3">
                <dt className="min-w-0 truncate text-[var(--dim)]">{selected ? selected.name : "Pack not selected"}</dt>
                <dd className="shrink-0 font-semibold">{selected ? rs(selected.price) : "—"}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[var(--dim)]">Quantity</dt><dd className="font-semibold">× {qty}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-1 text-[var(--dim)]"><Clock className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden /> Estimated delivery</dt>
                <dd className="shrink-0 font-semibold">{game.delivery}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 pt-1">
                <dt className="font-bold">Total</dt>
                <dd className="font-display text-[22px] font-extrabold text-[var(--accent-text)]">{selected ? rs(total) : "—"}</dd>
              </div>
            </dl>
            {!valid && <p className="mt-2 hidden text-xs font-medium text-[var(--dim)] sm:block">{hint}</p>}
            <div className="hidden sm:block">
            <button type="button" disabled={!valid} onClick={buy}
              className="font-display mt-3 w-full rounded-lg bg-[var(--accent)] py-3.5 font-extrabold text-[var(--on-accent)] transition active:scale-[0.99] disabled:opacity-40">
              Buy Now{selected ? ` — ${rs(total)}` : ""}
            </button>
            <button type="button" disabled={!valid} onClick={add}
              className="mt-2 w-full rounded-lg border-2 border-[var(--ink)]/25 py-3.5 font-bold text-[var(--ink)] transition active:scale-[0.99] disabled:opacity-40">
              Add to Cart
            </button>
            </div>
            <div className="mt-4"><PaymentStrip /></div>
            <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-[var(--dim)]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]" aria-hidden />
              No password needed. Double-check your {game.idLabel} — completed top-ups to a wrong ID cannot be reversed.
            </p>
          </section>
        </div>
      )}

      {!game.comingSoon && (
        <section aria-label={`How to top up ${game.name} in Nepal`} className="mt-9 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-soft)] sm:p-6">
          <h2 className="font-display text-lg font-extrabold tracking-tight text-[var(--ink-deep)]">How to top up {game.name} in Nepal</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
            {game.description} {game.name} {game.currency} prices on Cheap TopUp Nepal start from {rs(Math.min(...packs.map((pk) => pk.price)))}.
            Choose a pack above, enter your {game.idLabel}{game.zoneLabel ? ` and ${game.zoneLabel}` : ""}, check the order preview, then send your order on WhatsApp.
            Pay with eSewa, Khalti, FonePay or IME Pay — delivery is {game.delivery.toLowerCase()} after payment is confirmed.
            We only need your {game.idLabel}; we never ask for your password.
          </p>
          <ol className="mt-3 grid gap-2 text-sm leading-relaxed text-[var(--text)] sm:grid-cols-3">
            <li className="rounded-xl bg-[var(--peach-soft)] px-3.5 py-3"><strong>1. Choose your pack</strong><br />All prices are in Nepali Rupees, no hidden charge.</li>
            <li className="rounded-xl bg-[var(--peach-soft)] px-3.5 py-3"><strong>2. Enter your {game.idLabel}</strong><br />Double-check it — the top-up goes to exactly this account.</li>
            <li className="rounded-xl bg-[var(--peach-soft)] px-3.5 py-3"><strong>3. Preview, then pay</strong><br />Send the order on WhatsApp and pay with eSewa, Khalti, FonePay or IME Pay.</li>
          </ol>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm font-bold">
            <a href={"/guides/how-to-top-up-" + slug} className="py-1.5 text-[var(--accent-text)] underline underline-offset-4">{game.name} price list &amp; guide →</a>
            <a href="/guides/payment-guide" className="py-1.5 text-[var(--accent-text)] underline underline-offset-4">Payment guide →</a>
            <a href="/guides/how-to-find-your-player-id" className="py-1.5 text-[var(--accent-text)] underline underline-offset-4">Find your Player ID →</a>
          </p>
          {guideBySlug("how-to-top-up-" + slug)?.faqs && (
            <div className="mt-4 divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)]">
              {guideBySlug("how-to-top-up-" + slug)!.faqs!.map((f) => (
                <details key={f.q} className="group px-4">
                  <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 py-3.5 text-sm font-semibold">{f.q}<ChevronDown className="h-5 w-5 shrink-0 text-[var(--dim)] transition group-open:rotate-180" aria-hidden /></summary>
                  <p className="pb-3.5 text-sm leading-relaxed text-[var(--dim)]">{f.a}</p>
                </details>
              ))}
            </div>
          )}
        </section>
      )}

      <section aria-label="More games" className="mt-9">
        <h2 className="font-display flex items-center gap-2 text-lg font-extrabold tracking-tight text-[var(--ink-deep)]"><span aria-hidden className="h-5 w-1.5 rounded-full bg-[var(--accent)]" />More games</h2>
        <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
          {related.map((g, i) => <GameTile key={g.slug} game={g} index={i + 3} onClick={() => onGame(g.slug)} />)}
        </div>
      </section>

      <section aria-label="Popular subscriptions" className="mt-9">
        <h2 className="font-display flex items-center gap-2 text-lg font-extrabold tracking-tight text-[var(--ink-deep)]"><span aria-hidden className="h-5 w-1.5 rounded-full bg-[var(--accent)]" />Popular subscriptions in Nepal</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {SUBSCRIPTIONS.map((sub) => (
            <a key={sub.slug} href={"/subscriptions/" + sub.slug} className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-bold text-[var(--ink)] shadow-[var(--shadow-soft)] transition hover:border-[var(--ink)]">
              {sub.name} · from {rs(Math.min(...sub.plans.map((pl) => pl.price)))}
            </a>
          ))}
        </div>
      </section>

      {!game.comingSoon && (
        <div className="fixed inset-x-0 bottom-[76px] z-40 sm:hidden">
          <div className="mx-3 flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] py-2 pl-3 pr-2 shadow-[var(--shadow-lift)] min-[390px]:gap-2 min-[390px]:pl-4">
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-[11px] text-[var(--dim)]">{selected ? `${selected.name} × ${qty}` : hint}</p>
              <p className="font-display truncate text-base font-extrabold text-[var(--accent-text)] min-[390px]:text-lg">{selected ? rs(total) : "—"}</p>
            </div>
            <button type="button" disabled={!valid} onClick={add}
              className="shrink-0 rounded-lg border border-[var(--ink)]/40 px-2.5 py-3 text-[13px] font-bold text-[var(--ink)] disabled:opacity-40 min-[390px]:px-3.5 min-[390px]:text-sm">Add to Cart</button>
            <button type="button" disabled={!valid} onClick={buy}
              className="font-display shrink-0 rounded-lg bg-[var(--accent)] px-3 py-3 text-[13px] font-extrabold text-[var(--on-accent)] disabled:opacity-40 min-[390px]:px-4 min-[390px]:text-sm">Buy Now</button>
          </div>
        </div>
      )}

      {helpOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center" role="dialog" aria-modal="true"
          aria-label={`Where to find your ${game.idLabel}`} onClick={() => setHelpOpen(false)}>
          <div className="w-full max-w-md animate-pop rounded-t-2xl bg-[var(--surface)] p-5 pb-safe shadow-2xl sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-lg font-extrabold">Where to find your {game.idLabel}?</h2>
              <button type="button" aria-label="Close help" onClick={() => setHelpOpen(false)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)]"><X className="h-5 w-5" aria-hidden /></button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{game.idHelp}</p>
            <p className="mt-3 flex items-start gap-1.5 text-xs text-[var(--dim)]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]" aria-hidden />
              We never ask for your password or login details — only your {game.idLabel}.
            </p>
            <button type="button" onClick={() => setHelpOpen(false)} className="font-display mt-4 w-full rounded-lg bg-[var(--accent)] py-3 font-extrabold text-[var(--on-accent)]">Got it</button>
          </div>
        </div>
      )}
    </main>
  );
}

function QtyControl({ qty, label, onQty }: { qty: number; label: string; onQty: (q: number) => void }) {
  return (
    <span className="flex items-center gap-2">
      <button type="button" aria-label={`Decrease quantity of ${label}`} onClick={() => onQty(qty - 1)} className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)]"><Minus className="h-3.5 w-3.5" aria-hidden /></button>
      <span className="min-w-5 text-center text-sm font-bold" aria-live="polite">{qty}</span>
      <button type="button" aria-label={`Increase quantity of ${label}`} onClick={() => onQty(Math.min(20, qty + 1))} className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)]"><Plus className="h-3.5 w-3.5" aria-hidden /></button>
    </span>
  );
}

function SubPage({ slug, onBack, onSub, onGame, onAdd, onBuyNow }: {
  slug: string; onBack: () => void; onSub: (slug: string) => void; onGame: (slug: string) => void;
  onAdd: (item: CartItem) => void; onBuyNow: (item: CartItem) => void;
}) {
  const sub = SUBSCRIPTIONS.find((x) => x.slug === slug);
  const [plan, setPlan] = useState(sub?.plans[0] ?? null);
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  if (!sub) return (
    <main className="mx-auto max-w-7xl px-4 py-10"><p>Subscription not found.</p>
      <a href="/" className="mt-3 inline-block py-2 font-bold text-[var(--accent-text)]">← Back to store</a></main>
  );
  const seo = SUB_SEO[sub.slug];
  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());
  const needsEmail = plan?.email || sub.brand === "Canva";
  const valid = !!plan && !sub.soldOut && (!needsEmail || emailOk);
  const build = (): CartItem | null => {
    if (!valid || !plan) { setTouched(true); return null; }
    return { key: `sub:${sub.name}|${plan.label}`, title: sub.name, pack: plan.label, price: plan.price, qty: 1,
      idLabel: needsEmail ? "Email" : "Delivery", idValue: needsEmail ? email.trim() : "WhatsApp", zoneLabel: "", zoneValue: "", inGameName: "", image: sub.image };
  };
  const from = Math.min(...sub.plans.map((pl) => pl.price));
  return (
    <main className="mx-auto max-w-7xl px-3 pb-10 sm:px-4">
      <nav aria-label="Breadcrumb" className="mt-3 flex flex-wrap items-center gap-1.5 text-sm font-semibold text-[var(--dim)]">
        <a href="/" onClick={(e) => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); onBack(); } }} className="flex items-center gap-1.5 py-1.5"><ArrowLeft className="h-4 w-4" aria-hidden /> Home</a>
        <span aria-hidden>/</span><span aria-current="page" className="py-1.5 text-[var(--ink)]">{sub.name}</span>
      </nav>
      <div className="mt-2.5 flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:gap-5 sm:p-5">
        <img src={sub.image} alt={`${sub.name} subscription in Nepal`} width={384} height={384} decoding="async" fetchPriority="high"
          className="h-16 w-16 shrink-0 rounded-xl object-cover min-[390px]:h-20 min-[390px]:w-20 sm:h-24 sm:w-24" />
        <div className="min-w-0">
          <h1 className="font-display break-words text-lg font-extrabold leading-tight tracking-tight text-[var(--ink-deep)] min-[390px]:text-xl sm:text-3xl">{seo?.phrase ?? `${sub.name} Price in Nepal`}</h1>
          <p className="mt-1 text-[13px] text-[var(--dim)]">{sub.note}</p>
          <p className="mt-1 flex items-center gap-1 text-[13px] font-semibold text-[var(--accent-text)]">
            <Clock className="h-4 w-4" aria-hidden /> {sub.brand === "Spotify" && spotifyOffer() ? "3-day offer · Ends Jan 5, 6:15 PM Nepal time" : `From ${rs(from)} · Delivery via WhatsApp`}
          </p>
        </div>
      </div>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--dim)]">{seo?.intro}</p>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section aria-label="Choose your plan" className="rounded-2xl bg-[var(--surface)] p-4 shadow-[var(--shadow-soft)] sm:p-5">
          <h2 className="font-display text-base font-extrabold sm:text-lg">1. Choose your plan</h2>
          <div className="mt-3 grid gap-2">
            {sub.plans.map((pl) => {
              const active = plan?.label === pl.label;
              return (
                <button key={pl.label} type="button" aria-pressed={active} aria-label={`${pl.label}, ${rs(pl.price)}`} onClick={() => setPlan(pl)}
                  className={`flex min-h-14 items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 text-left transition active:scale-[0.99] ${active ? "border-[var(--accent)] bg-[var(--ink-soft)]" : "border-[var(--border)] bg-[var(--surface)]"}`}>
                  <span className="flex min-w-0 items-center gap-2 break-words text-sm font-semibold">
                    <span aria-hidden className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${active ? "border-transparent bg-[var(--accent)]" : "border-[var(--border)]"}`}>{active && <Check className="h-3.5 w-3.5" />}</span>
                    {pl.label}
                  </span>
                  <span className="flex shrink-0 flex-col items-end text-right">
                    {pl.orig && pl.orig > pl.price && <span className="rounded bg-[var(--danger)]/10 px-1.5 py-0.5 text-[10px] font-extrabold text-[var(--danger)]">Save {Math.round((1 - pl.price / pl.orig) * 100)}%</span>}
                    {pl.orig && <span className="text-[13px] font-semibold text-[var(--dim)] line-through">{rs(pl.orig)}</span>}
                    <span className="font-display font-extrabold text-[var(--accent-text)]">{rs(pl.price)}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <h2 className="font-display mt-6 text-base font-extrabold sm:text-lg">How {sub.name} works in Nepal</h2>
          <ol className="mt-3 grid gap-2 text-sm leading-relaxed text-[var(--text)]">
            <li className="rounded-xl bg-[var(--peach-soft)] px-3.5 py-3"><strong>1. Choose your plan</strong> — prices are in Nepali Rupees, no hidden charge.</li>
            <li className="rounded-xl bg-[var(--peach-soft)] px-3.5 py-3"><strong>2. Check the order preview</strong> — plan and total in Rs. before you pay anything.</li>
            <li className="rounded-xl bg-[var(--peach-soft)] px-3.5 py-3"><strong>3. Send your order on WhatsApp</strong> and pay with eSewa, Khalti, FonePay or IME Pay. Delivery/activation details come on WhatsApp after payment is confirmed.</li>
          </ol>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm font-bold">
            <a href="/guides/subscriptions-guide" className="py-1.5 text-[var(--accent-text)] underline underline-offset-4">How subscriptions work →</a>
            <a href="/guides/payment-guide" className="py-1.5 text-[var(--accent-text)] underline underline-offset-4">Payment guide →</a>
            <a href="/guides/faq" className="py-1.5 text-[var(--accent-text)] underline underline-offset-4">FAQ →</a>
          </p>
          {seo?.faqs && (
            <div className="mt-4 divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)]">
              {seo.faqs.map((f) => (
                <details key={f.q} className="group px-4">
                  <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 py-3.5 text-sm font-semibold">{f.q}<ChevronDown className="h-5 w-5 shrink-0 text-[var(--dim)] transition group-open:rotate-180" aria-hidden /></summary>
                  <p className="pb-3.5 text-sm leading-relaxed text-[var(--dim)]">{f.a}</p>
                </details>
              ))}
            </div>
          )}
        </section>

        <section aria-label="Order summary" className="h-fit rounded-2xl bg-[var(--surface)] p-4 shadow-[var(--shadow-soft)] sm:p-5 lg:sticky lg:top-24">
          <h2 className="font-display text-base font-extrabold sm:text-lg">2. Your details</h2>
          {needsEmail ? (
            <>
              <label className="mt-3.5 block text-sm font-bold" htmlFor="sub-page-email">Your email *</label>
              <input id="sub-page-email" type="email" value={email} onBlur={() => setTouched(true)} onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com" autoComplete="email" inputMode="email" aria-invalid={touched && !emailOk} className={INPUT} />
              {touched && !emailOk && <p role="alert" className="mt-2.5 rounded-2xl bg-[var(--danger)]/15 px-3 py-2.5 text-sm font-semibold text-red-700">Enter your email — delivery/activation goes there.</p>}
            </>
          ) : (
            <p className="mt-3 rounded-xl bg-[var(--peach-soft)] p-4 text-sm leading-relaxed">Account details will be sent on WhatsApp after payment. No email or password needed.</p>
          )}
          <dl className="mt-4 space-y-1.5 border-t border-[var(--border)] pt-3 text-sm" aria-label="Order summary">
            <div className="flex items-center justify-between gap-3">
              <dt className="min-w-0 truncate text-[var(--dim)]">{plan ? plan.label : "Plan not selected"}</dt>
              <dd className="shrink-0 font-semibold">{plan ? rs(plan.price) : "—"}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 pt-1">
              <dt className="font-bold">Total</dt>
              <dd className="font-display text-[22px] font-extrabold text-[var(--accent-text)]">{plan ? rs(plan.price) : "—"}</dd>
            </div>
          </dl>
          <button type="button" disabled={!valid} onClick={() => { const it = build(); if (it) onBuyNow(it); }}
            className="font-display mt-3 w-full rounded-lg bg-[var(--accent)] py-3.5 font-extrabold text-[var(--on-accent)] transition active:scale-[0.99] disabled:opacity-40">
            Buy Now{plan ? ` — ${rs(plan.price)}` : ""}
          </button>
          <button type="button" disabled={!valid} onClick={() => { const it = build(); if (it) onAdd(it); }}
            className="mt-2 w-full rounded-lg border-2 border-[var(--ink)]/25 py-3.5 font-bold text-[var(--ink)] transition active:scale-[0.99] disabled:opacity-40">Add to Cart</button>
          <div className="mt-4"><PaymentStrip /></div>
          <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-[var(--dim)]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]" aria-hidden />
            Order preview before payment. We never ask for your password.
          </p>
        </section>
      </div>

      <section aria-label="More subscriptions" className="mt-9">
        <h2 className="font-display flex items-center gap-2 text-lg font-extrabold tracking-tight text-[var(--ink-deep)]"><span aria-hidden className="h-5 w-1.5 rounded-full bg-[var(--accent)]" />More subscriptions</h2>
        <div className={`mt-3 ${GRID}`}>
          {SUBSCRIPTIONS.filter((x) => x.slug !== slug).map((x) => (
            <ProductCard key={x.slug} image={x.image} alt={`${x.name} subscription`} name={x.name} sub={x.brand}
              price={Math.min(...x.plans.map((pl) => pl.price))} delivery="Via WhatsApp"
              badge={x.soldOut ? "soldout" : x.hot ? "hot" : null} disabled={x.soldOut}
              ariaLabel={`${x.name} price in Nepal, from ${rs(Math.min(...x.plans.map((pl) => pl.price)))}`}
              href={"/subscriptions/" + x.slug} onClick={() => onSub(x.slug)} />
          ))}
        </div>
      </section>

      <section aria-label="Popular game top-ups" className="mt-9">
        <h2 className="font-display flex items-center gap-2 text-lg font-extrabold tracking-tight text-[var(--ink-deep)]"><span aria-hidden className="h-5 w-1.5 rounded-full bg-[var(--accent)]" />Popular game top-ups in Nepal</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {GAMES.filter((g) => g.popular || g.slug === "tiktok-coins").map((g) => (
            <a key={g.slug} href={"/games/" + g.slug} onClick={(e) => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); onGame(g.slug); } }}
              className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-bold text-[var(--ink)] shadow-[var(--shadow-soft)] transition hover:border-[var(--ink)]">
              {g.name} {g.currency} · from {rs(fromPrice(g.slug) ?? 0)}
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}

function SubSheet({ sub, onClose, onAdd, onBuyNow }: {
  sub: Subscription; onClose: () => void; onAdd: (item: CartItem) => void; onBuyNow: (item: CartItem) => void;
}) {
  const [plan, setPlan] = useState(sub.plans[0] ?? null);
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());
  const needsEmail = plan?.email || sub.brand === "Canva";
  const valid = !!plan && (!needsEmail || emailOk);
  const build = (): CartItem | null => {
    if (!valid || !plan) { setTouched(true); return null; }
    return { key: `sub:${sub.name}|${plan.label}`, title: sub.name, pack: plan.label, price: plan.price, qty: 1,
      idLabel: needsEmail ? "Email" : "Delivery", idValue: needsEmail ? email.trim() : "WhatsApp", zoneLabel: "", zoneValue: "", inGameName: "", image: sub.image };
  };
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center" role="dialog" aria-modal="true" aria-label={sub.name} onClick={onClose}>
      <div className="plan-sheet max-h-[92dvh] w-full max-w-lg overflow-y-auto overscroll-contain animate-pop rounded-t-2xl bg-[var(--surface)] p-5 pb-safe shadow-2xl sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start gap-3">
          <img src={sub.image} alt={`${sub.name} subscription`} width={384} height={384} decoding="async" className="h-14 w-14 shrink-0 rounded-2xl object-cover" />
          <div className="min-w-0">
            <h2 className="font-display text-lg font-extrabold leading-tight">{sub.name}</h2>
            <p className="mt-0.5 text-[13px] leading-relaxed text-[var(--dim)]">{sub.note}</p>
            <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-[var(--accent-text)]"><Clock className="h-3.5 w-3.5" aria-hidden /> {sub.brand === "Spotify" && spotifyOffer() ? "3-day offer · Ends Jan 5, 6:15 PM Nepal time" : "Payment details via WhatsApp"}</p>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)]"><X className="h-5 w-5" aria-hidden /></button>
        </div>
        <p className="font-display mt-4 text-sm font-extrabold">Choose your plan</p>
        <div className="mt-2 grid gap-2">
          {sub.plans.map((p) => {
            const active = plan?.label === p.label;
            return (
              <button key={p.label} type="button" aria-pressed={active} aria-label={`${p.label}, ${rs(p.price)}`} onClick={() => setPlan(p)}
                className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 text-left transition active:scale-[0.99] ${active ? "border-[var(--accent)] bg-[var(--ink-soft)]" : "border-[var(--border)] bg-[var(--surface)]"}`}>
                <span className="flex min-w-0 items-center gap-2 break-words text-sm font-semibold">
                  <span aria-hidden className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${active ? "border-transparent bg-[var(--accent)]" : "border-[var(--border)]"}`}>{active && <Check className="h-3.5 w-3.5" />}</span>
                  {p.label}
                </span>
                <span className="flex shrink-0 flex-col items-end text-right">
                  {p.orig && p.orig > p.price && <span className="mr-1.5 rounded bg-[var(--danger)]/10 px-1.5 py-0.5 text-[10px] font-extrabold text-[var(--danger)]">Save {Math.round((1 - p.price / p.orig) * 100)}%</span>}
                  {p.orig && <span className="mr-1.5 text-[13px] font-semibold text-[var(--dim)] line-through">{rs(p.orig)}</span>}
                  <span className="font-display font-extrabold text-[var(--accent-text)]">{rs(p.price)}</span>
                </span>
              </button>
            );
          })}
        </div>
        {(needsEmail || sub.plans.some(p => p.email)) && <div className="mt-4 min-h-24">{needsEmail ? <><label className="block text-sm font-bold" htmlFor="sub-email">Your email *</label>
        <input id="sub-email" type="email" value={email} onBlur={() => setTouched(true)} onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com" autoComplete="email" aria-invalid={touched && !emailOk} className={INPUT} />
        {touched && !emailOk && <p role="alert" className="mt-2.5 rounded-2xl bg-[var(--danger)]/15 px-3 py-2.5 text-sm font-semibold text-red-700">Enter your email — delivery/activation goes there.</p>}</> : <p className="rounded-xl bg-[var(--peach-soft)] p-4 text-sm">Account details will be sent on WhatsApp after payment. No email needed.</p>}</div>}
        <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 text-sm">
          <span className="text-[var(--dim)]">Selected plan total</span>
          <span className="font-display text-xl font-extrabold text-[var(--accent-text)]">{plan ? rs(plan.price) : "—"}</span>
        </div>

        <div className="mt-4"><PaymentStrip /></div>
        <button type="button" disabled={!valid} onClick={() => { const it = build(); if (it) onBuyNow(it); }}
          className="font-display mt-3 w-full rounded-lg bg-[var(--accent)] py-3.5 font-extrabold text-[var(--on-accent)] disabled:opacity-40">
          Buy Now{plan ? ` — ${rs(plan.price)}` : ""}
        </button>
        <button type="button" disabled={!valid} onClick={() => { const it = build(); if (it) onAdd(it); }}
          className="mt-2 w-full rounded-lg border-2 border-[var(--ink)]/25 py-3.5 font-bold text-[var(--ink)] disabled:opacity-40">Add to Cart</button>
      </div>
    </div>
  );
}

function CartDrawer({ cart, total, onClose, onQty, onRemove, onCheckout }: {
  cart: CartItem[]; total: number; onClose: () => void;
  onQty: (i: number, q: number) => void; onRemove: (i: number) => void; onCheckout: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center" role="dialog" aria-modal="true" aria-label="Cart" onClick={onClose}>
      <div className="max-h-[92dvh] w-full max-w-lg overflow-y-auto overscroll-contain animate-pop rounded-t-2xl bg-[var(--surface)] p-5 pb-safe shadow-2xl sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-extrabold">Your cart{cart.length > 0 ? ` (${cart.reduce((s, i) => s + i.qty, 0)})` : ""}</h2>
          <button type="button" aria-label="Close cart" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)]"><X className="h-5 w-5" aria-hidden /></button>
        </div>
        {cart.length === 0 ? (
          <p className="py-10 text-center text-sm text-[var(--dim)]">Cart is empty. Pick a game and choose your pack.</p>
        ) : (
          <>
            <div className="mt-4 grid gap-2.5">
              {cart.map((item, i) => (
                <div key={`${item.key}-${item.idValue}-${i}`} className="flex gap-3 rounded-xl border border-[var(--border)] p-3">
                  <img src={item.image} alt={item.title} width={384} height={384} decoding="async" loading="lazy" className="h-14 w-14 shrink-0 rounded-2xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{item.title}</p>
                    <p className="truncate text-[13px] text-[var(--dim)]">{item.pack} · {rs(item.price)} each</p>
                    <p className="truncate text-xs text-[var(--dim)]">{item.idLabel}: {item.idValue}{item.zoneLabel && item.zoneValue ? ` · ${item.zoneLabel}: ${item.zoneValue}` : ""}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <QtyControl qty={item.qty} label={`${item.title} ${item.pack}`} onQty={(q) => onQty(i, q)} />
                      <span className="font-display font-extrabold text-[var(--accent-text)]">{rs(item.price * item.qty)}</span>
                    </div>
                  </div>
                  <button type="button" aria-label={`Remove ${item.title} ${item.pack} from cart`} onClick={() => onRemove(i)} className="h-fit p-1 text-[var(--dim)]"><Trash2 className="h-5 w-5" aria-hidden /></button>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3">
              <span className="text-sm text-[var(--dim)]">Total</span>
              <span className="font-display text-xl font-extrabold text-[var(--accent-text)]">{rs(total)}</span>
            </div>
            <div className="mt-4"><PaymentStrip /></div>
            <button type="button" onClick={onCheckout} className="font-display mt-3 w-full rounded-lg bg-[var(--accent)] py-3.5 font-extrabold text-[var(--on-accent)]">Checkout — preview order</button>
            <p className="mt-2 text-center text-xs text-[var(--dim)]">No payment yet. You preview the full order before paying.</p>
          </>
        )}
      </div>
    </div>
  );
}

function Checkout({ cart, total, onBack, onPlaced, onTrack, onQty, onRemove }: {
  cart: CartItem[]; total: number; onBack: () => void; onPlaced: () => void; onTrack: () => void;
  onQty: (i: number, q: number) => void; onRemove: (i: number) => void;
}) {
  const [savedCustomer] = useState(() => loadJSON<{ name: string; whatsapp: string; email: string }>("st-customer-v1", { name: "", whatsapp: "", email: "" }));
  const [name, setName] = useState(savedCustomer.name);
  const [whatsapp, setWhatsapp] = useState(savedCustomer.whatsapp);
  const [email, setEmail] = useState(savedCustomer.email);
  useEffect(() => saveJSON("st-customer-v1", { name, whatsapp, email }), [name, whatsapp, email]);
  const [copied, setCopied] = useState(false);
  const [copiedOrder, setCopiedOrder] = useState(false);
  const [payment, setPayment] = useState<PaymentId>("esewa");
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState<{ code: string; total: number; text: string } | null>(null);
  const place = useMutation({
    mutationFn: () => api.placeOrder({
      customerName: name.trim(), customerWhatsapp: whatsapp.trim(), customerEmail: email.trim(), paymentMethod: payment,
      items: cart.map((i) => ({ key: i.key, title: i.title, pack: i.pack, qty: i.qty, idLabel: i.idLabel,
        idValue: i.idValue, zoneLabel: i.zoneLabel, zoneValue: i.zoneValue, inGameName: i.inGameName })),
    }),
    onSuccess: (res) => {
      if (!res.ok) { setError(res.error || "Order could not be placed. Please try again."); return; }
      const lines = ["Namaste Cheap TopUp Nepal! 🙏", "Ma order garna chahanchhu.", "",
        `🧾 *Order Code:* ${res.code}`, "------------------------------",
        ...cart.flatMap((i, idx) => [`*${idx + 1}. ${i.title}*`, `Package: ${i.pack}`, `Quantity: ${i.qty}`,
          `${i.idLabel}: ${i.idValue}`,
          ...(i.zoneLabel && i.zoneValue ? [`${i.zoneLabel}: ${i.zoneValue}`] : []),
          ...(i.inGameName ? [`In-Game Name: ${i.inGameName}`] : []),
          `Price: ${rs(i.price * i.qty)}`, ""]),
        "------------------------------", `💰 *Total: ${rs(res.totalNpr)}*`,
        `👤 Name: ${name.trim()}`, `💳 Payment: ${paymentName(payment)}`, "",
        "Payment details pathaidinu hola. Dhanyabad!"];
      saveJSON("ct-last-order-v1", res.code);
      setPlaced({ code: res.code, total: res.totalNpr, text: lines.join("\n") });
      onPlaced();
      window.location.assign(waLink(lines.join("\n")));
    },
    onError: () => setError("Order could not be placed. Check your connection and try again."),
  });
  useEffect(() => { if (placed) window.scrollTo({ top: 0 }); }, [placed]);
  const submit = () => {
    if (place.isPending) return;
    if (cart.some(i => refreshCart([i])[0]?.price !== i.price)) return setError("Prices changed. Refresh to review your total.");
    if (cart.length === 0) return setError("Your cart is empty.");
    if (!name.trim()) return setError("Enter your name.");
    if (whatsapp.replace(/\D/g, "").length < 7) return setError("Enter your WhatsApp number so we can reach you.");
    if (email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) return setError("Email looks wrong — fix it or leave it empty.");
    setError(""); place.mutate();
  };

  if (placed) return (
    <main className="mx-auto max-w-xl px-4 pb-16 pt-10 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--success)] text-white"><Check className="h-8 w-8" aria-hidden /></span>
      <h1 className="font-display mt-4 text-2xl font-extrabold">Order ready to send</h1>
      <p className="mt-2 flex flex-wrap items-center justify-center gap-2 text-sm text-[var(--dim)]">
        Your order code is <span className="font-display text-base font-extrabold text-[var(--accent-text)]">{placed.code}</span> · Total {rs(placed.total)}
        <button type="button" aria-label="Copy order code"
          onClick={async () => { try { await navigator.clipboard.writeText(placed.code); setCopied(true); window.setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); } }}
          className="flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-extrabold text-[var(--ink)] active:scale-95">
          {copied ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />} {copied ? "Copied" : "Copy code"}
        </button>
      </p>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[var(--dim)]">
        If WhatsApp didn’t open, tap below. Send the message to confirm your order. We will share {paymentName(payment)} payment details there, and your top-up starts as soon as payment is confirmed.
      </p>
      <a href={waLink(placed.text)} target="_blank" rel="noreferrer"
        className="font-display mt-6 flex items-center justify-center gap-2 rounded-xl bg-[var(--wa)] px-6 py-4 text-lg font-extrabold text-white">
        <WhatsAppLogo className="h-7 w-7" /> Send order on WhatsApp
      </a>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <button type="button" aria-label="Copy order details"
          onClick={async () => { try { await navigator.clipboard.writeText(placed.text); setCopiedOrder(true); window.setTimeout(() => setCopiedOrder(false), 2000); } catch { setCopiedOrder(false); } }}
          className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-bold">
          {copiedOrder ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />} {copiedOrder ? "Copied" : "Copy order details"}
        </button>
        <button type="button" onClick={onTrack} className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-bold">Track this order</button>
        <button type="button" onClick={onBack} className="rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-bold">Back to games</button>
      </div>
      <p className="mt-5 text-xs text-[var(--dim)]">Keep your order code safe — you need it to track your order.</p>
    </main>
  );

  return (
    <main className="mx-auto max-w-7xl px-3 pb-28 sm:px-4 sm:pb-16">
      <button type="button" onClick={onBack} className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-[var(--dim)]"><ArrowLeft className="h-4 w-4" aria-hidden /> Continue shopping</button>
      <h1 className="font-display mt-2.5 text-2xl font-extrabold tracking-tight text-[var(--ink-deep)]">Order preview</h1>
      <p className="mt-1 text-sm text-[var(--dim)]">Check everything carefully before payment. You can change quantities here. No payment is taken on this page.</p>
      <div className="max-w-xl"><Steps current={3} /></div>
      <ul className="mt-3.5 flex flex-wrap gap-1.5 text-xs font-bold text-[var(--ink)]" aria-label="Checkout trust">
        <li className="flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5"><ShieldCheck className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden /> No password, ever</li>
        <li className="flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5"><Wallet className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden /> Exact total, no extra charge</li>
        <li className="flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5"><PackageSearch className="h-3.5 w-3.5 text-[var(--ink)]" aria-hidden /> Order code for tracking</li>
        <li className="flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5"><WhatsAppLogo className="h-4 w-4" /> Payment details on WhatsApp</li>
      </ul>
      {cart.length === 0 ? (
        <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-soft)] px-4 py-10 text-center">
          <p className="text-sm text-[var(--dim)]">Your cart is empty.</p>
          <button type="button" onClick={onBack} className="font-display mt-4 rounded-2xl bg-[var(--accent)] px-5 py-3 font-extrabold text-[var(--on-accent)]">Browse games</button>
        </div>
      ) : (
        <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_400px]">
          <section aria-label="Order items" className="h-fit rounded-2xl bg-[var(--surface)] p-4 shadow-[var(--shadow-soft)] ring-1 ring-[var(--border)]/60 sm:p-5">
            <h2 className="font-display font-extrabold">Your items</h2>
            <div className="mt-3 grid gap-3">
              {cart.map((item, i) => (
                <div key={`${item.key}-${i}`} className="flex gap-3">
                  <img src={item.image} alt={item.title} width={384} height={384} decoding="async" loading="lazy" className="h-14 w-14 shrink-0 rounded-2xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold">{item.title} — {item.pack}</p>
                    <p className="break-words text-xs leading-relaxed text-[var(--dim)]">
                      {item.idLabel}: <span className="font-semibold text-[var(--text)]">{item.idValue}</span>
                      {item.zoneLabel && item.zoneValue ? <> · {item.zoneLabel}: <span className="font-semibold text-[var(--text)]">{item.zoneValue}</span></> : null}
                      {item.inGameName ? <> · In-Game Name: {item.inGameName}</> : null}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <QtyControl qty={item.qty} label={`${item.title} ${item.pack}`} onQty={(q) => onQty(i, q)} />
                      <span className="text-xs text-[var(--dim)]">{rs(item.price)} each</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end justify-between">
                    <span className="font-display font-extrabold">{rs(item.price * item.qty)}</span>
                    <button type="button" aria-label={`Remove ${item.title} ${item.pack}`} onClick={() => onRemove(i)} className="p-1 text-[var(--dim)]"><Trash2 className="h-5 w-5" aria-hidden /></button>
                  </div>
                </div>
              ))}
            </div>
            <dl className="mt-4 space-y-1.5 border-t border-[var(--border)] pt-3 text-sm">
              <div className="flex items-center justify-between"><dt className="text-[var(--dim)]">Subtotal</dt><dd className="font-semibold">{rs(total)}</dd></div>
              <div className="flex items-center justify-between"><dt className="text-[var(--dim)]">Extra charge</dt><dd className="font-semibold text-[var(--success)]">None</dd></div>
              <div className="flex items-center justify-between pt-1"><dt className="font-bold">Total to pay</dt><dd className="font-display text-2xl font-extrabold text-[var(--accent-text)]">{rs(total)}</dd></div>
            </dl>
            <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-[var(--dim)]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]" aria-hidden />
              Wrong ID? Go back and fix it now — completed top-ups to a wrong ID cannot be reversed.
            </p>
          </section>
          <section aria-label="Your details and payment" className="h-fit rounded-2xl bg-[var(--surface)] p-4 shadow-[var(--shadow-soft)] ring-1 ring-[var(--border)]/60 sm:p-5 lg:sticky lg:top-24">
            <h2 className="font-display font-extrabold">Your details</h2>
            <label className="mt-3.5 block text-sm font-bold" htmlFor="co-name">Your name *</label>
            <input {...FIELDS.placeOrder.customerName} id="co-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" autoComplete="name" className={INPUT} />
            <label className="mt-3 block text-sm font-bold" htmlFor="co-wa">WhatsApp number *</label>
            <input {...FIELDS.placeOrder.customerWhatsapp} id="co-wa" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="98XXXXXXXX" inputMode="tel" autoComplete="tel" className={INPUT} />
            <label className="mt-3 block text-sm font-bold" htmlFor="co-email">Email <span className="font-normal text-[var(--dim)]">(optional)</span></label>
            <input {...FIELDS.placeOrder.customerEmail} id="co-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" className={INPUT} />
            <p className="mt-4 text-sm font-bold">Preferred payment method</p>
            <div className="mt-2 grid grid-cols-2 gap-2" role="group" aria-label="Payment method: eSewa, Khalti, FonePay or IME Pay">
              {PAYMENTS.map((p) => (
                <button key={p.id} type="button" aria-pressed={payment === p.id} aria-label={`Pay with ${p.name}`} onClick={() => setPayment(p.id)}
                  className={`relative flex min-h-[84px] min-w-0 flex-col items-center justify-center gap-1.5 rounded-xl border-2 px-2 py-2.5 text-sm font-bold transition active:scale-[0.98] ${payment === p.id ? "border-[var(--accent)] bg-[var(--ink-soft)] text-[var(--ink-deep)]" : "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"}`}>
                  {payment === p.id && <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--on-accent)]"><Check className="h-3.5 w-3.5" aria-hidden /></span>}
                  <span className="flex h-10 max-w-full items-center justify-center overflow-hidden rounded-md bg-white px-2">
                    <PaymentLogo pay={p} className={p.id === "imepay" || p.id === "khalti" ? "h-8" : "h-6"} />
                  </span>
                  <span>{p.name}</span>
                </button>
              ))}
            </div>
            <p className="mt-2.5 flex items-start gap-2 rounded-xl border border-dashed border-[var(--border)] bg-[var(--peach-soft)] px-3 py-2.5 text-xs leading-relaxed text-[var(--dim)]">
              <WhatsAppLogo className="mt-0.5 h-5 w-5" />
              <span>Send your order on WhatsApp to receive {paymentName(payment)} payment details. No payment is taken here.</span>
            </p>
            {error && <p role="alert" className="mt-3 rounded-2xl bg-[var(--danger)]/15 px-3 py-2.5 text-sm font-semibold text-red-700">{error}</p>}
            <button type="button" disabled={place.isPending} onClick={submit}
              className="font-display mt-4 w-full rounded-lg bg-[var(--accent)] py-3.5 font-extrabold text-[var(--on-accent)] disabled:opacity-60">
              {place.isPending ? "Opening WhatsApp…" : `Continue to WhatsApp — ${rs(total)}`}
            </button>
            <p className="mt-2 text-center text-xs text-[var(--dim)]">Next step opens WhatsApp with your order ready to send to +977 9840661406.</p>
          </section>
        </div>
      )}
    </main>
  );
}

type TrackResult = ApiResponse<typeof api, "trackOrder">;
function TrackPage({ onBack }: { onBack: () => void }) {
  const [code, setCode] = useState(() => loadJSON<string>("ct-last-order-v1", ""));
  const [result, setResult] = useState<TrackResult | null>(null);
  const [error, setError] = useState("");
  const track = useMutation({
    mutationFn: () => api.trackOrder({ code: code.trim().toUpperCase() }),
    onSuccess: (res) => { setResult(res); if (res.found) saveJSON("ct-last-order-v1", code.trim().toUpperCase()); setError(res.found ? "" : "No order found with that code. Check the code and try again."); },
    onError: () => setError("Could not check right now. Try again."),
  });
  const order = result?.order ?? null;
  return (
    <main className="mx-auto max-w-xl px-3 pb-16 sm:px-4">
      <button type="button" onClick={onBack} className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-[var(--dim)]"><ArrowLeft className="h-4 w-4" aria-hidden /> Back to games</button>
      <h1 className="font-display mt-2.5 text-2xl font-extrabold tracking-tight text-[var(--ink-deep)]">Track your order</h1>
      <p className="mt-1 text-sm text-[var(--dim)]">Enter the order code you got at checkout (for example CT-ABC123).</p>
      <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!code.trim()) return setError("Enter your order code."); setError(""); track.mutate(); }}>
        <input {...FIELDS.trackOrder.code} aria-label="Order code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="CT-XXXXXX" autoComplete="off"
          className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base font-bold uppercase shadow-[var(--shadow-soft)] outline-none focus:border-[var(--ink)]" />
        <button type="submit" disabled={track.isPending} className="font-display shrink-0 rounded-lg bg-[var(--accent)] px-5 font-extrabold text-[var(--on-accent)] disabled:opacity-60">
          {track.isPending ? "Checking…" : "Track"}
        </button>
      </form>
      {error && <p role="alert" className="mt-3 rounded-2xl bg-[var(--danger)]/15 px-3 py-2.5 text-sm font-semibold text-red-700">{error}</p>}
      {order && (
        <section aria-label="Order status" className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-soft)] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-display text-lg font-extrabold">{order.code}</p>
            <span className="rounded-full bg-[var(--accent)] px-3 py-1 text-xs font-extrabold text-[var(--on-accent)]">{STATUS_LABEL[order.status] ?? order.status}</span>
          </div>
          <p className="mt-1 text-xs text-[var(--dim)]">
            Placed {new Date(order.createdAt).toLocaleString("en-GB", { timeZone: "Asia/Kathmandu", dateStyle: "medium", timeStyle: "short" })} (Nepal time) · Payment: {paymentName(order.paymentMethod)}
          </p>
          <div className="mt-4 grid gap-2.5">
            {order.items.map((i, idx) => (
              <div key={idx} className="flex items-start justify-between gap-3 text-sm">
                <span className="min-w-0">
                  <span className="font-bold">{i.title} — {i.pack} x{i.qty}</span>
                  <span className="block text-xs text-[var(--dim)]">{i.idLabel}: {i.idValue}{i.zoneLabel && i.zoneValue ? ` · ${i.zoneLabel}: ${i.zoneValue}` : ""}</span>
                </span>
                <span className="font-display shrink-0 font-extrabold">{rs(i.lineTotal)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3">
            <span className="text-sm text-[var(--dim)]">Total</span>
            <span className="font-display text-xl font-extrabold text-[var(--accent-text)]">{rs(order.totalNpr)}</span>
          </div>
          <a href={waLink(["Namaste Cheap TopUp Nepal! 🙏", "Mero order ko update chahiyo.", "", `🧾 Order Code: ${order.code}`, `💰 Total: ${rs(order.totalNpr)}`, "", "Dhanyabad!"].join("\n"))} target="_blank" rel="noreferrer"
            className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-[var(--wa)] py-3.5 font-bold text-white">
            <WhatsAppLogo className="h-6 w-6" /> Ask on WhatsApp
          </a>
        </section>
      )}
    </main>
  );
}

function AdminPage({ onBack }: { onBack: () => void }) {
  const queryClient = useQueryClient();
  const orders = useQuery({ queryKey: ["orders"], queryFn: () => api.listOrders({ limit: 100 }) });
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [adminQuery, setAdminQuery] = useState("");
  const allOrders = orders.data?.orders ?? [];
  const todayNpt = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kathmandu" });
  const summary = [
    { label: "Orders shown", value: String(allOrders.length) },
    { label: "Pending", value: String(allOrders.filter((o) => o.status === "pending").length) },
    { label: "Today (Nepal)", value: String(allOrders.filter((o) => new Date(o.createdAt).toLocaleDateString("en-CA", { timeZone: "Asia/Kathmandu" }) === todayNpt).length) },
    { label: "Completed total", value: rs(allOrders.filter((o) => o.status === "completed").reduce((sum, o) => sum + o.totalNpr, 0)) },
  ];
  const aq = adminQuery.trim().toLowerCase();
  const visibleOrders = allOrders.filter((o) =>
    (statusFilter === "all" || o.status === statusFilter) &&
    (!aq || `${o.code} ${o.customerName} ${o.customerWhatsapp}`.toLowerCase().includes(aq)));
  const update = useMutation({
    mutationFn: (args: { code: string; status: "pending" | "payment_received" | "processing" | "completed" | "cancelled" }) => api.updateOrderStatus(args),
    onSuccess: (res) => { setError(res.ok ? "" : res.error); queryClient.invalidateQueries({ queryKey: ["orders"] }); },
    onError: () => setError("Status could not be updated."),
  });
  return (
    <main className="mx-auto max-w-4xl px-3 pb-16 sm:px-4">
      <button type="button" onClick={onBack} className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-[var(--dim)]"><ArrowLeft className="h-4 w-4" aria-hidden /> Back to store</button>
      <h1 className="font-display mt-2.5 text-2xl font-extrabold tracking-tight text-[var(--ink-deep)]">Orders admin</h1>
      {orders.isPending && (
        <div className="mt-5 grid gap-3" aria-label="Loading orders">
          {[0, 1, 2].map((i) => <div key={i} className="h-28 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-soft)]" />)}
        </div>
      )}
      {orders.error && <p role="alert" className="mt-5 text-sm font-semibold text-red-700">Orders could not be loaded.</p>}
      {orders.data && !orders.data.isOwner && <p className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-soft)] p-5 text-sm text-[var(--dim)]">This admin view is only for the store owner.</p>}
      {error && <p role="alert" className="mt-4 rounded-2xl bg-[var(--danger)]/15 px-3 py-2.5 text-sm font-semibold text-red-700">{error}</p>}
      {orders.data?.isOwner && orders.data.orders.length === 0 && <p className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-soft)] p-5 text-sm text-[var(--dim)]">No orders yet. New checkout orders will appear here.</p>}
      {orders.data?.isOwner && allOrders.length > 0 && (
        <>
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4" aria-label="Order summary">
            {summary.map((item) => (
              <div key={item.label} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 shadow-[var(--shadow-soft)]">
                <p className="text-[11px] font-extrabold uppercase tracking-wide text-[var(--dim)]">{item.label}</p>
                <p className="font-display mt-1 truncate text-xl font-extrabold text-[var(--ink-deep)]">{item.value}</p>
              </div>
            ))}
          </div>
          <div className="mt-3.5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="no-scrollbar -mx-3 flex gap-1.5 overflow-x-auto px-3 pb-0.5 sm:mx-0 sm:px-0" role="group" aria-label="Filter orders by status">
              {([["all", "All"], ...Object.entries(STATUS_LABEL)] as [string, string][]).map(([value, label]) => (
                <button key={value} type="button" aria-pressed={statusFilter === value} onClick={() => setStatusFilter(value)}
                  className={`shrink-0 rounded-lg px-3 py-2 text-[13px] font-bold transition active:scale-95 ${statusFilter === value ? "bg-[var(--ink)] text-white" : "border border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"}`}>
                  {value === "all" ? label : label.split(" — ")[0]}
                </button>
              ))}
            </div>
            <input type="search" aria-label="Search orders by code, name or WhatsApp" value={adminQuery} onChange={(e) => setAdminQuery(e.target.value)}
              placeholder="Search code / name / WhatsApp"
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--ink)] sm:ml-auto sm:max-w-[260px] [&::-webkit-search-cancel-button]:hidden" />
          </div>
          <button type="button"
            onClick={() => {
              const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
              const rows = [["Code", "Placed (Nepal)", "Customer", "WhatsApp", "Email", "Payment", "Items", "Total NPR", "Status"].join(","),
                ...visibleOrders.map((o) => [o.code,
                  new Date(o.createdAt).toLocaleString("en-GB", { timeZone: "Asia/Kathmandu" }),
                  o.customerName, o.customerWhatsapp, o.customerEmail ?? "", paymentName(o.paymentMethod),
                  o.items.map((i) => `${i.title} - ${i.pack} x${i.qty} (${i.idLabel}: ${i.idValue})`).join("; "),
                  String(o.totalNpr), STATUS_LABEL[o.status] ?? o.status].map(esc).join(","))];
              const url = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv" }));
              const a = document.createElement("a"); a.href = url; a.download = "cheap-topup-orders.csv"; a.click();
              URL.revokeObjectURL(url);
            }}
            className="mt-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm font-bold text-[var(--ink)] transition active:scale-95">
            Download orders (CSV)
          </button>
          {visibleOrders.length === 0 && <p className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 text-sm text-[var(--dim)] shadow-[var(--shadow-soft)]">No orders match this filter.</p>}
        </>
      )}
      <div className="mt-5 grid gap-3">
        {visibleOrders.map((o) => (
          <article key={o.code} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-soft)] p-4">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-display font-extrabold">{o.code}</p>
              <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[11px] font-bold text-[var(--dim)]">
                {new Date(o.createdAt).toLocaleString("en-GB", { timeZone: "Asia/Kathmandu", dateStyle: "medium", timeStyle: "short" })}
              </span>
              <span className="font-display ml-auto font-extrabold text-[var(--accent-text)]">{rs(o.totalNpr)}</span>
            </div>
            <p className="mt-1.5 text-sm">{o.customerName} · WhatsApp {o.customerWhatsapp}{o.customerEmail ? ` · ${o.customerEmail}` : ""} · {paymentName(o.paymentMethod)}</p>
            <ul className="mt-2 grid gap-1 text-sm text-[var(--dim)]">
              {o.items.map((i, idx) => (
                <li key={idx}><span className="font-semibold text-[var(--text)]">{i.title} — {i.pack} x{i.qty}</span> · {i.idLabel}: {i.idValue}
                  {i.zoneLabel && i.zoneValue ? ` · ${i.zoneLabel}: ${i.zoneValue}` : ""}{i.inGameName ? ` · IGN: ${i.inGameName}` : ""} · {rs(i.lineTotal)}</li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <label className="text-sm font-bold" htmlFor={`status-${o.code}`}>Status</label>
              <select id={`status-${o.code}`} value={o.status} disabled={update.isPending}
                onChange={(e) => update.mutate({ code: o.code, status: e.target.value as "pending" | "payment_received" | "processing" | "completed" | "cancelled" })}
                className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm font-semibold outline-none">
                {Object.entries(STATUS_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              <a href={`https://wa.me/${o.customerWhatsapp.replace(/\D/g, "").replace(/^0/, "977")}?text=${encodeURIComponent(["Namaste " + o.customerName + "! 🙏", "Cheap TopUp Nepal bata ho.", "", `🧾 Order Code: ${o.code}`, `💰 Total: ${rs(o.totalNpr)}`, ""].join("\n"))}`}
                target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-2xl bg-[var(--wa)] px-3.5 py-2.5 text-sm font-bold text-white">
                <WhatsAppLogo className="h-5 w-5" /> Message customer
              </a>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
