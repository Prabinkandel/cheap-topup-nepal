# Data Plan

## Context provenance
- `Make a. Full another version of gaming topup price and products are same as Digi game arena but make the another but best version though our system` (verbatim request)
- Parent grounding: NEW preview only, do not deploy/replace live; products/prices match live https://www.digigamearena.shop (rolled back 29 Dec to 27 Dec version); all orderable games/packages; correct per-game Player ID labels; cart; order preview before payment; WhatsApp checkout +977 9705985657 prefilled; eSewa/Khalti/FonePay as options without inventing account numbers; order tracking/admin if fullstack; no fake reviews/ratings/sold counts/countdowns; mobile-first flat professional; subscriptions below games only if live, same prices.
- Brand correction: name must NOT contain Digi — **SastoTopUp Nepal**, tagline `Nepal ko Sasto Gaming Top-Up`, throughout. (Artifact slug/title metadata stays as created; all visible branding uses SastoTopUp Nepal.)
- Memory: green v2 rolled back 29 Dec to 27 Dec deploy; local source is 28 Dec (-3%) and must NOT be used. Bank account on live site is a dummy — never show. No fake reviews/ratings/countdowns.

## Tested sources
### Live Digi Game Arena bundle (user's own site)
**Used by**: static catalog in client (games, packages, subscriptions, ID labels, availability), owned logo image copies
**Test command**: `curl -sL https://www.digigamearena.shop/` → 200, title `Digi Game Arena — Instant Game Top-Up in Nepal`, bundle `/assets/index-CEiOPIUB.js` (368071 bytes); parsed games array, `JSON.parse` packages array (88 rows), price-override map, coming-soon set, subscriptions array from bundle text.
**Sample output**: 12 games (Free Fire UID, PUBG Character ID, Mobile Legends User ID+Zone ID, COD Mobile UID, Genshin UID+Server, Clash of Clans Player Tag, Valorant Riot ID, Roblox Username, Steam Wallet Coming Soon, Google Play Email+Region, eFootball User ID, TikTok Username). Coming-soon set = {steam-wallet} only; COD Mobile + Google Play are orderable live. Packages e.g. FF 25💎 Rs30, 50 Rs58, 115 Rs121, 240 Rs242, 610 Rs588, 1000 Rs945, 1240 Rs1155, 1850 Rs1701, 2530 Rs2058, 3770 Rs3087, 5060 Rs4116, Weekly Rs247, Monthly Rs1124; PUBG 60UC Rs160, 325 Rs825, 660 Rs1650, 1800 Rs4100, 3850 Rs8200, 8100 Rs16000, Prime Rs199, Prime Plus Rs1750; ML 55💎 Rs145 … 9288 Rs22545, Weekly Rs283, Twilight Rs1494; CoC 500 Gems Rs399 … 14000 Rs6996; Roblox 10 Robux Rs30 … 22500 Rs31000; eFootball 100 Coins Rs179 … 12800 Rs19999; TikTok 70 Coins Rs155 … 3500 Rs7750; Valorant 475VP Rs700 … 5350 Rs7000; COD 80CP Rs160 … 2400 Rs3900; Google Play $5 Rs780/$10 Rs1520/$25 Rs3750.
**Processing**: price overrides in bundle applied over snapshot — critical for Genshin: Welkin Moon Rs1,045 (snapshot 700), 60 Crystals Rs210, 330 Rs1,065, 1090 Rs3,185, 3880 Rs10,690. FF/PUBG overrides equal snapshot. Original/strikethrough prices kept only where live bundle has them and no override nulls them. Subscriptions (20, below games): Netflix 4K 350/1000/1975/3950, Spotify 300/399/900/1600/3199, Prime 99/350/250/450, YouTube 150/250, CapCut 59/350/450, ChatGPT 599/1399/3500, Gemini AI Pro SOLD OUT (499/350 shown sold out), Microsoft 365 Plus 199, ExpressVPN 350, ElevenLabs 399, Google AI Flow 1499, Canva Edu 99, Super Duolingo 350, Claude 75/175/499/949/3500, Muse AI 150/250/999, Outlook 19, Figma 1500, Coursera 450, Windows 199, Office+Windows 350 — with live notes, reworded to remove Digi branding. WhatsApp in bundle: 9779705985657 (matches grounding). Live payment account values deliberately NOT copied (bank is dummy; grounding forbids inventing/showing numbers) — methods only, details shared on WhatsApp.

### Game/subscription logo images (user's own live site assets)
**Used by**: game tiles, checkout header, subscription tiles (owned copies in client/src/assets/)
**Test command**: `curl -sL https://www.digigamearena.shop/logos/<slug>.webp` for all 12 games + `/subs/netflix.webp`
**Sample output**: all 200 WebP (free-fire 15294B, pubg 8714B, ml 10998B, cod 9462B, genshin 8902B, coc 7310B, roblox 2242B, steam 3220B, efootball 9596B, tiktok 7348B); valorant.svg 7074B and google-play.svg 623B (webp 404, svg accepted); netflix.webp 3414B 384x384. Accept all; subscription images fetched same way in build, any failure renders a clean initial tile.
**Processing**: copy bytes into artifact assets and import; never hotlink.

## Long-term data behavior
- **Refresh policy**: catalog is a verified snapshot of live 27-Dec-rollback prices (fetched 29 Dec 2026); no auto-refresh (prices change only on owner's order). Orders are user-entered via checkout.
- **Growth**: orders table grows per checkout; cart is client state.
- **Ordering**: games by live sort_order; packages by live sort_order; orders newest first in admin.
- **Time semantics**: order created_at instant, rendered viewer-local (Asia/Kathmandu for owner).

## Rejected approaches
- **Tried**: local source ~/workspace/bolt-topup-store-v2 / memory -3% prices (28 Dec)
  **Why rejected**: live site rolled back to 27 Dec; grounding says match live. Live bundle wins.
- **Tried**: showing live eSewa/Khalti/bank account numbers
  **Why rejected**: bank is a known dummy; grounding: payment options without account numbers, details on WhatsApp.

## UX research (29 Dec 2026, design patterns only — no branding/assets/text copied)
- UniPin/Codashop pattern via review: trending/popular catalogue first, prominent search, category browse (Mobile/PC), denomination grid, account ID entry, payment channel, summary before confirm. https://curiofizz.com/unipin-review/ and https://topups.pages.dev/codashop/
- Nepal stores (Kanxo/Amanshu/DigiHub): UID double-check/validate before pay, local payment (eSewa/Khalti/FonePay) prominent, exact total, order code + tracking, no-password trust copy. https://kanxodai.com/guide?slug=how-to-top-up-free-fire-in-nepal-2026-2027-kanxo-dai-store and https://amanshu.com.np/guides/free-fire-diamonds-nepal and https://digihubnepal.com/guide/free-fire-top-up-nepal
- Applied in own light ivory/peach/teal identity: popular collage, pill search + suggestion chips, category rail with counts, step indicator on product/checkout, live "deliver to" ID echo, payment/trust row, leaf-corner cards, S-coin logo mark.

## Edit 29 Dec 2026 — no green/teal, real payment logos
- User: "Avoid grean coilr but ad real logo for everything like payment". Design green/teal tokens removed: warm ivory bg, white cards, warm charcoal text/ink (#211a12/#2a2118/#1d160f), amber/yellow brand (#ffb800), neutral warm borders. Only green left is WhatsApp official green button/logo and eSewa official logo colours.
- Real payment logos found via image-search skill, preflighted (cross-origin referer) and copied as owned trimmed WebP in client/src/assets/pay-*.webp; never hotlinked:
  - eSewa (official CDN): https://cdn.esewa.com.np/ui/images/esewa_og.png?111
  - Khalti: https://rollingnexus.com/images/khaltiLogo.webp (source page https://rollingnexus.com/jobs/Dirghayu-Pokhara-Hospital/Staff-Nurse-6059)
  - FonePay (official): https://fonepay.com/images/logos/fonepay.png
  - IME Pay: https://www.ictaward.org/Winners/2024/imepay.png
  - WhatsApp: https://juststart.co.in/images/service-icon/whatsapp-icon.png
  Rejected WhatsApp candidates with baked checkerboard backgrounds.
- Game/subscription cards already use real owned logo images from the live store; kept.

## Edit 29 Dec 2026 — gaming catalog copied from Kanxo Dai (owner order, public pages only, no login)
- Source: https://kanxodai.com/ game section + public catalog pages, fetched 29 Dec 2026:
  https://kanxodai.com/catalog=free-fire-diamond-topup-nepal
  https://kanxodai.com/catalog=pubg-uc-topup-nepal
  https://kanxodai.com/catalog=mobile-legend-topup-nepal
  https://kanxodai.com/catalog=roblox-robux-topup-nepal
  https://kanxodai.com/catalog=blood-strike-topup-nepal
  https://kanxodai.com/catalog=wuthering-waves-topup-nepal
  https://kanxodai.com/catalog=where-winds-meet-topup-nepal
  https://kanxodai.com/catalog=mobile-legends-global-topup-nepal
  https://kanxodai.com/catalog=pubg-uc-cn-topup-nepal
- Copied exactly: 9 games, 123 packages with sale + strikethrough prices (e.g. FF 25💎 Rs35, PUBG 60UC Rs164, ML 50+5 Rs149, Roblox 10 Rs30, Blood Strike 105 Gold Rs150, Wuthering 60 Lunites Rs168, Winds 60 Echo Beads Rs182, ML Global 5💎 Rs30, PUBG China 325UC Rs864). Server prices.ts regenerated to match; subscriptions kept as-is (Kanxo also lists Netflix/Spotify/CapCut/Canva/YouTube subs — not copied, gaming-only order).
- Replaced previous Arena gaming list (COD, Genshin, CoC, Valorant, Steam, Google Play, eFootball, TikTok removed). New game art: Kanxo card images copied as owned WebP (uploads/games/grp_2e85f5f39d3dd514.jpg Blood Strike, grp_9354715209a35a88.jpg Wuthering, grp_38192abf92462ef8.jpg Winds, grp_a88f3328a0781276.jpg ML Global, grp_5917e5ce07e8a42a.jpg PUBG China); FF/PUBG/ML/Roblox keep existing real logos.
- Not copied: Kanxo coupons, wallet/rewards, and non-game products (Facebook followers, iTunes/UniPin/Smile One vouchers, PUBG redeem code) — outside gaming top-up catalog. Nothing required login; all prices were public.

## Edit 29 Dec 2026 — subscriptions cloned from Kanxo Dai (owner order, public pages only, no login)
- Exactly 5 subscription products are publicly listed on https://kanxodai.com (homepage Subscription filter + https://kanxodai.com/products + each product page, verified signed-out 29 Dec 2026). They replace all previous subscriptions. No ChatGPT/Gemini currently listed (site search returns no products) — not invented.
- Products/packages (selector prices; strikethrough = original shown there):
  - Netflix Subscription — https://kanxodai.com/product?slug=netflix-subscription-nepal — Shared Account 1 Screen 1 Month Rs390 (~~500~~), Private Profile 1 Screen Rs555 (~~800~~), Personal Account 8 Screen Rs1,799 (~~3,600~~). Photo: https://kanxodai.com/assets/netflix_logo.jpg
  - Capcut Pro — https://kanxodai.com/product?slug=capcut-pro-nepal — Capcut Pro 1 Month Rs555 (~~960~~). Photo: https://kanxodai.com/uploads/games/grp_0699912bfc13f1bb.jpg
  - Spotify Premium — https://kanxodai.com/product?slug=spotify-premium-in-nepal — 1 Month pre-activated Rs350 (~~500~~), 3 Month pre-activated Rs555 (~~1,100~~). Photo: https://kanxodai.com/assets/spotify.jpg
  - Canva Pro — https://kanxodai.com/product?slug=canva-pro-nepal — Individual 2.0 Plan 3 Year (group) Rs299 (~~999~~), Individual AI Plan 3 Year Rs999 (~~2,499~~), Business Plan 1 Year Rs1,999 (~~4,999~~). Photo: https://kanxodai.com/assets/canva.png
  - YouTube Premium — https://kanxodai.com/product?slug=youtube-premium — Own Email family group 1 Month Rs199 (~~349~~), Full Account (add 4 members) Rs499 (~~999~~). Photo: https://kanxodai.com/assets/yt.jpg
- Photos copied as owned WebP (client/src/assets/kanxo-sub-*.webp, max 768px); never hotlinked. Server prices.ts sub keys regenerated to match (11 plans).
- Conflicting About/SEO text on Kanxo pages (e.g. Netflix Rs599, Spotify 1 Year Rs2,499, Canva Lifetime Rs999) is NOT in the package selector — selector prices used, conflicts not copied. Flash-sale countdowns/badges not copied; SALE items shown with existing HOT badge.

## Edit 29 Dec 2026 — Guides + Information pages (owner order, Kanxo-style structure, original wording)
- New client/src/guides.tsx: guides hub with search; 9 per-game how-to-top-up guides (price tables + ID help generated from catalog.ts, so prices match store exactly); how-to-find-player-id; payment guide (eSewa/Khalti/FonePay/IME, no account numbers — details on WhatsApp); delivery time; subscriptions guide (5 cloned plans/prices); FAQ; refund policy (full refund if undeliverable within 24h, matching existing FAQ); terms; privacy; contact (WhatsApp +977 9705985657); about. All original SastoTopUp wording — no Kanxo text copied.
- Linked from desktop nav (Guides), footer Guides/Information columns, home search results, and a home Guides section. Per-page document title + meta description set on open (SPA, no separate URLs).

## Edit 29 Dec 2026 — payment refine + QA overlap fixes (owner order)
- WhatsApp is NOT a payment option: removed from PAYMENTS list, checkout grid, footer/How-it-works payment rows, FAQ and guides; server `placeOrder` + schema payment enum now only esewa/khalti/fonepay/imepay (old orders with whatsapp still display as "WhatsApp (old order)"). WhatsApp remains only as separate order-send/support button after placing an order; checkout now states this explicitly.
- QA overlap fixes from visualized screenshots: hero payment logos 4-col grid (IME Pay was clipped), pack cards grow (long names clipped at fixed 104px), product-card price/delivery stacked, sticky purchase bar fits 320px, game title wraps, checkout bottom padding above bottom nav, modals 92dvh + overscroll, guide table price nowrap, toast/cart-bar truncation.

## Edit 29 Dec 2026 — make more better (owner order)
- No price/product/payment/backend change. Repeat-buying: cart, checkout contact details and per-game Player Details persist in the customer's own browser localStorage (st-cart-v1/st-customer-v1/st-player-v1); recently viewed games (st-recent-v1) shown on home with real from-prices.
- Pack cards: derived per-unit price (price/(amount+bonus)), automatic Best value badge on the lowest per-unit regular pack, Save % badge from existing strikethrough prices; subscription plans get Save % too. Nothing invented — all computed from catalog prices.
- Game page: More games related grid. Order placed: copy order-code button. Modals/drawers: Escape closes, body scroll locked while open. Mobile hero trust row + category counts visible on mobile.
- Admin: summary (orders shown, pending, today Nepal time, completed total), status filter chips and search by code/name/WhatsApp over the existing owner-only listOrders data.

## Edit 29 Dec 2026 — rename to Cheap TopUp + improvements (owner order)
- Brand renamed everywhere: SastoTopUp Nepal → **Cheap TopUp Nepal**, tagline "Cheap Gaming Top-Up in Nepal", logo letter C, new order codes CT-XXXXXX (old ST- codes still trackable), guides/meta/WhatsApp greetings/admin messages updated. Prices, products, payments, backend unchanged.
- Improvements (all derived from existing catalog/device data, nothing invented): Best deals strip (biggest real Save % from catalog strikethrough prices; click opens game with that pack preselected), favorites (heart on cards + game page, Favorites category, localStorage), game sorting (popular / price low-high / high-low / A–Z), search aliases (ff, uc, mlbb, robux…), pack filter chips on game pages (All / currency / memberships & passes), hero catalog counts + from-price computed from catalog, last order code remembered on Track page, copy-order-details button after checkout, admin CSV export of visible orders.

## Edit 30 Dec 2026 — WhatsApp number, logo, payment sections, GitHub export (owner order)
- WhatsApp number changed everywhere on the site to **+977 9840661406** (WHATSAPP_NUMBER 9779840661406; header/footer/guides/contact/FAQ/checkout display updated). Earlier entries above record the previous number as history only. Prices/products unchanged; Select All on diamond top-up kept; no live deploy.
- New original flat logo `client/src/assets/logo.svg` (ink rounded square, amber coin, ink bolt) used in header/footer; preview PNG saved to ~/workspace/your_files/cheap-topup-logo-preview.png.
- How it works + We accept redesigned in the page's ivory/white/amber identity (light section, numbered steps, real eSewa/Khalti/FonePay/IME Pay logo tiles with names; WhatsApp explicitly not a payment method). Compact 3-column trust strip: Fast delivery / No password, ever / Preview before payment side by side. Payment strip added clearly to phone order popups (subscription sheet, cart drawer, game order panel).
- GitHub: repo Prabinkandel/cheap-topup-nepal did not exist; connector create_repository returned 403 "Resource not accessible by integration" (GitHub App cannot create repos / repo not selected), and push_files is UTF-8-only (no binary images). Complete source exported to ~/workspace/cheap-topup-nepal/ (excludes app.db/orders, node_modules, build output, audits) with README, .gitignore, and images also stored as *.webp.b64 + scripts/restore-assets.mjs so a text-only push carries everything. No live domain deploy.
