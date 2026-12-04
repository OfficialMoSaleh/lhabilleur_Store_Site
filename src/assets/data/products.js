// Living & Sofas
import productImg01 from "../images/double-sofa-01.png";
import productImg02 from "../images/double-sofa-02.png";
import productImg03 from "../images/double-sofa-03.png";
import productImg04 from "../images/single-sofa-01.jpg";
import productImg05 from "../images/single-sofa-02.jpg";
import productImg06 from "../images/single-sofa-03.jpg";
import productImg007 from "../images/single-sofa-04.png";

// Armchairs
import productImg07 from "../images/arm-chair-01.jpg";
import productImg08 from "../images/arm-chair-02.jpg";
import productImg09 from "../images/arm-chair-03.jpg";
import productImg10 from "../images/arm-chair-01.jpg";

// Dining, Coffee & Consoles (Tables)
import tableImg01 from "../images/table-coffee-01.jpg";
import tableImg02 from "../images/table-dining-01.jpg";
import tableImg03 from "../images/table-console-01.jpg";
import tableImg04 from "../images/table.jpg";

// Designer Architectural Lighting
import lightingImg01 from "../images/lighting-floor-01.jpg";
import lightingImg02 from "../images/lighting-table-01.jpg";
import lightingImg03 from "../images/lighting-pendant-01.jpg";

// Home Accents, Mirrors & Decor
import decorImg01 from "../images/decor-vases-01.jpg";
import decorImg02 from "../images/decor-mirror-01.jpg";
import decorImg03 from "../images/decor-cushions-01.jpg";

const products = [
  // ==================== SOFAS ====================
  {
    id: "01",
    productName: "Stone and Beam Westview Sofa",
    productNameAr: "كنبة ويستفيو من ستون آند بيم",
    imgUrl: productImg01,
    category: "sofa",
    material: "Belgian Linen",
    materialAr: "كتان بلجيكي",
    price: 395,
    shortDesc:
      "Handcrafted three-seater sofa wrapped in durable woven linen with kiln-dried solid hardwood frame.",
    shortDescAr:
      "كنبة بثلاثة مقاعد مصنوعة يدويًا، مكسوّة بكتان منسوج متين على هيكل من الخشب الصلب المجفف بالأفران.",
    description:
      "Designed for enduring comfort and quiet luxury, the Westview sofa pairs clean architectural lines with down-blend cushions. The kiln-dried European hardwood structure prevents warping, while the stain-resistant textural upholstery ensures family-friendly resilience.",
    descriptionAr:
      "صُممت كنبة ويستفيو لراحة تدوم وفخامة هادئة، فتجمع بين الخطوط المعمارية النظيفة ووسائد محشوة بمزيج الريش. يمنع هيكلها من الخشب الأوروبي الصلب المجفف بالأفران أي التواء، بينما يضمن تنجيدها المقاوم للبقع متانةً تناسب الحياة العائلية.",
    reviews: [
      {
        rating: 4.8,
        text: "The fabric quality and cushioning are extraordinary. Elevates our entire living room.",
        textAr: "جودة القماش والحشوة استثنائية. ارتقت بغرفة المعيشة بأكملها.",
      },
      {
        rating: 5.0,
        text: "Solid build, incredibly comfortable, and white-glove delivery was flawless.",
        textAr: "صناعة متينة وراحة لا تُضاهى، وكان التوصيل المؤمّن مثاليًا.",
      },
    ],
    avgRating: 4.9,
  },

  {
    id: "02",
    productName: "Rivet Bigelow Modern Lounge Couch",
    productNameAr: "أريكة بيغلو العصرية من ريفيت",
    imgUrl: productImg02,
    category: "sofa",
    material: "Textured Weave",
    materialAr: "نسيج محبوك بارز",
    price: 480,
    shortDesc:
      "Architectural low-profile couch with deep seating and brushed antique bronze cylindrical feet.",
    shortDescAr:
      "أريكة معمارية منخفضة بمقاعد عميقة وأرجل أسطوانية من البرونز العتيق المصقول.",
    description:
      "Inspired by Scandinavian mid-century proportions, the Bigelow couch offers extra-deep seating for effortless lounging. High-resilience memory foam core wrapped in feather fill guarantees shape retention year after year.",
    descriptionAr:
      "مستوحاة من نسب منتصف القرن الإسكندنافية، تمنحك أريكة بيغلو مقاعد بالغة العمق لاسترخاء بلا عناء. قلبها من إسفنج الذاكرة عالي المرونة مغلّف بحشوة الريش ليحافظ على شكله عامًا بعد عام.",
    reviews: [
      {
        rating: 4.7,
        text: "Incredibly deep and cozy, looks like an atelier custom commission.",
        textAr: "عميقة ودافئة بشكل مذهل، وتبدو كقطعة مصممة خصيصًا في الأتيليه.",
      },
    ],
    avgRating: 4.7,
  },

  {
    id: "03",
    productName: "Amazon Brand Curved Sectional",
    productNameAr: "كنبة زاوية منحنية من أمازون",
    imgUrl: productImg03,
    category: "sofa",
    material: "Bouclé",
    materialAr: "بوكليه",
    price: 540,
    shortDesc:
      "Sculptural curved three-piece sectional in warm oat performance textured bouclé.",
    shortDescAr:
      "كنبة زاوية نحتية منحنية من ثلاث قطع بقماش بوكليه عالي الأداء بلون الشوفان الدافئ.",
    description:
      "Organic silhouettes meet timeless elegance. The flowing contours create an inviting conversation circle in spacious living rooms, built over a reinforced FSC-certified pine foundation.",
    descriptionAr:
      "حين تلتقي الخطوط العضوية بالأناقة الخالدة. تخلق انحناءاتها الانسيابية دائرة حوار دافئة في غرف المعيشة الواسعة، وهي مشيدة على قاعدة معززة من خشب الصنوبر المعتمد من FSC.",
    reviews: [
      {
        rating: 4.9,
        text: "The curve gives our room an ultra-modern designer aesthetic.",
        textAr: "الانحناءة تمنح غرفتنا طابعًا تصميميًا عصريًا للغاية.",
      },
    ],
    avgRating: 4.8,
  },

  {
    id: "04",
    productName: "Fluffy Sheep Bouclé Daybed",
    productNameAr: "سرير نهاري بوكليه فلافي شيب",
    imgUrl: productImg04,
    category: "sofa",
    material: "Bouclé",
    materialAr: "بوكليه",
    price: 320,
    shortDesc:
      "Cloud-soft bouclé single sofa daybed featuring high-density dual cushioning and natural ash legs.",
    shortDescAr:
      "كنبة مفردة بوكليه ناعمة كالسحاب بوسائد مزدوجة عالية الكثافة وأرجل من خشب الدردار الطبيعي.",
    description:
      "A tactile haven tailored with plush ivory bouclé. Ideal for sunlit reading nooks, master bedrooms, or executive reception areas seeking relaxed refinement.",
    descriptionAr:
      "ملاذ ملموس منجّد بقماش بوكليه عاجي فاخر. مثالي لزوايا القراءة المشمسة وغرف النوم الرئيسية أو مناطق الاستقبال التنفيذية الباحثة عن رقي مريح.",
    reviews: [
      {
        rating: 4.8,
        text: "Softest texture ever. Perfect reading corner piece.",
        textAr: "أنعم ملمس على الإطلاق. قطعة مثالية لركن القراءة.",
      },
    ],
    avgRating: 4.8,
  },

  {
    id: "05",
    productName: "Faux Velvet Chaise Lounge",
    productNameAr: "شيزلونج مخملي فاخر",
    imgUrl: productImg05,
    category: "sofa",
    material: "Velvet",
    materialAr: "مخمل",
    price: 375,
    shortDesc:
      "Tailored velvet chaise with ergonomic reclining slope and hand-stitched French piping.",
    shortDescAr:
      "شيزلونج مخملي مفصّل بانحناءة استلقاء مريحة وحواف فرنسية مخيطة يدويًا.",
    description:
      "Rich jewel-toned velvet with a matte vintage luster. Designed for afternoons with a book, equipped with sinuous wire suspension and solid walnut base runners.",
    descriptionAr:
      "مخمل غني بألوان الأحجار الكريمة ولمعان عتيق مطفأ. صُمم لأمسيات القراءة، ومزود بنوابض متموجة وقوائم قاعدة من خشب الجوز الصلب.",
    reviews: [
      {
        rating: 4.6,
        text: "Luxurious velvet feel that doesn't crease or attract dust easily.",
        textAr: "ملمس مخملي فاخر لا يتجعد ولا يجذب الغبار بسهولة.",
      },
    ],
    avgRating: 4.6,
  },

  {
    id: "06",
    productName: "Nordic Minimalist Linen Sofa",
    productNameAr: "كنبة نورديك بسيطة من الكتان",
    imgUrl: productImg06,
    category: "sofa",
    material: "Belgian Linen",
    materialAr: "كتان بلجيكي",
    price: 410,
    shortDesc:
      "Straight-line Scandinavian silhouette with removable, washable natural Belgian linen slipcovers.",
    shortDescAr:
      "تصميم إسكندنافي بخطوط مستقيمة وأغطية من الكتان البلجيكي الطبيعي قابلة للنزع والغسل.",
    description:
      "Effortlessly breathable and timelessly relaxed. The removable linen slipcover softens with every wash, celebrating organic textures and mindful craftsmanship.",
    descriptionAr:
      "تهوية طبيعية وراحة خالدة. يزداد غطاء الكتان القابل للنزع نعومةً مع كل غسلة، احتفاءً بالخامات العضوية والحرفية المتأنية.",
    reviews: [
      {
        rating: 4.9,
        text: "Removable covers are a game-changer with kids and pets. Highly recommended.",
        textAr: "الأغطية القابلة للنزع غيّرت كل شيء مع الأطفال والحيوانات الأليفة. أنصح بها بشدة.",
      },
    ],
    avgRating: 4.9,
  },

  {
    id: "27",
    productName: "Modern Deep Arm Atelier Sofa",
    productNameAr: "كنبة الأتيليه العصرية بمساند عريضة",
    imgUrl: productImg007,
    category: "sofa",
    material: "Belgian Linen",
    materialAr: "كتان بلجيكي",
    price: 365,
    shortDesc:
      "Compact two-seater sofa with generous wide armrests that double as perch surfaces.",
    shortDescAr:
      "كنبة مدمجة بمقعدين ومساند ذراع عريضة تصلح أيضًا كسطح للجلوس.",
    description:
      "Proportioned for modern urban apartments without sacrificing comfort. Features reinforced corner blocks and pocket-coil internal seating springs.",
    descriptionAr:
      "بنسب تلائم الشقق الحضرية العصرية دون التضحية بالراحة. تتميز بزوايا داخلية معززة ونوابض جيبية في المقاعد.",
    reviews: [
      {
        rating: 4.7,
        text: "Clean, crisp design. Fits our living room perfectly.",
        textAr: "تصميم أنيق ومحدد، وتناسب غرفة معيشتنا تمامًا.",
      },
    ],
    avgRating: 4.7,
  },

  // ==================== CHAIRS & ARMCHAIRS ====================
  {
    id: "07",
    productName: "Sakarias Lounge Armchair",
    productNameAr: "كرسي ساكارياس للاسترخاء",
    imgUrl: productImg07,
    category: "chair",
    material: "Solid Ash Wood & Canvas",
    materialAr: "خشب الدردار الصلب وقماش الكانفاس",
    price: 185,
    shortDesc:
      "Generously proportioned lounge chair with high wrap-around back and solid ash wood legs.",
    shortDescAr:
      "كرسي استرخاء رحب بظهر مرتفع ملتف وأرجل من خشب الدردار الصلب.",
    description:
      "The Sakarias armchair envelops the body in supportive serenity. Designed for dining heads or fireside relaxing, featuring fire-retardant foam and removable cushion covers.",
    descriptionAr:
      "يحتضن كرسي ساكارياس الجسد بسكينة داعمة. صُمم لرأس مائدة الطعام أو للاسترخاء بجوار المدفأة، ويتميز بإسفنج مقاوم للحريق وأغطية وسائد قابلة للنزع.",
    reviews: [
      {
        rating: 4.8,
        text: "Super comfortable for hours of sitting, great lumbar support.",
        textAr: "مريح للغاية للجلوس ساعات طويلة، مع دعم ممتاز لأسفل الظهر.",
      },
    ],
    avgRating: 4.8,
  },

  {
    id: "08",
    productName: "Baltsar Sculptural Chair",
    productNameAr: "كرسي بالتسار النحتي",
    imgUrl: productImg08,
    category: "chair",
    material: "Textured Weave",
    materialAr: "نسيج محبوك بارز",
    price: 145,
    shortDesc:
      "Curved tub-style accent chair upholstered in textured weave fabric with black powder-coated swivel base.",
    shortDescAr:
      "كرسي جانبي منحني على شكل حوض، منجّد بقماش محبوك بارز على قاعدة دوارة مطلية باللون الأسود.",
    description:
      "Dynamic 360-degree silent swivel mechanism makes the Baltsar as versatile as it is striking. Perfect for creative studios, home libraries, and contemporary dining tables.",
    descriptionAr:
      "آلية دوران صامتة بزاوية 360 درجة تجعل بالتسار متعدد الاستخدامات بقدر ما هو لافت. مثالي للاستوديوهات الإبداعية والمكتبات المنزلية وموائد الطعام المعاصرة.",
    reviews: [
      {
        rating: 4.7,
        text: "The smooth swivel and rounded backrest make this my favorite desk chair.",
        textAr: "الدوران السلس والظهر المستدير جعلاه كرسي مكتبي المفضل.",
      },
    ],
    avgRating: 4.7,
  },

  {
    id: "09",
    productName: "Helmar Ash Wood Armchair",
    productNameAr: "كرسي هيلمار من خشب الدردار",
    imgUrl: productImg09,
    category: "chair",
    material: "Solid Ash Wood",
    materialAr: "خشب الدردار الصلب",
    price: 195,
    shortDesc:
      "Exposed solid European ash timber frame paired with thick canvas and foam-core cushions.",
    shortDescAr:
      "هيكل مكشوف من خشب الدردار الأوروبي الصلب مع وسائد سميكة من الكانفاس والإسفنج.",
    description:
      "Honoring honest joinery and architectural woodwork. The precision-milled ash frame reveals natural grain variations, hand-finished with organic matte wax.",
    descriptionAr:
      "تكريم للتعشيق الصادق وفن النجارة المعمارية. يكشف هيكل الدردار المشغول بدقة عن تموجات العروق الطبيعية، بلمسة نهائية يدوية من الشمع العضوي المطفأ.",
    reviews: [
      {
        rating: 5.0,
        text: "True Scandinavian masterpiece. Build quality is top-notch.",
        textAr: "تحفة إسكندنافية حقيقية. جودة التصنيع في أعلى مستوياتها.",
      },
    ],
    avgRating: 4.9,
  },

  {
    id: "10",
    productName: "Ekenäset Mid-Century Velvet Armchair",
    productNameAr: "كرسي إيكينيست المخملي من منتصف القرن",
    imgUrl: productImg10,
    category: "chair",
    material: "Velvet",
    materialAr: "مخمل",
    price: 210,
    shortDesc:
      "Iconic 1950s silhouette updated with heavy cotton velvet and tapered walnut-stained beech arms.",
    shortDescAr:
      "تصميم أيقوني من خمسينيات القرن الماضي بلمسة عصرية من المخمل القطني الكثيف ومساند من خشب الزان بلون الجوز.",
    description:
      "Vintage soul with modern resilience. Designed to be viewed and admired from all 360 degrees with refined back detailing.",
    descriptionAr:
      "روح عتيقة بمتانة عصرية. صُمم ليُشاهد ويُعجب به من جميع الزوايا، مع تفاصيل خلفية راقية.",
    reviews: [
      {
        rating: 4.8,
        text: "Classy vintage look. The wood arms have a silky smooth finish.",
        textAr: "مظهر كلاسيكي أنيق. مساند الخشب ذات ملمس حريري ناعم.",
      },
    ],
    avgRating: 4.8,
  },

  // ==================== TABLES & CONSOLES ====================
  {
    id: "11",
    productName: "Aura Fluted Marble Coffee Table",
    productNameAr: "طاولة قهوة أورا من الرخام المضلّع",
    imgUrl: tableImg01,
    category: "table",
    material: "Carrara Marble & Solid Oak",
    materialAr: "رخام كرارا وخشب البلوط الصلب",
    price: 340,
    shortDesc:
      "Round honed Carrara marble top sitting on an artisanal fluted solid natural oak pedestal base.",
    shortDescAr:
      "سطح دائري من رخام كرارا المصقول فوق قاعدة عمودية مضلّعة من خشب البلوط الطبيعي الصلب مشغولة يدويًا.",
    description:
      "A stunning centerpiece for refined living rooms. The natural grey veining of the honed marble contrasts warmly against vertical oak fluting, protected by an invisible matte sealant against spills.",
    descriptionAr:
      "قطعة مركزية مبهرة لغرف المعيشة الراقية. تتباين عروق الرخام الرمادية الطبيعية بدفء مع تضليعات البلوط الرأسية، ومحمية بطبقة عازلة مطفأة غير مرئية ضد الانسكاب.",
    reviews: [
      {
        rating: 5.0,
        text: "The marble top is heavy and genuine, and the fluted wood base is pure art.",
        textAr: "سطح الرخام ثقيل وأصلي، والقاعدة الخشبية المضلّعة فن خالص.",
      },
      {
        rating: 4.9,
        text: "Everyone who visits asks where we got this table. Spectacular quality!",
        textAr: "كل من يزورنا يسأل من أين اشترينا هذه الطاولة. جودة مذهلة!",
      },
    ],
    avgRating: 5.0,
  },

  {
    id: "12",
    productName: "København Solid Oak Dining Table",
    productNameAr: "طاولة طعام كوبنهاغن من البلوط الصلب",
    imgUrl: tableImg02,
    category: "table",
    material: "Solid White Oak",
    materialAr: "خشب البلوط الأبيض الصلب",
    price: 680,
    shortDesc:
      "Extendable 6 to 8-seater dining table crafted from sustainable Nordic white oak with soft rounded edges.",
    shortDescAr:
      "طاولة طعام قابلة للتمديد من 6 إلى 8 أشخاص، مصنوعة من البلوط الأبيض الإسكندنافي المستدام بحواف مستديرة ناعمة.",
    description:
      "Crafted for memorable family gatherings. Features softly rounded bullnose edges, heavy cylindrical legs, and a smooth buttery surface treated with non-toxic botanical oil.",
    descriptionAr:
      "صُنعت للتجمعات العائلية التي لا تُنسى. تتميز بحواف مستديرة ناعمة وأرجل أسطوانية متينة وسطح ناعم كالزبد معالج بزيت نباتي غير سام.",
    reviews: [
      {
        rating: 4.9,
        text: "Solid oak through and through. Incredible craftsmanship that will last generations.",
        textAr: "بلوط صلب بالكامل. حرفية مذهلة ستدوم لأجيال.",
      },
    ],
    avgRating: 4.9,
  },

  {
    id: "13",
    productName: "Søren Sculptural Walnut Console Table",
    productNameAr: "كونسول سورين النحتي من خشب الجوز",
    imgUrl: tableImg03,
    category: "table",
    material: "American Walnut & Travertine",
    materialAr: "خشب الجوز الأمريكي والترافرتين",
    price: 420,
    shortDesc:
      "Curved fluid American walnut console table featuring a rough-chiselled natural travertine top shelf.",
    shortDescAr:
      "كونسول انسيابي منحني من خشب الجوز الأمريكي برف علوي من حجر الترافرتين الطبيعي المنحوت يدويًا.",
    description:
      "A sculptural statement for entryways and living corridors. The organic sweeping walnut base defies gravity, crowned with an artisan-chiseled travertine stone surface.",
    descriptionAr:
      "قطعة نحتية لافتة للمداخل والممرات. تتحدى قاعدتها العضوية المنسابة من خشب الجوز الجاذبية، ويتوجها سطح من حجر الترافرتين المنحوت بأيدي الحرفيين.",
    reviews: [
      {
        rating: 4.9,
        text: "Breathtaking in person. Truly looks like a museum gallery installation.",
        textAr: "مذهلة على أرض الواقع. تبدو حقًا كقطعة في معرض متحفي.",
      },
    ],
    avgRating: 4.9,
  },

  {
    id: "14",
    productName: "Stockholm Round Bistro Table",
    productNameAr: "طاولة بيسترو ستوكهولم المستديرة",
    imgUrl: tableImg04,
    category: "table",
    material: "Solid White Oak",
    materialAr: "خشب البلوط الأبيض الصلب",
    price: 240,
    shortDesc:
      "Compact 36-inch round breakfast table with cast iron pedestal base and wire-brushed oak veneer.",
    shortDescAr:
      "طاولة إفطار دائرية مدمجة بقطر 36 بوصة بقاعدة من الحديد الزهر وقشرة بلوط مصقولة بالفرشاة.",
    description:
      "Ideal for morning coffee corners, compact dining alcoves, or creative studio meeting zones. The weighted base ensures rock-solid stability.",
    descriptionAr:
      "مثالية لأركان قهوة الصباح وزوايا الطعام الصغيرة أو مساحات الاجتماعات في الاستوديوهات الإبداعية. تضمن القاعدة الثقيلة ثباتًا تامًا.",
    reviews: [
      {
        rating: 4.7,
        text: "Sturdy, doesn't wobble at all, and looks charming with our bentwood chairs.",
        textAr: "متينة ولا تهتز إطلاقًا، وتبدو ساحرة مع كراسينا الخشبية المنحنية.",
      },
    ],
    avgRating: 4.7,
  },

  // ==================== DESIGNER LIGHTING ====================
  {
    id: "15",
    productName: "Vesper Brushed Brass Arc Floor Lamp",
    productNameAr: "مصباح أرضي فيسبر المقوّس من النحاس المصقول",
    imgUrl: lightingImg01,
    category: "lighting",
    material: "Brushed Brass",
    materialAr: "نحاس مصقول",
    price: 290,
    shortDesc:
      "Sweeping architectural brass arch with a delicate pleated paper conical shade and weighted brass base.",
    shortDescAr:
      "قوس معماري انسيابي من النحاس مع غطاء مخروطي رقيق من الورق المطوي وقاعدة نحاسية ثقيلة.",
    description:
      "Casts warm, diffused ambient luminescence across seating arrangements without taking up tabletop space. Equipped with a foot-switch dimmer and braided fabric cord.",
    descriptionAr:
      "يبث إضاءة محيطية دافئة ومنتشرة فوق مناطق الجلوس دون أن يشغل مساحة على الطاولات. مزود بمفتاح تعتيم بالقدم وسلك قماشي مجدول.",
    reviews: [
      {
        rating: 5.0,
        text: "Creates the most romantic, warm ambiance in our lounge. Absolute perfection.",
        textAr: "يخلق أجواءً دافئة ورومانسية في صالتنا. كمال مطلق.",
      },
    ],
    avgRating: 5.0,
  },

  {
    id: "16",
    productName: "Lumina Tactile Ceramic Mushroom Table Lamp",
    productNameAr: "مصباح طاولة لومينا الخزفي على شكل فطر",
    imgUrl: lightingImg02,
    category: "lighting",
    material: "Ceramic Stoneware",
    materialAr: "سيراميك حجري",
    price: 165,
    shortDesc:
      "Hand-thrown matte stoneware mushroom table lamp with integrated 2700K warm LED glow.",
    shortDescAr:
      "مصباح طاولة على شكل فطر من الخزف الحجري المطفأ المشكّل يدويًا بإضاءة LED دافئة مدمجة 2700 كلفن.",
    description:
      "Tactile, grounding, and atmospheric. The unglazed textured ceramic body radiates peaceful serenity on nightstands, bookshelves, and side consoles.",
    descriptionAr:
      "ملموس ومريح وغني بالأجواء. يشع جسمه الخزفي غير المزجج والبارز الملمس بسكينة هادئة على الطاولات الجانبية والرفوف والكونسولات.",
    reviews: [
      {
        rating: 4.9,
        text: "The textured ceramic is gorgeous and the warm light is so gentle on the eyes.",
        textAr: "الخزف البارز رائع، والضوء الدافئ لطيف جدًا على العين.",
      },
    ],
    avgRating: 4.9,
  },

  {
    id: "17",
    productName: "Solstice Frosted Glass Globe Chandelier",
    productNameAr: "ثريا سولستيس بكرات الزجاج المصنفر",
    imgUrl: lightingImg03,
    category: "lighting",
    material: "Brass & Opal Glass",
    materialAr: "نحاس وزجاج أوبال",
    price: 490,
    shortDesc:
      "Linear branching brass chandelier featuring 8 handblown frosted opal glass illumination spheres.",
    shortDescAr:
      "ثريا نحاسية متفرعة بخط مستقيم تضم 8 كرات إضاءة من زجاج الأوبال المصنفر المنفوخ يدويًا.",
    description:
      "An architectural ceiling centerpiece designed to suspend effortlessly over dining tables or kitchen islands. Fully dimmable with adjustable hanging drop rods.",
    descriptionAr:
      "قطعة سقف معمارية مركزية صُممت لتتدلى بانسيابية فوق موائد الطعام أو جزر المطبخ. قابلة للتعتيم بالكامل مع قضبان تعليق قابلة للضبط.",
    reviews: [
      {
        rating: 4.9,
        text: "Transformed our dining area completely. High-end gallery aesthetic.",
        textAr: "غيّرت منطقة الطعام لدينا بالكامل. طابع معارض فني راقٍ.",
      },
    ],
    avgRating: 4.9,
  },

  // ==================== HOME DECOR & ACCENTS ====================
  {
    id: "18",
    productName: "Kanso Stoneware Ceramic Vase Trio",
    productNameAr: "ثلاثية مزهريات كانسو الخزفية",
    imgUrl: decorImg01,
    category: "decor",
    material: "Ceramic Stoneware",
    materialAr: "سيراميك حجري",
    price: 115,
    shortDesc:
      "Artisanal set of three textured earthenware vases in natural sand, terracotta, and matte charcoal.",
    shortDescAr:
      "مجموعة حرفية من ثلاث مزهريات فخارية بارزة الملمس بألوان الرمل الطبيعي والتيراكوتا والفحمي المطفأ.",
    description:
      "Handcrafted by ceramic artisans using raw clays and tactile reactive glazes. Perfect styled together on a dining table or placed individually throughout your shelves.",
    descriptionAr:
      "مصنوعة يدويًا على أيدي حرفيي الخزف باستخدام طين خام وطلاءات تفاعلية ملموسة. مثالية مجتمعةً على مائدة الطعام أو موزعةً فرادى على رفوفك.",
    reviews: [
      {
        rating: 4.8,
        text: "Heavy, earthy, and gorgeous. Each piece has subtle unique artisan markings.",
        textAr: "ثقيلة وترابية ورائعة. لكل قطعة علامات حرفية فريدة ودقيقة.",
      },
    ],
    avgRating: 4.8,
  },

  {
    id: "19",
    productName: "Arcadia Asymmetrical Brass Wall Mirror",
    productNameAr: "مرآة أركاديا الجدارية غير المتماثلة بإطار نحاسي",
    imgUrl: decorImg02,
    category: "decor",
    material: "Brushed Brass",
    materialAr: "نحاس مصقول",
    price: 260,
    shortDesc:
      "Pond-inspired organic curved wall mirror with a slender 4mm hand-brushed antique brass rim.",
    shortDescAr:
      "مرآة جدارية عضوية منحنية مستوحاة من البرك، بإطار رفيع 4 مم من النحاس العتيق المصقول يدويًا.",
    description:
      "Brings natural light, depth, and organic movement into hallways and living areas. High-definition silvered glass with anti-shatter safety backing and multi-directional hangers.",
    descriptionAr:
      "تجلب الضوء الطبيعي والعمق والحركة العضوية إلى الممرات ومناطق المعيشة. زجاج فضي عالي الوضوح مع ظهر أمان مقاوم للكسر وعلاقات متعددة الاتجاهات.",
    reviews: [
      {
        rating: 5.0,
        text: "Looks like a liquid drop on the wall. Incredible reflection clarity and craftsmanship.",
        textAr: "تبدو كقطرة سائلة على الجدار. وضوح انعكاس وحرفية مذهلان.",
      },
    ],
    avgRating: 5.0,
  },

  {
    id: "20",
    productName: "Heirloom Bouclé & Heavy Linen Cushion Suite",
    productNameAr: "مجموعة وسائد هيرلوم من البوكليه والكتان الثقيل",
    imgUrl: decorImg03,
    category: "decor",
    material: "Bouclé & Linen",
    materialAr: "بوكليه وكتان",
    price: 85,
    shortDesc:
      "Set of luxury textured bouclé and washed Belgian linen accent pillows filled with premium down alternative.",
    shortDescAr:
      "مجموعة وسائد فاخرة من البوكليه البارز والكتان البلجيكي المغسول، محشوة ببديل ريش فاخر.",
    description:
      "Layering tactile warmth onto leather and fabric sofas. Hypoallergenic micro-cluster fiber fill ensures plush sink-in comfort with concealed brass zipper closures.",
    descriptionAr:
      "تضفي دفئًا ملموسًا على الكنب الجلدي والقماشي. تضمن حشوة الألياف الدقيقة المضادة للحساسية راحة غائرة مع سحابات نحاسية مخفية.",
    reviews: [
      {
        rating: 4.8,
        text: "Plump, premium feel and the texture pairing is so luxurious.",
        textAr: "ممتلئة وفاخرة الملمس، وتناسق الخامات فخم للغاية.",
      },
    ],
    avgRating: 4.8,
  },
];

export default products;
