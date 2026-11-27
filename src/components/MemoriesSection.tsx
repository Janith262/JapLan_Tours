import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Expand } from "lucide-react";
import { useLanguage } from "@/context/useLanguage";
import { FEATURED_MEMORY_IDS, MEMORY_PHOTOS, MEMORY_VIDEOS } from "@/lib/memories";
import MemoryLightbox from "@/components/memories/MemoryLightbox";

const featured = FEATURED_MEMORY_IDS
  .map((id) => MEMORY_PHOTOS.find((p) => p.id === id))
  .filter((p): p is (typeof MEMORY_PHOTOS)[number] => !!p);

// Grid placement for each tile (4 columns x 3 rows on desktop, 2 columns on mobile)
const tileSpan = (i: number) => (i === 0 ? "col-span-2 row-span-2" : "");

const MemoriesSection = () => {
  const { t, language } = useLanguage();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section id="memories" className="py-24 bg-muted/40">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14 max-w-2xl mx-auto"
        >
          <p className="text-accent font-medium tracking-[0.2em] uppercase text-sm mb-3">{t("memories.tagline")}</p>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-5">{t("memories.title")}</h2>
          <p className="text-muted-foreground leading-relaxed">{t("memories.subtitle")}</p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[160px] sm:auto-rows-[200px] lg:auto-rows-[230px] gap-3 md:gap-4">
          {featured.map((photo, i) => (
            <motion.button
              key={photo.id}
              type="button"
              onClick={() => setOpenIndex(i)}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              aria-label={`${t("memories.open_photo")}: ${photo.caption[language]}`}
              className={`group relative overflow-hidden rounded-2xl bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${tileSpan(i)}`}
            >
              <img
                src={i === 0 ? photo.src : photo.thumb}
                alt={photo.caption[language]}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0 opacity-80 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300" />
              <span className="absolute top-3 right-3 p-2 rounded-full bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                <Expand size={14} />
              </span>
              <p className="absolute bottom-0 left-0 right-0 p-3 md:p-4 text-left text-white text-xs md:text-sm font-medium leading-snug md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 transition-all duration-300">
                {photo.caption[language]}
              </p>
            </motion.button>
          ))}

          {/* "See all" tile */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: featured.length * 0.05 }}
          >
            <Link
              to="/memories"
              className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl bg-foreground p-5 text-background transition-colors hover:bg-accent hover:text-accent-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <p className="text-accent group-hover:text-accent-foreground font-medium tracking-[0.2em] uppercase text-[11px] transition-colors">
                {t("memories.tagline")}
              </p>
              <div>
                <p className="font-serif text-xl md:text-2xl font-bold leading-tight mb-1">{t("memories.see_all")}</p>
                <p className="text-xs opacity-70">
                  {t("memories.see_all_sub")
                    .replace("{photos}", String(MEMORY_PHOTOS.length))
                    .replace("{videos}", String(MEMORY_VIDEOS.length))}
                </p>
              </div>
              <ArrowRight size={22} className="self-end transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </div>
      </div>

      <MemoryLightbox photos={featured} index={openIndex} onIndexChange={setOpenIndex} />
    </section>
  );
};

export default MemoriesSection;
