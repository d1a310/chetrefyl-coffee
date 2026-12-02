import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  X,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { formatTRY } from "../data/catalog";
import { BRAND, buildWhatsAppOrderUrl } from "../data/storeConfig";
import "./CartDrawer.css";

export default function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
    totalCount,
    totalPrice,
  } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [noteOpen, setNoteOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") closeCart();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, closeCart]);

  const isOnShopPage =
    typeof window !== "undefined" &&
    ["/magaza", "/urunler", "/products", "/shop"].includes(
      window.location.pathname.replace(/\/+$/, "").toLowerCase()
    );

  const hasCustomerInfo = Boolean(
    customerName.trim() || customerAddress.trim() || customerNote.trim()
  );

  const whatsappUrl = buildWhatsAppOrderUrl(items, totalPrice, {
    name: customerName,
    address: customerAddress,
    note: customerNote,
  });

  const handleCopySummary = async () => {
    try {
      const decoded = decodeURIComponent(whatsappUrl.split("?text=")[1] || "");
      await navigator.clipboard.writeText(decoded);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API may be unavailable on non-HTTPS origins.
    }
  };

  return (
    <div
      className={`cart-overlay ${isOpen ? "is-open" : ""}`}
      role="dialog"
      aria-modal={isOpen}
      aria-hidden={!isOpen}
      aria-label="Alışveriş Sepeti"
    >
      <div className="cart-backdrop" onClick={closeCart} aria-hidden="true" />

      <aside className="cart-drawer">
        {/* MINIMALIST EDITORIAL HEADER — HOMEPAGE DNA */}
        <header className="cart-header">
          <div className="cart-header-title">
            <small>{BRAND.name.toUpperCase()}© / SEPET</small>
            <h3>
              Sepet {totalCount > 0 && <em>({totalCount})</em>}
            </h3>
          </div>

          <button
            type="button"
            className="cart-close-btn"
            onClick={closeCart}
            aria-label="Sepeti kapat"
          >
            <X size={18} strokeWidth={1.6} />
          </button>
        </header>

        {/* AIRY HAIRLINE BODY */}
        <div className="cart-body">
          {items.length === 0 ? (
            <div className="cart-empty">
              <ShoppingBag size={26} strokeWidth={1.2} />
              <h4>Sepetin henüz boş.</h4>
              <p>
                Mağazadan taze kavrulmuş kahve ve eşlikçiler seçebilir ya da
                3D Coffee Lab&apos;de kendi harmanını oluşturabilirsin.
              </p>

              <div className="cart-empty-actions">
                {isOnShopPage ? (
                  <button
                    type="button"
                    className="primary-button cart-empty-primary"
                    onClick={closeCart}
                  >
                    <span>Ürünleri keşfet</span>
                    <ArrowUpRight size={16} />
                  </button>
                ) : (
                  <a
                    href="/magaza"
                    className="primary-button cart-empty-primary"
                    onClick={closeCart}
                  >
                    <span>Mağazayı keşfet</span>
                    <ArrowUpRight size={16} />
                  </a>
                )}

                <a href="/lab" className="cart-empty-link" onClick={closeCart}>
                  3D Coffee Lab&apos;e git
                  <ArrowUpRight size={14} />
                </a>
              </div>
            </div>
          ) : (
            <>
              <ul className="cart-list">
                {items.map((item, idx) => {
                  const thumbSrc = item.image || BRAND.packUrl;
                  const isPack = thumbSrc.includes("chetrefyl-pack");

                  return (
                    <li
                      className="cart-item"
                      key={item.id}
                      style={{ animationDelay: `${Math.min(idx, 6) * 40}ms` }}
                    >
                      <div
                        className={`cart-item-thumb-wrap ${isPack ? "is-pack" : ""}`}
                      >
                        <img
                          src={thumbSrc}
                          alt={item.name}
                          className="cart-item-thumb"
                        />
                      </div>

                      <div className="cart-item-info">
                        <div className="cart-item-top">
                          <span className="cart-item-meta">
                            {item.type === "blend"
                              ? `ÖZEL HARMAN · ${item.totalGrams} GR · ${
                                  item.mode === "ground"
                                    ? item.grindLabel || item.grind
                                    : "ÇEKİRDEK"
                                }`
                              : `${item.categoryLabel || "ÜRÜN"}${
                                  item.unit ? ` · ${item.unit}` : ""
                                }`}
                          </span>

                          <button
                            type="button"
                            className="cart-remove-btn"
                            onClick={() => removeItem(item.id)}
                            aria-label="Ürünü sepetten çıkar"
                          >
                            <X size={13} />
                          </button>
                        </div>

                        <strong>{item.name}</strong>

                        {item.type === "blend" && Array.isArray(item.recipe) && (
                          <p className="cart-item-recipe">
                            {item.recipe
                              .map((r) => `${r.name} ${r.grams}g`)
                              .join(" · ")}
                          </p>
                        )}

                        <div className="cart-item-row">
                          <div className="cart-qty">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, -1)}
                              aria-label="Adedi azalt"
                            >
                              <Minus size={11} />
                            </button>
                            <span key={item.quantity}>{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, 1)}
                              aria-label="Adedi artır"
                            >
                              <Plus size={11} />
                            </button>
                          </div>

                          <b className="cart-item-price">
                            {formatTRY(item.unitPrice * item.quantity)}
                          </b>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* QUIET EDITORIAL NOTE DISCLOSURE */}
              <div className="cart-note-block">
                <button
                  type="button"
                  className="cart-note-trigger"
                  onClick={() => setNoteOpen((o) => !o)}
                  aria-expanded={noteOpen}
                >
                  <span>
                    {hasCustomerInfo
                      ? "Teslimat & sipariş notu eklendi"
                      : "Teslimat veya sipariş notu ekle"}
                  </span>
                  <i>{noteOpen ? "−" : "+"}</i>
                </button>

                {noteOpen && (
                  <div className="cart-customer-form">
                    <input
                      type="text"
                      placeholder="Ad Soyad / İşletme Adı"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                    />
                    <input
                      type="text"
                      placeholder="Teslimat Adresi / İlçe"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                    />
                    <input
                      type="text"
                      placeholder="Not (koli talebi, öğütüm tercihi vb.)"
                      value={customerNote}
                      onChange={(e) => setCustomerNote(e.target.value)}
                    />
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* REFINED EDITORIAL FOOTER — EXACT HOMEPAGE BUTTON DNA */}
        {items.length > 0 && (
          <footer className="cart-footer">
            <div className="cart-total-row">
              <div>
                <span>TOPLAM</span>
                <small>WhatsApp üzerinden hızlı sipariş onayı</small>
              </div>
              <strong key={totalPrice}>{formatTRY(totalPrice)}</strong>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="primary-button cart-whatsapp-cta"
            >
              <span className="cart-whatsapp-cta-label">
                <MessageCircle size={15} />
                WhatsApp ile sipariş ver
              </span>
              <ArrowUpRight size={16} />
            </a>

            <div className="cart-footer-actions">
              <button
                type="button"
                className="cart-text-action"
                onClick={handleCopySummary}
              >
                {copied ? <Check size={12} /> : <Copy size={12} />}
                <span>{copied ? "Kopyalandı" : "Metni kopyala"}</span>
              </button>

              <button
                type="button"
                className="cart-text-action cart-text-clear"
                onClick={clearCart}
              >
                <span>Sepeti temizle</span>
              </button>
            </div>
          </footer>
        )}
      </aside>
    </div>
  );
}
