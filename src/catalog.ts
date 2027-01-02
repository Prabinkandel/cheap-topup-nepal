// Gaming catalog copied from Kanxo Dai Store public catalog (kanxodai.com) on 29 Dec 2026, per owner's order.
// Subscriptions also cloned from Kanxo Dai public catalog 29 Dec 2026 (5 products; selector prices, not SEO text). Prices must not change without the owner's order.
import freeFireImg from "./assets/free-fire.webp";
import pubgImg from "./assets/pubg-mobile.webp";
import mlImg from "./assets/mobile-legends.webp";
import robloxImg from "./assets/roblox.webp";
import bloodStrikeImg from "./assets/game-blood-strike.webp";
import wutheringImg from "./assets/game-wuthering-waves.webp";
import windsImg from "./assets/game-where-winds-meet.webp";
import mlGlobalImg from "./assets/game-mobile-legends-global.webp";
import pubgChinaImg from "./assets/game-pubg-china.webp";
import tiktokImg from "./assets/game-tiktok-coins.webp";
import primeVideo from "./assets/sub-prime-video.webp";
import kanxoNetflix from "./assets/kanxo-sub-netflix.webp";
import kanxoCapcut from "./assets/kanxo-sub-capcut.webp";
import kanxoSpotify from "./assets/kanxo-sub-spotify-green.webp";
import kanxoCanva from "./assets/kanxo-sub-canva.webp";
import kanxoYoutube from "./assets/kanxo-sub-youtube.webp";

export interface Game {
  slug: string;
  name: string;
  publisher: string;
  category: "mobile" | "pc" | "voucher";
  image: string;
  currency: string;
  idLabel: string;
  idPlaceholder: string;
  idHelp: string;
  zoneLabel: string;
  zonePlaceholder: string;
  zoneOptions?: string[];
  description: string;
  delivery: string;
  popular: boolean;
  hot: boolean;
  comingSoon?: boolean;
}

export const GAMES: Game[] = [
  { slug: "free-fire", name: "Free Fire", publisher: "Garena", category: "mobile", image: freeFireImg, currency: "Diamonds", idLabel: "UID", idPlaceholder: "e.g. 1234567890", idHelp: "Open Free Fire → tap your profile banner (top-left). Your UID is shown under your name. Copy the full number.", zoneLabel: "", zonePlaceholder: "", description: "Top up Free Fire diamonds instantly using your UID. Diamonds, memberships and level-up passes.", delivery: "Instant", popular: true, hot: true },
  { slug: "pubg-mobile", name: "PUBG Mobile", publisher: "Tencent / Krafton", category: "mobile", image: pubgImg, currency: "UC", idLabel: "Character ID", idPlaceholder: "e.g. 5123456789", idHelp: "Open PUBG Mobile → tap your avatar (top-right) → Basic Info. Your Character ID is the number under your name.", zoneLabel: "", zonePlaceholder: "", description: "Buy PUBG Mobile UC, Prime and packs for Royale Pass, crates and skins. Delivered to your Character ID.", delivery: "5–30 min", popular: true, hot: true },
  { slug: "mobile-legends", name: "Mobile Legends", publisher: "Moonton", category: "mobile", image: mlImg, currency: "Diamonds", idLabel: "User ID", idPlaceholder: "e.g. 123456789", idHelp: "Open Mobile Legends → tap your avatar (top-left). You will see ID: 123456789 (1234). The first number is your User ID, the number in brackets is your Zone ID.", zoneLabel: "Zone ID", zonePlaceholder: "e.g. 1234", description: "Recharge Mobile Legends: Bang Bang diamonds with your User ID and Zone ID.", delivery: "5–30 min", popular: true, hot: false },
  { slug: "roblox", name: "Roblox", publisher: "Roblox Corp.", category: "pc", image: robloxImg, currency: "Robux", idLabel: "Roblox Username", idPlaceholder: "e.g. your_roblox_name", idHelp: "Enter your exact Roblox username (not display name). Check spelling — Robux goes to this account.", zoneLabel: "", zonePlaceholder: "", description: "Get Robux for avatar items, game passes and more.", delivery: "5–30 min", popular: true, hot: false },
  { slug: "blood-strike", name: "Blood Strike", publisher: "NetEase", category: "mobile", image: bloodStrikeImg, currency: "Gold", idLabel: "Player ID", idPlaceholder: "Enter your Player ID", idHelp: "Open Blood Strike → your profile. Copy your Player ID exactly.", zoneLabel: "", zonePlaceholder: "", description: "Top up Blood Strike Gold and passes using your Player ID.", delivery: "5–30 min", popular: false, hot: false },
  { slug: "wuthering-waves", name: "Wuthering Waves", publisher: "Kuro Games", category: "mobile", image: wutheringImg, currency: "Lunites", idLabel: "Player ID", idPlaceholder: "Enter your Player ID", idHelp: "Open Wuthering Waves → your profile. Copy your Player ID and Zone ID exactly.", zoneLabel: "Zone ID", zonePlaceholder: "e.g. 5678", description: "Top up Wuthering Waves Lunites and Lunite Subscription using your Player ID and Zone ID.", delivery: "5–30 min", popular: false, hot: false },
  { slug: "where-winds-meet", name: "Where Winds Meet", publisher: "NetEase", category: "mobile", image: windsImg, currency: "Echo Beads", idLabel: "Player ID", idPlaceholder: "Enter your Player ID", idHelp: "Open Where Winds Meet → your profile. Copy your Player ID exactly.", zoneLabel: "", zonePlaceholder: "", description: "Top up Where Winds Meet Echo Beads and battle passes using your Player ID.", delivery: "5–30 min", popular: false, hot: false },
  { slug: "mobile-legends-global", name: "Mobile Legends Global", publisher: "Moonton", category: "mobile", image: mlGlobalImg, currency: "Diamonds", idLabel: "User ID", idPlaceholder: "e.g. 123456789", idHelp: "Open Mobile Legends → tap your avatar (top-left). The first number is your User ID, the number in brackets is your Zone ID.", zoneLabel: "Zone ID", zonePlaceholder: "e.g. 1234", description: "Mobile Legends Global diamonds with your User ID and Zone ID.", delivery: "5–30 min", popular: false, hot: false },
  { slug: "pubg-china", name: "PUBG UC", publisher: "Tencent", category: "mobile", image: pubgChinaImg, currency: "UC", idLabel: "Character ID", idPlaceholder: "e.g. 5123456789", idHelp: "Open PUBG Mobile → tap your avatar → copy your numeric Character ID.", zoneLabel: "", zonePlaceholder: "", description: "PUBG UC delivered to your Character ID.", delivery: "5–30 min", popular: false, hot: false },
  { slug: "tiktok-coins", name: "TikTok Coins", publisher: "TikTok", category: "mobile", image: tiktokImg, currency: "Coins", idLabel: "TikTok Username", idPlaceholder: "e.g. @your_tiktok_name", idHelp: "Open TikTok → Profile. Your username is shown under your profile photo, starting with @. Copy it exactly.", zoneLabel: "", zonePlaceholder: "", description: "Buy TikTok Coins to send gifts to your favourite creators during LIVE streams.", delivery: "5–15 min", popular: false, hot: false },
];

export interface Pack {
  game: string;
  name: string;
  amount: number;
  bonus: number;
  price: number;
  orig: number | null;
  badge: string | null;
  sort: number;
}

export const PACKS: Pack[] = [
  { game: "free-fire", name: "25 Diamonds", amount: 25, bonus: 0, price: 35, orig: 44, badge: null, sort: 1 },
  { game: "free-fire", name: "50 Diamonds", amount: 50, bonus: 0, price: 60, orig: 87, badge: null, sort: 2 },
  { game: "free-fire", name: "100 Diamonds", amount: 100, bonus: 0, price: 105, orig: 170, badge: null, sort: 3 },
  { game: "free-fire", name: "115 Diamonds", amount: 115, bonus: 0, price: 115, orig: 186, badge: null, sort: 4 },
  { game: "free-fire", name: "200 Diamonds", amount: 200, bonus: 0, price: 199, orig: 315, badge: null, sort: 5 },
  { game: "free-fire", name: "240 Diamonds", amount: 240, bonus: 0, price: 225, orig: 355, badge: null, sort: 6 },
  { game: "free-fire", name: "355 Diamonds", amount: 355, bonus: 0, price: 335, orig: 535, badge: null, sort: 7 },
  { game: "free-fire", name: "405 Diamonds", amount: 405, bonus: 0, price: 390, orig: 620, badge: null, sort: 8 },
  { game: "free-fire", name: "505 Diamonds", amount: 505, bonus: 0, price: 480, orig: 775, badge: null, sort: 9 },
  { game: "free-fire", name: "610 Diamonds", amount: 610, bonus: 0, price: 560, orig: 902, badge: null, sort: 10 },
  { game: "free-fire", name: "850 Diamonds", amount: 850, bonus: 0, price: 780, orig: 1250, badge: null, sort: 11 },
  { game: "free-fire", name: "1000 Diamonds", amount: 1000, bonus: 0, price: 925, orig: 1490, badge: null, sort: 12 },
  { game: "free-fire", name: "1240 Diamonds", amount: 1240, bonus: 0, price: 1090, orig: 1775, badge: null, sort: 13 },
  { game: "free-fire", name: "1850 Diamonds", amount: 1850, bonus: 0, price: 1650, orig: 2700, badge: null, sort: 14 },
  { game: "free-fire", name: "2530 Diamonds", amount: 2530, bonus: 0, price: 2200, orig: 3671, badge: null, sort: 15 },
  { game: "free-fire", name: "3770 Diamonds", amount: 3770, bonus: 0, price: 3250, orig: 5500, badge: null, sort: 16 },
  { game: "free-fire", name: "5060 Diamonds", amount: 5060, bonus: 0, price: 4350, orig: 7342, badge: null, sort: 17 },
  { game: "free-fire", name: "10120 Diamonds", amount: 10120, bonus: 0, price: 8600, orig: 14687, badge: null, sort: 18 },
  { game: "free-fire", name: "Weekly Lite", amount: 0, bonus: 0, price: 75, orig: 100, badge: null, sort: 19 },
  { game: "free-fire", name: "Weekly Membership", amount: 0, bonus: 0, price: 225, orig: 345, badge: null, sort: 20 },
  { game: "free-fire", name: "Monthly Membership", amount: 0, bonus: 0, price: 1070, orig: 1671, badge: null, sort: 21 },
  { game: "free-fire", name: "Weekly + Monthly + Weekly Lite", amount: 0, bonus: 0, price: 1350, orig: 2190, badge: null, sort: 22 },
  { game: "free-fire", name: "Level 6 Pass", amount: 0, bonus: 0, price: 80, orig: null, badge: null, sort: 23 },
  { game: "free-fire", name: "Level 10 Pass", amount: 0, bonus: 0, price: 110, orig: null, badge: null, sort: 24 },
  { game: "free-fire", name: "Level 15 Pass", amount: 0, bonus: 0, price: 110, orig: null, badge: null, sort: 25 },
  { game: "free-fire", name: "Level 20 Pass", amount: 0, bonus: 0, price: 110, orig: null, badge: null, sort: 26 },
  { game: "free-fire", name: "Level 25 Pass", amount: 0, bonus: 0, price: 110, orig: null, badge: null, sort: 27 },
  { game: "free-fire", name: "Level 30 Pass", amount: 0, bonus: 0, price: 150, orig: null, badge: null, sort: 28 },
  { game: "free-fire", name: "All Level (6-30)", amount: 0, bonus: 0, price: 599, orig: 695, badge: null, sort: 29 },
  { game: "pubg-mobile", name: "60 UC", amount: 60, bonus: 0, price: 164, orig: null, badge: null, sort: 1 },
  { game: "pubg-mobile", name: "325 UC", amount: 325, bonus: 0, price: 820, orig: 850, badge: null, sort: 2 },
  { game: "pubg-mobile", name: "660 UC", amount: 660, bonus: 0, price: 1640, orig: 1720, badge: null, sort: 3 },
  { game: "pubg-mobile", name: "1800 UC", amount: 1800, bonus: 0, price: 4100, orig: 4500, badge: null, sort: 4 },
  { game: "pubg-mobile", name: "3850 UC", amount: 3850, bonus: 0, price: 8200, orig: 9000, badge: null, sort: 5 },
  { game: "pubg-mobile", name: "8100 UC", amount: 8100, bonus: 0, price: 16400, orig: 18000, badge: null, sort: 6 },
  { game: "pubg-mobile", name: "Prime 1 Month", amount: 0, bonus: 0, price: 199, orig: null, badge: null, sort: 7 },
  { game: "pubg-mobile", name: "Prime Plus 1 Month", amount: 0, bonus: 0, price: 1750, orig: null, badge: null, sort: 8 },
  { game: "pubg-mobile", name: "First Purchase Pack", amount: 0, bonus: 0, price: 199, orig: null, badge: null, sort: 9 },
  { game: "pubg-mobile", name: "Material Pack", amount: 0, bonus: 0, price: 540, orig: null, badge: null, sort: 10 },
  { game: "pubg-mobile", name: "Mythic Emblem Pack", amount: 0, bonus: 0, price: 850, orig: null, badge: null, sort: 11 },
  { game: "pubg-mobile", name: "Weekly Emblem", amount: 0, bonus: 0, price: 550, orig: null, badge: null, sort: 12 },
  { game: "mobile-legends", name: "50+5 Diamonds", amount: 50, bonus: 5, price: 149, orig: 170, badge: null, sort: 1 },
  { game: "mobile-legends", name: "78+8 Diamonds", amount: 78, bonus: 8, price: 235, orig: 270, badge: null, sort: 2 },
  { game: "mobile-legends", name: "150+15 Diamonds", amount: 150, bonus: 15, price: 446, orig: 549, badge: null, sort: 3 },
  { game: "mobile-legends", name: "156+16 Diamonds", amount: 156, bonus: 16, price: 466, orig: 515, badge: null, sort: 4 },
  { game: "mobile-legends", name: "234+23 Diamonds", amount: 234, bonus: 23, price: 680, orig: 760, badge: null, sort: 5 },
  { game: "mobile-legends", name: "250+25 Diamonds", amount: 250, bonus: 25, price: 718, orig: 849, badge: null, sort: 6 },
  { game: "mobile-legends", name: "500+65 Diamonds", amount: 500, bonus: 65, price: 1475, orig: 1899, badge: null, sort: 7 },
  { game: "mobile-legends", name: "625+81 Diamonds", amount: 625, bonus: 81, price: 1836, orig: 2040, badge: null, sort: 8 },
  { game: "mobile-legends", name: "1860+335 Diamonds", amount: 1860, bonus: 335, price: 5551, orig: 6599, badge: null, sort: 9 },
  { game: "mobile-legends", name: "3099+589 Diamonds", amount: 3099, bonus: 589, price: 9259, orig: 10999, badge: null, sort: 10 },
  { game: "mobile-legends", name: "4649+883 Diamonds", amount: 4649, bonus: 883, price: 13967, orig: 17999, badge: null, sort: 11 },
  { game: "mobile-legends", name: "Weekly Pass", amount: 0, bonus: 0, price: 291, orig: 369, badge: null, sort: 12 },
  { game: "mobile-legends", name: "Twilight Pass", amount: 0, bonus: 0, price: 1536, orig: 1990, badge: null, sort: 13 },
  { game: "roblox", name: "10 Robux", amount: 10, bonus: 0, price: 30, orig: null, badge: null, sort: 1 },
  { game: "roblox", name: "20 Robux", amount: 20, bonus: 0, price: 50, orig: null, badge: null, sort: 2 },
  { game: "roblox", name: "30 Robux", amount: 30, bonus: 0, price: 70, orig: null, badge: null, sort: 3 },
  { game: "roblox", name: "40 Robux", amount: 40, bonus: 0, price: 90, orig: null, badge: null, sort: 4 },
  { game: "roblox", name: "50 Robux", amount: 50, bonus: 0, price: 110, orig: null, badge: null, sort: 5 },
  { game: "roblox", name: "100 Robux", amount: 100, bonus: 0, price: 200, orig: null, badge: null, sort: 6 },
  { game: "roblox", name: "200 Robux", amount: 200, bonus: 0, price: 400, orig: null, badge: null, sort: 7 },
  { game: "roblox", name: "300 Robux", amount: 300, bonus: 0, price: 600, orig: null, badge: null, sort: 8 },
  { game: "roblox", name: "400 Robux", amount: 400, bonus: 0, price: 800, orig: null, badge: null, sort: 9 },
  { game: "roblox", name: "500 Robux", amount: 500, bonus: 0, price: 950, orig: null, badge: null, sort: 10 },
  { game: "blood-strike", name: "105 Gold", amount: 105, bonus: 0, price: 150, orig: null, badge: null, sort: 1 },
  { game: "blood-strike", name: "320 Gold", amount: 320, bonus: 0, price: 428, orig: null, badge: null, sort: 2 },
  { game: "blood-strike", name: "540 Gold", amount: 540, bonus: 0, price: 714, orig: null, badge: null, sort: 3 },
  { game: "blood-strike", name: "1100 Gold", amount: 1100, bonus: 0, price: 1434, orig: null, badge: null, sort: 4 },
  { game: "blood-strike", name: "5800 Gold", amount: 5800, bonus: 0, price: 7605, orig: null, badge: null, sort: 5 },
  { game: "blood-strike", name: "Ultra Skin Lucky Chest", amount: 0, bonus: 0, price: 85, orig: null, badge: null, sort: 6 },
  { game: "blood-strike", name: "Level Up Pass", amount: 0, bonus: 0, price: 328, orig: null, badge: null, sort: 7 },
  { game: "blood-strike", name: "Strike Pass Elite", amount: 0, bonus: 0, price: 644, orig: null, badge: null, sort: 8 },
  { game: "blood-strike", name: "Strike Pass Premium", amount: 0, bonus: 0, price: 1381, orig: null, badge: null, sort: 9 },
  { game: "wuthering-waves", name: "60 Lunites", amount: 60, bonus: 0, price: 168, orig: null, badge: null, sort: 1 },
  { game: "wuthering-waves", name: "330 Lunites", amount: 330, bonus: 0, price: 822, orig: null, badge: null, sort: 2 },
  { game: "wuthering-waves", name: "Lunite Subscription", amount: 0, bonus: 0, price: 822, orig: null, badge: null, sort: 3 },
  { game: "wuthering-waves", name: "1090 Lunites", amount: 1090, bonus: 0, price: 2435, orig: null, badge: null, sort: 4 },
  { game: "wuthering-waves", name: "2240 Lunites", amount: 2240, bonus: 0, price: 4854, orig: null, badge: null, sort: 5 },
  { game: "wuthering-waves", name: "3880 Lunites", amount: 3880, bonus: 0, price: 8030, orig: null, badge: null, sort: 6 },
  { game: "wuthering-waves", name: "8080 Lunites", amount: 8080, bonus: 0, price: 15810, orig: null, badge: null, sort: 7 },
  { game: "where-winds-meet", name: "60 Echo Beads", amount: 60, bonus: 0, price: 182, orig: null, badge: null, sort: 1 },
  { game: "where-winds-meet", name: "300 Echo Beads", amount: 300, bonus: 0, price: 872, orig: null, badge: null, sort: 2 },
  { game: "where-winds-meet", name: "Monthly Pass", amount: 0, bonus: 0, price: 872, orig: null, badge: null, sort: 3 },
  { game: "where-winds-meet", name: "600 Echo Beads", amount: 600, bonus: 0, price: 1745, orig: null, badge: null, sort: 4 },
  { game: "where-winds-meet", name: "Elite Battle Pass", amount: 0, bonus: 0, price: 1745, orig: null, badge: null, sort: 5 },
  { game: "where-winds-meet", name: "Premium Battle Pass", amount: 0, bonus: 0, price: 3484, orig: null, badge: null, sort: 6 },
  { game: "where-winds-meet", name: "1800 Echo Beads", amount: 1800, bonus: 0, price: 5257, orig: null, badge: null, sort: 7 },
  { game: "where-winds-meet", name: "3000 Echo Beads", amount: 3000, bonus: 0, price: 8712, orig: null, badge: null, sort: 8 },
  { game: "where-winds-meet", name: "6000 Echo Beads", amount: 6000, bonus: 0, price: 17574, orig: null, badge: null, sort: 9 },
  { game: "mobile-legends-global", name: "5 Diamond", amount: 5, bonus: 0, price: 30, orig: null, badge: null, sort: 1 },
  { game: "mobile-legends-global", name: "11 Diamond", amount: 11, bonus: 0, price: 50, orig: null, badge: null, sort: 2 },
  { game: "mobile-legends-global", name: "22 Diamond", amount: 22, bonus: 0, price: 100, orig: null, badge: null, sort: 3 },
  { game: "mobile-legends-global", name: "56 Diamond", amount: 56, bonus: 0, price: 211, orig: null, badge: null, sort: 4 },
  { game: "mobile-legends-global", name: "86 Diamond", amount: 86, bonus: 0, price: 245, orig: null, badge: null, sort: 5 },
  { game: "mobile-legends-global", name: "112 Diamond", amount: 112, bonus: 0, price: 421, orig: null, badge: null, sort: 6 },
  { game: "mobile-legends-global", name: "172 Diamond", amount: 172, bonus: 0, price: 486, orig: null, badge: null, sort: 7 },
  { game: "mobile-legends-global", name: "257 Diamond", amount: 257, bonus: 0, price: 713, orig: null, badge: null, sort: 8 },
  { game: "mobile-legends-global", name: "344 Diamond", amount: 344, bonus: 0, price: 973, orig: null, badge: null, sort: 9 },
  { game: "mobile-legends-global", name: "514 Diamond", amount: 514, bonus: 0, price: 1423, orig: null, badge: null, sort: 10 },
  { game: "mobile-legends-global", name: "570 Diamond", amount: 570, bonus: 0, price: 1822, orig: null, badge: null, sort: 11 },
  { game: "mobile-legends-global", name: "706 Diamond", amount: 706, bonus: 0, price: 1920, orig: null, badge: null, sort: 12 },
  { game: "mobile-legends-global", name: "963 Diamond", amount: 963, bonus: 0, price: 2629, orig: null, badge: null, sort: 13 },
  { game: "mobile-legends-global", name: "1050 Diamond", amount: 1050, bonus: 0, price: 2890, orig: null, badge: null, sort: 14 },
  { game: "mobile-legends-global", name: "1084 Diamond", amount: 1084, bonus: 0, price: 3419, orig: null, badge: null, sort: 15 },
  { game: "mobile-legends-global", name: "1412 Diamond", amount: 1412, bonus: 0, price: 3837, orig: null, badge: null, sort: 16 },
  { game: "mobile-legends-global", name: "1446 Diamond", amount: 1446, bonus: 0, price: 4052, orig: null, badge: null, sort: 17 },
  { game: "mobile-legends-global", name: "1788 Diamond", amount: 1788, bonus: 0, price: 5317, orig: null, badge: null, sort: 18 },
  { game: "mobile-legends-global", name: "2195 Diamond", amount: 2195, bonus: 0, price: 5800, orig: null, badge: null, sort: 19 },
  { game: "mobile-legends-global", name: "2539 Diamond", amount: 2539, bonus: 0, price: 6774, orig: null, badge: null, sort: 20 },
  { game: "mobile-legends-global", name: "2901 Diamond", amount: 2901, bonus: 0, price: 7718, orig: null, badge: null, sort: 21 },
  { game: "mobile-legends-global", name: "2976 Diamond", amount: 2976, bonus: 0, price: 8152, orig: null, badge: null, sort: 22 },
  { game: "mobile-legends-global", name: "3005 Diamond", amount: 3005, bonus: 0, price: 8862, orig: null, badge: null, sort: 23 },
  { game: "mobile-legends-global", name: "3688 Diamond", amount: 3688, bonus: 0, price: 9673, orig: null, badge: null, sort: 24 },
  { game: "mobile-legends-global", name: "4165 Diamond", amount: 4165, bonus: 0, price: 11096, orig: null, badge: null, sort: 25 },
  { game: "mobile-legends-global", name: "4394 Diamond", amount: 4394, bonus: 0, price: 11593, orig: null, badge: null, sort: 26 },
  { game: "mobile-legends-global", name: "5532 Diamond", amount: 5532, bonus: 0, price: 14594, orig: null, badge: null, sort: 27 },
  { game: "mobile-legends-global", name: "6046 Diamond", amount: 6046, bonus: 0, price: 16015, orig: null, badge: null, sort: 28 },
  { game: "mobile-legends-global", name: "6238 Diamond", amount: 6238, bonus: 0, price: 16512, orig: null, badge: null, sort: 29 },
  { game: "pubg-china", name: "325 UC", amount: 325, bonus: 0, price: 864, orig: null, badge: null, sort: 1 },
  { game: "pubg-china", name: "660 UC", amount: 660, bonus: 0, price: 1722, orig: null, badge: null, sort: 2 },
  { game: "pubg-china", name: "1800 UC", amount: 1800, bonus: 0, price: 4148, orig: null, badge: null, sort: 3 },
  { game: "pubg-china", name: "3850 UC", amount: 3850, bonus: 0, price: 8454, orig: null, badge: null, sort: 4 },
  { game: "pubg-china", name: "8100 UC", amount: 8100, bonus: 0, price: 16716, orig: null, badge: null, sort: 5 },
  { game: "tiktok-coins", name: "70 Coins", amount: 70, bonus: 0, price: 155, orig: null, badge: null, sort: 1 },
  { game: "tiktok-coins", name: "350 Coins", amount: 350, bonus: 0, price: 775, orig: null, badge: null, sort: 2 },
  { game: "tiktok-coins", name: "700 Coins", amount: 700, bonus: 0, price: 1550, orig: null, badge: null, sort: 3 },
  { game: "tiktok-coins", name: "1400 Coins", amount: 1400, bonus: 0, price: 3100, orig: null, badge: null, sort: 4 },
  { game: "tiktok-coins", name: "3500 Coins", amount: 3500, bonus: 0, price: 7750, orig: null, badge: null, sort: 5 },
];

export const offerEnd = Date.parse("2027-01-05T18:15:00+05:45");
export const spotifyOffer = () => Date.now() < offerEnd;
export interface SubPlan { email?: boolean; label: string; price: number; orig?: number }
export interface Subscription {
  slug: string;
  name: string;
  brand: string;
  image: string;
  note: string;
  hot?: boolean;
  soldOut?: boolean;
  plans: SubPlan[];
}

export const SUBSCRIPTIONS: Subscription[] = [
  { slug: "netflix", name: "Netflix Subscription", brand: "Netflix", image: kanxoNetflix, note: "1 month · Account details via WhatsApp", hot: true, plans: [
    { label: "Shared Profile · 1 Month", price: 299 },
    { label: "Private Profile · 1 Screen · 1 Month", price: 450 },
    { label: "Full Account · 5 Profiles · 1 Month", price: 1550 },
  ] },
  { slug: "capcut-pro", name: "CapCut Pro", brand: "CapCut", image: kanxoCapcut, note: "1 month · Choose your own email or a ready account", hot: true, plans: [
    { label: "Own Email · 1 Month", price: 499, email: true },
    { label: "Pre-activated Account · 1 Month", price: 399 },
  ] },
  { slug: "spotify-premium", name: "Spotify Premium", brand: "Spotify", image: kanxoSpotify, note: "Pre-activated account via WhatsApp", hot: true, plans: [
    { label: "1 Month · Pre-activated", get price() { return spotifyOffer() ? 250 : 350; }, get orig() { return spotifyOffer() ? 350 : undefined; } },
    { label: "3 Months · Pre-activated · 1 Month Warranty", price: 399 },
  ] },
  { slug: "prime-video", name: "Amazon Prime Video", brand: "Prime Video", image: primeVideo, note: "Choose your duration and warranty · Delivery via WhatsApp", hot: true, plans: [
    { label: "1 Month · No Warranty", price: 99 },
    { label: "1 Month · Full Warranty", price: 150 },
    { label: "6 Months · 1 Month Warranty", price: 299 },
    { label: "1 Month · Full Account", price: 299 },
  ] },
  { slug: "youtube-premium", name: "YouTube Premium", brand: "YouTube", image: kanxoYoutube, note: "1 month · Family group on your email or a full account", hot: true, plans: [
    { label: "Own Email · Family Group · 1 Month", price: 150, email: true },
    { label: "Full Account · Add 4 Members · 1 Month", price: 499 },
  ] },
  { slug: "canva-pro", name: "Canva Pro", brand: "Canva", image: kanxoCanva, note: "Activated on your email", plans: [{ label: "Individual · Canva Pro 2.0 Plan · 3 Year (will add in group)", price: 299, orig: 999 }, { label: "Individual · Canva Pro AI Plan · 3 Year", price: 999, orig: 2499 }, { label: "Business · Canva Pro Business Plan · 1 Year", price: 1999, orig: 4999 }] },
];

export const WHATSAPP_NUMBER = "9779840661406";
export const rs = (n: number) => `Rs. ${n.toLocaleString("en-IN")}`;
