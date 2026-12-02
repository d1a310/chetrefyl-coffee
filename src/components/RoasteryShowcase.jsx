import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Blend,
  CakeSlice,
  Check,
  Coffee,
  Droplets,
  Flame,
  Sparkles,
} from "lucide-react";
import { CATALOG_PRODUCTS } from "../data/catalog";
import "./RoasteryShowcase.css";

const ORBIT_SPECIALTIES = [
  {
    id: "single-origin",
    label: "Single Origin",
    shortLabel: "Single Origin",
    tag: "12 DÜNYA ÇEKİRDEĞİ",
    title: "Kökeninin Karakterini Taşıyan Mikro Lotlar",
    description:
      "Etiyopya'nın yasemin ve bergamot notalarından Kolombiya'nın karamel tatlılığına kadar her çekirdek kendi kavrum eğrisinde küçük partiler hâlinde işlenir.",
    highlights: [
      "Brezilya, Etiyopya, Kenya, Kolombiya & 8 köken daha",
      "Siparişe özel taze kavrum ve valfli paketleme",
      "Filtre, V60, Chemex ve espresso için ideal profiller",
    ],
    href: "/magaza?cat=kahve",
    cta: "Single Origin Seçkisi",
    icon: Coffee,
  },
  {
    id: "espresso-blend",
    label: "Espresso Blend",
    shortLabel: "Espresso",
    tag: "6 İMZA HARMAN",
    title: "Yoğun Krema ve Dengeli Gövde Sanatı",
    description:
      "Cappadocia, Kanesh, Lusso ve Mercantily espresso harmanları; bitter kakao, kavrulmuş fındık ve uzun kadifemsi bitişiyle her shot'ta tutarlı kalite sunar.",
    highlights: [
      "Sütlü içeceklerde kendini kaybetmeyen zengin gövde",
      "Kafe barları ve ev espresso makineleri için optimize",
      "Her hasatta yeniden kalibre edilen kavrum standardı",
    ],
    href: "/magaza?cat=kahve",
    cta: "Harmanları İncele",
    icon: Blend,
  },
  {
    id: "turkish-coffee",
    label: "Türk Kahvesi",
    shortLabel: "Türk Kahvesi",
    tag: "3 ÖZEL KAVRUM",
    title: "Geleneksel Ritüele Modern Roastery Dokunuşu",
    description:
      "Habesha özel harmanı, Ege damla sakızlı seçki ve Menengiç · Dibek · Osmanlı serisi; bol köpüklü ve taş değirmen inceliğinde hazırlanır.",
    highlights: [
      "Ekstra ince geleneksel öğütüm standardı",
      "Doğal damla sakızı ve dengeli kakao notaları",
      "Taze öğütümle ilk fincanda yoğun aroma",
    ],
    href: "/magaza?cat=kahve",
    cta: "Türk Kahvelerine Git",
    icon: Flame,
  },
  {
    id: "barista-bar",
    label: "Barista Şurupları",
    shortLabel: "Bar Seçkisi",
    tag: "54 ŞURUP · 24 PÜRE",
    title: "Profesyonel Barlar İçin Tam Aroma Paleti",
    description:
      "Klasik vanilya ve tuzlu karamelden egzotik meyve pürelerine, bar soslarından soğuk içecek bazlarına kadar tüm barista reçeteleri tek çatı altında.",
    highlights: [
      "54 barista şurubu, 24 meyve püresi & özel soslar",
      "Sıcak latte, iced coffee ve kokteyl uyumu",
      "WhatsApp üzerinden hızlı toptan & perakende sipariş",
    ],
    href: "/magaza?cat=surup",
    cta: "Bar Seçkisini Keşfet",
    icon: Droplets,
  },
  {
    id: "patisserie",
    label: "Artisan Pastane",
    shortLabel: "Pastane",
    tag: "46 ÖZEL PASTA & TATLI",
    title: "Fincanın Karakterini Tamamlayan Tatlılar",
    description:
      "Akışkan San Sebastian'dan Lotus Cheesecake'e, kadifemsi çikolatalı pastalardan butik tatlılara kadar kahvenize eşlik eden taze seçkiler.",
    highlights: [
      "46 çeşit günlük özenli pastane & cheesecake seçkisi",
      "Espresso ve filtre kahveyle uyumlu tatlı dengesi",
      "Kafe vitrinleri ve özel davetler için hazır",
    ],
    href: "/magaza?cat=pasta",
    cta: "Pastaları Gör",
    icon: CakeSlice,
  },
  {
    id: "coffee-lab",
    label: "3D Coffee Lab",
    shortLabel: "3D Lab",
    tag: "GERÇEK ZAMANLI 3D STÜDYO",
    title: "Kendi Kahve Reçeteni 3D Olarak Tasarla",
    description:
      "21 farklı kahveden dilediğin gramajları seç, gerçek zamanlı 3D fizik dökümüyle harmanının gövde, tatlılık ve parlaklık profilini canlı oluştur.",
    highlights: [
      "100g – 1000g arası tam kişisel oran kontrolü",
      "Çekirdek veya 5 farklı öğütüm derecesi seçimi",
      "Özel isimle tek tıkla sepete ve WhatsApp'a aktarım",
    ],
    href: "/lab",
    cta: "3D Laboratuvara Gir",
    icon: Sparkles,
  },
];

const METRICS = [
  { id: "products", value: CATALOG_PRODUCTS.length, suffix: "+", label: "Seçkin Ürün", note: "Kahve, barista & pastane" },
  { id: "coffees", value: 21, suffix: "", label: "Özel Çekirdek & Harman", note: "Single origin & signature" },
  { id: "fresh", value: 100, suffix: "%", label: "Küçük Parti Taze Kavrum", note: "Siparişe özel tazelik" },
  { id: "dispatch", value: 24, suffix: " Saat", label: "Hızlı WhatsApp Onay", note: "0533 626 50 23 doğrudan hat" },
];

/**
 * Lightweight blurred-character reveal switcher for the Hero eyebrow.
 */
export function TypeCycle({ phrases }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!phrases || phrases.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % phrases.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [phrases]);

  const text = phrases[index] || "";

  return (
    <span className="type-cycle-phrase" key={text}>
      {text.split("").map((ch, idx) => (
        <span
          key={`${idx}-${ch}`}
          className="type-cycle-char"
          style={{ "--ci": idx }}
        >
          {ch === " " ? "\u00A0" : ch}
        </span>
      ))}
    </span>
  );
}

/**
 * Interactive 6-Node Orbital Roastery Craft Wheel.
 * Auto-rotates only while visible in viewport (zero offscreen CPU) and fits wheel +
 * details cleanly side-by-side on desktop and gracefully on tablet & phone.
 */
export function RoasteryOrbitSection() {
  const sectionRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || isPaused) return undefined;
    const timer = window.setInterval(() => {
      setActiveIdx((i) => (i + 1) % ORBIT_SPECIALTIES.length);
    }, 4400);
    return () => window.clearInterval(timer);
  }, [inView, isPaused]);

  const active = ORBIT_SPECIALTIES[activeIdx];
  const ActiveIcon = active.icon;
  const ringAngle = -(activeIdx * 60);

  return (
    <section
      ref={sectionRef}
      className="orbit-section"
      id="craft-orbit"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="section-kicker dark-kicker">
        <span>02B / ROASTERY CRAFT WHEEL</span>
        <span>6 UZMANLIK ALANI · TEK İMZA</span>
      </div>

      <div className="orbit-layout">
        {/* LEFT: Interactive 6-Node Orbital Wheel */}
        <div className="orbit-visual-col">
          <div className="orbit-wheel" role="tablist" aria-label="chetrefyl uzmanlık alanları">
            <div className="orbit-ring orbit-ring-outer" aria-hidden="true" />
            <div
              className="orbit-ring orbit-ring-active-arc"
              style={{ transform: `rotate(${-ringAngle}deg)` }}
              aria-hidden="true"
            />
            <div className="orbit-ring orbit-ring-inner" aria-hidden="true" />

            {/* Central Glowing Hub */}
            <div className="orbit-center-hub">
              <img
                src="/media/chetrefyl-logo-cutout.png"
                alt="chetrefyl©"
                className="orbit-hub-logo"
                draggable={false}
              />
            </div>

            {/* 6 Clickable Orbital Nodes */}
            {ORBIT_SPECIALTIES.map((item, idx) => {
              const Icon = item.icon;
              const angleDeg = idx * 60 - 90;
              const rad = (angleDeg * Math.PI) / 180;
              const xPct = 50 + Math.cos(rad) * 42;
              const yPct = 50 + Math.sin(rad) * 42;
              const isActive = idx === activeIdx;

              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`orbit-node ${isActive ? "is-active" : ""}`}
                  style={{ left: `${xPct.toFixed(2)}%`, top: `${yPct.toFixed(2)}%` }}
                  onClick={() => setActiveIdx(idx)}
                >
                  <span className="orbit-node-icon">
                    <Icon size={18} />
                  </span>
                  <span className="orbit-node-label">{item.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Mobile / Compact Tablet Horizontal Pill Selector */}
          <div className="orbit-mobile-pills" role="tablist" aria-label="Uzmanlık seçimi">
            {ORBIT_SPECIALTIES.map((item, idx) => {
              const Icon = item.icon;
              const isActive = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`orbit-pill-btn ${isActive ? "is-active" : ""}`}
                  onClick={() => setActiveIdx(idx)}
                >
                  <Icon size={15} />
                  <span>{item.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT: Smoothly Cross-Fading Detail Panel */}
        <div className="orbit-detail-col">
          <div className="orbit-detail-card" key={active.id}>
            <div className="orbit-detail-badge">
              <ActiveIcon size={14} />
              <span>{active.tag}</span>
            </div>

            <h3>{active.title}</h3>
            <p>{active.description}</p>

            <ul className="orbit-highlights">
              {active.highlights.map((line) => (
                <li key={line}>
                  <span className="orbit-check">
                    <Check size={12} />
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <div className="orbit-detail-footer">
              <a href={active.href} className="primary-button">
                <span>{active.cta}</span>
                <ArrowUpRight size={17} />
              </a>

              <div className="orbit-dots" aria-hidden="true">
                {ORBIT_SPECIALTIES.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    tabIndex={-1}
                    className={idx === activeIdx ? "is-active" : ""}
                    onClick={() => setActiveIdx(idx)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Scroll-triggered count-up Quality Metrics Bento (2x2 on tablet/phone, 4-up on desktop).
 */
export function QualityMetricsBento() {
  const wrapRef = useRef(null);
  const [counts, setCounts] = useState(() => METRICS.map(() => 0));
  const startedRef = useRef(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || startedRef.current) return;
        startedRef.current = true;
        obs.disconnect();

        if (reduced) {
          setCounts(METRICS.map((m) => m.value));
          return;
        }

        const start = performance.now();
        const duration = 1250;

        const tick = (now) => {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          setCounts(METRICS.map((m) => Math.round(m.value * eased)));
          if (p < 1) {
            rafId = window.requestAnimationFrame(tick);
          }
        };
        rafId = window.requestAnimationFrame(tick);
      },
      { threshold: 0.25 }
    );

    obs.observe(el);
    return () => {
      obs.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section className="metrics-section" ref={wrapRef} aria-label="chetrefyl kalite standartları">
      <div className="metrics-grid">
        {METRICS.map((item, idx) => (
          <div className="metric-card" key={item.id}>
            <span className="metric-index">0{idx + 1}</span>
            <strong className="metric-value">
              {counts[idx]}
              <em>{item.suffix}</em>
            </strong>
            <h4>{item.label}</h4>
            <p>{item.note}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
