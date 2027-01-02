import { GAMES } from "./catalog";
import { GUIDE_PAGES } from "./guides";

export const origin = "https://cheap-topup-nepal.vercel.app";
export type View = { kind: "home" | "checkout" | "track" | "admin" | "guides" }
  | { kind: "game"; slug: string; pack?: string } | { kind: "page"; slug: string };
type Route = { path: string; view: View; title: string; description: string };
export const routes: Route[] = [
  { path: "/", view: {kind:"home"}, title:"Cheap TopUp Nepal | Game Top-Ups & Premium Subscriptions",
    description:"Compare NPR prices for Free Fire diamonds, PUBG UC, MLBB, Netflix, Spotify and more. Review your order and request payment details on WhatsApp." },
  { path: "/guides", view:{kind:"guides"}, title:"Game Top-Up & Payment Guides | Cheap TopUp Nepal",
    description:"Find your player ID, compare packs and learn how to order a game top-up or subscription in Nepal, from checkout to payment confirmation." },
  ...GAMES.filter(g=>!g.comingSoon).map(g=>({
    path:"/games/"+g.slug, view:{kind:"game" as const,slug:g.slug},
    title:g.name+" "+g.currency+" Top-Up in Nepal | Cheap TopUp Nepal", description:g.description+" Compare prices in NPR and request payment details on WhatsApp."
  })),
  ...GUIDE_PAGES.map(p=>({path:"/guides/"+p.slug,view:{kind:"page" as const,slug:p.slug},
    title:p.title+" | Cheap TopUp Nepal",description:p.meta}))
];
export const routeFor = (view: View) => routes.find(r => r.view.kind===view.kind &&
  (!("slug" in view) || ("slug" in r.view && r.view.slug===view.slug)));
export const viewAt = (path:string):View => routes.find(r=>r.path===(path.replace(/\/$/,"")||"/"))?.view ?? {kind:"home"};

