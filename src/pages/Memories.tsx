import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Camera, ChevronRight, Expand, Film, MessageCircle, Play, X } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingLine from "@/components/FloatingLine";
import MemoryLightbox from "@/components/memories/MemoryLightbox";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/context/useLanguage";
import {
  MEMORY_CATEGORIES,
  MEMORY_PHOTOS,
  MEMORY_VIDEOS,
  type MemoryCategory,
  type MemoryPhoto,
  type MemoryVideo,
} from "@/lib/memories";

const HERO_BG = "/memories/photos/m19.jpg";
const HERO_PREVIEW = ["m26", "m12", "m28"];
const LINE_URL = "https://line.me/ti/p/MatnhhMPdf";

// "All" view: take one photo from each category in turn, so similar shots
// taken back-to-back don't end up next to each other
const ALL_INTERLEAVED: MemoryPhoto[] = (() => {
  const queues = MEMORY_CATEGORIES.map((cat) => MEMORY_PHOTOS.filter((p) => p.category === cat));
  const out: MemoryPhoto[] = [];
  while (queues.some((q) => q.length)) queues.forEach((q) => q.length && out.push(q.shift()!));
  return out;
})();

// Matches Tailwind breakpoints: 2 columns, md: 3, lg: 4
const useColumnCount = () => {
  const get = () => (window.innerWidth >= 1024 ? 4 : window.innerWidth >= 768 ? 3 : 2);
  const [count, setCount] = useState(get);
  useEffect(() => {
    const onResize = () => setCount(get());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return count;
};

// Masonry that reads left-to-right: each photo goes into the currently shortest column
const toColumns = (photos: MemoryPhoto[], count: number) => {
  const cols = Array.from({ length: count }, () => ({ height: 0, items: [] as { photo: MemoryPhoto; index: number }[] }));
  photos.forEach((photo, index) => {
    const target = cols.reduce((min, c) => (c.height < min.height ? c : min), cols[0]);
    target.items.push({ photo, index });
    target.height += photo.height / photo.width;
  });
  return cols.map((c) => c.items);
};

const Memories = () => {
  const { t, language } = useLanguage();
  const [filter, setFilter] = useState<MemoryCategory | "all">("all");
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [video, setVideo] = useState<MemoryVideo | null>(null);

  useEffect(() => {
    const prev = document.title;
    document.title = `${t("memories.title")} | JapLan Tours`;
    return () => {
      document.title = prev;
    };
  }, [t]);

  const photos = useMemo(
    () => (filter === "all" ? ALL_INTERLEAVED : MEMORY_PHOTOS.filter((p) => p.category === filter)),
    [filter],
  );
  const columnCount = useColumnCount();
  const columns = useMemo(() => toColumns(photos, columnCount), [photos, columnCount]);

  const counts = useMemo(() => {
    const c = {} as Record<MemoryCategory, number>;
    MEMORY_CATEGORIES.forEach((cat) => (c[cat] = MEMORY_PHOTOS.filter((p) => p.category === cat).length));
    return c;
  }, []);

  const previews = HERO_PREVIEW.map((id) => MEMORY_PHOTOS.find((p) => p.id === id)!).filter(Boolean);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden pt-32 pb-20 md:pt-40 md:pb-28">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${HERO_BG})` }} />
        <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/60 to-black/80" />

        <div className="relative z-10 container mx-auto px-6 grid lg:grid-cols-[1.2fr_1fr] gap-12 items-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-white/60 mb-6">
              <Link to="/" className="hover:text-accent transition-colors">{t("memories.home")}</Link>
              <ChevronRight size={14} />
              <span className="text-white/90">{t("navbar.memories")}</span>
            </nav>

            <p className="text-accent font-medium tracking-[0.3em] uppercase text-sm mb-4">{t("memories.tagline")}</p>
            <h1 className="font-serif text-4xl md:text-6xl font-bold text-white leading-tight mb-5">{t("memories.title")}</h1>
            <p className="text-white/75 text-lg max-w-xl mb-8 font-light leading-relaxed">{t("memories.subtitle")}</p>

            <div className="flex gap-10 mb-6">
              <div>
                <p className="text-white/50 tracking-[0.2em] uppercase text-xs mb-1">{t("memories.photos")}</p>
                <p className="font-serif text-4xl font-bold text-accent">{MEMORY_PHOTOS.length}</p>
              </div>
              <div className="border-l border-white/20 pl-10">
                <p className="text-white/50 tracking-[0.2em] uppercase text-xs mb-1">{t("memories.videos")}</p>
                <p className="font-serif text-4xl font-bold text-accent">{MEMORY_VIDEOS.length}</p>
              </div>
            </div>

            <p className="text-white/60 text-sm italic font-serif mb-8 max-w-xl">{t("memories.note")}</p>

            <div className="flex flex-wrap gap-3">
              <a
                href="#videos"
                className="inline-flex items-center gap-2 bg-accent text-accent-foreground px-6 py-3 rounded-xl font-semibold hover:brightness-110 transition shadow-lg shadow-accent/30"
              >
                <Film size={18} />
                {t("memories.watch_videos")}
              </a>
              <a
                href="#photos"
                className="inline-flex items-center gap-2 border border-white/40 text-white px-6 py-3 rounded-xl font-semibold hover:bg-white/10 transition"
              >
                <Camera size={18} />
                {t("memories.see_photos")}
              </a>
            </div>
          </motion.div>

          {/* Preview stack */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="hidden lg:grid grid-cols-2 grid-rows-2 gap-4 h-[440px]"
          >
            {previews.map((p, i) => (
              <div
                key={p.id}
                className={`overflow-hidden rounded-2xl border border-white/15 shadow-2xl ${i === 0 ? "row-span-2" : ""}`}
              >
                <img src={p.thumb} alt={p.caption[language]} className="h-full w-full object-cover" />
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Videos */}
      <section id="videos" className="py-20 bg-muted/40 scroll-mt-20">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-accent font-medium tracking-[0.2em] uppercase text-sm mb-3">{t("memories.videos_tagline")}</p>
            <h2 className="font-serif text-3xl md:text-5xl font-bold text-foreground">{t("memories.videos_title")}</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {MEMORY_VIDEOS.map((v, i) => (
              <motion.button
                key={v.id}
                type="button"
                onClick={() => setVideo(v)}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-muted text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <img
                  src={v.poster}
                  alt={v.caption[language]}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/0" />
                <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-foreground shadow-xl transition-all group-hover:bg-accent group-hover:text-accent-foreground group-hover:scale-110">
                  <Play size={22} className="ml-1 fill-current" />
                </span>
                <p className="absolute bottom-0 left-0 right-0 p-4 text-white text-sm font-medium leading-snug">
                  {v.caption[language]}
                </p>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Photos */}
      <section id="photos" className="py-20 scroll-mt-20">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
            <div>
              <p className="text-accent font-medium tracking-[0.2em] uppercase text-sm mb-3">{t("memories.gallery_tagline")}</p>
              <h2 className="font-serif text-3xl md:text-5xl font-bold text-foreground">{t("memories.gallery_title")}</h2>
            </div>
            <p className="text-muted-foreground text-sm">
              {t("memories.photo_count").replace("{count}", String(photos.length))}
            </p>
          </div>

          {/* Category filters */}
          <div className="flex flex-wrap gap-2 mb-10" role="tablist">
            {(["all", ...MEMORY_CATEGORIES] as const).map((cat) => {
              const active = filter === cat;
              const label = cat === "all" ? t("memories.filter_all") : t(`memories.cat.${cat}`);
              const count = cat === "all" ? MEMORY_PHOTOS.length : counts[cat];
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(cat)}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all ${
                    active
                      ? "bg-accent text-accent-foreground border-accent shadow-md shadow-accent/20"
                      : "border-border bg-card/60 text-foreground hover:border-accent/60"
                  }`}
                >
                  {label}
                  <span className={`text-xs tabular-nums ${active ? "opacity-80" : "text-muted-foreground"}`}>{count}</span>
                </button>
              );
            })}
          </div>

          {/* Masonry grid */}
          <div className="flex items-start gap-3 md:gap-4">
            {columns.map((column, c) => (
              <div key={c} className="flex flex-1 min-w-0 flex-col gap-3 md:gap-4">
                {column.map(({ photo, index: i }) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setOpenIndex(i)}
                    aria-label={`${t("memories.open_photo")}: ${photo.caption[language]}`}
                    className="group relative block w-full overflow-hidden rounded-xl bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent animate-in fade-in duration-500"
                  >
                    <img
                      src={photo.thumb}
                      alt={photo.caption[language]}
                      width={photo.width}
                      height={photo.height}
                      loading="lazy"
                      className="h-auto w-full transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <span className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                      <Expand size={13} />
                    </span>
                    <p className="absolute bottom-0 left-0 right-0 p-3 text-left text-white text-xs md:text-sm font-medium leading-snug translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                      {photo.caption[language]}
                    </p>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Calls to action */}
      <section className="pb-24">
        <div className="container mx-auto px-6 grid md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-border/60 bg-card/60 p-8 lg:p-10">
            <h3 className="font-serif text-2xl md:text-3xl font-bold text-foreground mb-3">{t("memories.cta_title")}</h3>
            <p className="text-muted-foreground leading-relaxed mb-6">{t("memories.cta_text")}</p>
            <a
              href={LINE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 h-12 px-6 rounded-xl bg-[#06C755] text-white font-semibold hover:brightness-110 transition"
            >
              <MessageCircle size={18} />
              {t("memories.cta_button")}
            </a>
          </div>

          <div className="relative overflow-hidden rounded-2xl p-8 lg:p-10 text-white">
            <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url(/memories/photos/m12.jpg)" }} />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 to-black/40" />
            <div className="relative">
              <p className="text-accent font-medium tracking-[0.2em] uppercase text-xs mb-3">JapLan Tours</p>
              <h3 className="font-serif text-2xl md:text-3xl font-bold mb-6">{t("memories.plan_title")}</h3>
              <Link
                to="/#tour-builder"
                className="group inline-flex items-center gap-2 h-12 px-6 rounded-xl bg-accent text-accent-foreground font-semibold hover:brightness-110 transition"
              >
                {t("memories.plan_button")}
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <FloatingLine />

      <MemoryLightbox photos={photos} index={openIndex} onIndexChange={setOpenIndex} />

      {/* Video player */}
      <Dialog open={!!video} onOpenChange={(o) => !o && setVideo(null)}>
        <DialogContent className="max-w-4xl w-[calc(100vw-1rem)] p-0 border-none bg-transparent shadow-none [&>button]:hidden">
          <DialogTitle className="sr-only">{video?.caption[language]}</DialogTitle>
          {video && (
            <div className="relative flex flex-col items-center">
              <button
                type="button"
                onClick={() => setVideo(null)}
                aria-label={t("memories.close")}
                className="absolute -top-12 right-0 z-50 p-2 text-white bg-black/50 rounded-full hover:bg-black/70 transition-colors"
              >
                <X size={24} />
              </button>
              <video
                key={video.id}
                src={video.src}
                poster={video.poster}
                controls
                autoPlay
                playsInline
                className={`rounded-lg bg-black max-h-[80vh] ${video.portrait ? "w-auto" : "w-full"}`}
              />
              <p className="mt-4 font-serif text-lg text-white">{video.caption[language]}</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Memories;
