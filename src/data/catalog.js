// Auto-generated from Larante Coffee 01.12.2026 Fiyat Listesi.xlsx
// Brand: chetrefyl — işler çetrefilleşti?

export const CATEGORY_IMAGES = {
  kahve: "/media/catalog/single-origin.jpg",
  surup: "/media/catalog/syrup.jpg",
  pure: "/media/catalog/puree-sauce.jpg",
  "bar-sos": "/media/catalog/bar-sauce.jpg",
  baz: "/media/catalog/drink-base.jpg",
  toz: "/media/catalog/powder.jpg",
  cay: "/media/catalog/tea.jpg",
  pasta: "/media/catalog/cake.jpg",
  sivi: "/media/catalog/drink-base.jpg",
};

/**
 * Returns a tailored Michelin/Kinfolk dark-studio editorial photograph
 * matched to each product's sub-category & character for visual variety.
 */
export function getProductImage(product) {
  if (!product) return "/media/catalog/single-origin.jpg";
  const n = (product.name || "").toLocaleLowerCase("tr-TR");

  if (product.categoryId === "kahve") {
    if (n.includes("türk kahvesi")) return "/media/catalog/turkish-coffee.jpg";
    if (n.includes("filtre")) return "/media/catalog/filter-pour.jpg";
    if (n.includes("cappadocia")) return "/media/chetrefyl-pack.jpg";
    if (n.includes("espresso")) return "/media/catalog/espresso-crema.jpg";
    if (
      n.includes("etiyopya") ||
      n.includes("kenya") ||
      n.includes("kostarika") ||
      n.includes("tanzanya") ||
      n.includes("peru")
    ) {
      return "/media/catalog/filter-pour.jpg";
    }
    if (n.includes("uganda") || n.includes("guatemala") || n.includes("burundi")) {
      return "/media/catalog/espresso-crema.jpg";
    }
    return "/media/catalog/single-origin.jpg";
  }

  if (product.categoryId === "pasta") {
    return "/media/catalog/cake.jpg";
  }

  return CATEGORY_IMAGES[product.categoryId] || "/media/catalog/single-origin.jpg";
}

/**
 * Returns precise object-fit, focal object-position, and studio backdrop metadata
 * so portrait packs never crop and 4:3 studio shots frame their hero subject cleanly.
 */
export function getImageFraming(src) {
  if (!src) return { isPack: false, position: "50% 50%" };
  if (src.includes("chetrefyl-pack")) {
    return { isPack: true, position: "50% 50%" };
  }
  if (src.includes("filter-pour")) return { isPack: false, position: "52% 48%" };
  if (src.includes("espresso-crema")) return { isPack: false, position: "46% 52%" };
  if (src.includes("turkish-coffee")) return { isPack: false, position: "52% 46%" };
  if (src.includes("single-origin")) return { isPack: false, position: "54% 52%" };
  if (src.includes("syrup")) return { isPack: false, position: "50% 48%" };
  if (src.includes("bar-sauce")) return { isPack: false, position: "50% 52%" };
  if (src.includes("puree-sauce")) return { isPack: false, position: "50% 56%" };
  if (src.includes("drink-base")) return { isPack: false, position: "50% 52%" };
  if (src.includes("powder")) return { isPack: false, position: "50% 58%" };
  if (src.includes("tea")) return { isPack: false, position: "54% 52%" };
  if (src.includes("cake") || src.includes("cheesecake")) {
    return { isPack: false, position: "50% 54%" };
  }
  return { isPack: false, position: "50% 50%" };
}

/**
 * Splits wholesale brand prefix into a refined eyebrow + luxury hero display title.
 */
export function splitProductTitle(rawName) {
  const prefixes = [
    ["Larante Premium Espresso Çekirdeği ", "ESPRESSO BLEND"],
    ["Larante Premium Filtre Çekirdeği ", "FİLTRE BLEND"],
    ["Larante Premium Türk Kahvesi ", "TÜRK KAHVESİ"],
    ["Larante Premium Bar Sos ", "BAR SOS"],
    ["Larante Premium Şurup ", "PREMİUM ŞURUP"],
    ["Larante Premium Püre ", "PREMİUM PÜRE"],
    ["Larante Premium Baz ", "İÇECEK BAZI"],
    ["Larante Premium ", "SINGLE ORIGIN"],
    ["Gastro Cake ", "ARTİSAN PATİSSERİE"],
    ["Larante ", "CHETREFYL SEÇKİ"],
    ["Mimoza ", "ÖZEL SERİ"],
  ];

  for (const [prefix, eyebrow] of prefixes) {
    if (rawName.startsWith(prefix)) {
      return {
        eyebrow,
        title: rawName.slice(prefix.length).trim(),
      };
    }
  }
  return { eyebrow: "CHETREFYL SEÇKİ", title: rawName };
}

export const STORE_CATEGORIES = [
  {
    "id": "kahve",
    "label": "Kahveler",
    "badge": "KAHVE",
    "count": 21
  },
  {
    "id": "surup",
    "label": "Şuruplar",
    "badge": "ŞURUP",
    "count": 54
  },
  {
    "id": "pure",
    "label": "Püreler",
    "badge": "PÜRE",
    "count": 24
  },
  {
    "id": "bar-sos",
    "label": "Bar Sosları",
    "badge": "BAR SOS",
    "count": 12
  },
  {
    "id": "baz",
    "label": "İçecek Bazları",
    "badge": "BAZ",
    "count": 18
  },
  {
    "id": "toz",
    "label": "Toz İçecekler",
    "badge": "TOZ",
    "count": 8
  },
  {
    "id": "cay",
    "label": "Çaylar",
    "badge": "ÇAY",
    "count": 19
  },
  {
    "id": "pasta",
    "label": "Pastalar",
    "badge": "PASTA",
    "count": 46
  },
  {
    "id": "sivi",
    "label": "Sıvı Grubu",
    "badge": "SIVI",
    "count": 2
  }
];

export const CATALOG_PRODUCTS = [
  {
    "id": "kahve-118",
    "categoryId": "kahve",
    "categoryLabel": "Kahveler",
    "badge": "KAHVE",
    "name": "Larante Premium Espresso Çekirdeği Cappadocia Blend",
    "unit": "1000 GR",
    "caseQty": 16,
    "price": 1800
  },
  {
    "id": "kahve-119",
    "categoryId": "kahve",
    "categoryLabel": "Kahveler",
    "badge": "KAHVE",
    "name": "Larante Premium Espresso Çekirdeği Kanesh Blend",
    "unit": "1000 GR",
    "caseQty": 16,
    "price": 1650
  },
  {
    "id": "kahve-120",
    "categoryId": "kahve",
    "categoryLabel": "Kahveler",
    "badge": "KAHVE",
    "name": "Larante Premium Espresso Çekirdeği Lusso Blend",
    "unit": "1000 GR",
    "caseQty": 16,
    "price": 1400
  },
  {
    "id": "kahve-121",
    "categoryId": "kahve",
    "categoryLabel": "Kahveler",
    "badge": "KAHVE",
    "name": "Larante Premium Espresso Çekirdeği Mercantily Blend",
    "unit": "1000 GR",
    "caseQty": 16,
    "price": 1200
  },
  {
    "id": "kahve-122",
    "categoryId": "kahve",
    "categoryLabel": "Kahveler",
    "badge": "KAHVE",
    "name": "Larante Premium Filtre Çekirdeği Lusso Blend",
    "unit": "1000 GR",
    "caseQty": 16,
    "price": 1400
  },
  {
    "id": "kahve-123",
    "categoryId": "kahve",
    "categoryLabel": "Kahveler",
    "badge": "KAHVE",
    "name": "Larante Premium Filtre Çekirdeği Cappadocia Blend",
    "unit": "1000 GR",
    "caseQty": 16,
    "price": 1800
  },
  {
    "id": "kahve-124",
    "categoryId": "kahve",
    "categoryLabel": "Kahveler",
    "badge": "KAHVE",
    "name": "Larante Premium Türk Kahvesi Habesha Blend",
    "unit": "1000 GR",
    "caseQty": 16,
    "price": 1200
  },
  {
    "id": "kahve-125",
    "categoryId": "kahve",
    "categoryLabel": "Kahveler",
    "badge": "KAHVE",
    "name": "Larante Premium Türk Kahvesi Damla Sakızlı",
    "unit": "1000 GR",
    "caseQty": 8,
    "price": 1200
  },
  {
    "id": "kahve-126",
    "categoryId": "kahve",
    "categoryLabel": "Kahveler",
    "badge": "KAHVE",
    "name": "Larante Premium Türk Kahvesi (Menengiç, Dibek, Osmanlı)",
    "unit": "1000 GR",
    "caseQty": 8,
    "price": 800
  },
  {
    "id": "kahve-127",
    "categoryId": "kahve",
    "categoryLabel": "Kahveler",
    "badge": "KAHVE",
    "name": "Larante Premium Brezilya Çekirdeği",
    "unit": "1000 GR",
    "caseQty": 16,
    "price": 1800
  },
  {
    "id": "kahve-128",
    "categoryId": "kahve",
    "categoryLabel": "Kahveler",
    "badge": "KAHVE",
    "name": "Larante Premium Kolombiya Çekirdeği",
    "unit": "1000 GR",
    "caseQty": 16,
    "price": 2100
  },
  {
    "id": "kahve-129",
    "categoryId": "kahve",
    "categoryLabel": "Kahveler",
    "badge": "KAHVE",
    "name": "Larante Premium El Salvador Çekirdeği",
    "unit": "1000 GR",
    "caseQty": 16,
    "price": 2100
  },
  {
    "id": "kahve-130",
    "categoryId": "kahve",
    "categoryLabel": "Kahveler",
    "badge": "KAHVE",
    "name": "Larante Premium Guatemala Çekirdeği",
    "unit": "1000 GR",
    "caseQty": 16,
    "price": 2100
  },
  {
    "id": "kahve-131",
    "categoryId": "kahve",
    "categoryLabel": "Kahveler",
    "badge": "KAHVE",
    "name": "Larante Premium Honduras Çekirdeği",
    "unit": "1000 GR",
    "caseQty": 16,
    "price": 2100
  },
  {
    "id": "kahve-132",
    "categoryId": "kahve",
    "categoryLabel": "Kahveler",
    "badge": "KAHVE",
    "name": "Larante Premium Kostarika Çekirdeği",
    "unit": "1000 GR",
    "caseQty": 16,
    "price": 2100
  },
  {
    "id": "kahve-133",
    "categoryId": "kahve",
    "categoryLabel": "Kahveler",
    "badge": "KAHVE",
    "name": "Larante Premium Peru Çekirdeği",
    "unit": "1000 GR",
    "caseQty": 16,
    "price": 2100
  },
  {
    "id": "kahve-134",
    "categoryId": "kahve",
    "categoryLabel": "Kahveler",
    "badge": "KAHVE",
    "name": "Larante Premium Etiyopya Çekirdeği",
    "unit": "1000 GR",
    "caseQty": 16,
    "price": 2100
  },
  {
    "id": "kahve-135",
    "categoryId": "kahve",
    "categoryLabel": "Kahveler",
    "badge": "KAHVE",
    "name": "Larante Premium Kenya Çekirdeği",
    "unit": "1000 GR",
    "caseQty": 16,
    "price": 2100
  },
  {
    "id": "kahve-136",
    "categoryId": "kahve",
    "categoryLabel": "Kahveler",
    "badge": "KAHVE",
    "name": "Larante Premium Burundi Çekirdeği",
    "unit": "1000 GR",
    "caseQty": 16,
    "price": 2100
  },
  {
    "id": "kahve-137",
    "categoryId": "kahve",
    "categoryLabel": "Kahveler",
    "badge": "KAHVE",
    "name": "Larante Premium Uganda Çekirdeği",
    "unit": "1000 GR",
    "caseQty": 16,
    "price": 2100
  },
  {
    "id": "kahve-138",
    "categoryId": "kahve",
    "categoryLabel": "Kahveler",
    "badge": "KAHVE",
    "name": "Larante Premium Tanzanya Çekirdeği",
    "unit": "1000 GR",
    "caseQty": 16,
    "price": 2100
  },
  {
    "id": "surup-3",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Acı Badem",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-4",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Ananas",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-5",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Aroma Artırıcı",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-6",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Bahçe Nanesi",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-7",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Bal Kabağı",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-8",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Beyaz Çikolata",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-9",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Bisküvi",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-10",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Böğürtlen",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-11",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Bubble Gum",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-12",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Chai Tea",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-13",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Çarkıfelek",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-14",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Çikolata",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-15",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Çilek",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-16",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Fındık",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-17",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Frambuaz",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-18",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Frenk Üzümü",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-19",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Greyfurt",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-20",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Hindistan Cevizi",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-21",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Irish Cream",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-22",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Kahve",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-23",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Karadut",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-24",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Karamel",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-25",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Karpuz",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-26",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Kavun",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-27",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Kızılcık",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-28",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Kivi",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-29",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Krem Brule",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-30",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Kurabiye",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-31",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Küba Nanesi",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-32",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Liçi",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-33",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Lime Limon",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-34",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Mango",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-35",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Marshmallow",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-36",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Muz",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-37",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Nane",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-38",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Nar",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-39",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Pikan Cevizi",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-40",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Popcorn",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-41",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Portakal",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-42",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Şeftali",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-43",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Şeker",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-44",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Tahin",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-45",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Tarçın",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-46",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Tatlı Ekşi",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-47",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Tiramisu",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-48",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Toffee Nut",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-49",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Turunç",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-50",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Tuzlu Karamel",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-51",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Vanilya",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-52",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Vişne",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-53",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Vişne & Çikolata",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-54",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Yaban Mersini",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-55",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Yeşil Elma",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "surup-56",
    "categoryId": "surup",
    "categoryLabel": "Şuruplar",
    "badge": "ŞURUP",
    "name": "Larante Premium Şurup Zencefil & Kurabiye",
    "unit": "750 ML",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "pure-58",
    "categoryId": "pure",
    "categoryLabel": "Püreler",
    "badge": "PÜRE",
    "name": "Larante Premium Püre Ahududu",
    "unit": "1000 GR",
    "caseQty": 6,
    "price": 650
  },
  {
    "id": "pure-59",
    "categoryId": "pure",
    "categoryLabel": "Püreler",
    "badge": "PÜRE",
    "name": "Larante Premium Püre Ananas",
    "unit": "1000 GR",
    "caseQty": 6,
    "price": 650
  },
  {
    "id": "pure-60",
    "categoryId": "pure",
    "categoryLabel": "Püreler",
    "badge": "PÜRE",
    "name": "Larante Premium Püre Bal Kabağı",
    "unit": "1000 GR",
    "caseQty": 6,
    "price": 650
  },
  {
    "id": "pure-61",
    "categoryId": "pure",
    "categoryLabel": "Püreler",
    "badge": "PÜRE",
    "name": "Larante Premium Püre Bodrum Mandalinası",
    "unit": "1000 GR",
    "caseQty": 6,
    "price": 650
  },
  {
    "id": "pure-62",
    "categoryId": "pure",
    "categoryLabel": "Püreler",
    "badge": "PÜRE",
    "name": "Larante Premium Püre Böğürtlen",
    "unit": "1000 GR",
    "caseQty": 6,
    "price": 650
  },
  {
    "id": "pure-63",
    "categoryId": "pure",
    "categoryLabel": "Püreler",
    "badge": "PÜRE",
    "name": "Larante Premium Püre Çarkıfelek",
    "unit": "1000 GR",
    "caseQty": 6,
    "price": 650
  },
  {
    "id": "pure-64",
    "categoryId": "pure",
    "categoryLabel": "Püreler",
    "badge": "PÜRE",
    "name": "Larante Premium Püre Çilek",
    "unit": "1000 GR",
    "caseQty": 6,
    "price": 650
  },
  {
    "id": "pure-65",
    "categoryId": "pure",
    "categoryLabel": "Püreler",
    "badge": "PÜRE",
    "name": "Larante Premium Püre Hindistan Cevizi",
    "unit": "1000 GR",
    "caseQty": 6,
    "price": 650
  },
  {
    "id": "pure-66",
    "categoryId": "pure",
    "categoryLabel": "Püreler",
    "badge": "PÜRE",
    "name": "Larante Premium Püre Hurma",
    "unit": "1000 GR",
    "caseQty": 6,
    "price": 650
  },
  {
    "id": "pure-67",
    "categoryId": "pure",
    "categoryLabel": "Püreler",
    "badge": "PÜRE",
    "name": "Larante Premium Püre Karadut",
    "unit": "1000 GR",
    "caseQty": 6,
    "price": 650
  },
  {
    "id": "pure-68",
    "categoryId": "pure",
    "categoryLabel": "Püreler",
    "badge": "PÜRE",
    "name": "Larante Premium Püre Karpuz",
    "unit": "1000 GR",
    "caseQty": 6,
    "price": 650
  },
  {
    "id": "pure-69",
    "categoryId": "pure",
    "categoryLabel": "Püreler",
    "badge": "PÜRE",
    "name": "Larante Premium Püre Kavun",
    "unit": "1000 GR",
    "caseQty": 6,
    "price": 650
  },
  {
    "id": "pure-70",
    "categoryId": "pure",
    "categoryLabel": "Püreler",
    "badge": "PÜRE",
    "name": "Larante Premium Püre Kivi",
    "unit": "1000 GR",
    "caseQty": 6,
    "price": 650
  },
  {
    "id": "pure-71",
    "categoryId": "pure",
    "categoryLabel": "Püreler",
    "badge": "PÜRE",
    "name": "Larante Premium Püre Limon",
    "unit": "1000 GR",
    "caseQty": 6,
    "price": 650
  },
  {
    "id": "pure-72",
    "categoryId": "pure",
    "categoryLabel": "Püreler",
    "badge": "PÜRE",
    "name": "Larante Premium Püre Mango",
    "unit": "1000 GR",
    "caseQty": 6,
    "price": 650
  },
  {
    "id": "pure-73",
    "categoryId": "pure",
    "categoryLabel": "Püreler",
    "badge": "PÜRE",
    "name": "Larante Premium Püre Muz",
    "unit": "1000 GR",
    "caseQty": 6,
    "price": 650
  },
  {
    "id": "pure-74",
    "categoryId": "pure",
    "categoryLabel": "Püreler",
    "badge": "PÜRE",
    "name": "Larante Premium Püre Nar",
    "unit": "1000 GR",
    "caseQty": 6,
    "price": 650
  },
  {
    "id": "pure-75",
    "categoryId": "pure",
    "categoryLabel": "Püreler",
    "badge": "PÜRE",
    "name": "Larante Premium Püre Orman Meyveleri",
    "unit": "1000 GR",
    "caseQty": 6,
    "price": 650
  },
  {
    "id": "pure-76",
    "categoryId": "pure",
    "categoryLabel": "Püreler",
    "badge": "PÜRE",
    "name": "Larante Premium Püre Portakal",
    "unit": "1000 GR",
    "caseQty": 6,
    "price": 650
  },
  {
    "id": "pure-77",
    "categoryId": "pure",
    "categoryLabel": "Püreler",
    "badge": "PÜRE",
    "name": "Larante Premium Püre Şeftali",
    "unit": "1000 GR",
    "caseQty": 6,
    "price": 650
  },
  {
    "id": "pure-78",
    "categoryId": "pure",
    "categoryLabel": "Püreler",
    "badge": "PÜRE",
    "name": "Larante Premium Püre Vişne",
    "unit": "1000 GR",
    "caseQty": 6,
    "price": 650
  },
  {
    "id": "pure-79",
    "categoryId": "pure",
    "categoryLabel": "Püreler",
    "badge": "PÜRE",
    "name": "Larante Premium Püre Yaban Mersini",
    "unit": "1000 GR",
    "caseQty": 6,
    "price": 650
  },
  {
    "id": "pure-80",
    "categoryId": "pure",
    "categoryLabel": "Püreler",
    "badge": "PÜRE",
    "name": "Larante Premium Püre Yeşil Elma",
    "unit": "1000 GR",
    "caseQty": 6,
    "price": 650
  },
  {
    "id": "pure-81",
    "categoryId": "pure",
    "categoryLabel": "Püreler",
    "badge": "PÜRE",
    "name": "Larante Premium Püre Yuzu",
    "unit": "1000 GR",
    "caseQty": 6,
    "price": 650
  },
  {
    "id": "bar-sos-83",
    "categoryId": "bar-sos",
    "categoryLabel": "Bar Sosları",
    "badge": "BAR SOS",
    "name": "Larante Premium Bar Sos Acılı Çikolata",
    "unit": "2500 GR",
    "caseQty": 4,
    "price": 1400
  },
  {
    "id": "bar-sos-84",
    "categoryId": "bar-sos",
    "categoryLabel": "Bar Sosları",
    "badge": "BAR SOS",
    "name": "Larante Premium Bar Sos Antep Fıstığı",
    "unit": "2500 GR",
    "caseQty": 4,
    "price": 1400
  },
  {
    "id": "bar-sos-85",
    "categoryId": "bar-sos",
    "categoryLabel": "Bar Sosları",
    "badge": "BAR SOS",
    "name": "Larante Premium Bar Sos Beyaz Çikolata",
    "unit": "2500 GR",
    "caseQty": 4,
    "price": 1400
  },
  {
    "id": "bar-sos-86",
    "categoryId": "bar-sos",
    "categoryLabel": "Bar Sosları",
    "badge": "BAR SOS",
    "name": "Larante Premium Bar Sos Çikolata",
    "unit": "2500 GR",
    "caseQty": 4,
    "price": 1400
  },
  {
    "id": "bar-sos-87",
    "categoryId": "bar-sos",
    "categoryLabel": "Bar Sosları",
    "badge": "BAR SOS",
    "name": "Larante Premium Bar Sos Karamel",
    "unit": "2500 GR",
    "caseQty": 4,
    "price": 1400
  },
  {
    "id": "bar-sos-88",
    "categoryId": "bar-sos",
    "categoryLabel": "Bar Sosları",
    "badge": "BAR SOS",
    "name": "Larante Premium Bar Sos Krema Aromalı Yoğunlaştırılmış",
    "unit": "2500 GR",
    "caseQty": 4,
    "price": 1400
  },
  {
    "id": "bar-sos-89",
    "categoryId": "bar-sos",
    "categoryLabel": "Bar Sosları",
    "badge": "BAR SOS",
    "name": "Larante Premium Bar Sos Naneli Çikolata",
    "unit": "2500 GR",
    "caseQty": 4,
    "price": 1400
  },
  {
    "id": "bar-sos-90",
    "categoryId": "bar-sos",
    "categoryLabel": "Bar Sosları",
    "badge": "BAR SOS",
    "name": "Larante Premium Bar Sos Nutmix",
    "unit": "2500 GR",
    "caseQty": 4,
    "price": 1400
  },
  {
    "id": "bar-sos-91",
    "categoryId": "bar-sos",
    "categoryLabel": "Bar Sosları",
    "badge": "BAR SOS",
    "name": "Larante Premium Bar Sos Sütlü Çikolata",
    "unit": "2500 GR",
    "caseQty": 4,
    "price": 1400
  },
  {
    "id": "bar-sos-92",
    "categoryId": "bar-sos",
    "categoryLabel": "Bar Sosları",
    "badge": "BAR SOS",
    "name": "Larante Premium Bar Sos Tereyağlı Karamel",
    "unit": "2500 GR",
    "caseQty": 4,
    "price": 1400
  },
  {
    "id": "bar-sos-93",
    "categoryId": "bar-sos",
    "categoryLabel": "Bar Sosları",
    "badge": "BAR SOS",
    "name": "Larante Premium Bar Sos Tuzlu Karamel",
    "unit": "2500 GR",
    "caseQty": 4,
    "price": 1400
  },
  {
    "id": "bar-sos-94",
    "categoryId": "bar-sos",
    "categoryLabel": "Bar Sosları",
    "badge": "BAR SOS",
    "name": "Larante Premium Bar Sos Ube",
    "unit": "2500 GR",
    "caseQty": 4,
    "price": 1400
  },
  {
    "id": "baz-96",
    "categoryId": "baz",
    "categoryLabel": "İçecek Bazları",
    "badge": "BAZ",
    "name": "Larante Premium Baz Cool Lime",
    "unit": "2500 ML",
    "caseQty": 4,
    "price": 1600
  },
  {
    "id": "baz-97",
    "categoryId": "baz",
    "categoryLabel": "İçecek Bazları",
    "badge": "BAZ",
    "name": "Larante Premium Baz Çilek & Lime",
    "unit": "2500 ML",
    "caseQty": 4,
    "price": 1600
  },
  {
    "id": "baz-98",
    "categoryId": "baz",
    "categoryLabel": "İçecek Bazları",
    "badge": "BAZ",
    "name": "Larante Premium Baz Ejder Meyvesi",
    "unit": "2500 ML",
    "caseQty": 4,
    "price": 1600
  },
  {
    "id": "baz-99",
    "categoryId": "baz",
    "categoryLabel": "İçecek Bazları",
    "badge": "BAZ",
    "name": "Larante Premium Baz Elma & Tarçın",
    "unit": "2500 ML",
    "caseQty": 4,
    "price": 1600
  },
  {
    "id": "baz-100",
    "categoryId": "baz",
    "categoryLabel": "İçecek Bazları",
    "badge": "BAZ",
    "name": "Larante Premium Baz Frambuaz & Kaymak",
    "unit": "2500 ML",
    "caseQty": 4,
    "price": 1600
  },
  {
    "id": "baz-101",
    "categoryId": "baz",
    "categoryLabel": "İçecek Bazları",
    "badge": "BAZ",
    "name": "Larante Premium Baz Hibiskus",
    "unit": "2500 ML",
    "caseQty": 4,
    "price": 1600
  },
  {
    "id": "baz-102",
    "categoryId": "baz",
    "categoryLabel": "İçecek Bazları",
    "badge": "BAZ",
    "name": "Larante Premium Baz Ice Tea",
    "unit": "2500 ML",
    "caseQty": 4,
    "price": 1600
  },
  {
    "id": "baz-103",
    "categoryId": "baz",
    "categoryLabel": "İçecek Bazları",
    "badge": "BAZ",
    "name": "Larante Premium Baz Kahve & Karamel",
    "unit": "2500 ML",
    "caseQty": 4,
    "price": 1600
  },
  {
    "id": "baz-104",
    "categoryId": "baz",
    "categoryLabel": "İçecek Bazları",
    "badge": "BAZ",
    "name": "Larante Premium Baz Karpuz & Çilek",
    "unit": "2500 ML",
    "caseQty": 4,
    "price": 1600
  },
  {
    "id": "baz-105",
    "categoryId": "baz",
    "categoryLabel": "İçecek Bazları",
    "badge": "BAZ",
    "name": "Larante Premium Baz Kuzu Kulağı & Yeşil Erik",
    "unit": "2500 ML",
    "caseQty": 4,
    "price": 1600
  },
  {
    "id": "baz-106",
    "categoryId": "baz",
    "categoryLabel": "İçecek Bazları",
    "badge": "BAZ",
    "name": "Larante Premium Baz Lavanta",
    "unit": "2500 ML",
    "caseQty": 4,
    "price": 1600
  },
  {
    "id": "baz-107",
    "categoryId": "baz",
    "categoryLabel": "İçecek Bazları",
    "badge": "BAZ",
    "name": "Larante Premium Baz Mango & Portakal",
    "unit": "2500 ML",
    "caseQty": 4,
    "price": 1600
  },
  {
    "id": "baz-108",
    "categoryId": "baz",
    "categoryLabel": "İçecek Bazları",
    "badge": "BAZ",
    "name": "Larante Premium Baz Matcha & Yeşil Elma",
    "unit": "2500 ML",
    "caseQty": 4,
    "price": 1600
  },
  {
    "id": "baz-109",
    "categoryId": "baz",
    "categoryLabel": "İçecek Bazları",
    "badge": "BAZ",
    "name": "Larante Premium Baz Mavi Kelebek & Turunç",
    "unit": "2500 ML",
    "caseQty": 4,
    "price": 1600
  },
  {
    "id": "baz-110",
    "categoryId": "baz",
    "categoryLabel": "İçecek Bazları",
    "badge": "BAZ",
    "name": "Larante Premium Baz Mürver Çiçeği",
    "unit": "2500 ML",
    "caseQty": 4,
    "price": 1600
  },
  {
    "id": "baz-111",
    "categoryId": "baz",
    "categoryLabel": "İçecek Bazları",
    "badge": "BAZ",
    "name": "Larante Premium Baz Yeşil Çay",
    "unit": "2500 ML",
    "caseQty": 4,
    "price": 1600
  },
  {
    "id": "baz-112",
    "categoryId": "baz",
    "categoryLabel": "İçecek Bazları",
    "badge": "BAZ",
    "name": "Larante Premium Baz Yeşil Çay & Portakal",
    "unit": "2500 ML",
    "caseQty": 4,
    "price": 1600
  },
  {
    "id": "baz-113",
    "categoryId": "baz",
    "categoryLabel": "İçecek Bazları",
    "badge": "BAZ",
    "name": "Larante Premium Baz Yuzu",
    "unit": "2500 ML",
    "caseQty": 4,
    "price": 1600
  },
  {
    "id": "toz-140",
    "categoryId": "toz",
    "categoryLabel": "Toz İçecekler",
    "badge": "TOZ",
    "name": "Larante Beyaz Çikolata Tozu",
    "unit": "1000 GR",
    "caseQty": 16,
    "price": 600
  },
  {
    "id": "toz-141",
    "categoryId": "toz",
    "categoryLabel": "Toz İçecekler",
    "badge": "TOZ",
    "name": "Larante Frappe Tozu",
    "unit": "1000 GR",
    "caseQty": 16,
    "price": 600
  },
  {
    "id": "toz-142",
    "categoryId": "toz",
    "categoryLabel": "Toz İçecekler",
    "badge": "TOZ",
    "name": "Larante Gold Kahve",
    "unit": "500 GR",
    "caseQty": 10,
    "price": 750
  },
  {
    "id": "toz-143",
    "categoryId": "toz",
    "categoryLabel": "Toz İçecekler",
    "badge": "TOZ",
    "name": "Larante Kahve Kreması",
    "unit": "1000 GR",
    "caseQty": 10,
    "price": 400
  },
  {
    "id": "toz-144",
    "categoryId": "toz",
    "categoryLabel": "Toz İçecekler",
    "badge": "TOZ",
    "name": "Larante Milkshake Tozu",
    "unit": "1000 GR",
    "caseQty": 16,
    "price": 600
  },
  {
    "id": "toz-145",
    "categoryId": "toz",
    "categoryLabel": "Toz İçecekler",
    "badge": "TOZ",
    "name": "Mimoza Meyve Aromalı Toz İçecek",
    "unit": "250 GR",
    "caseQty": 24,
    "price": 70
  },
  {
    "id": "toz-146",
    "categoryId": "toz",
    "categoryLabel": "Toz İçecekler",
    "badge": "TOZ",
    "name": "Larante Sahlep Tozu",
    "unit": "1000 GR",
    "caseQty": 16,
    "price": 600
  },
  {
    "id": "toz-147",
    "categoryId": "toz",
    "categoryLabel": "Toz İçecekler",
    "badge": "TOZ",
    "name": "Larante Sıcak Çikolata Tozu",
    "unit": "1000 GR",
    "caseQty": 16,
    "price": 600
  },
  {
    "id": "cay-149",
    "categoryId": "cay",
    "categoryLabel": "Çaylar",
    "badge": "ÇAY",
    "name": "Larante Demlik Poşet Çay",
    "unit": "6000 GR",
    "caseQty": 1,
    "price": 3000
  },
  {
    "id": "cay-150",
    "categoryId": "cay",
    "categoryLabel": "Çaylar",
    "badge": "ÇAY",
    "name": "Larante Ada Çayı",
    "unit": "100 GR",
    "caseQty": 20,
    "price": 300
  },
  {
    "id": "cay-151",
    "categoryId": "cay",
    "categoryLabel": "Çaylar",
    "badge": "ÇAY",
    "name": "Larante Detoks Çayı",
    "unit": "250 GR",
    "caseQty": 20,
    "price": 400
  },
  {
    "id": "cay-152",
    "categoryId": "cay",
    "categoryLabel": "Çaylar",
    "badge": "ÇAY",
    "name": "Larante Elma Çayı",
    "unit": "300 GR",
    "caseQty": 20,
    "price": 400
  },
  {
    "id": "cay-153",
    "categoryId": "cay",
    "categoryLabel": "Çaylar",
    "badge": "ÇAY",
    "name": "Larante Elma Tarçın Çayı",
    "unit": "300 GR",
    "caseQty": 20,
    "price": 400
  },
  {
    "id": "cay-154",
    "categoryId": "cay",
    "categoryLabel": "Çaylar",
    "badge": "ÇAY",
    "name": "Larante Hibisküs Çayı",
    "unit": "250 GR",
    "caseQty": 20,
    "price": 400
  },
  {
    "id": "cay-155",
    "categoryId": "cay",
    "categoryLabel": "Çaylar",
    "badge": "ÇAY",
    "name": "Larante Ihlamur Çayı",
    "unit": "100 GR",
    "caseQty": 20,
    "price": 400
  },
  {
    "id": "cay-156",
    "categoryId": "cay",
    "categoryLabel": "Çaylar",
    "badge": "ÇAY",
    "name": "Larante Kırmızı Orman Meyvesi Çayı",
    "unit": "300 GR",
    "caseQty": 20,
    "price": 400
  },
  {
    "id": "cay-157",
    "categoryId": "cay",
    "categoryLabel": "Çaylar",
    "badge": "ÇAY",
    "name": "Larante Kış Çayı",
    "unit": "250 GR",
    "caseQty": 20,
    "price": 400
  },
  {
    "id": "cay-158",
    "categoryId": "cay",
    "categoryLabel": "Çaylar",
    "badge": "ÇAY",
    "name": "Larante Kuşburnu Çayı",
    "unit": "250 GR",
    "caseQty": 20,
    "price": 400
  },
  {
    "id": "cay-159",
    "categoryId": "cay",
    "categoryLabel": "Çaylar",
    "badge": "ÇAY",
    "name": "Larante Limonlu Yeşil Çay",
    "unit": "250 GR",
    "caseQty": 20,
    "price": 400
  },
  {
    "id": "cay-160",
    "categoryId": "cay",
    "categoryLabel": "Çaylar",
    "badge": "ÇAY",
    "name": "Larante Mate Çayı",
    "unit": "250 GR",
    "caseQty": 20,
    "price": 400
  },
  {
    "id": "cay-161",
    "categoryId": "cay",
    "categoryLabel": "Çaylar",
    "badge": "ÇAY",
    "name": "Larante Melisa Limon Çayı",
    "unit": "250 GR",
    "caseQty": 20,
    "price": 400
  },
  {
    "id": "cay-162",
    "categoryId": "cay",
    "categoryLabel": "Çaylar",
    "badge": "ÇAY",
    "name": "Larante Nane Limon Çayı",
    "unit": "250 GR",
    "caseQty": 20,
    "price": 400
  },
  {
    "id": "cay-163",
    "categoryId": "cay",
    "categoryLabel": "Çaylar",
    "badge": "ÇAY",
    "name": "Larante Papatya Çayı",
    "unit": "100 GR",
    "caseQty": 20,
    "price": 300
  },
  {
    "id": "cay-164",
    "categoryId": "cay",
    "categoryLabel": "Çaylar",
    "badge": "ÇAY",
    "name": "Larante Relaks Çayı",
    "unit": "250 GR",
    "caseQty": 20,
    "price": 400
  },
  {
    "id": "cay-165",
    "categoryId": "cay",
    "categoryLabel": "Çaylar",
    "badge": "ÇAY",
    "name": "Larante Rezene Çayı",
    "unit": "250 GR",
    "caseQty": 20,
    "price": 400
  },
  {
    "id": "cay-166",
    "categoryId": "cay",
    "categoryLabel": "Çaylar",
    "badge": "ÇAY",
    "name": "Larante Yeşil Çay",
    "unit": "250 GR",
    "caseQty": 20,
    "price": 400
  },
  {
    "id": "cay-167",
    "categoryId": "cay",
    "categoryLabel": "Çaylar",
    "badge": "ÇAY",
    "name": "Larante Zencefil Limon Çayı",
    "unit": "300 GR",
    "caseQty": 20,
    "price": 400
  },
  {
    "id": "pasta-169",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Ahududu Melange Mono 10 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1500
  },
  {
    "id": "pasta-170",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Balbadem Cup 8 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1200
  },
  {
    "id": "pasta-171",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Bella Vista Mono 9 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1350
  },
  {
    "id": "pasta-172",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Beyaz Çikolatalı Brownie Mono 20 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 3000
  },
  {
    "id": "pasta-173",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Cocokat Mono 9 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1350
  },
  {
    "id": "pasta-174",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Cocostar Mono 9 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1350
  },
  {
    "id": "pasta-175",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Çarkıfelek Hindistan Cevizi Mono 10 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1500
  },
  {
    "id": "pasta-176",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Çilekli Cup 12 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1800
  },
  {
    "id": "pasta-177",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Dakuaz Pasta 12 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1800
  },
  {
    "id": "pasta-178",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Damla Sakızlı Karadutlu Mono 9 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1350
  },
  {
    "id": "pasta-179",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Devil's Pasta 12 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1800
  },
  {
    "id": "pasta-180",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Double Çikolatalı Mono 10 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1500
  },
  {
    "id": "pasta-181",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Fıstık Rüyası Pasta 12 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1800
  },
  {
    "id": "pasta-182",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Fıstıklı Cup 12 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1800
  },
  {
    "id": "pasta-183",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Fıstıklı Lime Mono 9 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1350
  },
  {
    "id": "pasta-184",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Frambuazlı Cheesecake Mono 12 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1800
  },
  {
    "id": "pasta-185",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Karamel Cube Mono 9 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1350
  },
  {
    "id": "pasta-186",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Karamel Polka 9 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1350
  },
  {
    "id": "pasta-187",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Karaorman Meyveli Pasta 12 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1800
  },
  {
    "id": "pasta-188",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Latte Mono 9 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1350
  },
  {
    "id": "pasta-189",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Limonlu Cheesecake Mono 12 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1800
  },
  {
    "id": "pasta-190",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Limonlu Haşhaşlı Mono 9 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1350
  },
  {
    "id": "pasta-191",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Lotus Cheesecake Mono 12 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1800
  },
  {
    "id": "pasta-192",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Lotus Cup 12 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1800
  },
  {
    "id": "pasta-193",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Lotus Dome 9 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1350
  },
  {
    "id": "pasta-194",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Mandalina Dome 9 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1350
  },
  {
    "id": "pasta-195",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Mocha Pasta 12 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1800
  },
  {
    "id": "pasta-196",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Mozaik Pasta 12 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1800
  },
  {
    "id": "pasta-197",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Muz Rüyası Mono 10 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1500
  },
  {
    "id": "pasta-198",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Muz Rüyası Pasta 12 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1800
  },
  {
    "id": "pasta-199",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Oreo Cheesecake Mono 12 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1800
  },
  {
    "id": "pasta-200",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Oreo Cup 12 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1800
  },
  {
    "id": "pasta-201",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Orman Meyveli Cheesecake Mono 12 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1800
  },
  {
    "id": "pasta-202",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Orman Meyveli Pasta 12 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1800
  },
  {
    "id": "pasta-203",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Portakallı Çikolatalı Pasta 12 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1800
  },
  {
    "id": "pasta-204",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Portakallı Kahveli Mono 9 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1350
  },
  {
    "id": "pasta-205",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake San Sebastian Cheesecake 12 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1800
  },
  {
    "id": "pasta-206",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Snickers Mono 10 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1500
  },
  {
    "id": "pasta-207",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Spoonful Cup 8 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1200
  },
  {
    "id": "pasta-208",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Sufle 16 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 2400
  },
  {
    "id": "pasta-209",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Süt Reçelli Mono 9 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1350
  },
  {
    "id": "pasta-210",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Tiramisu Cup 8 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1200
  },
  {
    "id": "pasta-211",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Vişneli Brownie Mono 20 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 3000
  },
  {
    "id": "pasta-212",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Vişneli Çikolatalı Cup 8 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1200
  },
  {
    "id": "pasta-213",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Vişneli Pasta Mono 10 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1500
  },
  {
    "id": "pasta-214",
    "categoryId": "pasta",
    "categoryLabel": "Pastalar",
    "badge": "PASTA",
    "name": "Gastro Cake Yaban Mersinli Mono 9 Dilim",
    "unit": "KUTU",
    "caseQty": 6,
    "price": 1350
  },
  {
    "id": "sivi-115",
    "categoryId": "sivi",
    "categoryLabel": "Sıvı Grubu",
    "badge": "SIVI",
    "name": "Larante Limonata Özütü",
    "unit": "2000 LT",
    "caseQty": 6,
    "price": 500
  },
  {
    "id": "sivi-116",
    "categoryId": "sivi",
    "categoryLabel": "Sıvı Grubu",
    "badge": "SIVI",
    "name": "Larante Portakal Suyu",
    "unit": "2000 LT",
    "caseQty": 6,
    "price": 400
  }
];

export function formatTRY(amount) {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0,
  }).format(amount);
}
