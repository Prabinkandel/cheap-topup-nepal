// Static (Vercel) build: no server. Orders are saved in the customer's
// browser and completed on WhatsApp; tracking reads that local copy.
import { PACKS, SUBSCRIPTIONS } from "./catalog";

export type ApiResponse<T, K extends keyof T> = T[K] extends (...a: never[]) => Promise<infer R> ? R : never;

interface ItemIn {
  key: string; title: string; pack: string; qty: number;
  idLabel: string; idValue: string; zoneLabel: string; zoneValue: string; inGameName: string;
}
interface StoredOrder {
  code: string; customerName: string; customerWhatsapp: string; customerEmail: string | null;
  paymentMethod: string;
  items: (ItemIn & { unitPrice: number; lineTotal: number })[];
  totalNpr: number; status: string; createdAt: string;
}

const LS_KEY = "ct-orders-v1";
function loadOrders(): StoredOrder[] {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || "[]") as StoredOrder[]; } catch { return []; }
}
function saveOrders(o: StoredOrder[]) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(o.slice(0, 50))); } catch { /* ignore */ }
}

function priceFor(key: string): number | undefined {
  if (key.startsWith("sub:")) {
    const [name, label] = key.slice(4).split("|");
    return SUBSCRIPTIONS.find((s) => s.name === name)?.plans.find((p) => p.label === label)?.price;
  }
  const [game, name] = key.split("|");
  return PACKS.find((p) => p.game === game && p.name === name)?.price;
}

function makeCode(): string {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `CT-${s}`;
}

export const api = {
  async placeOrder(args: {
    customerName: string; customerWhatsapp: string; customerEmail: string;
    paymentMethod: "esewa" | "khalti" | "fonepay" | "imepay"; items: ItemIn[];
  }) {
    const items: StoredOrder["items"] = [];
    let total = 0;
    for (const item of args.items) {
      const unitPrice = priceFor(item.key);
      if (unitPrice === undefined) {
        return { ok: false, code: "", totalNpr: 0, error: `Pack not available: ${item.title} ${item.pack}. Refresh and try again.` };
      }
      total += unitPrice * item.qty;
      items.push({ ...item, unitPrice, lineTotal: unitPrice * item.qty });
    }
    const code = makeCode();
    const order: StoredOrder = {
      code, customerName: args.customerName, customerWhatsapp: args.customerWhatsapp,
      customerEmail: args.customerEmail || null, paymentMethod: args.paymentMethod,
      items, totalNpr: total, status: "pending", createdAt: new Date().toISOString(),
    };
    saveOrders([order, ...loadOrders()]);
    return { ok: true, code, totalNpr: total, error: "" };
  },

  async trackOrder(args: { code: string }) {
    const order = loadOrders().find((o) => o.code === args.code.toUpperCase()) ?? null;
    if (!order) return { found: false, order: null };
    const mask = (v: string) => (v.length <= 3 ? "***" : `***${v.slice(-3)}`);
    return {
      found: true,
      order: {
        ...order, customerName: "", customerWhatsapp: "", customerEmail: null,
        items: order.items.map((i) => ({ ...i, idValue: mask(i.idValue), zoneValue: i.zoneValue ? mask(i.zoneValue) : "", inGameName: "" })),
      },
    };
  },

  async listOrders(_args: { limit: number }) {
    return { isOwner: false, orders: [] as StoredOrder[] };
  },

  async updateOrderStatus(_args: { code: string; status: string }) {
    return { ok: false, error: "Owner only." };
  },
};
