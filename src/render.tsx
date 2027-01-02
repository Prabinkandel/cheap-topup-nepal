import { renderToString } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { App } from "./App";
import type { View } from "./routes";
export { routes, origin, jsonLd } from "./routes";

export function render(view: View) {
  return renderToString(<QueryClientProvider client={new QueryClient()}><App initialView={view}/></QueryClientProvider>);
}
