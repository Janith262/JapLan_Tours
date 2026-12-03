import { useEffect, useRef, useState, type CSSProperties } from "react";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import { ChevronDown, MapPin } from "lucide-react";
import { useLanguage } from "@/context/useLanguage";

// Sri Lankan landscapes that slowly cross-fade behind the headline, each with
// its own tagline, headline and subtitle (translations: hero.s2 … hero.s6).
// Every photo comes in three sizes (public/hero), and the browser loads only
// the one that suits the screen:
//   NAME-4k.jpg  3840x2160  Retina computers and very large screens
//   NAME-2k.jpg  2560x1440  other tablets/computers
//   NAME-m.jpg   1440x2560  phones (tall crop)
// Photos from Unsplash (free to use under the Unsplash License):
//   sigiriya     https://unsplash.com/photos/r-vUs1jhhLA  Anil Reddy (sunset from Pidurangala)
//   tea-country  https://unsplash.com/photos/i9eaAR4dWi8
//   nine-arches  https://unsplash.com/photos/3R50kTNBKiE  Yves Alarie
//   elephant     https://unsplash.com/photos/y1eXwemJP1M
//   mirissa      https://unsplash.com/photos/cuZbrYoimv8
//   unawatuna    https://unsplash.com/photos/l5QjpiLwJ_E
interface Slide {
  photo: string;
  /** Translation key prefix for this slide's text; null = the original hero text */
  text: string | null;
  /** Optional brightness boost for darker photos (1 = unchanged) */
  brightness?: number;
}

const SLIDES: Slide[] = [
  { photo: "sigiriya", text: null, brightness: 1.12 },
  { photo: "tea-country", text: "hero.s2" },
  { photo: "nine-arches", text: "hero.s3" },
  { photo: "elephant", text: "hero.s4", brightness: 1.25 },
  { photo: "mirissa", text: "hero.s5" },
  { photo: "unawatuna", text: "hero.s6" },
];
const SLIDE_MS = 7000;
const FADE_S = 1.6;
// Keep these in sync with the bg-[image:…] classes on the photo layer below
const WIDE_SCREEN = "(min-width: 768px)";
const SHARP_SCREEN = "(min-width: 768px) and (min-resolution: 2dppx), (min-width: 1921px)";

const photoUrl = (slide: Slide) => {
  if (window.matchMedia(SHARP_SCREEN).matches) return `/hero/${slide.photo}-4k.jpg`;
  if (window.matchMedia(WIDE_SCREEN).matches) return `/hero/${slide.photo}-2k.jpg`;
  return `/hero/${slide.photo}-m.jpg`;
};

const Hero = () => {
  const { t } = useLanguage();
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [inView, setInView] = useState(true);

  // The first photo is visible straight away; later ones fade in
  const firstPaint = useRef(true);
  useEffect(() => {
    firstPaint.current = false;
  }, []);

  // Pause the slideshow (and stop downloading photos) while the hero is off screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.2 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Download the next photo while the current one is showing, then switch once
  // both the photo is ready and its turn has come (never a blank frame).
  useEffect(() => {
    if (reduceMotion || !inView || SLIDES.length < 2) return;
    const next = (index + 1) % SLIDES.length;
    let loaded = false;
    let due = false;
    let cancelled = false;
    const advance = () => {
      if (loaded && due && !cancelled) setIndex(next);
    };
    const img = new Image();
    img.onload = () => {
      loaded = true;
      advance();
    };
    img.src = photoUrl(SLIDES[next]);
    const timer = window.setTimeout(() => {
      due = true;
      advance();
    }, SLIDE_MS);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [index, inView, reduceMotion]);

  const textFor = (slide: Slide) =>
    slide.text
      ? { tagline: t(`${slide.text}.tagline`), title: t(`${slide.text}.title`), subtitle: t(`${slide.text}.subtitle`) }
      : { tagline: t("hero.tagline"), title: t("hero.title"), subtitle: t("hero.subtitle") };

  const slide = SLIDES[index];
  const photo = {
    "--hero-m": `url(/hero/${slide.photo}-m.jpg)`,
    "--hero-d": `url(/hero/${slide.photo}-2k.jpg)`,
    "--hero-r": `url(/hero/${slide.photo}-4k.jpg)`,
    filter: slide.brightness ? `brightness(${slide.brightness})` : undefined,
  } as CSSProperties;

  return (
    <section ref={sectionRef} className="relative min-h-screen supports-[min-height:100svh]:min-h-[100svh] flex items-center justify-center overflow-hidden bg-foreground">
      {/* Background photos */}
      <div className="absolute inset-0" aria-hidden="true">
        <AnimatePresence>
          <motion.div
            key={index}
            className="absolute inset-0 bg-cover bg-center will-change-transform bg-[image:var(--hero-m)] md:bg-[image:var(--hero-d)] [@media(min-width:768px)_and_(min-resolution:2dppx)]:bg-[image:var(--hero-r)] [@media(min-width:1921px)]:bg-[image:var(--hero-r)]"
            style={photo}
            initial={firstPaint.current ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1 }}
            animate={{ opacity: 1, scale: reduceMotion ? 1 : 1.06 }}
            exit={{ opacity: 0, transition: { duration: FADE_S, ease: "easeInOut" } }}
            transition={{
              opacity: { duration: FADE_S, ease: "easeInOut" },
              scale: { duration: SLIDE_MS / 1000 + FADE_S * 2, ease: "linear" },
            }}
          />
        </AnimatePresence>
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/45" />

      {/* Phones: text and button sit in the upper part, leaving the lower part
          of the photo (e.g. Sigiriya Rock) visible. Tablets/computers:
          everything centred. */}
      <div className="relative z-10 container mx-auto px-6 text-center flex flex-col self-stretch pt-24 pb-24 md:block md:self-auto md:py-0">
        {/* All slides' text sits in the same grid cell, so the block keeps the
            height of the longest text and the button never jumps */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="grid"
        >
          {SLIDES.map((s, i) => {
            const active = i === index;
            const copy = textFor(s);
            const Title = active ? "h1" : "p";
            return (
              <div
                key={i}
                aria-hidden={!active}
                className={`[grid-area:1/1] flex flex-col items-center justify-center transition-[opacity,visibility] ${
                  // old text fades out first, then the new text fades in (never both at once)
                  active ? "visible opacity-100 duration-700 delay-500" : "invisible opacity-0 duration-500 delay-0"
                }`}
              >
                <p className="inline-flex items-center justify-center gap-2 rounded-full bg-black/35 backdrop-blur-sm px-4 py-1.5 text-center text-accent font-medium tracking-[0.15em] sm:tracking-[0.3em] uppercase text-xs sm:text-sm mb-6">
                  {s.text && <MapPin size={14} className="shrink-0" />}
                  {copy.tagline}
                </p>
                <Title className="font-serif text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-bold text-white leading-tight mb-4 [text-shadow:0_2px_24px_rgba(0,0,0,0.35)] [text-wrap:balance] [word-break:auto-phrase]">
                  {copy.title}
                </Title>
                <p className="text-white/80 text-base sm:text-lg md:text-xl max-w-2xl mx-auto mb-4 font-light [text-shadow:0_1px_10px_rgba(0,0,0,0.6)] [text-wrap:balance] [word-break:auto-phrase]">
                  {copy.subtitle}
                </p>
              </div>
            );
          })}
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.85 }}
          className="text-white/50 text-sm sm:text-base mb-6 md:mb-10 font-serif italic"
        >
          {t("hero.flair")}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1 }}
        >
          <a
            href="#tour-builder"
            className="inline-block bg-accent text-accent-foreground px-6 py-2.5 text-sm sm:px-10 sm:py-4 sm:text-lg rounded-xl font-semibold hover:brightness-110 hover:scale-105 transition-all duration-300 shadow-2xl shadow-accent/30"
          >
            {t("hero.cta")}
          </a>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/50"
      >
        <ChevronDown size={32} />
      </motion.div>
    </section>
  );
};

export default Hero;
