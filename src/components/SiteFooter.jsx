import { ArrowUpRight, Coffee, MessageCircle, Phone, ShoppingBag } from "lucide-react";
import BrandLogo from "./BrandLogo";
import { CATALOG_PRODUCTS } from "../data/catalog";
import { BRAND, WHATSAPP_PHONE } from "../data/storeConfig";
import "./SiteFooter.css";

/**
 * Unified Maison chetrefyl© luxury footer across /, /magaza, and /lab.
 * Features the frameless 3D BrandLogo, tactile glowing social/contact orbs,
 * and a giant cursor-spotlight outlined `chetrefyl©` wordmark.
 */
export default function SiteFooter({ current = "home", className = "" }) {
  const handleSpotlightMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--fx", `${(e.clientX - rect.left).toFixed(1)}px`);
    el.style.setProperty("--fy", `${(e.clientY - rect.top).toFixed(1)}px`);
  };

  const handleSpotlightLeave = (e) => {
    const el = e.currentTarget;
    el.style.setProperty("--fx", "-999px");
    el.style.setProperty("--fy", "-999px");
  };

  const whatsappDirectUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
    `Merhaba ${BRAND.name}© ekibi, kahveleriniz ve sipariş hakkında bilgi almak istiyorum.`
  )}`;

  const brandHref = current === "home" ? "#home" : "/";

  return (
    <footer className={`footer ${className}`.trim()}>
      <div className="footer-main">
        <div className="footer-brand-col">
          <a href={brandHref} className="brand" aria-label="chetrefyl© Ana Sayfa">
            <BrandLogo variant="footer" />
          </a>

          <p>
            Kahveye kendi imzanı at.
            <br />
            Her fincanda yeni bir hikâye.
          </p>
        </div>

        <div className="footer-connect-col">
          <span className="footer-connect-kicker">DOĞRUDAN İLETİŞİM &amp; KEŞİF</span>

          <div className="footer-social-dock">
            <a
              href={whatsappDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social-orb orb-whatsapp"
              aria-label="WhatsApp ile mesaj gönder"
              title="WhatsApp Sipariş Hattı"
            >
              <MessageCircle size={18} />
            </a>

            <a
              href={`tel:+${WHATSAPP_PHONE}`}
              className="footer-social-orb orb-phone"
              aria-label="Telefonla ara: 0533 626 50 23"
              title="0533 626 50 23"
            >
              <Phone size={18} />
            </a>

            <a
              href="/magaza"
              className="footer-social-orb orb-shop"
              aria-label="Boutique Mağaza"
              title={`Boutique Mağaza (${CATALOG_PRODUCTS.length} Ürün)`}
            >
              <ShoppingBag size={18} />
            </a>

            <a
              href="/lab"
              className="footer-social-orb orb-lab"
              aria-label="3D Coffee Lab"
              title="3D Coffee Lab"
            >
              <Coffee size={18} />
            </a>
          </div>

          <div className="footer-right">
            {current !== "home" && (
              <a href="/">
                ANA SAYFA
                <ArrowUpRight size={16} />
              </a>
            )}
            {current !== "shop" && (
              <a href="/magaza">
                BOUTIQUE MAĞAZA ({CATALOG_PRODUCTS.length})
                <ArrowUpRight size={16} />
              </a>
            )}
            {current !== "lab" && (
              <a href="/lab">
                3D COFFEE LAB
                <ArrowUpRight size={16} />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Giant interactive cursor-spotlight outlined wordmark */}
      <div
        className="footer-spotlight-stage"
        onPointerMove={handleSpotlightMove}
        onPointerLeave={handleSpotlightLeave}
        aria-hidden="true"
      >
        <span className="footer-spotlight-base">
          {BRAND.name}
          <em>©</em>
        </span>
        <span className="footer-spotlight-lit">
          {BRAND.name}
          <em>©</em>
        </span>
      </div>

      <div className="footer-bottom">
        <span>© 2026 {BRAND.name.toUpperCase()}©. ALL RIGHTS RESERVED.</span>
        <span>0533 626 50 23 · WHATSAPP SİPARİŞ</span>
        <span>
          {current === "lab"
            ? "3D PERSONAL BLEND STUDIO."
            : "CRAFTED FOR COFFEE LOVERS."}
        </span>
      </div>
    </footer>
  );
}
