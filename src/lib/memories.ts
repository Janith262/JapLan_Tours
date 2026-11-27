// Photos and videos from real JapLan Tours journeys.
// Files live in public/memories (photos = full size, thumbs = 600px previews).
// To add a photo: put the file in public/memories/photos + thumbs, then add a line below.

export type MemoryCategory = "arrivals" | "heritage" | "hills" | "safari" | "local";

export interface MemoryPhoto {
  id: string;
  src: string;
  thumb: string;
  width: number;
  height: number;
  category: MemoryCategory;
  caption: { en: string; ja: string };
}

export interface MemoryVideo {
  id: string;
  src: string;
  poster: string;
  portrait: boolean;
  caption: { en: string; ja: string };
}

export const MEMORY_CATEGORIES: MemoryCategory[] = ["arrivals", "heritage", "hills", "safari", "local"];

const p = (id: string, width: number, height: number, category: MemoryCategory, en: string, ja: string): MemoryPhoto => ({
  id,
  src: `/memories/photos/${id}.jpg`,
  thumb: `/memories/thumbs/${id}.jpg`,
  width,
  height,
  category,
  caption: { en, ja },
});

export const MEMORY_PHOTOS: MemoryPhoto[] = [
  p("m01", 1477, 1108, "arrivals", "Meeting our guest on day one", "初日、お客様をお出迎え"),
  p("m02", 1477, 1108, "arrivals", "Ready to start the journey", "いよいよ旅のはじまり"),
  p("m03", 960, 1280, "arrivals", "Guidebook in hand, off we go", "ガイドブックを手に出発"),
  p("m04", 960, 1280, "arrivals", "All smiles on the road", "笑顔でドライブ"),
  p("m05", 1477, 1108, "arrivals", "Our first photo together", "最初の記念写真"),
  p("m06", 960, 1280, "arrivals", "Settling in for the drive", "車でゆったり移動"),
  p("m07", 960, 1280, "hills", "A waterfall stop in the hills", "高原の滝に立ち寄り"),
  p("m08", 1280, 960, "hills", "At the old railway tunnel near Ella", "エッラ近くの古い鉄道トンネル"),
  p("m09", 1280, 960, "hills", "Selfie at the railway tunnel", "鉄道トンネルで自撮り"),
  p("m10", 960, 1280, "hills", "Walking the tracks toward the tunnel", "線路を歩いてトンネルへ"),
  p("m11", 1280, 960, "hills", "Exploring the hill-country railway", "高原の鉄道を探検"),
  p("m12", 1280, 960, "hills", "Nine Arches Bridge, Ella", "エッラ、ナインアーチブリッジ"),
  p("m13", 1280, 960, "hills", "Smiles at Nine Arches Bridge", "ナインアーチブリッジで笑顔"),
  p("m14", 1280, 960, "local", "Trying out a tuk-tuk", "トゥクトゥクに挑戦"),
  p("m15", 1280, 960, "hills", "Waving from the hill-country train", "高原列車の窓から"),
  p("m16", 960, 1280, "heritage", "Sigiriya Rock behind us", "シーギリヤロックを背景に"),
  p("m17", 960, 1280, "heritage", "Our car and Sigiriya Rock", "専用車とシーギリヤロック"),
  p("m18", 1280, 960, "heritage", "A wide view of Sigiriya", "シーギリヤの広い景色"),
  p("m19", 960, 1280, "heritage", "Holding the JapLan Tours sign at Sigiriya", "シーギリヤでJapLan Toursのボードを持って"),
  p("m20", 960, 1280, "heritage", "Blue skies over Sigiriya", "シーギリヤの青空"),
  p("m21", 1280, 960, "heritage", "The road to Sigiriya", "シーギリヤへの道"),
  p("m22", 960, 1280, "heritage", "Standing before the Lion Rock", "ライオンロックの前で"),
  p("m23", 960, 1280, "hills", "A cool break by the waterfall", "滝のそばでひと休み"),
  p("m24", 960, 1280, "hills", "Up close with the waterfall", "滝のすぐそばで"),
  p("m25", 1280, 960, "heritage", "Parked with a view of Sigiriya", "シーギリヤを望む場所で"),
  p("m26", 1280, 960, "heritage", "Selfie with Sigiriya Rock", "シーギリヤロックと自撮り"),
  p("m27", 960, 1280, "hills", "Waterfall views in the hills", "高原の滝の眺め"),
  p("m28", 960, 1280, "safari", "Elephants just beside our safari jeep", "サファリジープのすぐ横に象"),
  p("m29", 960, 1280, "safari", "Watching elephants from the jeep", "ジープから象を観察"),
  p("m30", 1280, 960, "heritage", "Guide and guest at Sigiriya", "シーギリヤでガイドと一緒に"),
  p("m31", 1280, 960, "local", "A roadside king coconut stall", "道端のキングココナッツ屋台"),
  p("m32", 1280, 960, "local", "Fresh king coconuts", "新鮮なキングココナッツ"),
  p("m33", 1280, 960, "local", "Coconut stop on the highway", "街道沿いでココナッツ休憩"),
  p("m34", 1280, 960, "arrivals", "Welcome to Sri Lanka!", "スリランカへようこそ！"),
  p("m35", 1280, 960, "arrivals", "Welcome photo at the airport", "空港でウェルカム記念写真"),
  p("m36", 1280, 960, "arrivals", "Just landed", "到着したばかり"),
  p("m37", 1280, 960, "local", "King coconut, Sri Lanka's favourite drink", "スリランカ定番のキングココナッツ"),
  p("m38", 1280, 960, "local", "Golden coconuts by the road", "道端に並ぶ黄金色のココナッツ"),
  p("m39", 1200, 1600, "arrivals", "Two travellers with our sign", "ボードを持った2人の旅行者"),
  p("m40", 1280, 960, "arrivals", "First stop: the welcome wall", "最初の撮影スポット"),
  p("m41", 1108, 1477, "heritage", "Guests in front of Sigiriya Rock", "シーギリヤロックの前で"),
  p("m42", 900, 1600, "heritage", "Inside the Dambulla Cave Temple", "ダンブッラ石窟寺院の中"),
  p("m43", 900, 1600, "hills", "Nine Arches Bridge in the background", "ナインアーチブリッジを背景に"),
  p("m44", 900, 1600, "hills", "A sunny day at Nine Arches Bridge", "晴れた日のナインアーチブリッジ"),
  p("m45", 900, 1600, "hills", "Posing above the bridge", "橋を見下ろしてポーズ"),
  p("m46", 900, 1600, "hills", "Hill-country greenery", "高原の緑"),
  p("m47", 900, 1600, "hills", "Waiting for the train at Nine Arches", "ナインアーチで列車を待つ"),
  p("m48", 1108, 1477, "heritage", "Arms open to the view", "景色に向かって両手を広げて"),
  p("m49", 1108, 1477, "hills", "A quiet green corner of the countryside", "田舎の静かな緑"),
  p("m50", 900, 1600, "hills", "Taking a rest near Nine Arches Bridge", "ナインアーチブリッジ近くで休憩"),
  p("m51", 720, 1280, "heritage", "Viewpoint at Dambulla", "ダンブッラの展望スポット"),
  p("m52", 900, 1600, "heritage", "Mountains on the horizon", "地平線に連なる山々"),
  p("m53", 900, 1600, "heritage", "Entrance of the Dambulla Cave Temple", "ダンブッラ石窟寺院の入口"),
  p("m54", 900, 1600, "heritage", "Shading from the sun at the top", "頂上で日差しをよけて"),
  p("m55", 900, 1600, "heritage", "Breeze at the viewpoint", "展望スポットで風を感じて"),
  p("m56", 720, 1280, "heritage", "Enjoying the view", "景色を楽しむ"),
  p("m57", 900, 1600, "heritage", "Relaxing at the rock top", "岩の上でリラックス"),
  p("m58", 900, 1600, "heritage", "Waving from the top", "頂上から手を振って"),
  p("m59", 720, 1280, "heritage", "Green plains below", "眼下に広がる緑の平原"),
  p("m60", 720, 1280, "heritage", "A calm moment above the forest", "森を見下ろす穏やかなひととき"),
  p("m61", 900, 1600, "safari", "Hands up for safari!", "サファリへ出発！"),
  p("m62", 720, 1280, "heritage", "Pointing to the distant peak", "遠くの山を指さして"),
  p("m63", 900, 1600, "safari", "Our safari jeep", "サファリジープ"),
  p("m64", 900, 1600, "safari", "Ready for the safari", "サファリの準備完了"),
];

export const MEMORY_VIDEOS: MemoryVideo[] = [
  { id: "v2", src: "/memories/videos/v2.mp4", poster: "/memories/videos/v2-poster.jpg", portrait: false, caption: { en: "Nine Arches Bridge, Ella", ja: "エッラ、ナインアーチブリッジ" } },
  { id: "v3", src: "/memories/videos/v3.mp4", poster: "/memories/videos/v3-poster.jpg", portrait: false, caption: { en: "A tuk-tuk ride with our guide", ja: "ガイドと一緒にトゥクトゥク" } },
  { id: "v4", src: "/memories/videos/v4.mp4", poster: "/memories/videos/v4-poster.jpg", portrait: false, caption: { en: "Welcome! Meeting our guests", ja: "ようこそ！お客様をお出迎え" } },
  { id: "v1", src: "/memories/videos/v1.mp4", poster: "/memories/videos/v1-poster.jpg", portrait: true, caption: { en: "On the road from the airport", ja: "空港からのドライブ" } },
  { id: "v5", src: "/memories/videos/v5.mp4", poster: "/memories/videos/v5-poster.jpg", portrait: true, caption: { en: "Flipping through our Sri Lanka guidebook", ja: "スリランカのガイドブックを見ながら" } },
];

// Hand-picked photos for the homepage preview
export const FEATURED_MEMORY_IDS = ["m19", "m12", "m28", "m42", "m15", "m31", "m48", "m35"];
