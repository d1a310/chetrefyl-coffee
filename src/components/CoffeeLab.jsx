import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Coffee,
  Menu,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./CoffeeLab.css";
import CoffeeStage3D from "./CoffeeStage3D";
import BrandLogo from "./BrandLogo";
import SiteFooter from "./SiteFooter";
import useScrolled from "../hooks/useScrolled";
import { useCart } from "../context/useCart";
import { BRAND } from "../data/storeConfig";

function handleCardSpotlight(e) {
  if (e.pointerType !== "mouse") return;
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${(e.clientX - rect.left).toFixed(1)}px`);
  el.style.setProperty("--my", `${(e.clientY - rect.top).toFixed(1)}px`);
}

function handleCardSpotlightLeave(e) {
  const el = e.currentTarget;
  el.style.setProperty("--mx", "-999px");
  el.style.setProperty("--my", "-999px");
}

/* =====================================================
   ALL 21 COFFEES FROM PRICE LIST (PER 100 GR)
===================================================== */

const LAB_GROUPS = [
  { id: "single", label: "Single Origin" },
  { id: "blend", label: "Espresso & Filtre Blends" },
  { id: "turkish", label: "Türk Kahvesi" },
  { id: "all", label: "Tümü" },
];

const PRODUCTS = [
  /* SINGLE ORIGINS (12) */
  {
    id: "brazil",
    group: "single",
    name: "Brezilya Çekirdeği",
    origin: "Brezilya · Single Origin",
    profile: "Sütlü çikolata · Kavrulmuş fındık · Karamel",
    pricePer100: 180,
    color: "#87502f",
    description: "Yumuşak ve dengeli (1.800 ₺ / kg)",
  },
  {
    id: "colombia",
    group: "single",
    name: "Kolombiya Çekirdeği",
    origin: "Kolombiya · Single Origin",
    profile: "Karamel · Kırmızı meyveler · İpeksi gövde",
    pricePer100: 210,
    color: "#9f6237",
    description: "Canlı ve tatlı (2.100 ₺ / kg)",
  },
  {
    id: "el-salvador",
    group: "single",
    name: "El Salvador Çekirdeği",
    origin: "El Salvador · Single Origin",
    profile: "Bal · Badem · Yumuşak narenciye",
    pricePer100: 210,
    color: "#a86c3e",
    description: "Tatlı ve kremamsı (2.100 ₺ / kg)",
  },
  {
    id: "guatemala",
    group: "single",
    name: "Guatemala Çekirdeği",
    origin: "Guatemala · Single Origin",
    profile: "Bitter kakao · Baharat · Dengeli gövde",
    pricePer100: 210,
    color: "#734226",
    description: "Zengin ve dolgun (2.100 ₺ / kg)",
  },
  {
    id: "honduras",
    group: "single",
    name: "Honduras Çekirdeği",
    origin: "Honduras · Single Origin",
    profile: "Esmer şeker · Fındık · Karamelize meyve",
    pricePer100: 210,
    color: "#8b5431",
    description: "Tatlı ve yuvarlak içim (2.100 ₺ / kg)",
  },
  {
    id: "costa-rica",
    group: "single",
    name: "Kostarika Çekirdeği",
    origin: "Kostarika · Single Origin",
    profile: "Bal · Mandalina · Temiz bitiş",
    pricePer100: 210,
    color: "#b07342",
    description: "Parlak ve rafine (2.100 ₺ / kg)",
  },
  {
    id: "peru",
    group: "single",
    name: "Peru Çekirdeği",
    origin: "Peru · Single Origin",
    profile: "Çiçeksi notalar · Sütlü çikolata · Vanilya",
    pricePer100: 210,
    color: "#985e36",
    description: "Zarif ve yumuşak (2.100 ₺ / kg)",
  },
  {
    id: "ethiopia",
    group: "single",
    name: "Etiyopya Çekirdeği",
    origin: "Etiyopya · Single Origin",
    profile: "Yasemin · Bergamot · Narenciye",
    pricePer100: 210,
    color: "#b77c48",
    description: "Çiçeksi ve aromatik (2.100 ₺ / kg)",
  },
  {
    id: "kenya",
    group: "single",
    name: "Kenya Çekirdeği",
    origin: "Kenya · Single Origin",
    profile: "Frenk üzümü · Böğürtlen · Canlı asidite",
    pricePer100: 210,
    color: "#91532e",
    description: "Meşhur meyvemsi karakter (2.100 ₺ / kg)",
  },
  {
    id: "burundi",
    group: "single",
    name: "Burundi Çekirdeği",
    origin: "Burundi · Single Origin",
    profile: "Kırmızı erik · Siyah çay · Baharatlı tatlılık",
    pricePer100: 210,
    color: "#9c5e35",
    description: "Kompleks ve katmanlı (2.100 ₺ / kg)",
  },
  {
    id: "uganda",
    group: "single",
    name: "Uganda Çekirdeği",
    origin: "Uganda · Single Origin",
    profile: "Kuru üzüm · Yoğun kakao · Güçlü gövde",
    pricePer100: 210,
    color: "#693b21",
    description: "Güçlü ve yoğun karakter (2.100 ₺ / kg)",
  },
  {
    id: "tanzania",
    group: "single",
    name: "Tanzanya Çekirdeği",
    origin: "Tanzanya · Single Origin",
    profile: "Şeftali · Bergamot · Şarabımsı bitiş",
    pricePer100: 210,
    color: "#a5693c",
    description: "Canlı ve aromatik (2.100 ₺ / kg)",
  },
  /* ESPRESSO & FİLTRE BLENDS (6) */
  {
    id: "cappadocia-espresso",
    group: "blend",
    name: "Cappadocia Espresso Blend",
    origin: "Espresso · Signature Blend",
    profile: "Bitter çikolata · Kavrulmuş fındık · Yoğun krema",
    pricePer100: 180,
    color: "#522e1c",
    description: "İmza espresso kavrumu (1.800 ₺ / kg)",
  },
  {
    id: "kanesh-espresso",
    group: "blend",
    name: "Kanesh Espresso Blend",
    origin: "Espresso · Artisan Blend",
    profile: "Karamel · Kakao · Dengeli krema",
    pricePer100: 165,
    color: "#5f3621",
    description: "Zengin espresso dengesi (1.650 ₺ / kg)",
  },
  {
    id: "lusso-espresso",
    group: "blend",
    name: "Lusso Espresso Blend",
    origin: "Espresso · Classic Blend",
    profile: "Fındık · Yumuşak kakao · Uzun bitiş",
    pricePer100: 140,
    color: "#6b3e26",
    description: "Günlük keyif espressosu (1.400 ₺ / kg)",
  },
  {
    id: "mercantily-espresso",
    group: "blend",
    name: "Mercantily Espresso Blend",
    origin: "Espresso · Commercial Blend",
    profile: "Kavrulmuş badem · Güçlü gövde",
    pricePer100: 120,
    color: "#4a2919",
    description: "Sert ve doyurucu gövde (1.200 ₺ / kg)",
  },
  {
    id: "cappadocia-filter",
    group: "blend",
    name: "Cappadocia Filtre Blend",
    origin: "Filtre · Signature Blend",
    profile: "Karamel · Narenciye · Temiz fincan",
    pricePer100: 180,
    color: "#8f5934",
    description: "Aromatik filtre seçkisi (1.800 ₺ / kg)",
  },
  {
    id: "lusso-filter",
    group: "blend",
    name: "Lusso Filtre Blend",
    origin: "Filtre · Classic Blend",
    profile: "Fındık · Sütlü çikolata · Yumuşak içim",
    pricePer100: 140,
    color: "#7d4d2e",
    description: "Dengeli filtre harmanı (1.400 ₺ / kg)",
  },
  /* TÜRK KAHVESİ (3) */
  {
    id: "habesha-turkish",
    group: "turkish",
    name: "Habesha Blend Türk Kahvesi",
    origin: "Türk Kahvesi · Özel Kavrum",
    profile: "Geleneksel kavrum · Bol köpük · Yoğun aroma",
    pricePer100: 120,
    color: "#633922",
    description: "Özel harman Türk kahvesi (1.200 ₺ / kg)",
  },
  {
    id: "mastic-turkish",
    group: "turkish",
    name: "Damla Sakızlı Türk Kahvesi",
    origin: "Türk Kahvesi · Aromalı",
    profile: "Doğal damla sakızı · Yumuşak tatlılık",
    pricePer100: 120,
    color: "#7a492c",
    description: "Ege damla sakızlı (1.200 ₺ / kg)",
  },
  {
    id: "menengic-dibek-osmanli",
    group: "turkish",
    name: "Menengiç · Dibek · Osmanlı",
    origin: "Türk Kahvesi · Geleneksel",
    profile: "Yumuşak içim · Kakao · Baharat dokunuşu",
    pricePer100: 80,
    color: "#8a5a3a",
    description: "Geleneksel seçki (800 ₺ / kg)",
  },
];

const GRIND_OPTIONS = [
  { id: "espresso", label: "Espresso" },
  { id: "filter", label: "Filtre" },
  { id: "moka", label: "Moka Pot" },
  { id: "french", label: "French Press" },
  { id: "turkish", label: "Türk kahvesi" },
];

const MAX_GRAMS = 1000;
const MAX_STAGE_PARTICLES = 271;
// A 3D representative count: enough visible beans to make each 100 g addition read clearly.
const BEANS_PER_100_GRAMS = 100;
const GROUNDS_PER_100_GRAMS = 42;

function money(value) {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0,
  }).format(value);
}

function getPourTiming(count, pourMode) {
  const interval = pourMode === "ground" ? 5.5 : 29;
  const start = 520;
  const streamEnd = start + Math.max(0, count - 1) * interval;
  const finish = Math.max(2600, streamEnd + 1150);
  return { emissionIntervalMs: interval, finishMs: finish };
}

const FLAVOR_PROFILES = {
  brazil: { body: 78, sweetness: 84, brightness: 42 },
  colombia: { body: 66, sweetness: 76, brightness: 72 },
  "el-salvador": { body: 68, sweetness: 86, brightness: 58 },
  guatemala: { body: 82, sweetness: 68, brightness: 62 },
  honduras: { body: 72, sweetness: 82, brightness: 54 },
  "costa-rica": { body: 62, sweetness: 78, brightness: 82 },
  peru: { body: 64, sweetness: 80, brightness: 66 },
  ethiopia: { body: 48, sweetness: 72, brightness: 94 },
  kenya: { body: 60, sweetness: 66, brightness: 92 },
  burundi: { body: 66, sweetness: 74, brightness: 84 },
  uganda: { body: 88, sweetness: 62, brightness: 44 },
  tanzania: { body: 62, sweetness: 76, brightness: 86 },
  "cappadocia-espresso": { body: 92, sweetness: 58, brightness: 38 },
  "kanesh-espresso": { body: 86, sweetness: 66, brightness: 44 },
  "lusso-espresso": { body: 78, sweetness: 76, brightness: 48 },
  "mercantily-espresso": { body: 94, sweetness: 50, brightness: 32 },
  "cappadocia-filter": { body: 68, sweetness: 74, brightness: 76 },
  "lusso-filter": { body: 70, sweetness: 80, brightness: 60 },
  "habesha-turkish": { body: 88, sweetness: 64, brightness: 40 },
  "mastic-turkish": { body: 78, sweetness: 84, brightness: 46 },
  "menengic-dibek-osmanli": { body: 74, sweetness: 88, brightness: 36 },
};

function weightedProfile(items) {
  const total = items.reduce((sum, item) => sum + item.grams, 0);
  if (!total) return { body: 0, sweetness: 0, brightness: 0 };
  return ["body", "sweetness", "brightness"].reduce((result, key) => {
    result[key] = Math.round(items.reduce((sum, item) => sum + (FLAVOR_PROFILES[item.id]?.[key] || 0) * item.grams, 0) / total);
    return result;
  }, {});
}

/* =====================================================
   MAIN COFFEE LAB PAGE
===================================================== */

export default function CoffeeLab() {
  const { addCustomBlend, openCart, totalCount } = useCart();
  const rootRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartBump, setCartBump] = useState(false);
  const [mode, setMode] = useState("beans");
  const [grind, setGrind] = useState("espresso");
  const [activeGroup, setActiveGroup] = useState("single");
  const [selected, setSelected] = useState([]);
  const [blendName, setBlendName] = useState("Benim Harmanım");
  const blendSeqRef = useRef(1);
  const prevCountRef = useRef(totalCount);

  useEffect(() => {
    if (totalCount > prevCountRef.current) {
      setCartBump(true);
      const id = window.setTimeout(() => setCartBump(false), 520);
      prevCountRef.current = totalCount;
      return () => window.clearTimeout(id);
    }
    prevCountRef.current = totalCount;
    return undefined;
  }, [totalCount]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (reduced) return;

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(
        ".site-header",
        { y: -20, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.75 }
      )
        .fromTo(
          ".blend-eyebrow",
          { y: 16, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.65 },
          "-=0.4"
        )
        .fromTo(
          ".lab-title-line > span",
          { yPercent: 112, rotateX: -12 },
          {
            yPercent: 0,
            rotateX: 0,
            duration: 1.0,
            stagger: 0.14,
            ease: "power4.out",
          },
          "-=0.35"
        )
        .fromTo(
          ".blend-intro-main p, .blend-intro-side, .blend-instruction",
          { y: 20, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.72, stagger: 0.09 },
          "-=0.55"
        )
        .fromTo(
          ".blend-stage, .blend-control",
          { y: 28, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.85, stagger: 0.12, clearProps: "transform" },
          "-=0.45"
        );

      gsap.to(".scroll-progress-bar", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.3,
        },
      });
    }, root);

    const glow = root.querySelector(".lab-ambient-cursor");
    let onPointerMove;
    if (glow && !reduced && window.matchMedia("(pointer: fine)").matches) {
      const moveX = gsap.quickTo(glow, "x", { duration: 0.72, ease: "power3.out" });
      const moveY = gsap.quickTo(glow, "y", { duration: 0.72, ease: "power3.out" });
      onPointerMove = (e) => {
        moveX(e.clientX);
        moveY(e.clientY);
      };
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    return () => {
      if (onPointerMove) window.removeEventListener("pointermove", onPointerMove);
      ctx.revert();
    };
  }, []);

  const [request, setRequest] = useState({
    id: 0,
    productId: "",
    color: PRODUCTS[0].color,
    count: 0,
    mode: "beans",
  });

  const [isPouring, setIsPouring] = useState(false);
  const [notice, setNotice] = useState("");

  const emissionTimers = useRef([]);
  const pourEndTimer = useRef(null);

  const selectedDetails = useMemo(
    () =>
      selected
        .map((item) => {
          const product = PRODUCTS.find((p) => p.id === item.id);
          if (!product) return null;

          return {
            ...product,
            grams: item.grams,
            subtotal: Math.round(
              (product.pricePer100 * item.grams) / 100
            ),
          };
        })
        .filter(Boolean),
    [selected]
  );

  const totalGrams = selected.reduce(
    (sum, item) => sum + item.grams,
    0
  );

  const totalPrice = selectedDetails.reduce(
    (sum, item) => sum + item.subtotal,
    0
  );

  const tasteProfile = useMemo(() => weightedProfile(selected), [selected]);

  useEffect(() => {
    if (!notice) return;

    const timer = window.setTimeout(
      () => setNotice(""),
      3500
    );

    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    return () => {
      emissionTimers.current.forEach(window.clearTimeout);
      window.clearTimeout(pourEndTimer.current);
    };
  }, []);

  /* START THE POUR */
  const startPour = (product, gramsAdded) => {
    if (isPouring) return;

    const particlesPer100 = mode === "ground"
      ? GROUNDS_PER_100_GRAMS
      : BEANS_PER_100_GRAMS;
    const desiredCount = Math.max(
      mode === "ground" ? 24 : 4,
      Math.round((gramsAdded / 100) * particlesPer100)
    );

    const count = Math.min(desiredCount, MAX_STAGE_PARTICLES);

    window.clearTimeout(pourEndTimer.current);

    setIsPouring(true);

    setRequest((previous) => ({
      id: previous.id + 1,
      productId: product.id,
      color: product.color,
      count,
      mode,
    }));

    const pourTiming = getPourTiming(count, mode);
    pourEndTimer.current = window.setTimeout(() => {
      setIsPouring(false);
    }, pourTiming.finishMs);
  };

  /* SWITCH THE WHOLE RECIPE BETWEEN BEANS AND GROUNDS */
  const changeMode = (nextMode) => {
    if (isPouring || nextMode === mode) return;

    setMode(nextMode);
    emissionTimers.current.forEach(window.clearTimeout);
    emissionTimers.current = [];

    if (selected.length === 0) {
      return;
    }

    const recipe = [...selected];
    setIsPouring(true);
    setNotice(nextMode === "beans"
      ? "Harman çekirdek formunda yeniden hazırlanıyor."
      : "Harman öğütülmüş kahve formunda yeniden hazırlanıyor.");

    let sequenceDelay = 0;
    const validRecipe = recipe
      .map((item) => ({
        item,
        product: PRODUCTS.find((entry) => entry.id === item.id),
      }))
      .filter((entry) => entry.product);

    validRecipe.forEach(({ item, product }, index) => {
      const particlesPer100 = nextMode === "ground"
        ? GROUNDS_PER_100_GRAMS
        : BEANS_PER_100_GRAMS;
      const count = Math.min(
        MAX_STAGE_PARTICLES,
        Math.max(nextMode === "ground" ? 24 : 4, Math.round((item.grams / 100) * particlesPer100))
      );
      const pourTiming = getPourTiming(count, nextMode);
      const currentDelay = sequenceDelay;

      const timer = window.setTimeout(() => {
        setRequest((previous) => ({
          id: previous.id + 1,
          productId: product.id,
          color: product.color,
          count,
          mode: nextMode,
        }));
      }, currentDelay);

      emissionTimers.current.push(timer);
      sequenceDelay += pourTiming.finishMs + (index < validRecipe.length - 1 ? 240 : 0);
    });

    window.clearTimeout(pourEndTimer.current);
    pourEndTimer.current = window.setTimeout(() => {
      setIsPouring(false);
    }, sequenceDelay + 80);
  };

  /* ADD COFFEE */
  const addCoffee = (product) => {
    if (isPouring) return;

    if (totalGrams + 100 > MAX_GRAMS) {
      setNotice("Tek harmanda en fazla 1000 gram seçebilirsin.");
      return;
    }

    setSelected((current) => {
      const existing = current.find(
        (item) => item.id === product.id
      );

      if (existing) {
        return current.map((item) =>
          item.id === product.id
            ? { ...item, grams: item.grams + 100 }
            : item
        );
      }

      return [
        ...current,
        { id: product.id, grams: 100 },
      ];
    });

    startPour(product, 100);
  };

  /* CHANGE GRAMS */
  const changeGrams = (id, delta) => {
    if (isPouring) return;

    if (delta > 0 && totalGrams + delta > MAX_GRAMS) {
      setNotice("Tek harmanda en fazla 1000 gram seçebilirsin.");
      return;
    }

    const product = PRODUCTS.find((p) => p.id === id);
    const current = selected.find((item) => item.id === id);

    if (!product || !current) return;

    const nextSelection = selected
      .map((item) =>
        item.id === id
          ? { ...item, grams: item.grams + delta }
          : item
      )
      .filter((item) => item.grams > 0);

    setSelected(nextSelection);

    if (delta > 0) startPour(product, delta);
  };

  /* REMOVE INGREDIENT */
  const removeCoffee = (id) => {
    if (isPouring) return;

    setSelected((current) =>
      current.filter((item) => item.id !== id)
    );

  };

  /* RESET THE RECIPE */
  const resetBlend = () => {
    if (isPouring) return;
    setSelected([]);
    setRequest((previous) => ({ ...previous, id: previous.id + 1, productId: "", count: 0 }));
    setNotice("Harmanlama alanı temizlendi.");
  };

  /* SAVE CUSTOM BLEND TO SHARED CART + OPEN WHATSAPP CHECKOUT */
  const addToCart = () => {
    if (selected.length === 0) {
      setNotice("Önce harmanına en az bir kahve ekle.");
      return;
    }

    if (isPouring) {
      setNotice("Dökülme animasyonunun bitmesini bekle.");
      return;
    }

    const grindOption = GRIND_OPTIONS.find((g) => g.id === grind);
    const seq = blendSeqRef.current++;

    const cartItem = {
      id: `blend-${seq}-${totalGrams}`,
      name: blendName.trim() || "Benim Harmanım",
      mode,
      grind: mode === "ground" ? grind : null,
      grindLabel: mode === "ground" ? grindOption?.label || grind : null,
      totalGrams,
      totalPrice,
      products: selectedDetails.map((item) => ({
        id: item.id,
        name: item.name,
        grams: item.grams,
        price: item.subtotal,
      })),
    };

    addCustomBlend(cartItem);
    setNotice("Özel harmanın sepete eklendi! WhatsApp ile sipariş verebilirsin.");
  };

  const closeMenu = () => setMenuOpen(false);
  const scrolled = useScrolled(72);

  return (
    <main className="site-shell blend-page" ref={rootRef}>
      {/* AMBIENT STUDIO CURSOR SPOTLIGHT & VOLUMETRIC LIGHT BEAMS */}
      <div className="lab-ambient-cursor" aria-hidden="true" />
      <div className="lab-light-beam lab-light-beam-1" aria-hidden="true" />
      <div className="lab-light-beam lab-light-beam-2" aria-hidden="true" />

      {/* SCROLL PROGRESS HAIRLINE */}
      <div className="scroll-progress">
        <span className="scroll-progress-bar" />
      </div>

      {/* UNIFIED EDITORIAL HEADER — DYNAMIC-ISLAND FLOATING GLASS MORPH */}
      <header className={`site-header lab-fixed-header ${scrolled ? "is-scrolled" : ""}`}>
        <a href="/" className="brand" onClick={closeMenu} aria-label="chetrefyl© Ana Sayfa">
          <BrandLogo variant="header" />
        </a>

        <nav className={`navigation ${menuOpen ? "navigation-open" : ""}`}>
          <a href="/" onClick={closeMenu}>Ana Sayfa</a>
          <a href="/magaza" onClick={closeMenu}>Mağaza</a>
          <a href="/lab" className="nav-is-current" onClick={closeMenu}>3D Coffee Lab</a>
          <a href="#blend-studio-workspace" onClick={closeMenu}>Stüdyo</a>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className={`header-cart-btn ${cartBump ? "is-bumping" : ""}`}
            onClick={openCart}
            aria-label={`Sepeti aç (${totalCount} ürün)`}
          >
            <ShoppingBag size={16} />
            <span className="header-cart-label">SEPET</span>
            {totalCount > 0 && <b className="header-cart-badge">{totalCount}</b>}
          </button>

          <a href="/magaza" className="header-cta">
            <span>MAĞAZAYA GİT</span>
            <span className="header-cta-orb" aria-hidden="true">
              <ArrowUpRight size={14} />
            </span>
          </a>

          <button
            type="button"
            className="menu-toggle"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Menüyü aç veya kapat"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      {/* INTRO */}
      <section className="blend-intro">
        <div className="blend-intro-main">
          <span className="blend-eyebrow">
            <Sparkles size={14} />
            3D PERSONAL BLEND STUDIO · {BRAND.slogan.toUpperCase()}
          </span>

          <h1>
            <span className="lab-title-line"><span>Kendi kahveni</span></span>
            <span className="lab-title-line"><span><em>yarat.</em></span></span>
          </h1>

          <p>
            Dünyanın farklı kökenlerinden seçilmiş 21 kahveyi gerçek zamanlı 3D
            fizik stüdyomuzda bir araya getir. Gramajını belirle, harmanını
            tasarla ve doğrudan WhatsApp sepetine ekle.
          </p>
        </div>

        <div className="blend-intro-side">
          <span>01</span><i /><span>SELECT</span><i />
          <span>02</span><i /><span>BLEND</span><i />
          <span>03</span><i /><span>CREATE</span>
        </div>
      </section>

      {/* PROCESS */}
      <div className="blend-instruction">
        <div>
          <span className="instruction-number">01</span>
          <span>KADEMELİ OLARAK SEÇ</span>
        </div>
        <div>
          <span className="instruction-number">02</span>
          <span>KEPÇEDEN KASEYE DÖK</span>
        </div>
        <div>
          <span className="instruction-number">03</span>
          <span>KENDİ HARMANINI TAMAMLA</span>
        </div>
      </div>

      {/* WORKSPACE */}
      <section className="blend-workspace" id="blend-studio-workspace">

        {/* REAL-TIME THREE-DIMENSIONAL COFFEE STUDIO */}
        <div className={`blend-stage ${isPouring ? "is-pouring" : ""}`}>
          <div className="blend-stage-header">
            <div>
              <span>THE BLEND STUDIO / 001</span>
              <h2>Harmanının canlı görünümü</h2>
            </div>

            <span className="stage-live">
              <i />
              STUDIO / REAL-TIME 3D PHYSICS
            </span>
          </div>

          <div className="blend-canvas-wrap">
            <CoffeeStage3D
              request={request}
              selectedDetails={selectedDetails}
              mode={mode}
              isPouring={isPouring}
            />

<div className={`pour-status ${isPouring ? "pouring-active" : ""}`}>
              <span />
              {isPouring
                ? mode === "beans" ? "ÇEKİRDEKLER KASEYE DÖKÜLÜYOR" : "ÖĞÜTÜLMÜŞ KAHVE KASEYE AKIYOR"
                : "PREMIUM COFFEE STUDIO"}
            </div>

            <div className="stage-corner stage-corner-left">
              <span>01</span>
              <i />
              <span>ORIGIN TO BLEND</span>
            </div>

            <div className="stage-corner stage-corner-right">
              <Sparkles size={13} />
              <span>{mode === "beans" ? "ROASTED COFFEE BEANS" : "FRESH GROUND COFFEE"}</span>
            </div>
          </div>

          <div className="blend-stage-footer">
            <div>
              <span>TOPLAM GRAMAJ</span>
              <strong>{totalGrams}<small> GR</small></strong>
            </div>

            <div>
              <span>KAHVE ÇEŞİDİ</span>
              <strong>{selected.length}<small> TÜR</small></strong>
            </div>

            <div>
              <span>HAZIRLAMA</span>
              <strong>{mode === "beans" ? "ÇEKİRDEK" : "ÖĞÜTÜLMÜŞ"}</strong>
            </div>
          </div>

          <div className="blend-stage-hint">
            Kahveni seç; kavrulmuş tanelerin metal kepçeden kaseye tane tane dökülüşünü izle.
          </div>
        </div>

        {/* CONTROL PANEL */}
        <div className="blend-control">
          <div className="blend-control-header">
            <span>YOUR RECIPE / 001</span>
            <Sparkles size={17} />
          </div>

          <div className="blend-mode-section">
            <label>Kahve tercihini belirle</label>

            <div className="blend-mode-switch">
              <button
                type="button"
                className={mode === "beans" ? "active" : ""}
                onClick={() => changeMode("beans")}
              >
                <Coffee size={15} />
                Çekirdek
              </button>

              <button
                type="button"
                className={mode === "ground" ? "active" : ""}
                onClick={() => changeMode("ground")}
              >
                <Sparkles size={15} />
                Öğütülmüş
              </button>
            </div>
          </div>

          <div className="blend-products-heading">
            <div>
              <span>01 / SELECT YOUR COFFEE</span>
              <h3>Kahvelerini seç.</h3>
            </div>

            <span>{PRODUCTS.length} ÇEŞİT</span>
          </div>

          <div className="lab-group-tabs" role="tablist" aria-label="Kahve grupları">
            {LAB_GROUPS.map((g) => {
              const count =
                g.id === "all"
                  ? PRODUCTS.length
                  : PRODUCTS.filter((p) => p.group === g.id).length;
              return (
                <button
                  key={g.id}
                  type="button"
                  role="tab"
                  aria-selected={activeGroup === g.id}
                  className={activeGroup === g.id ? "active" : ""}
                  onClick={() => setActiveGroup(g.id)}
                >
                  {g.label} <small>({count})</small>
                </button>
              );
            })}
          </div>

          <div className="blend-product-grid lab-scrollable-grid">
            {PRODUCTS.filter(
              (p) => activeGroup === "all" || p.group === activeGroup
            ).map((product) => {
              const chosen = selected.find(
                (item) => item.id === product.id
              );

              return (
                <article
                  className={`blend-product-card ${chosen ? "is-selected" : ""}`}
                  key={product.id}
                  onPointerMove={handleCardSpotlight}
                  onPointerLeave={handleCardSpotlightLeave}
                >
                  <div
                    className="product-swatch"
                    style={{ "--bean-color": product.color }}
                  >
                    <span className="product-bean-shape" />
                  </div>
                  {chosen && <span className="product-selected-tag">{chosen.grams} GR SEÇİLDİ</span>}

                  <div className="product-card-content">
                    <span className="product-origin">{product.origin}</span>
                    <h4>{product.name}</h4>
                    <p>{product.description}</p>

                    <span className="product-price">
                      {money(product.pricePer100)}
                      <small> / 100 gr</small>
                    </span>

                    <button
                      type="button"
                      className="product-add-button"
                      onClick={() => addCoffee(product)}
                      disabled={isPouring}
                    >
                      {isPouring ? (
                        "Dökülüyor..."
                      ) : (
                        <>
                          <Plus size={14} />
                          {chosen ? "Tekrar dök · +100 gr" : "Harmana ekle"}
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* BLEND COMPOSITION */}
          <div className="blend-selected-section">
            <div className="blend-products-heading">
              <div>
                <span>02 / YOUR COMPOSITION</span>
                <h3>Senin harmanın.</h3>
              </div>
              <div className="composition-heading-actions">
                <span>{selected.length} KALEM</span>
                {selected.length > 0 && (
                  <button type="button" onClick={resetBlend} disabled={isPouring}>
                    <Trash2 size={12} /> HARMANI TEMİZLE
                  </button>
                )}
              </div>
            </div>

            {selected.length === 0 ? (
              <div className="blend-empty-list">
                <Coffee size={20} />
                <span>Henüz kahve eklemedin.</span>
                <small>Yukarıdan seçerek harmanını oluşturmaya başla.</small>
              </div>
            ) : (
              <div className="selected-list">
                {selectedDetails.map((item) => (
                  <div className="selected-item" key={item.id}>
                    <div
                      className="selected-color"
                      style={{ background: item.color }}
                    />

                    <div className="selected-info">
                      <strong>{item.name}</strong>
                      <span>{item.origin}</span>
                      <div className="selected-share-track">
                        <i style={{ width: `${totalGrams ? (item.grams / totalGrams) * 100 : 0}%`, background: item.color }} />
                      </div>
                    </div>

                    <div className="gram-control">
                      <button
                        type="button"
                        aria-label={`${item.name} gramajını azalt`}
                        disabled={isPouring}
                        onClick={() => changeGrams(item.id, -25)}
                      >
                        <Minus size={12} />
                      </button>

                      <strong>{item.grams}g</strong>

                      <button
                        type="button"
                        aria-label={`${item.name} gramajını artır`}
                        disabled={isPouring}
                        onClick={() => changeGrams(item.id, 25)}
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    <button
                      type="button"
                      className="remove-selected"
                      aria-label={`${item.name} kahvesini kaldır`}
                      disabled={isPouring}
                      onClick={() => removeCoffee(item.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* LIVE FLAVOUR PROFILE */}
          {selected.length > 0 && (
            <div className="blend-taste-section">
              <div className="blend-products-heading">
                <div>
                  <span>03 / CUP PERSONALITY</span>
                  <h3>Fincan karakteri.</h3>
                </div>
                <span>TEMSİLÎ PROFİL</span>
              </div>
              {[
                ["Gövde", tasteProfile.body],
                ["Tatlılık", tasteProfile.sweetness],
                ["Canlılık", tasteProfile.brightness],
              ].map(([label, value]) => (
                <div className="taste-meter" key={label}>
                  <div><span>{label}</span><strong>%{value}</strong></div>
                  <div className="taste-meter-track"><i style={{ width: `${value}%` }} /></div>
                </div>
              ))}
              <p>{selectedDetails.map((item) => item.profile.split(" · ")[0]).join(" · ")} notaları harmanında buluşuyor. Değerler ürün reçetesinden türetilen temsilî göstergelerdir.</p>
            </div>
          )}

          {/* GRIND PROFILE */}
          {mode === "ground" && (
            <div className="grind-section">
              <div className="blend-products-heading">
                <div>
                  <span>04 / GRIND PROFILE</span>
                  <h3>Öğütme derecesi.</h3>
                </div>
              </div>

              <div className="grind-options">
                {GRIND_OPTIONS.map((option) => (
                  <button
                    type="button"
                    key={option.id}
                    className={grind === option.id ? "active" : ""}
                    onClick={() => setGrind(option.id)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="blend-name-section">
            <label htmlFor="blend-name">Harmanına özel bir isim ver</label>

            <input
              id="blend-name"
              type="text"
              maxLength={35}
              value={blendName}
              onChange={(event) => setBlendName(event.target.value)}
              placeholder="Örn. Sabah Ritüeli"
            />
          </div>

          {/* PRICE SUMMARY */}
          <div className="blend-summary">
            <div className="summary-top">
              <span>YOUR SIGNATURE BLEND</span>
              <span>{totalGrams} GR</span>
            </div>

            <div className="summary-price-row">
              <div>
                <small>Harmanının toplam fiyatı</small>
                <strong>{money(totalPrice)}</strong>
              </div>

              <button
                type="button"
                className="blend-cart-button"
                onClick={addToCart}
                disabled={selected.length === 0 || isPouring}
              >
                <ShoppingBag size={16} />
                Sepete ekle
                <ArrowRight size={15} />
              </button>
            </div>

            <p>
              <Sparkles size={12} />
              Güncel {BRAND.name}© fiyatlarıyla hesaplanır · WhatsApp üzerinden anında sipariş.
            </p>
          </div>
        </div>
      </section>

      {/* UNIFIED INTERACTIVE FOOTER */}
      <SiteFooter current="lab" />

      {notice && (
        <div className="blend-toast" role="status">
          <Check size={17} />
          {notice}

          <button
            type="button"
            aria-label="Bildirimi kapat"
            onClick={() => setNotice("")}
          >
            <X size={15} />
          </button>
        </div>
      )}
    </main>
  );
}
