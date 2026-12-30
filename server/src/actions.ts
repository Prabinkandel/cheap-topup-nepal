import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { desc, eq } from "drizzle-orm";
import * as schema from "./schema";
import { PRICES } from "./prices";

const itemSchema = z.object({
  key: z.string().min(1).max(200),
  title: z.string().min(1).max(200),
  pack: z.string().min(1).max(200),
  qty: z.number().int().min(1).max(20),
  idLabel: z.string().min(1).max(60),
  idValue: z.string().trim().min(1).max(120),
  zoneLabel: z.string().max(60).default(""),
  zoneValue: z.string().trim().max(120).default(""),
  inGameName: z.string().trim().max(80).default(""),
});

const orderItemOut = itemSchema.extend({ unitPrice: z.number(), lineTotal: z.number() });

const orderOut = z.object({
  code: z.string(),
  customerName: z.string(),
  customerWhatsapp: z.string(),
  customerEmail: z.string().nullable(),
  paymentMethod: z.string(),
  items: z.array(orderItemOut),
  totalNpr: z.number(),
  status: z.string(),
  createdAt: z.string(),
});

type StoredItem = z.infer<typeof orderItemOut>;

function toOut(row: typeof schema.orders.$inferSelect): z.infer<typeof orderOut> {
  let items: StoredItem[] = [];
  try {
    items = JSON.parse(row.itemsJson) as StoredItem[];
  } catch {
    items = [];
  }
  return {
    code: row.code,
    customerName: row.customerName,
    customerWhatsapp: row.customerWhatsapp,
    customerEmail: row.customerEmail,
    paymentMethod: row.paymentMethod,
    items,
    totalNpr: row.totalNpr,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
  };
}

function makeCode(): string {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `CT-${s}`;
}

export const Actions = {
  placeOrder: defineAction({
    description:
      "Places a Cheap TopUp Nepal order: validates every pack against server prices, saves it with a tracking code, and returns the code and total for WhatsApp checkout.",
    request: z.object({
      customerName: z.string().trim().min(1).max(80),
      customerWhatsapp: z.string().trim().min(7).max(20),
      customerEmail: z.string().trim().max(120).default(""),
      paymentMethod: z.enum(["esewa", "khalti", "fonepay", "imepay"]),
      items: z.array(itemSchema).min(1).max(20),
    }),
    response: z.object({
      ok: z.boolean(),
      code: z.string(),
      totalNpr: z.number(),
      error: z.string(),
    }),
    async handler(ctx, args) {
      const items: StoredItem[] = [];
      let total = 0;
      for (const item of args.items) {
        const unitPrice = PRICES[item.key];
        if (unitPrice === undefined) {
          return { ok: false, code: "", totalNpr: 0, error: `Pack not available: ${item.title} ${item.pack}. Refresh and try again.` };
        }
        const lineTotal = unitPrice * item.qty;
        total += lineTotal;
        items.push({ ...item, unitPrice, lineTotal });
      }
      const db = ctx.db<typeof schema>();
      for (let attempt = 0; attempt < 5; attempt++) {
        const code = makeCode();
        try {
          await db.insert(schema.orders).values({
            code,
            customerName: args.customerName,
            customerWhatsapp: args.customerWhatsapp,
            customerEmail: args.customerEmail || null,
            paymentMethod: args.paymentMethod,
            itemsJson: JSON.stringify(items),
            totalNpr: total,
            status: "pending",
          });
          ctx.invalidateQueries();
          return { ok: true, code, totalNpr: total, error: "" };
        } catch {
          // code collision — retry with a fresh code
        }
      }
      return { ok: false, code: "", totalNpr: 0, error: "Order could not be saved. Please try again." };
    },
  }),

  trackOrder: defineAction({
    description: "Looks up one order by its tracking code and returns its status, items and total.",
    request: z.object({ code: z.string().trim().min(3).max(20) }),
    response: z.object({ found: z.boolean(), order: orderOut.nullable() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.orders)
        .where(eq(schema.orders.code, args.code.toUpperCase()))
        .limit(1);
      const row = rows[0];
      if (!row) return { found: false, order: null };
      // Public tracking: status, items and total only. Personal details and
      // full game IDs stay owner-only in the admin view.
      const full = toOut(row);
      const mask = (v: string) => (v.length <= 3 ? "***" : `***${v.slice(-3)}`);
      return {
        found: true,
        order: {
          ...full,
          customerName: "",
          customerWhatsapp: "",
          customerEmail: null,
          items: full.items.map((i) => ({
            ...i,
            idValue: mask(i.idValue),
            zoneValue: i.zoneValue ? mask(i.zoneValue) : "",
            inGameName: "",
          })),
        },
      };
    },
  }),

  listOrders: defineAction({
    description: "Owner-only: lists recent orders newest first for the admin view.",
    request: z.object({ limit: z.number().int().min(1).max(200).default(100) }),
    response: z.object({
      isOwner: z.boolean(),
      orders: z.array(orderOut),
    }),
    async handler(ctx, args) {
      if (!ctx.viewer?.isOwner) return { isOwner: false, orders: [] };
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.orders)
        .orderBy(desc(schema.orders.id))
        .limit(args.limit);
      return { isOwner: true, orders: rows.map(toOut) };
    },
  }),

  updateOrderStatus: defineAction({
    description: "Owner-only: updates an order's status (pending, payment received, processing, completed, cancelled).",
    request: z.object({
      code: z.string().trim().min(3).max(20),
      status: z.enum(["pending", "payment_received", "processing", "completed", "cancelled"]),
    }),
    response: z.object({ ok: z.boolean(), error: z.string() }),
    async handler(ctx, args) {
      if (!ctx.viewer?.isOwner) return { ok: false, error: "Owner only." };
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.orders)
        .set({ status: args.status, updatedAt: new Date() })
        .where(eq(schema.orders.code, args.code.toUpperCase()));
      ctx.invalidateQueries();
      return { ok: true, error: "" };
    },
  }),
} satisfies ActionsModule;
