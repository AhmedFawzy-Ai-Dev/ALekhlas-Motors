import type { AngleView, ColorOption, Motorcycle } from "@/types";

/**
 * Model catalog. Prices, monthly estimates, and spec values are INDICATIVE
 * placeholders (as in the approved reference design) — never fabricated as
 * confirmed figures. Each model is fully data-driven so the reusable viewer,
 * cards, calculator, and storytelling components work for any brand/model.
 */

// One photo per colour: a single canonical gallery image per colour. The showroom
// sells each bike as one studio shot per colour, so the dashboard uploads one photo
// per colour and the viewer switches the image by colour (no multi-angle tabs). The
// id stays "side" so previously wired side-profile photos keep resolving. Models with
// genuine multi-angle photography (e.g. Keeway Superlight) define their own angle list.
export const STD_ANGLES: AngleView[] = [
  { id: "side", label: { en: "Photo", ar: "صورة" } },
];

// Keeway Superlight ships with authentic detail photography, so it has its own angle
// list — each entry maps to a real studio shot registered in assetManifest.ts.
const KEEWAY_SL_ANGLES: AngleView[] = [
  { id: "side", label: { en: "Side Profile", ar: "جانبي" } },
  { id: "front", label: { en: "Front & Headlamp", ar: "الأمام والفانوس" } },
  { id: "tank", label: { en: "Fuel Tank", ar: "خزان الوقود" } },
  { id: "engine", label: { en: "Engine", ar: "المحرك" } },
  { id: "exhaust", label: { en: "Exhaust & Rear", ar: "العادم والخلفية" } },
  { id: "seat", label: { en: "Seat", ar: "المقعد" } },
  { id: "wheel", label: { en: "Front Wheel", ar: "العجلة الأمامية" } },
];

const C = {
  navy: { id: "navy", name: { en: "Midnight Navy Metallic", ar: "كحلي معدني" }, hex: "#071D49" },
  silver: { id: "silver", name: { en: "Sterling Silver", ar: "فضي" }, hex: "#DEE3ED", border: true },
  matteBlack: { id: "matte-black", name: { en: "Matte Black", ar: "أسود مطفي" }, hex: "#0B1C30" },
  glossBlack: { id: "gloss-black", name: { en: "Gloss Black", ar: "أسود لامع" }, hex: "#0B1C30" },
  brandBlue: { id: "brand-blue", name: { en: "Brand Blue", ar: "أزرق" }, hex: "#155691" },
  racingBlue: { id: "racing-blue", name: { en: "Racing Blue", ar: "أزرق سباق" }, hex: "#155691" },
  chromeSlate: { id: "chrome-slate", name: { en: "Chrome Slate", ar: "رمادي كروم" }, hex: "#5B6B82" },
  slateGrey: { id: "slate-grey", name: { en: "Slate Grey", ar: "رمادي" }, hex: "#5B6B82" },
  electricBlue: { id: "electric-blue", name: { en: "Electric Blue", ar: "أزرق كهربائي" }, hex: "#009FE3" },
  pearlWhite: { id: "pearl-white", name: { en: "Pearl White", ar: "أبيض لؤلؤي" }, hex: "#FFFFFF", border: true },
  skyBlue: { id: "sky-blue", name: { en: "Sky Blue", ar: "أزرق سماوي" }, hex: "#4EC3E8" },
  sunYellow: { id: "sun-yellow", name: { en: "Sun Yellow", ar: "أصفر" }, hex: "#F4D000" },
} satisfies Record<string, ColorOption>;

function engineGroup(displacement: string, cooling: string, transmission: string) {
  return {
    title: { en: "Engine & Performance", ar: "المحرك والأداء" },
    icon: "Cog",
    items: [
      { label: { en: "Displacement", ar: "سعة المحرك" }, value: { en: displacement, ar: displacement }, numeric: true, indicative: true },
      { label: { en: "Cooling System", ar: "نظام التبريد" }, value: { en: cooling, ar: cooling }, indicative: true },
      { label: { en: "Transmission", ar: "ناقل الحركة" }, value: { en: transmission, ar: transmission }, indicative: true },
    ],
  };
}

function chassisGroup(front: string, rear: string, lighting: string) {
  return {
    title: { en: "Chassis & Braking", ar: "الهيكل والفرامل" },
    icon: "Disc",
    items: [
      { label: { en: "Front Brake", ar: "الفرامل الأمامية" }, value: { en: front, ar: front }, indicative: true },
      { label: { en: "Rear Brake", ar: "الفرامل الخلفية" }, value: { en: rear, ar: rear }, indicative: true },
      { label: { en: "Lighting", ar: "الإضاءة" }, value: { en: lighting, ar: lighting }, indicative: true },
    ],
  };
}

function dimsGroup(tank: string, weight: string, cluster: string) {
  return {
    title: { en: "Dimensions & Capacity", ar: "الأبعاد والسعة" },
    icon: "Ruler",
    items: [
      { label: { en: "Fuel Tank", ar: "خزان الوقود" }, value: { en: tank, ar: tank }, numeric: true, indicative: true },
      { label: { en: "Curb Weight", ar: "الوزن" }, value: { en: weight, ar: weight }, numeric: true, indicative: true },
      { label: { en: "Instrument Cluster", ar: "عدادات القيادة" }, value: { en: cluster, ar: cluster }, indicative: true },
    ],
  };
}

const STORY_LIBRARY = {
  engine: (en: string, ar: string) => ({
    id: "engine",
    component: { en: "Engine", ar: "المحرك" },
    title: { en: "Responsive Power Delivery", ar: "استجابة فورية للقوة" },
    body: { en, ar },
    icon: "Cog",
  }),
  brakes: (en: string, ar: string) => ({
    id: "brakes",
    component: { en: "Braking", ar: "الفرامل" },
    title: { en: "Confident Stopping", ar: "توقف واثق" },
    body: { en, ar },
    icon: "Disc",
  }),
  lighting: (en: string, ar: string) => ({
    id: "lighting",
    component: { en: "Headlights", ar: "الإضاءة" },
    title: { en: "Full LED Signature", ar: "بصمة LED كاملة" },
    body: { en, ar },
    icon: "Lightbulb",
  }),
  dashboard: (en: string, ar: string) => ({
    id: "dashboard",
    component: { en: "Dashboard", ar: "لوحة العدادات" },
    title: { en: "Digital Instrumentation", ar: "عدادات رقمية" },
    body: { en, ar },
    icon: "Gauge",
  }),
  bodywork: (en: string, ar: string) => ({
    id: "bodywork",
    component: { en: "Bodywork", ar: "الهيكل الخارجي" },
    title: { en: "Aerodynamic Stance", ar: "تصميم انسيابي" },
    body: { en, ar },
    icon: "Wind",
  }),
};

const fullAvailability = [
  { branchId: "nasr-city", status: "in-stock" as const },
  { branchId: "giza", status: "in-stock" as const },
  { branchId: "alexandria", status: "limited" as const },
];

export const motorcycles: Motorcycle[] = [
  {
    slug: "haojiang-z250",
    brandId: "haojiang",
    name: "Haojiang Z250",
    category: "naked",
    engineCc: 250,
    engineLabel: { en: "Naked & Street", ar: "نيكد وستريت" },
    cashPriceEGP: 118500,
    monthlyEstimateEGP: 4250,
    status: "in-stock",
    featured: true,
    popularity: 95,
    releasedAt: "2026-09-01",
    tagline: {
      en: "A 250cc naked street machine tuned for Egyptian roads.",
      ar: "دراجة ستريت ٢٥٠ سي سي مهيّأة للطرق المصرية.",
    },
    colors: [C.navy, C.silver, C.matteBlack],
    angles: STD_ANGLES,
    hotspots: [
      { id: "led", x: 26, y: 34, icon: "Lightbulb", title: { en: "LED Headlamp", ar: "مصباح LED" }, detail: { en: "LED headlamp & daytime running light (Placeholder spec).", ar: "مصباح LED وإضاءة نهارية (مواصفة مبدئية)." } },
      { id: "engine", x: 48, y: 58, icon: "Cog", title: { en: "250cc Engine", ar: "محرك ٢٥٠" }, detail: { en: "250cc single-cylinder · 6-speed (Placeholder spec).", ar: "أسطوانة واحدة ٢٥٠ · ٦ سرعات (مواصفة مبدئية)." } },
      { id: "brake", x: 32, y: 72, icon: "Disc", title: { en: "Hydraulic Disc Brake", ar: "فرامل قرصية" }, detail: { en: "Hydraulic disc brake system (Placeholder spec).", ar: "نظام فرامل قرصية هيدروليكية (مواصفة مبدئية)." } },
    ],
    specGroups: [
      engineGroup("250cc (Placeholder)", "Liquid / Oil (Placeholder)", "6-Speed Manual"),
      chassisGroup("Hydraulic Disc", "Hydraulic Disc", "Full LED Headlamp"),
      dimsGroup("15 L (Placeholder)", "158 kg (Placeholder)", "Digital LCD"),
    ],
    story: [
      STORY_LIBRARY.engine("A 250cc single-cylinder tuned for torque-rich city and highway riding (indicative).", "أسطوانة واحدة ٢٥٠ مهيّأة لعزم غني في المدينة والطريق (استرشادي)."),
      STORY_LIBRARY.brakes("Hydraulic front & rear discs for progressive, controlled stopping (indicative).", "أقراص هيدروليكية أمامية وخلفية لتوقف تدريجي ومتحكّم (استرشادي)."),
      STORY_LIBRARY.lighting("A full-LED headlamp signature for clear night presence (indicative).", "بصمة إضاءة LED كاملة لوضوح ليلي (استرشادي)."),
      STORY_LIBRARY.dashboard("Digital LCD cluster with gear and trip readouts (indicative).", "عدادات LCD رقمية مع بيانات الغيار والرحلة (استرشادي)."),
    ],
    availability: fullAvailability,
  },
  {
    slug: "keeway-rkz",
    brandId: "keeway",
    name: "Keeway RKZ",
    category: "naked",
    engineCc: 200,
    engineLabel: { en: "Naked & Street", ar: "نيكد وستريت" },
    cashPriceEGP: 96000,
    monthlyEstimateEGP: 3450,
    status: "new-arrival",
    featured: true,
    popularity: 88,
    releasedAt: "2026-11-01",
    tagline: { en: "Agile streetfighter styling with everyday usability.", ar: "تصميم ستريت فايتر رشيق مع عملية يومية." },
    colors: [C.brandBlue, C.matteBlack],
    angles: STD_ANGLES,
    hotspots: [
      { id: "led", x: 27, y: 35, icon: "Lightbulb", title: { en: "LED Headlamp", ar: "مصباح LED" }, detail: { en: "Aggressive LED headlamp (Placeholder spec).", ar: "مصباح LED حاد التصميم (مواصفة مبدئية)." } },
      { id: "engine", x: 49, y: 59, icon: "Cog", title: { en: "200cc Engine", ar: "محرك ٢٠٠" }, detail: { en: "Single-cylinder · fuel injection (Placeholder spec).", ar: "أسطوانة واحدة · حقن وقود (مواصفة مبدئية)." } },
      { id: "cluster", x: 34, y: 33, icon: "Gauge", title: { en: "Digital Cluster", ar: "عدادات رقمية" }, detail: { en: "Negative-display LCD cluster (Placeholder spec).", ar: "شاشة LCD عكسية (مواصفة مبدئية)." } },
    ],
    specGroups: [
      engineGroup("200cc (Placeholder)", "Oil-Cooled (Placeholder)", "5-Speed Manual"),
      chassisGroup("Hydraulic Disc", "Hydraulic Disc", "Full LED Headlamp"),
      dimsGroup("12 L (Placeholder)", "140 kg (Placeholder)", "Digital LCD"),
    ],
    story: [
      STORY_LIBRARY.engine("A fuel-injected single tuned for responsive city acceleration (indicative).", "محرك أحادي بحقن وقود لاستجابة سريعة بالمدينة (استرشادي)."),
      STORY_LIBRARY.bodywork("Streetfighter bodywork with a compact, agile stance (indicative).", "هيكل ستريت فايتر بوضعية مدمجة ورشيقة (استرشادي)."),
      STORY_LIBRARY.lighting("LED lighting front to rear for a modern signature (indicative).", "إضاءة LED من الأمام للخلف لبصمة عصرية (استرشادي)."),
      STORY_LIBRARY.dashboard("Negative-display digital cluster for daytime clarity (indicative).", "شاشة رقمية عكسية لوضوح نهاري (استرشادي)."),
    ],
    availability: [
      { branchId: "nasr-city", status: "in-stock" },
      { branchId: "giza", status: "new-arrival" },
      { branchId: "alexandria", status: "limited" },
    ],
  },
  {
    slug: "keeway-rkv",
    brandId: "keeway",
    name: "Keeway RKV",
    category: "naked",
    engineCc: 200,
    engineLabel: { en: "Naked & Street", ar: "نيكد وستريت" },
    cashPriceEGP: 92500,
    monthlyEstimateEGP: 3320,
    status: "in-stock",
    popularity: 80,
    releasedAt: "2026-11-15",
    tagline: { en: "The latest RKV arrival — balanced commuter performance.", ar: "أحدث وصول من RKV — أداء متوازن للتنقّل." },
    colors: [C.brandBlue, C.matteBlack],
    angles: STD_ANGLES,
    hotspots: [
      { id: "led", x: 27, y: 35, icon: "Lightbulb", title: { en: "LED Headlamp", ar: "مصباح LED" }, detail: { en: "Twin-pod LED headlamp (Placeholder spec).", ar: "مصباح LED مزدوج (مواصفة مبدئية)." } },
      { id: "engine", x: 49, y: 59, icon: "Cog", title: { en: "200cc Engine", ar: "محرك ٢٠٠" }, detail: { en: "Balanced single-cylinder (Placeholder spec).", ar: "أسطوانة واحدة متوازنة (مواصفة مبدئية)." } },
    ],
    specGroups: [
      engineGroup("200cc (Placeholder)", "Oil-Cooled (Placeholder)", "5-Speed Manual"),
      chassisGroup("Hydraulic Disc", "Hydraulic Disc", "LED Headlamp"),
      dimsGroup("12 L (Placeholder)", "138 kg (Placeholder)", "Digital LCD"),
    ],
    story: [
      STORY_LIBRARY.engine("A balanced 200cc single for comfortable daily commuting (indicative).", "محرك ٢٠٠ متوازن لتنقّل يومي مريح (استرشادي)."),
      STORY_LIBRARY.brakes("Front and rear discs for predictable braking feel (indicative).", "أقراص أمامية وخلفية لإحساس فرملة متوقّع (استرشادي)."),
      STORY_LIBRARY.dashboard("Clear digital instrumentation for the commute (indicative).", "عدادات رقمية واضحة للتنقّل (استرشادي)."),
    ],
    availability: fullAvailability,
  },
  {
    slug: "keeway-superlight",
    brandId: "keeway",
    name: "Keeway Superlight",
    category: "cruiser",
    engineCc: 150,
    engineLabel: { en: "Cruiser", ar: "كروزر" },
    cashPriceEGP: 109000,
    monthlyEstimateEGP: 3900,
    status: "in-stock",
    featured: true,
    popularity: 72,
    releasedAt: "2026-08-10",
    tagline: { en: "Classic cruiser stance with a relaxed highway posture.", ar: "طابع كروزر كلاسيكي بوضعية مريحة للطريق." },
    colors: [C.glossBlack, C.chromeSlate],
    angles: KEEWAY_SL_ANGLES,
    hotspots: [
      { id: "engine", x: 52, y: 62, icon: "Cog", title: { en: "Air-Cooled Single", ar: "محرك مبرّد بالهواء" }, detail: { en: "Chrome-accented air-cooled engine with the Keeway casing.", ar: "محرك مبرّد بالهواء بلمسات كروم وغطاء Keeway." } },
      { id: "exhaust", x: 24, y: 70, icon: "Wind", title: { en: "Dual Exhaust", ar: "عادم مزدوج" }, detail: { en: "Twin matte-black cruiser exhaust pipes.", ar: "عادمان أسود مطفي بطابع كروزر." } },
    ],
    specGroups: [
      engineGroup("150cc (Placeholder)", "Air-Cooled (Placeholder)", "5-Speed Manual"),
      chassisGroup("Hydraulic Disc", "Drum (Placeholder)", "Halogen / LED (Placeholder)"),
      dimsGroup("15 L (Placeholder)", "150 kg (Placeholder)", "Analog + LCD"),
    ],
    story: [
      STORY_LIBRARY.engine("An air-cooled cruiser engine tuned for low-end ease (indicative).", "محرك كروزر مبرّد بالهواء لسهولة في العزم المنخفض (استرشادي)."),
      STORY_LIBRARY.bodywork("Long, low cruiser bodywork with chromed accents (indicative).", "هيكل كروزر طويل ومنخفض بلمسات كروم (استرشادي)."),
      STORY_LIBRARY.brakes("Front disc with a classic rear setup (indicative).", "قرص أمامي مع إعداد خلفي كلاسيكي (استرشادي)."),
    ],
    availability: [
      { branchId: "nasr-city", status: "in-stock" },
      { branchId: "giza", status: "in-stock" },
      { branchId: "alexandria", status: "in-stock" },
    ],
  },
  {
    slug: "benelli-supersport",
    brandId: "benelli",
    name: "Benelli SuperSport",
    category: "sport",
    engineCc: 300,
    engineLabel: { en: "Sport", ar: "رياضية" },
    cashPriceEGP: 168000,
    monthlyEstimateEGP: 6050,
    status: "limited",
    featured: true,
    popularity: 90,
    releasedAt: "2026-10-05",
    tagline: { en: "Full-fairing sport styling with a track-inspired silhouette.", ar: "تصميم رياضي كامل الهيكل مستوحى من الحلبة." },
    colors: [C.racingBlue, C.pearlWhite],
    angles: STD_ANGLES,
    hotspots: [
      { id: "led", x: 25, y: 33, icon: "Lightbulb", title: { en: "Twin LED", ar: "LED مزدوج" }, detail: { en: "Twin projector LED headlamps (Placeholder spec).", ar: "مصابيح LED بروجكتور مزدوجة (مواصفة مبدئية)." } },
      { id: "engine", x: 48, y: 60, icon: "Cog", title: { en: "Sport Engine", ar: "محرك رياضي" }, detail: { en: "Performance-tuned engine (Placeholder spec).", ar: "محرك مهيّأ للأداء (مواصفة مبدئية)." } },
      { id: "brake", x: 30, y: 73, icon: "Disc", title: { en: "Twin Disc", ar: "قرص مزدوج" }, detail: { en: "Front twin-disc braking (Placeholder spec).", ar: "فرملة أمامية بقرص مزدوج (مواصفة مبدئية)." } },
      { id: "body", x: 60, y: 46, icon: "Wind", title: { en: "Aero Fairing", ar: "هيكل انسيابي" }, detail: { en: "Full aerodynamic fairing (Placeholder spec).", ar: "هيكل انسيابي كامل (مواصفة مبدئية)." } },
    ],
    specGroups: [
      engineGroup("300cc (Placeholder)", "Liquid-Cooled (Placeholder)", "6-Speed Manual"),
      chassisGroup("Twin Hydraulic Disc", "Hydraulic Disc", "Twin LED Projector"),
      dimsGroup("16 L (Placeholder)", "182 kg (Placeholder)", "Full TFT (Placeholder)"),
    ],
    story: [
      STORY_LIBRARY.engine("A liquid-cooled sport engine tuned for spirited riding (indicative).", "محرك رياضي مبرّد بالسائل لقيادة حماسية (استرشادي)."),
      STORY_LIBRARY.brakes("Front twin-disc braking for sport-level control (indicative).", "فرملة أمامية بقرص مزدوج لتحكّم رياضي (استرشادي)."),
      STORY_LIBRARY.bodywork("Full aerodynamic fairing with a track silhouette (indicative).", "هيكل انسيابي كامل بطابع حلبة (استرشادي)."),
      STORY_LIBRARY.dashboard("Full TFT display with ride data (indicative).", "شاشة TFT كاملة ببيانات القيادة (استرشادي)."),
    ],
    availability: [
      { branchId: "nasr-city", status: "limited" },
      { branchId: "giza", status: "limited" },
      { branchId: "alexandria", status: "sold-out" },
    ],
  },
  {
    slug: "dayun-apollo-200i",
    brandId: "dayun",
    name: "Dayun Apollo 200i",
    category: "scooter",
    engineCc: 200,
    engineLabel: { en: "Maxi-Scooter", ar: "ماكسي سكوتر" },
    cashPriceEGP: 88500,
    monthlyEstimateEGP: 3180,
    status: "in-stock",
    featured: true,
    popularity: 68,
    releasedAt: "2026-07-20",
    tagline: { en: "Fuel-injected 200i maxi-scooter with touring stance and interactive 3D.", ar: "ماكسي سكوتر ٢٠٠i بحقن وقود، طابع تورينج وعرض 3D تفاعلي." },
    colors: [C.matteBlack],
    angles: STD_ANGLES,
    hotspots: [
      { id: "engine", x: 52, y: 62, icon: "Cog", title: { en: "200i Engine", ar: "محرك ٢٠٠i" }, detail: { en: "Fuel-injected 200cc automatic (CVT) (Placeholder spec).", ar: "محرك ٢٠٠ بحقن وقود أوتوماتيك (CVT) (مواصفة مبدئية)." } },
      { id: "cluster", x: 60, y: 30, icon: "Gauge", title: { en: "Digital Cluster", ar: "عدادات رقمية" }, detail: { en: "Digital instrument cluster (Placeholder spec).", ar: "عدادات رقمية (مواصفة مبدئية)." } },
    ],
    specGroups: [
      engineGroup("200cc (Placeholder)", "Oil-Cooled (Placeholder)", "CVT Automatic"),
      chassisGroup("Hydraulic Disc", "Hydraulic Disc", "LED Headlamp"),
      dimsGroup("12 L (Placeholder)", "150 kg (Placeholder)", "Digital LCD"),
    ],
    story: [
      STORY_LIBRARY.engine("A fuel-injected 200cc automatic maxi-scooter engine focused on efficiency (indicative).", "محرك ماكسي سكوتر ٢٠٠ بحقن وقود أوتوماتيك يركّز على الكفاءة (استرشادي)."),
      STORY_LIBRARY.dashboard("Digital cluster with clear commuter readouts (indicative).", "عدادات رقمية بقراءات واضحة للتنقّل (استرشادي)."),
      STORY_LIBRARY.brakes("Front and rear discs for everyday confidence (indicative).", "أقراص أمامية وخلفية لثقة يومية (استرشادي)."),
    ],
    availability: fullAvailability,
  },
  {
    slug: "dayun-dmax-pro-200",
    brandId: "dayun",
    name: "Dayun D-MAX PRO 200",
    category: "scooter",
    engineCc: 200,
    engineLabel: { en: "Maxi-Scooter", ar: "ماكسي سكوتر" },
    cashPriceEGP: 96500,
    monthlyEstimateEGP: 3450,
    status: "in-stock",
    featured: false,
    popularity: 72,
    releasedAt: "2026-11-01",
    tagline: { en: "Matte-black 200cc maxi-scooter with touring stance and interactive 3D.", ar: "ماكسي سكوتر ٢٠٠ سي سي أسود مطفي بطابع تورينج وعرض 3D تفاعلي." },
    colors: [C.matteBlack],
    angles: STD_ANGLES,
    hotspots: [
      { id: "engine", x: 52, y: 62, icon: "Cog", title: { en: "200cc Engine", ar: "محرك ٢٠٠ سي سي" }, detail: { en: "200cc automatic (CVT) powertrain (Placeholder spec).", ar: "محرك ٢٠٠ أوتوماتيك (CVT) (مواصفة مبدئية)." } },
      { id: "cluster", x: 60, y: 30, icon: "Gauge", title: { en: "Digital Cluster", ar: "عدادات رقمية" }, detail: { en: "Full digital instrument cluster (Placeholder spec).", ar: "عدادات رقمية كاملة (مواصفة مبدئية)." } },
    ],
    specGroups: [
      engineGroup("200cc (Placeholder)", "Oil-Cooled (Placeholder)", "CVT Automatic"),
      chassisGroup("Hydraulic Disc", "Hydraulic Disc", "Full LED"),
      dimsGroup("12 L (Placeholder)", "160 kg (Placeholder)", "Full Digital LCD"),
    ],
    story: [
      STORY_LIBRARY.engine("A 200cc automatic maxi-scooter engine tuned for relaxed touring (indicative).", "محرك ماكسي سكوتر ٢٠٠ أوتوماتيك مضبوط لتورينج مريح (استرشادي)."),
      STORY_LIBRARY.dashboard("Full digital cluster with clear touring readouts (indicative).", "عدادات رقمية كاملة بقراءات واضحة للتورينج (استرشادي)."),
      STORY_LIBRARY.brakes("Front and rear hydraulic discs for confident stopping (indicative).", "أقراص هيدروليك أمامية وخلفية لإيقاف واثق (استرشادي)."),
    ],
    availability: fullAvailability,
  },
  {
    slug: "keeway-now-50",
    brandId: "keeway",
    name: "Keeway Now 50",
    category: "scooter",
    engineCc: 50,
    engineLabel: { en: "Retro Scooter", ar: "سكوتر ريترو" },
    cashPriceEGP: 52000,
    monthlyEstimateEGP: 1860,
    status: "in-stock",
    featured: false,
    popularity: 64,
    releasedAt: "2026-11-05",
    tagline: { en: "Sun-yellow retro 50cc scooter with city styling and interactive 3D.", ar: "سكوتر ريترو ٥٠ سي سي أصفر بتصميم مدني وعرض 3D تفاعلي." },
    colors: [C.sunYellow],
    angles: STD_ANGLES,
    hotspots: [
      { id: "engine", x: 54, y: 66, icon: "Cog", title: { en: "50cc Engine", ar: "محرك ٥٠ سي سي" }, detail: { en: "50cc automatic (CVT) powertrain (Placeholder spec).", ar: "محرك ٥٠ أوتوماتيك (CVT) (مواصفة مبدئية)." } },
      { id: "cluster", x: 44, y: 32, icon: "Gauge", title: { en: "Round Cluster", ar: "عداد دائري" }, detail: { en: "Retro round instrument cluster (Placeholder spec).", ar: "عداد دائري ريترو (مواصفة مبدئية)." } },
    ],
    specGroups: [
      engineGroup("50cc (Placeholder)", "Air-Cooled (Placeholder)", "CVT Automatic"),
      chassisGroup("Hydraulic Disc", "Drum", "Headlamp"),
      dimsGroup("5 L (Placeholder)", "95 kg (Placeholder)", "Analog + LCD"),
    ],
    story: [
      STORY_LIBRARY.engine("A 50cc automatic engine tuned for easy city commuting (indicative).", "محرك ٥٠ أوتوماتيك مضبوط للتنقّل السهل في المدينة (استرشادي)."),
      STORY_LIBRARY.bodywork("Retro scooter bodywork with a sun-yellow finish (indicative).", "هيكل سكوتر ريترو بلون أصفر (استرشادي)."),
      STORY_LIBRARY.brakes("Front disc and rear drum for everyday confidence (indicative).", "قرص أمامي وطنبور خلفي لثقة يومية (استرشادي)."),
    ],
    availability: fullAvailability,
  },
  {
    slug: "keeway-xdv",
    brandId: "keeway",
    name: "Keeway XDV",
    category: "scooter",
    engineCc: 150,
    engineLabel: { en: "Adventure Scooter", ar: "سكوتر أدفنشر" },
    cashPriceEGP: 118000,
    monthlyEstimateEGP: 4230,
    status: "in-stock",
    featured: false,
    popularity: 70,
    releasedAt: "2026-11-10",
    tagline: { en: "Rugged adventure maxi-scooter with touring windscreen and interactive 3D.", ar: "ماكسي سكوتر أدفنشر صلب بحاجب رياح تورينج وعرض 3D تفاعلي." },
    colors: [C.matteBlack],
    angles: STD_ANGLES,
    hotspots: [
      { id: "engine", x: 50, y: 64, icon: "Cog", title: { en: "Engine", ar: "المحرك" }, detail: { en: "Automatic (CVT) powertrain — displacement to be confirmed (Placeholder spec).", ar: "محرك أوتوماتيك (CVT) — السعة للتأكيد (مواصفة مبدئية)." } },
      { id: "cluster", x: 60, y: 30, icon: "Gauge", title: { en: "Digital Cluster", ar: "عدادات رقمية" }, detail: { en: "Full digital instrument cluster (Placeholder spec).", ar: "عدادات رقمية كاملة (مواصفة مبدئية)." } },
    ],
    specGroups: [
      engineGroup("150cc (Placeholder — confirm)", "Oil-Cooled (Placeholder)", "CVT Automatic"),
      chassisGroup("Hydraulic Disc", "Hydraulic Disc", "Full LED"),
      dimsGroup("9 L (Placeholder)", "150 kg (Placeholder)", "Full Digital LCD"),
    ],
    story: [
      STORY_LIBRARY.engine("An automatic adventure-scooter engine tuned for versatile riding (indicative).", "محرك سكوتر أدفنشر أوتوماتيك مضبوط لقيادة متنوعة (استرشادي)."),
      STORY_LIBRARY.bodywork("Rugged adventure bodywork with a touring windscreen (indicative).", "هيكل أدفنشر صلب بحاجب رياح تورينج (استرشادي)."),
      STORY_LIBRARY.brakes("Front and rear discs for confident stopping (indicative).", "أقراص أمامية وخلفية لإيقاف واثق (استرشادي)."),
    ],
    availability: fullAvailability,
  },
  {
    slug: "dayun-xroad-200i",
    brandId: "dayun",
    name: "Dayun X-Road 200i",
    category: "scooter",
    engineCc: 200,
    engineLabel: { en: "Adventure Scooter", ar: "سكوتر أدفنشر" },
    cashPriceEGP: 99000,
    monthlyEstimateEGP: 3540,
    status: "in-stock",
    featured: false,
    popularity: 71,
    releasedAt: "2026-11-15",
    tagline: { en: "Rugged 200i adventure maxi-scooter with knobby tyres and interactive 3D.", ar: "ماكسي سكوتر أدفنشر ٢٠٠i صلب بإطارات وَعرة وعرض 3D تفاعلي." },
    colors: [C.matteBlack],
    angles: STD_ANGLES,
    hotspots: [
      { id: "engine", x: 52, y: 64, icon: "Cog", title: { en: "200i Engine", ar: "محرك ٢٠٠i" }, detail: { en: "Fuel-injected 200cc automatic (CVT) (Placeholder spec).", ar: "محرك ٢٠٠ بحقن وقود أوتوماتيك (CVT) (مواصفة مبدئية)." } },
      { id: "cluster", x: 58, y: 30, icon: "Gauge", title: { en: "Digital Cluster", ar: "عدادات رقمية" }, detail: { en: "Full digital instrument cluster (Placeholder spec).", ar: "عدادات رقمية كاملة (مواصفة مبدئية)." } },
    ],
    specGroups: [
      engineGroup("200cc (Placeholder)", "Oil-Cooled (Placeholder)", "CVT Automatic"),
      chassisGroup("Hydraulic Disc", "Hydraulic Disc", "Full LED"),
      dimsGroup("9 L (Placeholder)", "155 kg (Placeholder)", "Full Digital LCD"),
    ],
    story: [
      STORY_LIBRARY.engine("A fuel-injected 200cc automatic adventure-scooter engine (indicative).", "محرك سكوتر أدفنشر ٢٠٠ بحقن وقود أوتوماتيك (استرشادي)."),
      STORY_LIBRARY.bodywork("Rugged adventure bodywork with knobby tyres and hand guards (indicative).", "هيكل أدفنشر صلب بإطارات وَعرة وواقيات يد (استرشادي)."),
      STORY_LIBRARY.brakes("Front and rear hydraulic discs for confident stopping (indicative).", "أقراص هيدروليك أمامية وخلفية لإيقاف واثق (استرشادي)."),
    ],
    availability: fullAvailability,
  },
  {
    slug: "ktr-300",
    brandId: "ktr",
    name: "KTR 300",
    category: "sport",
    engineCc: 300,
    engineLabel: { en: "Sport Touring", ar: "سبورت تورينج" },
    cashPriceEGP: 142000,
    monthlyEstimateEGP: 5100,
    status: "new-arrival",
    featured: true,
    popularity: 76,
    releasedAt: "2026-11-20",
    tagline: { en: "Sport-touring versatility with a 300cc powerplant.", ar: "تنوّع سبورت تورينج بمحرك ٣٠٠ سي سي." },
    colors: [C.pearlWhite, C.navy],
    angles: STD_ANGLES,
    hotspots: [
      { id: "led", x: 26, y: 34, icon: "Lightbulb", title: { en: "LED Cluster Lamp", ar: "مصباح LED" }, detail: { en: "LED headlamp cluster (Placeholder spec).", ar: "مجموعة مصابيح LED (مواصفة مبدئية)." } },
      { id: "engine", x: 48, y: 59, icon: "Cog", title: { en: "300cc Engine", ar: "محرك ٣٠٠" }, detail: { en: "Sport-touring 300cc (Placeholder spec).", ar: "محرك ٣٠٠ سبورت تورينج (مواصفة مبدئية)." } },
      { id: "brake", x: 31, y: 72, icon: "Disc", title: { en: "Disc Brakes", ar: "فرامل قرصية" }, detail: { en: "Front & rear disc brakes (Placeholder spec).", ar: "فرامل قرصية أمامية وخلفية (مواصفة مبدئية)." } },
    ],
    specGroups: [
      engineGroup("300cc (Placeholder)", "Liquid-Cooled (Placeholder)", "6-Speed Manual"),
      chassisGroup("Hydraulic Disc", "Hydraulic Disc", "Full LED"),
      dimsGroup("18 L (Placeholder)", "175 kg (Placeholder)", "Digital TFT (Placeholder)"),
    ],
    story: [
      STORY_LIBRARY.engine("A 300cc engine balanced for touring range and sport feel (indicative).", "محرك ٣٠٠ متوازن لمدى سياحي وإحساس رياضي (استرشادي)."),
      STORY_LIBRARY.bodywork("Sport-touring bodywork with wind protection (indicative).", "هيكل سبورت تورينج بحماية من الرياح (استرشادي)."),
      STORY_LIBRARY.lighting("Full LED lighting for long rides (indicative).", "إضاءة LED كاملة للرحلات الطويلة (استرشادي)."),
      STORY_LIBRARY.dashboard("Digital TFT cluster with trip data (indicative).", "شاشة TFT رقمية ببيانات الرحلة (استرشادي)."),
    ],
    availability: fullAvailability,
  },
  {
    slug: "morbidelli-nz250",
    brandId: "morbidelli",
    name: "Morbidelli NZ250",
    category: "naked",
    engineCc: 250,
    engineLabel: { en: "Naked & Street", ar: "نيكد وستريت" },
    cashPriceEGP: 139000,
    monthlyEstimateEGP: 4990,
    status: "new-arrival",
    featured: true,
    popularity: 84,
    releasedAt: "2026-12-24",
    tagline: {
      en: "Italian-styled 250 naked built for confident urban riding.",
      ar: "ناكد ٢٥٠ بتصميم إيطالي لقيادة واثقة في المدينة.",
    },
    colors: [C.skyBlue, C.matteBlack],
    angles: STD_ANGLES,
    hotspots: [
      { id: "led", x: 26, y: 33, icon: "Lightbulb", title: { en: "Full LED Lighting", ar: "إضاءة LED كاملة" }, detail: { en: "Full-LED headlamp signature (Placeholder spec).", ar: "بصمة إضاءة LED كاملة (مواصفة مبدئية)." } },
      { id: "engine", x: 48, y: 59, icon: "Cog", title: { en: "249cc DOHC Single", ar: "محرك ٢٤٩ DOHC" }, detail: { en: "249cc single-cylinder DOHC, fuel injection (Placeholder spec).", ar: "أسطوانة واحدة ٢٤٩ DOHC بحقن وقود (مواصفة مبدئية)." } },
      { id: "fork", x: 30, y: 70, icon: "Disc", title: { en: "Inverted Fork & ABS", ar: "شوكة مقلوبة و ABS" }, detail: { en: "Inverted front fork with front disc ABS (Placeholder spec).", ar: "شوكة أمامية مقلوبة مع فرامل قرصية ABS (مواصفة مبدئية)." } },
      { id: "cluster", x: 34, y: 33, icon: "Gauge", title: { en: "Digital Cluster", ar: "عدادات رقمية" }, detail: { en: "Full digital LCD cluster (Placeholder spec).", ar: "عدادات LCD رقمية كاملة (مواصفة مبدئية)." } },
    ],
    specGroups: [
      engineGroup("249cc DOHC (Placeholder)", "Liquid-Cooled (Placeholder)", "6-Speed Manual"),
      chassisGroup("Hydraulic Disc + ABS", "Hydraulic Disc", "Full LED"),
      dimsGroup("13 L (Placeholder)", "138 kg (Placeholder)", "Full Digital LCD"),
    ],
    story: [
      STORY_LIBRARY.engine("A 249cc DOHC single with fuel injection tuned for lively urban response (indicative).", "محرك ٢٤٩ DOHC أحادي بحقن وقود لاستجابة حيوية في المدينة (استرشادي)."),
      STORY_LIBRARY.bodywork("Italian-inspired naked bodywork with an aggressive, compact stance (indicative).", "هيكل ناكد مستوحى من التصميم الإيطالي بوضعية حادة ومدمجة (استرشادي)."),
      STORY_LIBRARY.brakes("Inverted front fork with disc ABS for confident city braking (indicative).", "شوكة أمامية مقلوبة مع فرامل قرصية ABS لفرملة واثقة في المدينة (استرشادي)."),
      STORY_LIBRARY.lighting("A full-LED lighting signature front to rear (indicative).", "بصمة إضاءة LED كاملة من الأمام للخلف (استرشادي)."),
    ],
    availability: [
      { branchId: "nasr-city", status: "new-arrival" },
      { branchId: "giza", status: "in-stock" },
      { branchId: "alexandria", status: "limited" },
    ],
  },
];

export function getMotorcycle(slug: string): Motorcycle | undefined {
  return motorcycles.find((m) => m.slug === slug);
}

export function featuredMotorcycles(): Motorcycle[] {
  return motorcycles.filter((m) => m.featured);
}

export function relatedMotorcycles(slug: string, limit = 3): Motorcycle[] {
  const current = getMotorcycle(slug);
  if (!current) return motorcycles.slice(0, limit);
  const sameCat = motorcycles.filter((m) => m.slug !== slug && m.category === current.category);
  const others = motorcycles.filter((m) => m.slug !== slug && m.category !== current.category);
  return [...sameCat, ...others].slice(0, limit);
}
