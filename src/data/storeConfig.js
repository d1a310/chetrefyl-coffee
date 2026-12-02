/**
 * Brand & WhatsApp checkout configuration for chetrefyl.
 * Replace WHATSAPP_PHONE with your active WhatsApp Business number
 * in international format without "+" or spaces (e.g. "905321234567").
 */
export const BRAND = {
  name: "chetrefyl",
  slogan: "işler çetrefilleşti?",
  logoUrl: "/media/chetrefyl-logo.jpg",
  packUrl: "/media/chetrefyl-pack.jpg",
};

export const WHATSAPP_PHONE = "905336265023";

export function buildWhatsAppOrderUrl(items, totalPrice, customer = {}) {
  const lines = [
    `*${BRAND.name}© — Yeni Sipariş Talebi*`,
    `_${BRAND.slogan}_`,
    "",
    "*Sipariş Özeti:*",
  ];

  items.forEach((item, idx) => {
    const qty = item.quantity || 1;
    const subtotal = item.unitPrice * qty;
    if (item.type === "blend") {
      const modeText =
        item.mode === "ground"
          ? `Öğütülmüş (${item.grindLabel || item.grind || "Özel"})`
          : "Çekirdek";
      lines.push(
        `${idx + 1}. *${item.name}* (Özel Harman · ${item.totalGrams} gr · ${modeText}) x${qty} — ${subtotal.toLocaleString("tr-TR")} TL`
      );
      if (Array.isArray(item.recipe) && item.recipe.length > 0) {
        const recipeLine = item.recipe
          .map((r) => `${r.name} ${r.grams}gr`)
          .join(", ");
        lines.push(`   ↳ Reçete: ${recipeLine}`);
      }
    } else {
      const unitInfo = item.unit ? ` (${item.unit})` : "";
      lines.push(
        `${idx + 1}. ${item.name}${unitInfo} x${qty} — ${subtotal.toLocaleString("tr-TR")} TL`
      );
    }
  });

  lines.push("");
  lines.push(`*Genel Toplam: ${totalPrice.toLocaleString("tr-TR")} TL*`);

  if (customer.name?.trim()) {
    lines.push("");
    lines.push(`*Ad / İşletme:* ${customer.name.trim()}`);
  }
  if (customer.address?.trim()) {
    lines.push(`*Teslimat Adresi:* ${customer.address.trim()}`);
  }
  if (customer.note?.trim()) {
    lines.push(`*Not:* ${customer.note.trim()}`);
  }

  const text = encodeURIComponent(lines.join("\n"));
  const cleanPhone = WHATSAPP_PHONE.replace(/\D/g, "");
  return `https://wa.me/${cleanPhone}?text=${text}`;
}
