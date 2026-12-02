import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Menu,
  MessageCircle,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  CATALOG_PRODUCTS,
  STORE_CATEGORIES,
  formatTRY,
  getImageFraming,
  getProductImage,
  splitProductTitle,
} from "../data/catalog";
import { BRAND } from "../data/storeConfig";
import { useCart } from "../context/CartContext";
import BrandLogo from "./BrandLogo";
import SiteFooter from "./SiteFooter";
import useScrolled from "../hooks/useScrolled";
import "./ShopPage.css";

const PAGE_SIZE = 15;

function getInitialCategory() {
  if (typeof window === "undefined") return "kahve";
  const param = new URLSearchParams(window.location.search).get("cat");
  if (!param) return "kahve";
  if (param === "all") return "all";
  return STORE_CATEGORIES.some((c) => c.id === param) ? param : "kahve";
}

/**
 * Updates live cursor-tracked spotlight coordinates (--mx, --my) on any
 * luxury card or lookbook tile without causing React re-renders.
 */
function handleSpotlightMove(e) {
  if (e.pointerType !== "mouse") return;
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${(e.clientX - rect.left).toFixed(1)}px`);
  el.style.setProperty("--my", `${(e.clientY - rect.top).toFixed(1)}px`);
}

function handleSpotlightLeave(e) {
  const el = e.currentTarget;
  el.style.setProperty("--mx", "-999px");
  el.style.setProperty("--my", "-999px");
}

/**
 * Subtle magnetic cursor pull on primary couture CTA buttons.
 */
function handleMagneticMove(e) {
  if (e.pointerType !== "mouse") return;
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
  const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 8;
  el.style.setProperty("--tx", `${dx.toFixed(2)}px`);
  el.style.setProperty("--ty", `${dy.toFixed(2)}px`);
}

function handleMagneticLeave(e) {
  const el = e.currentTarget;
  el.style.setProperty("--tx", "0px");
  el.style.setProperty("--ty", "0px");
}

export default function ShopPage() {
  const {
    items: cartItems,
    addProduct,
    updateQuantity,
    openCart,
    totalCount,
    totalPrice,
  } = useCart();

  const rootRef = useRef(null);
  const catalogRef = useRef(null);
  const gridRef = useRef(null);

  const [activeCategory, setActiveCategory] = useState(getInitialCategory);
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [justAdded, setJustAdded] = useState({});
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartBump, setCartBump] = useState(false);
  const [toastText, setToastText] = useState("");
  const toastTimerRef = useRef(null);
  const scrolled = useScrolled(72);

  const signaturePack = useMemo(
    () =>
      CATALOG_PRODUCTS.find((p) =>
        p.name.toLocaleLowerCase("tr-TR").includes("cappadocia blend")
      ) || CATALOG_PRODUCTS[0],
    []
  );

  const cartEntryByProductId = useMemo(() => {
    const map = {};
    cartItems.forEach((entry) => {
      if (entry.type === "product" && entry.productId) {
        map[entry.productId] = entry;
      }
    });
    return map;
  }, [cartItems]);

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("tr-TR");
    const list = CATALOG_PRODUCTS.filter((item) => {
      const catMatch = activeCategory === "all" || item.categoryId === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.name.toLocaleLowerCase("tr-TR").includes(q) ||
        item.categoryLabel.toLocaleLowerCase("tr-TR").includes(q) ||
        item.unit.toLocaleLowerCase("tr-TR").includes(q)
      );
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [activeCategory, query, sortBy]);

  const displayed = filtered.slice(0, visibleCount);
  const remaining = Math.max(0, filtered.length - displayed.length);

  const activeCategoryLabel =
    activeCategory === "all"
      ? "Tüm Koleksiyon"
      : STORE_CATEGORIES.find((c) => c.id === activeCategory)?.label || "Koleksiyon";

  // Elastic Cart badge pop + ripple whenever items are added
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
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Unified Cinema GSAP Choreography + Volumetric Light Play + Scroll Scrub
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (reduced) return;

      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });

      intro
        .fromTo(
          ".site-header",
          { y: -22, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.8 }
        )
        .fromTo(
          ".shop-masthead-meta",
          { y: 14, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.65 },
          "-=0.4"
        )
        .fromTo(
          ".shop-masthead-line > span",
          { yPercent: 115, rotateX: -12 },
          {
            yPercent: 0,
            rotateX: 0,
            duration: 1.05,
            stagger: 0.14,
            ease: "power4.out",
          },
          "-=0.35"
        )
        .fromTo(
          ".shop-masthead-side",
          { y: 20, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.78 },
          "-=0.55"
        )
        .fromTo(
          ".shop-runway-tile",
          {
            y: 22,
            scale: 1.03,
            autoAlpha: 0,
          },
          {
            y: 0,
            scale: 1,
            autoAlpha: 1,
            duration: 0.85,
            stagger: 0.1,
            ease: "power3.out",
          },
          "-=0.55"
        );

      const isDesktop = window.matchMedia("(min-width: 960px)").matches;

      // Top scroll progress bar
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

      if (isDesktop) {
        // Kinetic drifting background watermark inside gallery (desktop only)
        gsap.fromTo(
          ".shop-bg-watermark",
          { xPercent: -8 },
          {
            xPercent: 10,
            ease: "none",
            scrollTrigger: {
              trigger: ".shop-gallery",
              start: "top bottom",
              end: "bottom top",
              scrub: 1.4,
            },
          }
        );

        // Atelier interlude scrubbed parallax (desktop only)
        gsap.to(".shop-atelier-bg", {
          scale: 1.12,
          yPercent: 7,
          ease: "none",
          scrollTrigger: {
            trigger: ".shop-atelier",
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        });
      }

      // Section reveals
      gsap.utils.toArray("[data-shop-reveal]").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 40, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.92,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              once: true,
            },
          }
        );
      });
    }, root);

    // Smooth cursor-following ambient molten light across the entire dark boutique
    const glow = root.querySelector(".shop-ambient-cursor");
    let onPointerMove;

    if (glow && !reduced && window.matchMedia("(pointer: fine)").matches) {
      const moveX = gsap.quickTo(glow, "x", { duration: 0.72, ease: "power3.out" });
      const moveY = gsap.quickTo(glow, "y", { duration: 0.72, ease: "power3.out" });

      onPointerMove = (event) => {
        moveX(event.clientX);
        moveY(event.clientY);
      };
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    return () => {
      if (onPointerMove) {
        window.removeEventListener("pointermove", onPointerMove);
      }
      ctx.revert();
    };
  }, []);

  // Staggered GSAP wave reveal on category / sort switch
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cards = Array.from(grid.querySelectorAll(".shop-card")).slice(0, 12);
    if (!cards.length) return;

    const tween = gsap.fromTo(
      cards,
      { y: 22, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.52,
        stagger: 0.028,
        ease: "power3.out",
        clearProps: "transform,opacity",
      }
    );
    return () => tween.kill();
  }, [activeCategory, sortBy]);

  const closeMenu = () => setMenuOpen(false);

  const jumpToCategory = (catId) => {
    setActiveCategory(catId);
    setVisibleCount(PAGE_SIZE);
    if (catalogRef.current) {
      catalogRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleCategoryChange = (catId) => {
    setActiveCategory(catId);
    setVisibleCount(PAGE_SIZE);
    if (catalogRef.current) {
      const top = catalogRef.current.getBoundingClientRect().top;
      if (top < -60) {
        catalogRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const handleAdd = (product) => {
    const { title } = splitProductTitle(product.name);
    addProduct({
      ...product,
      image: getProductImage(product),
    });
    setJustAdded((prev) => ({ ...prev, [product.id]: true }));
    setToastText(`${title} sepete eklendi`);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastText(""), 2400);
    window.setTimeout(() => {
      setJustAdded((prev) => ({ ...prev, [product.id]: false }));
    }, 1150);
  };

  return (
    <main className="site-shell shop-shell" ref={rootRef}>
      {/* GLOBAL AMBIENT STUDIO CURSOR SPOTLIGHT */}
      <div className="shop-ambient-cursor" aria-hidden="true" />

      {/* TOP SCROLL PROGRESS BAR (IDENTICAL TO HOMEPAGE) */}
      <div className="scroll-progress">
        <span className="scroll-progress-bar" />
      </div>

      {/* UNIFIED EDITORIAL HEADER — DYNAMIC-ISLAND FLOATING GLASS MORPH */}
      <header className={`site-header shop-fixed-header ${scrolled ? "is-scrolled" : ""}`}>
        <a href="/" className="brand" onClick={closeMenu} aria-label="chetrefyl© Ana Sayfa">
          <BrandLogo variant="header" />
        </a>

        <nav className={`navigation ${menuOpen ? "navigation-open" : ""}`}>
          <a href="/" onClick={closeMenu}>
            Ana Sayfa
          </a>
          <a href="#catalog" className="nav-is-current" onClick={closeMenu}>
            Mağaza
          </a>
          <a href="/lab" onClick={closeMenu}>
            3D Coffee Lab
          </a>
          <a href="#atelier" onClick={closeMenu}>
            Atölye
          </a>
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

          <a href="/lab" className="header-cta">
            <span>HARMANINI YARAT</span>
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

      {/* ===================================================================
          FLAGSHIP BOUTIQUE ENTRANCE — UNIFIED OBSIDIAN + COPPER + SAPPHIRE RIM
          (Distinct 3-Panel Editorial Lookbook Runway with Volumetric Light Beams)
      =================================================================== */}
      <section className="shop-entrance" id="shop-top">
        <div className="shop-entrance-atmosphere" aria-hidden="true" />
        <div className="shop-light-beam shop-light-beam-1" aria-hidden="true" />
        <div className="shop-light-beam shop-light-beam-2" aria-hidden="true" />
        <div className="hero-texture" aria-hidden="true" />

        <div className="shop-entrance-inner">
          <div className="shop-masthead">
            <div className="shop-masthead-meta">
              <span className="shop-kicker-line" />
              <span className="shop-kicker-text">
                <Sparkles size={12} />
                MAISON CHETREFYL© · FLAGSHIP BOUTIQUE
              </span>
              <span className="shop-masthead-rule" aria-hidden="true" />
              <span className="shop-masthead-count">
                {CATALOG_PRODUCTS.length} SEÇKİN ÜRÜN · {STORE_CATEGORIES.length} KATEGORİ
              </span>
            </div>

            <div className="shop-masthead-grid">
              <h1 className="shop-masthead-title">
                <span className="shop-masthead-line">
                  <span>Boutique</span>
                </span>
                <span className="shop-masthead-line shop-masthead-accent">
                  <span>Koleksiyon.</span>
                </span>
              </h1>

              <div className="shop-masthead-side">
                <p>
                  Dünyanın farklı köşelerinden taze kavrulmuş çekirdekler, imza
                  espresso harmanları, barista şurupları, meyve püreleri, çaylar
                  ve artisan pastalar. Sepetini oluştur, tek tıkla WhatsApp ile
                  siparişini gönder.
                </p>

                <div className="shop-masthead-btns">
                  <a
                    href="#catalog"
                    className="primary-button shop-mag-btn"
                    onPointerMove={handleMagneticMove}
                    onPointerLeave={handleMagneticLeave}
                  >
                    <span className="btn-roll">
                      <span data-label="Koleksiyonu keşfet">Koleksiyonu keşfet</span>
                    </span>
                    <ArrowDown size={17} />
                  </a>

                  <a href="/lab" className="secondary-button">
                    <span>3D kendi harmanını yarat</span>
                    <span className="secondary-circle">
                      <ArrowUpRight size={14} />
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* FLAGSHIP UNCROPPED SIGNATURE VITRINE (100% FULL PACK VISIBLE) */}
          <article
            className="shop-flagship-vitrine shop-runway-tile"
            onPointerMove={handleSpotlightMove}
            onPointerLeave={handleSpotlightLeave}
          >
            <div className="shop-tile-border-glow" aria-hidden="true" />
            <div className="shop-tile-surface-glow" aria-hidden="true" />

            <div className="shop-flagship-stage">
              <div className="shop-flagship-halo" aria-hidden="true" />
              <img
                src={BRAND.packUrl}
                alt="chetrefyl Cappadocia Espresso Blend 1000g"
                fetchPriority="high"
              />
              <span className="shop-runway-badge shop-flagship-badge">
                SIGNATURE EDITION · 1000 G
              </span>
            </div>

            {signaturePack && (
              <div className="shop-flagship-info">
                <div className="shop-flagship-top-meta">
                  <span>01 / İMZA ESPRESSO KAVRUMU</span>
                  <span>{BRAND.slogan.toUpperCase()}</span>
                </div>

                <h2>
                  Cappadocia
                  <br />
                  <em>Espresso Blend.</em>
                </h2>

                <p>
                  Seçkin Arabica çekirdeklerinin küçük partiler hâlinde ustalıkla
                  kavrulmasıyla ortaya çıkan yoğun, dengeli ve uzun bitişli imza
                  harmanımız.
                </p>

                <div className="shop-flagship-notes">
                  <span>Bitter Çikolata</span>
                  <i />
                  <span>Kavrulmuş Fındık</span>
                  <i />
                  <span>Kadifemsi Krema</span>
                </div>

                <div className="shop-flagship-footer">
                  <div className="shop-flagship-price-block">
                    <small>1000 GR PAKET FİYATI</small>
                    <strong>{formatTRY(signaturePack.price)}</strong>
                  </div>

                  <div className="shop-flagship-actions">
                    <button
                      type="button"
                      className={`shop-runway-add-btn ${
                        justAdded[signaturePack.id] ? "is-added" : ""
                      }`}
                      onClick={() => handleAdd(signaturePack)}
                    >
                      <span className="shop-runway-add-inner">
                        {justAdded[signaturePack.id] ? (
                          <>
                            <Check size={14} />
                            <span>SEPETE EKLENDİ</span>
                          </>
                        ) : (
                          <>
                            <Plus size={14} />
                            <span className="btn-roll">
                              <span data-label="SEPETE EKLE">SEPETE EKLE</span>
                            </span>
                          </>
                        )}
                      </span>
                    </button>

                    <button
                      type="button"
                      className="shop-flagship-browse"
                      onClick={() => jumpToCategory("kahve")}
                    >
                      <span>Tüm Kahveler (21)</span>
                      <ArrowUpRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </article>

          {/* 3-COLUMN EXACT 4:3 DEPARTMENT LOOKBOOK STRIP (ZERO CROP) */}
          <div className="shop-dept-grid">
            <button
              type="button"
              className="shop-runway-tile shop-dept-tile"
              onClick={() => jumpToCategory("kahve")}
              onPointerMove={handleSpotlightMove}
              onPointerLeave={handleSpotlightLeave}
            >
              <div className="shop-tile-border-glow" aria-hidden="true" />
              <div className="shop-tile-surface-glow" aria-hidden="true" />
              <div className="shop-dept-media">
                <img
                  src="/media/catalog/filter-pour.jpg"
                  alt="Single Origin ve Filtre Kahveler"
                  style={{ objectPosition: "52% 48%" }}
                />
                <div className="shop-dept-shade" />
                <span className="shop-runway-badge">21 ÇEŞİT</span>
                <span className="shop-runway-num">02</span>
              </div>
              <div className="shop-dept-copy">
                <small>SINGLE ORIGIN &amp; BLENDS</small>
                <h3>Dünya Kahveleri</h3>
                <span className="shop-runway-link">
                  <span>Kategoriyi Aç</span>
                  <ArrowUpRight size={14} />
                </span>
              </div>
            </button>

            <button
              type="button"
              className="shop-runway-tile shop-dept-tile"
              onClick={() => jumpToCategory("surup")}
              onPointerMove={handleSpotlightMove}
              onPointerLeave={handleSpotlightLeave}
            >
              <div className="shop-tile-border-glow" aria-hidden="true" />
              <div className="shop-tile-surface-glow" aria-hidden="true" />
              <div className="shop-dept-media">
                <img
                  src="/media/catalog/bar-sauce.jpg"
                  alt="Barista Şurupları, Püreler ve Bar Sosları"
                  style={{ objectPosition: "50% 52%" }}
                />
                <div className="shop-dept-shade" />
                <span className="shop-runway-badge">90+ AROMA</span>
                <span className="shop-runway-num">03</span>
              </div>
              <div className="shop-dept-copy">
                <small>BARİSTA KOLEKSİYONU</small>
                <h3>Şurup, Püre &amp; Soslar</h3>
                <span className="shop-runway-link">
                  <span>Kategoriyi Aç</span>
                  <ArrowUpRight size={14} />
                </span>
              </div>
            </button>

            <button
              type="button"
              className="shop-runway-tile shop-dept-tile"
              onClick={() => jumpToCategory("pasta")}
              onPointerMove={handleSpotlightMove}
              onPointerLeave={handleSpotlightLeave}
            >
              <div className="shop-tile-border-glow" aria-hidden="true" />
              <div className="shop-tile-surface-glow" aria-hidden="true" />
              <div className="shop-dept-media">
                <img
                  src="/media/catalog/cake.jpg"
                  alt="Artisan Patisserie ve Pastalar"
                  style={{ objectPosition: "50% 54%" }}
                />
                <div className="shop-dept-shade" />
                <span className="shop-runway-badge">46 LEZZET</span>
                <span className="shop-runway-num">04</span>
              </div>
              <div className="shop-dept-copy">
                <small>ARTİSAN PATİSSERİE</small>
                <h3>Pastalar &amp; Tatlılar</h3>
                <span className="shop-runway-link">
                  <span>Kategoriyi Aç</span>
                  <ArrowUpRight size={14} />
                </span>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* IDENTICAL KINETIC COPPER TICKER (SHARED WITH HOMEPAGE) */}
      <section className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[0, 1, 2, 3].map((idx) => (
            <div className="ticker-group" key={idx}>
              <span>SINGLE ORIGIN</span>
              <i>✳</i>
              <span>ESPRESSO BLENDS</span>
              <i>✳</i>
              <span>BARISTA SYRUPS</span>
              <i>✳</i>
              <span>ARTISAN PATISSERIE</span>
              <i>✳</i>
              <span>WHATSAPP CONCIERGE</span>
              <i>✳</i>
            </div>
          ))}
        </div>
      </section>

      {/* DARK OBSIDIAN MUSEUM GALLERY — 204 PRODUCTS WITH CURSOR-TRACKED LIGHT PLAY */}
      <section className="shop-gallery" id="catalog" ref={catalogRef}>
        <div className="shop-bg-watermark" aria-hidden="true">
          CHETREFYL BOUTIQUE
        </div>

        <div className="shop-container">
          <div className="section-kicker dark-kicker" data-shop-reveal>
            <span>01 / THE COMPLETE CATALOG</span>
            <span>{CATALOG_PRODUCTS.length} PRODUCTS · WHATSAPP CONCIERGE</span>
          </div>

          <div className="collection-heading shop-gallery-heading" data-shop-reveal>
            <div>
              <span className="eyebrow-light">
                <Sparkles size={14} />
                MAISON CHETREFYL© SELECTION
              </span>
              <h2>
                {activeCategoryLabel}.
                <br />
                <em>Özenle kavruldu.</em>
              </h2>
            </div>

            <p>
              Kafe, restoran ve ev baristaları için tekli veya koli seçenekleriyle
              seçkin kahveler, aromalar, bitki çayları ve taze pastalar.
            </p>
          </div>

          {/* STICKY OBSIDIAN GLASS FILTER & SEARCH ATELIER BAR */}
          <div className="shop-filter-bar" data-shop-reveal>
            <div className="shop-cat-tabs" role="tablist" aria-label="Ürün Kategorileri">
              {STORE_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat.id}
                  className={`shop-cat-tab ${activeCategory === cat.id ? "is-active" : ""}`}
                  onClick={() => handleCategoryChange(cat.id)}
                >
                  <span className="shop-cat-tab-label">{cat.label}</span>
                  <small>{cat.count}</small>
                </button>
              ))}
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === "all"}
                className={`shop-cat-tab ${activeCategory === "all" ? "is-active" : ""}`}
                onClick={() => handleCategoryChange("all")}
              >
                <span className="shop-cat-tab-label">Tümü</span>
                <small>{CATALOG_PRODUCTS.length}</small>
              </button>
            </div>

            <div className="shop-filter-controls">
              <label className="shop-search-box">
                <Search size={15} />
                <input
                  type="search"
                  placeholder="Ürün, köken veya aroma ara (Etiyopya, Karamel, San Sebastian...)"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}
                />
                {query && (
                  <button
                    type="button"
                    className="shop-search-clear"
                    onClick={() => setQuery("")}
                    aria-label="Aramayı temizle"
                  >
                    <X size={14} />
                  </button>
                )}
              </label>

              <label className="shop-sort-box">
                <SlidersHorizontal size={14} />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sıralama"
                >
                  <option value="featured">Önerilen Sıra</option>
                  <option value="price-asc">Fiyat: Artan</option>
                  <option value="price-desc">Fiyat: Azalan</option>
                </select>
              </label>

              <span className="shop-count-readout">
                <strong>{filtered.length}</strong> ürün
              </span>
            </div>
          </div>

          {/* ILLUMINATED OBSIDIAN MUSEUM PRODUCT GRID */}
          {displayed.length === 0 ? (
            <div className="shop-empty-state">
              <p>&ldquo;{query}&rdquo; araması için ürün bulunamadı.</p>
              <button
                type="button"
                className="primary-button shop-mag-btn"
                onClick={() => {
                  setQuery("");
                  setActiveCategory("all");
                }}
              >
                <span>Tüm Ürünleri Göster</span>
                <ArrowUpRight size={16} />
              </button>
            </div>
          ) : (
            <div className="shop-grid" ref={gridRef}>
              {displayed.map((product, index) => {
                const imageUrl = getProductImage(product);
                const framing = getImageFraming(imageUrl);
                const { eyebrow, title } = splitProductTitle(product.name);
                const inCart = cartEntryByProductId[product.id];
                const addedFlash = Boolean(justAdded[product.id]);
                const numLabel = String(index + 1).padStart(2, "0");

                return (
                  <article
                    className={`shop-card ${inCart ? "is-in-cart" : ""}`}
                    key={product.id}
                    onPointerMove={handleSpotlightMove}
                    onPointerLeave={handleSpotlightLeave}
                  >
                    {/* Live cursor-tracked illuminated hairline border & velvet surface bloom */}
                    <div className="shop-card-border-glow" aria-hidden="true" />
                    <div className="shop-card-surface-glow" aria-hidden="true" />

                    <div
                      className={`shop-card-visual ${framing.isPack ? "is-pack" : ""}`}
                    >
                      <img
                        src={imageUrl}
                        alt={product.name}
                        loading="lazy"
                        style={{ objectPosition: framing.position }}
                      />
                      <div className="shop-card-shade" />
                      <div className="shop-card-img-sheen" aria-hidden="true" />
                      <span className="shop-card-index">{numLabel}</span>
                      {product.unit && (
                        <span className="shop-card-unit">{product.unit}</span>
                      )}

                      <button
                        type="button"
                        className={`shop-card-quick-pill ${addedFlash ? "is-added" : ""}`}
                        onClick={() => handleAdd(product)}
                        aria-label={`${title} hızlı ekle`}
                      >
                        {addedFlash ? (
                          <>
                            <Check size={13} />
                            <span>Eklendi</span>
                          </>
                        ) : (
                          <>
                            <Plus size={13} />
                            <span>Hızlı Ekle</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="shop-card-body">
                      <div className="shop-card-meta">
                        <span>{eyebrow}</span>
                        {product.caseQty && (
                          <small>Koli: {product.caseQty} Adet</small>
                        )}
                      </div>

                      <h3>{title}</h3>
                      <p className="shop-card-fullname">{product.name}</p>

                      <div className="shop-card-footer">
                        <div className="shop-card-price">
                          <strong>{formatTRY(product.price)}</strong>
                          {product.unit && <small>/ {product.unit}</small>}
                        </div>

                        {inCart ? (
                          <div className="shop-qty-stepper">
                            <button
                              type="button"
                              onClick={() => updateQuantity(inCart.id, -1)}
                              aria-label="Adedi azalt"
                            >
                              <Minus size={13} />
                            </button>
                            <span key={inCart.quantity} className="shop-qty-num">
                              {inCart.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(inCart.id, 1)}
                              aria-label="Adedi artır"
                            >
                              <Plus size={13} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className={`shop-add-btn ${addedFlash ? "is-added" : ""}`}
                            onClick={() => handleAdd(product)}
                          >
                            <span className="shop-add-btn-inner">
                              {addedFlash ? (
                                <>
                                  <Check size={14} />
                                  <span>Eklendi</span>
                                </>
                              ) : (
                                <>
                                  <span className="shop-add-icon">
                                    <Plus size={13} />
                                  </span>
                                  <span className="btn-roll">
                                    <span data-label="SEPETE EKLE">SEPETE EKLE</span>
                                  </span>
                                </>
                              )}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>

                    <span className="shop-card-accent-bar" aria-hidden="true" />
                  </article>
                );
              })}
            </div>
          )}

          {remaining > 0 && (
            <div className="shop-pagination">
              <button
                type="button"
                className="primary-button shop-mag-btn"
                onClick={() => setVisibleCount((c) => c + 18)}
                onPointerMove={handleMagneticMove}
                onPointerLeave={handleMagneticLeave}
              >
                <span className="btn-roll">
                  <span data-label={`Daha fazla göster (${remaining})`}>
                    Daha fazla göster ({remaining})
                  </span>
                </span>
                <ArrowDown size={17} />
              </button>

              <button
                type="button"
                className="shop-ghost-btn"
                onClick={() => setVisibleCount(filtered.length)}
              >
                <span className="btn-roll">
                  <span data-label={`Tümünü listele (${filtered.length})`}>
                    Tümünü listele ({filtered.length})
                  </span>
                </span>
                <ArrowUpRight size={15} />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* FULL-BLEED CINEMATIC PARALLAX ATELIER INTERLUDE (HOMEPAGE ORIGIN DNA) */}
      <section className="origin-section shop-atelier" id="atelier">
        <img
          className="origin-image shop-atelier-bg"
          src="/media/catalog/espresso-crema.jpg"
          alt="chetrefyl 3D Coffee Lab"
          loading="lazy"
        />
        <div className="origin-overlay" />

        <div className="origin-content" data-shop-reveal>
          <span>02 / THE PERSONAL COFFEE STUDIO</span>
          <h2>
            Tarifini
            <br />
            <em>kendin yaz.</em>
          </h2>
          <p>
            Hazır harmanların ötesine geç. 21 farklı kahve çeşidini gerçek
            zamanlı 3D stüdyomuzda bir araya getir, gramajını belirle ve
            doğrudan WhatsApp sepetine ekle.
          </p>
          <a
            href="/lab"
            className="primary-button shop-mag-btn"
            style={{ marginTop: "30px" }}
            onPointerMove={handleMagneticMove}
            onPointerLeave={handleMagneticLeave}
          >
            <span className="btn-roll">
              <span data-label="3D Coffee Lab'e gir">3D Coffee Lab&apos;e gir</span>
            </span>
            <ArrowUpRight size={18} />
          </a>
        </div>

        <span className="origin-side-text">FROM BEAN TO SIGNATURE BLEND</span>
      </section>

      {/* MICRO-TOAST ON ITEM ADDED */}
      {toastText && (
        <div className="shop-toast" role="status" aria-live="polite">
          <Check size={14} />
          <span>{toastText}</span>
        </div>
      )}

      {/* FLOATING OBSIDIAN-GOLD & BOTANICAL-EMERALD WHATSAPP DOCK */}
      {totalCount > 0 && (
        <div className="shop-floating-dock">
          <div className="shop-floating-info">
            <span>
              <i className="shop-pulse-dot" />
              {totalCount} ÜRÜN SEPETTE
            </span>
            <strong>{formatTRY(totalPrice)}</strong>
          </div>
          <button
            type="button"
            className="shop-floating-wa-btn"
            onClick={openCart}
          >
            <MessageCircle size={15} />
            <span className="btn-roll">
              <span data-label="SEPETİ ONAYLA & WHATSAPP">
                SEPETİ ONAYLA &amp; WHATSAPP
              </span>
            </span>
          </button>
        </div>
      )}

      {/* UNIFIED INTERACTIVE FOOTER */}
      <SiteFooter current="shop" className="shop-footer" />
    </main>
  );
}
