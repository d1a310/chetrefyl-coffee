
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  Coffee,
  Menu,
  ShoppingBag,
  X,
  Sparkles,
  Globe2,
  Blend,
  Leaf,
} from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CartDrawer from "./components/CartDrawer";
import IntroSplash from "./components/IntroSplash";
import BrandLogo from "./components/BrandLogo";
import SiteFooter from "./components/SiteFooter";
import LivingHoneyCanvas from "./components/LivingHoneyCanvas";
import ExtractionCinemaSection from "./components/ExtractionCinemaSection";
import ScrollToTopOrb from "./components/ScrollToTopOrb";
import {
  QualityMetricsBento,
  RoasteryOrbitSection,
  TypeCycle,
} from "./components/RoasteryShowcase";
import useScrolled from "./hooks/useScrolled";
import { CartProvider } from "./context/CartContext";
import { useCart } from "./context/useCart";
import { CATALOG_PRODUCTS } from "./data/catalog";
import { BRAND } from "./data/storeConfig";

// Code-split heavy pages so HomePage never downloads Three.js + Rapier WASM upfront
const CoffeeLab = lazy(() => import("./components/CoffeeLab"));
const ShopPage = lazy(() => import("./components/ShopPage"));

const HERO_EYEBROW_PHRASES = [
  "AN EXTRAORDINARY COFFEE EXPERIENCE",
  "SMALL BATCH ARTISAN ROASTERY",
  "SENİN İMZAN · SENİN KAHVEN",
];

const collectionHighlights = [
  {
    number: "01",
    eyebrow: "SINGLE ORIGIN & ESPRESSO BLEND",
    title: "21 Seçkin Kahve",
    description:
      "Brezilya'dan Etiyopya'ya taze kavrulmuş dünya çekirdekleri, imza espresso harmanları ve özel Türk kahveleri.",
    image: "/media/catalog/single-origin.jpg",
    href: "/magaza?cat=kahve",
    ctaLabel: "KAHVELERİ İNCELE",
  },
  {
    number: "02",
    eyebrow: "BARİSTA & İÇECEK KOLEKSİYONU",
    title: "Şurup, Püre & Bazlar",
    description:
      "54 barista şurubu, 24 meyve püresi, bar sosları, soğuk içecek bazları ve bitki çaylarıyla profesyonel bar seçkisi.",
    image: "/media/catalog/syrup.jpg",
    href: "/magaza?cat=surup",
    ctaLabel: "BAR SEÇKİSİNE GİT",
  },
  {
    number: "03",
    eyebrow: "ARTİSAN PASTANE SEÇKİSİ",
    title: "46 Özel Pasta & Tatlı",
    description:
      "San Sebastian'dan Lotus Cheesecake'e, kahvenin karakterini tamamlayan taze ve özenli eşlikçiler.",
    image: "/media/catalog/cake.jpg",
    href: "/magaza?cat=pasta",
    ctaLabel: "PASTALARI KEŞFET",
  },
];

function HomePage() {
  const rootRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const scrolled = useScrolled(72);
  const { openCart, totalCount } = useCart();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isDesktop = window.matchMedia("(min-width: 960px)").matches;

    const ctx = gsap.context(() => {
      if (reduced) return;

      const intro = gsap.timeline({
        defaults: { ease: "power3.out" },
      });

      intro
        .fromTo(
          ".hero-eyebrow",
          { y: 16, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.65 }
        )
        .fromTo(
          ".hero-title-line > span",
          { yPercent: 105 },
          {
            yPercent: 0,
            duration: 0.95,
            stagger: 0.14,
            ease: "power4.out",
          },
          "-=0.3"
        )
        .fromTo(
          ".hero-description, .hero-buttons",
          { y: 18, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.72, stagger: 0.12 },
          "-=0.45"
        )
        .fromTo(
          ".hero-visual",
          { scale: 1.04, autoAlpha: 0 },
          {
            scale: 1,
            autoAlpha: 1,
            duration: 1.1,
            ease: "power3.out",
          },
          "-=0.8"
        )
        .fromTo(
          ".hero-stamp, .hero-orbit",
          { scale: 0.82, autoAlpha: 0 },
          { scale: 1, autoAlpha: 1, duration: 0.7, stagger: 0.1 },
          "-=0.55"
        )
        .fromTo(
          ".hero-bottom, .hero-scroll",
          { y: 10, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.6 },
          "-=0.35"
        );

      gsap.to(".scroll-progress-bar", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.25,
        },
      });

      // Keep heavy continuous parallax scrubs desktop-only so mobile & tablet stay 100% native 60fps
      if (isDesktop) {
        gsap.to(".hero-image", {
          yPercent: 10,
          scale: 1.11,
          ease: "none",
          scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: 1,
          },
        });

        gsap.to(".hero-content", {
          y: -48,
          ease: "none",
          scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: 1,
          },
        });

        gsap.to(".origin-image", {
          scale: 1.1,
          yPercent: 6,
          ease: "none",
          scrollTrigger: {
            trigger: ".origin-section",
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        });

        gsap.to(".lab-preview-image", {
          yPercent: -6,
          ease: "none",
          scrollTrigger: {
            trigger: ".lab-section",
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        });

        gsap.to(".final-image", {
          scale: 1.1,
          ease: "none",
          scrollTrigger: {
            trigger: ".final-cta",
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        });
      }

      gsap.utils.toArray("[data-reveal]").forEach((element) => {
        gsap.fromTo(
          element,
          { y: 28, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.95,
            ease: "power3.out",
            scrollTrigger: {
              trigger: element,
              start: "top 88%",
              once: true,
            },
          }
        );
      });

      gsap.fromTo(
        ".experience-card",
        { y: 28, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.8,
          stagger: 0.14,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".experience-grid",
            start: "top 84%",
            once: true,
          },
        }
      );

      gsap.to(".experience-timeline-fill", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".experience-section",
          start: "top 75%",
          end: "bottom 58%",
          scrub: 0.8,
        },
      });
    }, root);

    const hero = root.querySelector(".hero");
    const glow = root.querySelector(".hero-pointer-glow");
    let handlePointer;

    if (
      hero &&
      glow &&
      !reduced &&
      window.matchMedia("(pointer: fine)").matches
    ) {
      const moveX = gsap.quickTo(glow, "x", {
        duration: 0.65,
        ease: "power3.out",
      });

      const moveY = gsap.quickTo(glow, "y", {
        duration: 0.65,
        ease: "power3.out",
      });

      handlePointer = (event) => {
        const bounds = hero.getBoundingClientRect();
        moveX(event.clientX - bounds.left);
        moveY(event.clientY - bounds.top);
      };

      hero.addEventListener("pointermove", handlePointer);
    }

    return () => {
      if (hero && handlePointer) {
        hero.removeEventListener("pointermove", handlePointer);
      }
      ctx.revert();
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const handleCardSpotlight = (e) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${(e.clientX - rect.left).toFixed(1)}px`);
    el.style.setProperty("--my", `${(e.clientY - rect.top).toFixed(1)}px`);
  };

  const handleCardSpotlightLeave = (e) => {
    const el = e.currentTarget;
    el.style.setProperty("--mx", "-999px");
    el.style.setProperty("--my", "-999px");
  };

  return (
    <main className="site-shell" ref={rootRef}>
      <div className="scroll-progress">
        <span className="scroll-progress-bar" />
      </div>

      <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
        <a href="#home" className="brand" onClick={closeMenu} aria-label="chetrefyl© Ana Sayfa">
          <BrandLogo variant="header" />
        </a>

        <nav className={`navigation ${menuOpen ? "navigation-open" : ""}`}>
          <a href="#story" onClick={closeMenu}>Hikâyemiz</a>
          <a href="/magaza" onClick={closeMenu}>Mağaza</a>
          <a href="/lab" onClick={closeMenu}>3D Coffee Lab</a>
          <a href="#experience" onClick={closeMenu}>Deneyim</a>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="header-cart-btn"
            onClick={openCart}
            aria-label={`Sepeti aç (${totalCount} ürün)`}
          >
            <ShoppingBag size={16} />
            <span className="header-cart-label">SEPET</span>
            {totalCount > 0 && <b className="header-cart-badge">{totalCount}</b>}
          </button>

          <a href="/lab" className="header-cta">
            <span>HARMANINI YARAT</span>
            <span className="header-cta-orb" aria-hidden="true">
              <ArrowUpRight size={14} />
            </span>
          </a>

          <button
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menüyü aç veya kapat"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      {/* HERO */}
      <section className="hero" id="home">
        <div className="hero-atmosphere" />
        <div className="hero-light-beam hero-light-beam-1" aria-hidden="true" />
        <div className="hero-light-beam hero-light-beam-2" aria-hidden="true" />
        <div className="hero-texture" />
        <div className="hero-pointer-glow" />

        <div className="hero-layout">
          <div className="hero-content">
            <div className="hero-eyebrow">
              <span />
              <TypeCycle phrases={HERO_EYEBROW_PHRASES} />
            </div>

            <h1 className="hero-title">
              <span className="hero-title-line"><span>Kahvenin</span></span>
              <span className="hero-title-line"><span>ötesinde.</span></span>
              <span className="hero-title-line hero-title-accent">
                <span>Senin imzan.</span>
              </span>
            </h1>

            <p className="hero-description">
              Dünyanın farklı köşelerinden seçilmiş çekirdekler.
              <br />
              Sana özel harmanlar. Sadece sana ait bir lezzet.
            </p>

            <div className="hero-buttons">
              <a href="/lab" className="primary-button">
                <span>Kendi kahveni yarat</span>
                <ArrowUpRight size={18} />
              </a>

              <a href="/magaza" className="secondary-button">
                Mağazayı keşfet
                <span className="secondary-circle">
                  <ArrowUpRight size={14} />
                </span>
              </a>
            </div>

            <div className="hero-signature">
              <span>SMALL BATCH</span>
              <i />
              <span>CAREFULLY SELECTED</span>
              <i />
              <span>MADE FOR YOU</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-visual-aura" />

            <div className="hero-art">
              <img
                className="hero-image"
                src="https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1800&q=90"
                alt="chetrefyl kavrulmuş özel kahve çekirdekleri"
                fetchPriority="high"
              />
              <div className="hero-image-shade" />
              <div className="hero-image-top">
                <span>CHETREFYL© ROASTERY</span>
                <span>NO. 001 / ARTISAN BLENDS</span>
              </div>
              <div className="hero-image-bottom">
                <span>{BRAND.slogan.toUpperCase()}</span>
                <strong>A PERSONAL RITUAL.</strong>
              </div>
            </div>

            <div className="hero-orbit">
              <span>DISCOVER · CREATE · EXPERIENCE ·</span>
            </div>

            <div className="hero-stamp">
              <Sparkles size={16} />
              <span>YOUR TASTE</span>
              <strong>YOUR STORY</strong>
              <Coffee size={16} />
            </div>

            <div className="hero-vertical-note">CRAFTED WITH INTENTION</div>
            <div className="hero-coordinate">
              <span>THE COFFEE JOURNAL</span>
              <span>EST. 2026</span>
            </div>
          </div>
        </div>

        <div className="hero-bottom">
          <span>A NEW PERSPECTIVE ON COFFEE.</span>
          <span>SCROLL TO DISCOVER</span>
          <span>01 — 05</span>
        </div>

        <a className="hero-scroll" href="#story">
          <span>EXPLORE THE EXPERIENCE</span>
          <div className="scroll-track"><span /></div>
          <ArrowDown size={14} />
        </a>

        <div className="hero-side-number">01</div>
      </section>

      {/* MOVING BRAND STRIP */}
      <section className="ticker">
        <div className="ticker-track">
          {[0, 1, 2, 3].map((item) => (
            <div className="ticker-group" key={item}>
              <span>DISCOVER</span><i>✳</i>
              <span>CREATE</span><i>✳</i>
              <span>BLEND</span><i>✳</i>
              <span>EXPERIENCE</span><i>✳</i>
            </div>
          ))}
        </div>
      </section>

      {/* APPLE / NESPRESSO PINNED SCROLL ESPRESSO EXTRACTION STUDIO */}
      <ExtractionCinemaSection />

      {/* STORY */}
      <section className="story-section" id="story">
        <div className="section-kicker" data-reveal>
          <span>01 / OUR PHILOSOPHY</span>
          <span>MORE THAN A CUP</span>
        </div>

        <div className="story-layout">
          <div className="story-heading" data-reveal>
            <span className="eyebrow-dark">A DIFFERENT PERSPECTIVE</span>
            <h2>
              Kahve bir
              <br />
              <em>ritüel.</em>
              <br />
              Bir keşif.
              <br />
              Bir karakter.
            </h2>
          </div>

          <div className="story-visual" data-reveal>
            <div className="story-image-frame">
              <img
                className="parallax-image"
                src="https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=90"
                alt="Özenle hazırlanmış espresso"
                loading="lazy"
              />
              <span className="story-image-caption">
                A MOMENT WORTH SLOWING DOWN FOR.
              </span>
            </div>

            <div className="story-copy">
              <div className="story-ornament">
                <span />
                <Coffee size={21} />
                <span />
              </div>

              <p>
                Bizim için kahve, sadece bir fincanın içinde başlayan
                bir yolculuk değil. Her çekirdekte keşfedilmeyi bekleyen
                bambaşka bir dünya var.
              </p>

              <p>
                Farklı kökenleri, kavrumları ve aromaları bir araya getir.
                Damak tadına uygun bir deneyim yarat. Çünkü en güzel
                kahve, senin sevdiğin kahvedir.
              </p>

              <a href="/magaza" className="text-link">
                Mağazayı keşfet
                <ArrowUpRight size={17} />
              </a>
            </div>
          </div>
        </div>

        <div className="story-footer" data-reveal>
          <span>COFFEE IS AN ART.</span>
          <span>MAKE IT YOURS.</span>
        </div>
      </section>

      {/* ORIGIN STORY */}
      <section className="origin-section">
        <img
          className="origin-image"
          src="https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=2000&q=90"
          alt="Kahve hazırlama anı"
          loading="lazy"
        />
        <div className="origin-overlay" />

        <div className="origin-content" data-reveal>
          <span>THE BEAUTY IS IN THE DETAILS</span>
          <h2>
            Bir çekirdekten
            <br />
            <em>bir dünyaya.</em>
          </h2>
          <p>
            Her kökenin kendine özgü bir aroması,
            her kavrumun kendine özgü bir karakteri var.
          </p>
          <a href="/magaza" className="origin-link">
            Mağazada keşfet
            <ArrowUpRight size={17} />
          </a>
        </div>

        <span className="origin-side-text">
          FROM ORIGIN TO EXPERIENCE
        </span>
      </section>

      {/* CURATED COLLECTION PREVIEW -> DEDICATED ROYAL-NAVY STORE PAGE */}
      <section className="collection-section" id="collection">
        <div className="section-kicker dark-kicker" data-reveal>
          <span>02 / THE BOUTIQUE COLLECTION</span>
          <span>{CATALOG_PRODUCTS.length} PRODUCTS · WHATSAPP ORDER</span>
        </div>

        <div className="collection-heading" data-reveal>
          <div>
            <span className="eyebrow-light">CURATED FOR EVERY CUP</span>
            <h2>
              Seçkin ürünler.
              <br />
              <em>Tek çatı altında.</em>
            </h2>
          </div>

          <p>
            Single origin çekirdeklerden imza espresso harmanlarına, profesyonel
            barista şuruplarından artisan pastalara kadar tüm {BRAND.name}©
            ürünleri özel mağaza sayfamızda.
          </p>
        </div>

        <div className="collection-grid">
          {collectionHighlights.map((item) => (
            <a
              href={item.href}
              className="collection-card"
              key={item.number}
              data-reveal
              onPointerMove={handleCardSpotlight}
              onPointerLeave={handleCardSpotlightLeave}
            >
              <div className="collection-image">
                <img
                  className="parallax-image"
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                />
                <div className="collection-image-shade" />
                <div className="collection-img-sheen" aria-hidden="true" />
                <span className="collection-number">{item.number}</span>
                <span className="collection-image-label">{item.ctaLabel}</span>
                <span className="collection-discover" aria-hidden="true">
                  <ArrowUpRight size={18} />
                </span>
              </div>

              <div className="collection-info">
                <span>{item.eyebrow}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </a>
          ))}
        </div>

        <div className="collection-cta-bar" data-reveal>
          <a href="/magaza" className="primary-button collection-shop-btn">
            <span>Tüm Mağazayı İncele ({CATALOG_PRODUCTS.length} Ürün)</span>
            <ArrowUpRight size={18} />
          </a>
          <a href="/lab" className="collection-lab-link">
            Veya 3D Coffee Lab&apos;de kendi harmanını oluştur
            <ArrowUpRight size={15} />
          </a>
        </div>
      </section>

      {/* INTERACTIVE 6-NODE ROASTERY ORBITAL WHEEL & LIVE METRICS BENTO */}
      <RoasteryOrbitSection />
      <QualityMetricsBento />

      {/* COFFEE LAB TEASER — OPENS A DIFFERENT PAGE */}
      <section className="lab-section" id="lab-preview">
        <div className="lab-visual">
          <img
            className="lab-preview-image"
            src="/media/catalog/filter-pour.jpg"
            alt="chetrefyl 3D kahve harmanlama deneyimi"
            loading="lazy"
          />
          <div className="lab-image-overlay" />
          <span className="lab-image-top">THE BLEND STUDIO</span>
          <span className="lab-image-bottom">YOUR OWN CREATION</span>
          <div className="lab-image-number">LAB / 001</div>
        </div>

        <div className="lab-content" data-reveal>
          <span className="eyebrow-light">
            <Sparkles size={15} />
            YOUR PERSONAL COFFEE STUDIO
          </span>

          <h2>
            Tarifini
            <br />
            <em>kendin yaz.</em>
          </h2>

          <p>
            Sevdiğin kahveleri seç. Gramajları belirle.
            Farklı karakterleri tek bir harmanda buluştur.
            Sana özel kahvenin hikâyesini sen yaz.
          </p>

          <a href="/lab" className="primary-button">
            <span>Laboratuvara gir</span>
            <ArrowUpRight size={18} />
          </a>

          <div className="lab-signature">
            <span>YOUR BLEND.</span>
            <span>YOUR SIGNATURE.</span>
          </div>
        </div>
      </section>

      {/* EXPERIENCE */}
      <section className="experience-section" id="experience">
        <div className="section-kicker" data-reveal>
          <span>03 / YOUR EXPERIENCE</span>
          <span>FROM BEAN TO BLEND</span>
        </div>

        <div className="experience-heading" data-reveal>
          <span className="eyebrow-dark">
            SIMPLE. PERSONAL. EXTRAORDINARY.
          </span>
          <h2>
            Biraz keşfet.
            <br />
            <em>Kendi kahveni yarat.</em>
          </h2>
        </div>

        <div className="experience-timeline" aria-hidden="true">
          <span className="experience-timeline-fill" />
        </div>

        <div className="experience-grid">
          <div className="experience-card">
            <span className="step-number">01</span>
            <Globe2 size={27} />
            <h3>Keşfet</h3>
            <p>Farklı kökenlerden gelen kahveleri ve aromaları tanı.</p>
            <span className="step-line" />
          </div>

          <div className="experience-card">
            <span className="step-number">02</span>
            <Blend size={27} />
            <h3>Harmanla</h3>
            <p>Gramajları belirle. Kendi kahve tarifini oluştur.</p>
            <span className="step-line" />
          </div>

          <div className="experience-card">
            <span className="step-number">03</span>
            <Leaf size={27} />
            <h3>Deneyimle</h3>
            <p>Sana özel hazırlanan harmanın keyfini çıkar.</p>
            <span className="step-line" />
          </div>
        </div>
      </section>

      {/* FINAL */}
      <section className="final-cta">
        <img
          className="final-image"
          src="https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=2000&q=90"
          alt="Kahve deneyimi"
          loading="lazy"
        />
        <div className="final-overlay" />

        <div className="final-content" data-reveal>
          <span>THIS IS YOUR COFFEE MOMENT</span>
          <h2>
            Farklı ol.
            <br />
            <em>Kendi tadını yarat.</em>
          </h2>
          <a href="/lab" className="primary-button">
            <span>Yolculuğa başla</span>
            <ArrowUpRight size={18} />
          </a>
        </div>
      </section>

      {/* UNIFIED INTERACTIVE FOOTER */}
      <SiteFooter current="home" />
    </main>
  );
}

function getCurrentLocation() {
  return {
    pathname: window.location.pathname,
    search: window.location.search,
    hash: window.location.hash,
  };
}

export default function App() {
  const [loc, setLoc] = useState(getCurrentLocation);
  const [transitioning, setTransitioning] = useState(false);
  const transitionTimerRef = useRef(null);

  const path = loc.pathname.replace(/\/+$/, "").toLowerCase();
  const isLab = path === "/lab";
  const isShop =
    path === "/magaza" ||
    path === "/urunler" ||
    path === "/products" ||
    path === "/shop";

  useEffect(() => {
    const onPopState = () => {
      setLoc(getCurrentLocation());
    };

    const onLinkClick = (e) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      const anchor = e.target.closest("a[href]");
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
        return;
      }

      let nextUrl;
      try {
        nextUrl = new URL(anchor.href, window.location.origin);
      } catch {
        return;
      }

      if (nextUrl.origin !== window.location.origin) return;

      const currentFull = `${window.location.pathname}${window.location.search}`;
      const nextFull = `${nextUrl.pathname}${nextUrl.search}`;

      // Same-page hash jump -> smooth native scroll
      if (currentFull === nextFull && nextUrl.hash) {
        return;
      }

      e.preventDefault();
      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current);
      }

      setTransitioning(true);
      transitionTimerRef.current = window.setTimeout(() => {
        window.history.pushState({}, "", `${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`);
        setLoc({
          pathname: nextUrl.pathname,
          search: nextUrl.search,
          hash: nextUrl.hash,
        });
        setTransitioning(false);

        if (nextUrl.hash) {
          window.requestAnimationFrame(() => {
            const targetEl = document.querySelector(nextUrl.hash);
            if (targetEl) {
              targetEl.scrollIntoView({ behavior: "smooth" });
            } else {
              window.scrollTo({ top: 0, behavior: "auto" });
            }
          });
        } else {
          window.scrollTo({ top: 0, behavior: "auto" });
        }
      }, 220);
    };

    window.addEventListener("popstate", onPopState);
    document.addEventListener("click", onLinkClick);
    return () => {
      window.removeEventListener("popstate", onPopState);
      document.removeEventListener("click", onLinkClick);
      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isShop) {
      document.title = `${BRAND.name}© — Boutique Mağaza`;
    } else if (isLab) {
      document.title = `${BRAND.name}© — 3D Coffee Lab`;
    } else {
      document.title = `${BRAND.name}© — ${BRAND.slogan}`;
    }
  }, [isLab, isShop]);

  const routeKey = `${path}${loc.search}`;

  return (
    <CartProvider>
      <LivingHoneyCanvas variant={isLab ? "lab" : isShop ? "shop" : "home"} />
      <IntroSplash />
      <div
        key={routeKey}
        className={`page-transition-stage ${transitioning ? "is-transitioning" : ""}`}
      >
        <Suspense fallback={<div className="route-loading-veil" aria-hidden="true" />}>
          {isLab ? <CoffeeLab /> : isShop ? <ShopPage /> : <HomePage />}
        </Suspense>
      </div>
      <ScrollToTopOrb elevated={isShop} />
      <CartDrawer />
    </CartProvider>
  );
}
