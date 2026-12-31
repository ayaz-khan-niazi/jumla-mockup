/* ==========================================================================
   Jumla — shared core (core.js)
   One file, no dependencies. Loaded by every page BEFORE the page script.

   Globals exposed:
     DB        persisted demo database (localStorage). Mutate, then DB.save().
     I18n      t(key, vars) · L({en,ar}) · add({en:{},ar:{}}) · lang · setLang()
     Auth      user() · login() · loginAs() · logout() · require(role) · registerCustomer() · applyVendor()
     Catalog   visible() · byId() · sellerType() · cat() · stockLabel()
     Pricing   unit(product, qty) · round()
     Cart      lines() · add(productId, packs) · setQty() · remove() · clear() · count() · detail() · totals()
     Orders    place() · byId() · forCustomer() · forSeller() · setStatus() · next() · earnings() · STATUSES
               accept() · reject() · acceptState() · cancelReason() · sweep() · fastForward()   (vendor acceptance)
               canReturn() · requestReturn() · decideReturn()                                  (returns)
     Notify    push(to, type, orderId) · list(to) · unread(to) · markRead(to) · text(n) · me()
     Support   open({subject,message,orderId}) · list() · mine() · reply() · openCount() · whatsapp()
     Reports   build({from,to,sellerId})
     UI        icon · esc · money · num · date · dateTime · toast · modal · confirm · promptText
               statusBadge · payBadge · sourceBadge · langToggle · chartBars · chartHBars · chartLine
               storeChrome · dash · downloadCSV · readImage · formData · thumb · empty
     Router    start({mount, routes, home, onChange}) · go(hash) · refresh() · name · args · query
     Art       product(product) -> <svg>/<img> html string

   Language: every page re-renders on the `langchange` document event
   (Router does this automatically for routed pages).
   ========================================================================== */
(function () {
  'use strict';

  var KEY = 'jumla.db.v4';
  var DAY = 86400000;

  /* ------------------------------------------------------------------ */
  /* small helpers                                                       */
  /* ------------------------------------------------------------------ */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function round(n) { return Math.round((Number(n) + Number.EPSILON) * 100) / 100; }
  function uid(p) { return (p || 'id') + '_' + Math.random().toString(36).slice(2, 9); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function rng(seed) { // deterministic PRNG for seed data
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* ------------------------------------------------------------------ */
  /* seed data                                                           */
  /* ------------------------------------------------------------------ */
  var COLORS = {
    white: { en: 'White', ar: 'أبيض', hex: '#f4f2ec' }, black: { en: 'Black', ar: 'أسود', hex: '#1d1f1e' },
    navy: { en: 'Navy', ar: 'كحلي', hex: '#1f2f4d' }, grey: { en: 'Grey', ar: 'رمادي', hex: '#8b9094' },
    beige: { en: 'Beige', ar: 'بيج', hex: '#d8c7a6' }, olive: { en: 'Olive', ar: 'زيتي', hex: '#5d6b45' },
    burgundy: { en: 'Burgundy', ar: 'عنابي', hex: '#6e1f2e' }, sky: { en: 'Sky Blue', ar: 'سماوي', hex: '#8db8d8' },
    red: { en: 'Red', ar: 'أحمر', hex: '#b5362c' }, brown: { en: 'Brown', ar: 'بني', hex: '#6b4a32' },
    green: { en: 'Green', ar: 'أخضر', hex: '#1f6b4d' }, pink: { en: 'Pink', ar: 'وردي', hex: '#e3a8b4' }
  };

  function seed() {
    var now = Date.now(), r = rng(20261225);
    var db = {
      version: 4,
      lang: 'en',
      session: null,
      cart: [],
      seq: { order: 10001, invoice: 1, vendor: 1045, ticket: 2001 },
      settings: {
        brand: { en: 'Jumla', ar: 'جملة' },
        tagline: { en: 'Wholesale marketplace', ar: 'سوق الجملة' },
        company: {
          name: { en: 'Jumla Trading Company', ar: 'شركة جملة للتجارة' },
          vat: '310123456700003', cr: '1010987654',
          address: { en: '7421 King Fahd Road, Al Olaya, Riyadh 12212, Saudi Arabia', ar: '٧٤٢١ طريق الملك فهد، العليا، الرياض ١٢٢١٢، المملكة العربية السعودية' },
          phone: '+966 11 234 5678', email: 'sales@jumla.sa', iban: 'SA03 8000 0000 6080 1016 7519', bank: { en: 'Al Rajhi Bank', ar: 'مصرف الراجحي' }
        },
        vatRate: 0.15,
        currency: { en: 'SAR', ar: 'ر.س' },
        defaultCommission: 10,
        /* vendor must accept a new order within acceptHours; then a reminder is sent and the order is cancelled acceptGraceHours later */
        acceptHours: 24, acceptGraceHours: 6,
        returnDays: 7,
        support: { whatsapp: '+966 50 000 0000', phone: '920 000 000', email: 'support@jumla.sa', hours: { en: 'Sunday – Thursday, 9 am – 6 pm', ar: 'الأحد – الخميس، ٩ ص – ٦ م' } },
        approvalOnEdit: false,
        invoice: { prefix: 'INV', footer: { en: 'Thank you for your business.', ar: 'شكراً لتعاملكم معنا.' }, terms: { en: 'Goods may be returned within 7 days of delivery in original packaging.', ar: 'يمكن إرجاع البضاعة خلال ٧ أيام من الاستلام بحالتها الأصلية.' } },
        delivery: [
          { id: 'standard', name: { en: 'Standard delivery', ar: 'توصيل عادي' }, eta: { en: '2–4 business days', ar: '٢–٤ أيام عمل' }, fee: 35, freeOver: 3000, active: true },
          { id: 'express', name: { en: 'Express delivery', ar: 'توصيل سريع' }, eta: { en: 'Next business day', ar: 'يوم العمل التالي' }, fee: 75, freeOver: 0, active: true },
          { id: 'pickup', name: { en: 'Warehouse pickup (Riyadh)', ar: 'استلام من المستودع (الرياض)' }, eta: { en: 'Ready in 24 hours', ar: 'جاهز خلال ٢٤ ساعة' }, fee: 0, freeOver: 0, active: true }
        ],
        payments: [
          { id: 'mada', name: { en: 'mada', ar: 'مدى' }, active: true },
          { id: 'card', name: { en: 'Visa / Mastercard', ar: 'فيزا / ماستركارد' }, active: true },
          { id: 'applepay', name: { en: 'Apple Pay', ar: 'Apple Pay' }, active: true },
          { id: 'stcpay', name: { en: 'STC Pay', ar: 'STC Pay' }, active: true },
          { id: 'bank', name: { en: 'Bank transfer', ar: 'تحويل بنكي' }, active: true },
          /* soon:true = shown at checkout as "coming soon", cannot be selected yet */
          { id: 'tamara', name: { en: 'Tamara — pay later', ar: 'تمارا — ادفع لاحقاً' }, active: true, soon: true }
        ]
      },
      cities: [
        { id: 'riyadh', en: 'Riyadh', ar: 'الرياض' }, { id: 'jeddah', en: 'Jeddah', ar: 'جدة' },
        { id: 'makkah', en: 'Makkah', ar: 'مكة المكرمة' }, { id: 'madinah', en: 'Madinah', ar: 'المدينة المنورة' },
        { id: 'dammam', en: 'Dammam', ar: 'الدمام' }, { id: 'khobar', en: 'Khobar', ar: 'الخبر' },
        { id: 'taif', en: 'Taif', ar: 'الطائف' }, { id: 'tabuk', en: 'Tabuk', ar: 'تبوك' },
        { id: 'abha', en: 'Abha', ar: 'أبها' }, { id: 'buraydah', en: 'Buraydah', ar: 'بريدة' },
        { id: 'hail', en: 'Hail', ar: 'حائل' }, { id: 'jazan', en: 'Jazan', ar: 'جازان' }
      ],
      categories: [
        { id: 'men', en: 'Men', ar: 'رجالي', art: 'tshirt' }, { id: 'women', en: 'Women', ar: 'نسائي', art: 'abaya' },
        { id: 'kids', en: 'Kids', ar: 'أطفال', art: 'dress' }, { id: 'traditional', en: 'Traditional wear', ar: 'أزياء تقليدية', art: 'thobe' },
        { id: 'sportswear', en: 'Sportswear', ar: 'ملابس رياضية', art: 'hoodie' }, { id: 'uniforms', en: 'Uniforms', ar: 'زي موحد', art: 'pants' },
        { id: 'footwear', en: 'Footwear', ar: 'أحذية', art: 'shoe' }, { id: 'accessories', en: 'Accessories', ar: 'إكسسوارات', art: 'bag' }
      ],
      users: [
        { id: 'u_admin', role: 'admin', name: 'Abdullah Al-Saadi', email: 'admin@jumla.sa', password: 'admin123', phone: '+966 50 000 0001', active: true, createdAt: now - 400 * DAY },
        { id: 'u_v1', role: 'vendor', vendorId: 'v1', name: 'Mohammed Al-Noor', email: 'vendor@jumla.sa', password: 'vendor123', phone: '+966 55 210 4410', active: true, createdAt: now - 210 * DAY },
        { id: 'u_v2', role: 'vendor', vendorId: 'v2', name: 'Turki Al-Najdi', email: 'vendor2@jumla.sa', password: 'vendor123', phone: '+966 54 880 1290', active: true, createdAt: now - 150 * DAY },
        { id: 'u_v3', role: 'vendor', vendorId: 'v3', name: 'Hassan Al-Ghamdi', email: 'pending@jumla.sa', password: 'vendor123', phone: '+966 56 301 7788', active: true, createdAt: now - 2 * DAY },
        { id: 'u_v4', role: 'vendor', vendorId: 'v4', name: 'Yousef Al-Dossari', email: 'vendor4@jumla.sa', password: 'vendor123', phone: '+966 53 440 9012', active: true, createdAt: now - 1 * DAY },
        { id: 'u_v5', role: 'vendor', vendorId: 'v5', name: 'Majed Al-Zahrani', email: 'vendor5@jumla.sa', password: 'vendor123', phone: '+966 50 771 3300', active: true, createdAt: now - 120 * DAY },
        { id: 'u_c1', role: 'customer', name: 'Faisal Al-Harbi', email: 'buyer@jumla.sa', password: 'buyer123', phone: '+966 50 123 4567', company: 'Al-Harbi Trading Est.', vat: '300987654300003', cr: '1010456789', active: true, createdAt: now - 180 * DAY,
          addresses: [{ id: 'a1', label: 'Main shop', name: 'Faisal Al-Harbi', phone: '+966 50 123 4567', city: 'riyadh', district: 'Al Malaz', street: 'Salah Ad Din Al Ayyubi Rd', building: '2284', postal: '12629' }] },
        { id: 'u_c2', role: 'customer', name: 'Sara Al-Qahtani', email: 'sara@example.sa', password: 'buyer123', phone: '+966 55 987 2211', company: 'Dar Sara Boutique', vat: '', cr: '', active: true, createdAt: now - 95 * DAY,
          addresses: [{ id: 'a1', label: 'Boutique', name: 'Sara Al-Qahtani', phone: '+966 55 987 2211', city: 'jeddah', district: 'Al Rawdah', street: 'Prince Sultan St', building: '6120', postal: '23435' }] },
        { id: 'u_c3', role: 'customer', name: 'Khalid Al-Otaibi', email: 'khalid@example.sa', password: 'buyer123', phone: '+966 54 332 9087', company: 'Otaibi Uniforms Supply', vat: '311456789200003', cr: '2050123987', active: true, createdAt: now - 140 * DAY,
          addresses: [{ id: 'a1', label: 'Warehouse', name: 'Khalid Al-Otaibi', phone: '+966 54 332 9087', city: 'dammam', district: 'Al Faisaliyah', street: 'King Saud St', building: '3391', postal: '32272' }] },
        { id: 'u_c4', role: 'customer', name: 'Noura Al-Dossari', email: 'noura@example.sa', password: 'buyer123', phone: '+966 56 700 4521', company: '', vat: '', cr: '', active: true, createdAt: now - 40 * DAY,
          addresses: [{ id: 'a1', label: 'Home', name: 'Noura Al-Dossari', phone: '+966 56 700 4521', city: 'khobar', district: 'Al Aqrabiyah', street: 'Prince Turkey St', building: '7745', postal: '34446' }] }
      ],
      vendors: [
        { id: 'v1', code: 'V-1041', userId: 'u_v1', company: { en: 'Al Noor Textiles Factory', ar: 'مصنع النور للمنسوجات' }, cr: '1010334455', vat: '310445566700003', iban: 'SA44 2000 0001 2345 6789 1234', bank: 'Riyad Bank', contactName: 'Mohammed Al-Noor', phone: '+966 55 210 4410', email: 'vendor@jumla.sa', city: 'riyadh', address: 'Second Industrial City, Riyadh', categories: ['men', 'women', 'kids'], status: 'approved', commission: 10, appliedAt: now - 210 * DAY, decidedAt: now - 207 * DAY, note: '' },
        { id: 'v2', code: 'V-1042', userId: 'u_v2', company: { en: 'Najd Garments Co.', ar: 'شركة نجد للملابس' }, cr: '4030221199', vat: '310778899100003', iban: 'SA71 1000 0000 9988 7766 5544', bank: 'Saudi National Bank', contactName: 'Turki Al-Najdi', phone: '+966 54 880 1290', email: 'vendor2@jumla.sa', city: 'jeddah', address: 'Al Khumrah Industrial Area, Jeddah', categories: ['traditional', 'sportswear', 'uniforms'], status: 'approved', commission: 12, appliedAt: now - 150 * DAY, decidedAt: now - 148 * DAY, note: '' },
        { id: 'v3', code: 'V-1043', userId: 'u_v3', company: { en: 'Red Sea Apparel', ar: 'البحر الأحمر للأزياء' }, cr: '4030887712', vat: '310990011200003', iban: 'SA29 4500 0000 1122 3344 5566', bank: 'SABB', contactName: 'Hassan Al-Ghamdi', phone: '+966 56 301 7788', email: 'pending@jumla.sa', city: 'jeddah', address: 'Al Balad, Jeddah', categories: ['women', 'accessories'], status: 'pending', commission: 10, appliedAt: now - 2 * DAY, decidedAt: null, note: '' },
        { id: 'v4', code: 'V-1044', userId: 'u_v4', company: { en: 'Eastern Uniform Factory', ar: 'مصنع الشرقية للزي الموحد' }, cr: '2050776633', vat: '310223344500003', iban: 'SA60 0500 0068 2011 3344 0009', bank: 'Alinma Bank', contactName: 'Yousef Al-Dossari', phone: '+966 53 440 9012', email: 'vendor4@jumla.sa', city: 'dammam', address: 'Dammam 2nd Industrial City', categories: ['uniforms'], status: 'pending', commission: 10, appliedAt: now - 1 * DAY, decidedAt: null, note: '' },
        { id: 'v5', code: 'V-1039', userId: 'u_v5', company: { en: 'Hijaz Kids Wear', ar: 'الحجاز لملابس الأطفال' }, cr: '4031009988', vat: '310556677800003', iban: 'SA15 8000 0000 6080 1010 2020', bank: 'Al Rajhi Bank', contactName: 'Majed Al-Zahrani', phone: '+966 50 771 3300', email: 'vendor5@jumla.sa', city: 'makkah', address: 'Al Awali, Makkah', categories: ['kids'], status: 'suspended', commission: 10, appliedAt: now - 120 * DAY, decidedAt: now - 20 * DAY, note: 'Repeated late shipments.' }
      ],
      products: [],
      coupons: [
        { id: 'cp1', code: 'WELCOME10', type: 'pct', value: 10, minSubtotal: 500, limit: 500, used: 37, expires: now + 60 * DAY, active: true },
        { id: 'cp2', code: 'BULK200', type: 'fixed', value: 200, minSubtotal: 5000, limit: 100, used: 12, expires: now + 30 * DAY, active: true },
        { id: 'cp3', code: 'RAMADAN15', type: 'pct', value: 15, minSubtotal: 1000, limit: 300, used: 300, expires: now - 10 * DAY, active: false }
      ],
      orders: [],
      notifications: [],
      tickets: []
    };

    // sku, en, ar, cat, seller, price, moq, stock, art, colors, sizes, discount%, fabric en, fabric ar, status
    var S = ['S', 'M', 'L', 'XL', 'XXL'], T = ['52', '54', '56', '58', '60'], K = ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y'], F = ['40', '41', '42', '43', '44', '45'], O = ['One size'];
    var P = [
      ['TS-1001', 'Classic Cotton T-Shirt', 'تيشيرت قطن كلاسيكي', 'men', 'platform', 18, 24, 4200, 'tshirt', ['white', 'black', 'navy', 'grey'], S, 0, '100% combed cotton, 180 GSM', 'قطن ممشط ١٠٠٪، ١٨٠ جرام'],
      ['PL-1002', 'Premium Polo Shirt', 'قميص بولو فاخر', 'men', 'v1', 32, 12, 1800, 'tshirt', ['navy', 'white', 'burgundy', 'olive'], S, 10, 'Piqué cotton, 220 GSM', 'قطن بيكيه، ٢٢٠ جرام'],
      ['TH-1003', 'White Saudi Thobe', 'ثوب سعودي أبيض', 'traditional', 'platform', 85, 10, 1500, 'thobe', ['white', 'beige'], T, 0, 'Japanese polyester blend', 'قماش ياباني مخلوط'],
      ['TH-1004', 'Winter Thobe — Wool Blend', 'ثوب شتوي صوف مخلوط', 'traditional', 'v2', 110, 10, 640, 'thobe', ['grey', 'navy', 'brown', 'black'], T, 15, 'Wool blend, winter weight', 'صوف مخلوط، وزن شتوي'],
      ['AB-1005', 'Classic Black Abaya', 'عباءة سوداء كلاسيكية', 'women', 'v1', 95, 10, 920, 'abaya', ['black'], ['52', '54', '56', '58'], 0, 'Korean Nida fabric', 'قماش ندى كوري'],
      ['AB-1006', 'Embroidered Abaya', 'عباءة مطرزة', 'women', 'v2', 140, 6, 380, 'abaya', ['black', 'navy', 'olive'], ['52', '54', '56', '58'], 0, 'Crepe with hand embroidery', 'كريب مع تطريز يدوي'],
      ['SH-1007', 'Red Shemagh', 'شماغ أحمر', 'traditional', 'platform', 28, 20, 2600, 'scarf', ['red'], O, 0, 'Fine combed cotton', 'قطن ممشط ناعم'],
      ['GH-1008', 'White Ghutra', 'غترة بيضاء', 'traditional', 'platform', 24, 20, 3100, 'scarf', ['white'], O, 5, 'Soft cotton voile', 'قطن فوال ناعم'],
      ['CH-1009', 'Men’s Chino Pants', 'بنطال تشينو رجالي', 'men', 'v1', 45, 12, 1100, 'pants', ['beige', 'navy', 'olive', 'black'], ['30', '32', '34', '36', '38'], 0, 'Cotton twill with stretch', 'قطن تويل مطاطي'],
      ['JN-1010', 'Slim Fit Jeans', 'جينز سليم فت', 'men', 'v2', 55, 12, 860, 'pants', ['navy', 'black', 'grey'], ['30', '32', '34', '36', '38'], 0, '12 oz stretch denim', 'دنيم مطاطي ١٢ أونصة'],
      ['HD-1011', 'Zip Hoodie', 'هودي بسحّاب', 'sportswear', 'platform', 60, 12, 1400, 'hoodie', ['black', 'grey', 'navy', 'olive'], S, 20, 'Brushed fleece, 320 GSM', 'فليس مبطن، ٣٢٠ جرام'],
      ['TR-1012', 'Training Tracksuit', 'بدلة رياضية للتدريب', 'sportswear', 'v1', 78, 10, 700, 'hoodie', ['black', 'navy', 'red'], S, 0, 'Polyester interlock', 'بوليستر إنترلوك'],
      ['JR-1013', 'Sports Jersey', 'قميص رياضي', 'sportswear', 'v2', 26, 20, 2300, 'tshirt', ['green', 'white', 'red', 'sky'], S, 0, 'Quick-dry mesh polyester', 'بوليستر شبكي سريع الجفاف'],
      ['KT-1014', 'Kids T-Shirt', 'تيشيرت أطفال', 'kids', 'platform', 12, 36, 5200, 'tshirt', ['white', 'sky', 'pink', 'red'], K, 0, 'Soft cotton jersey', 'قطن جيرسي ناعم'],
      ['GD-1015', 'Girls Party Dress', 'فستان بناتي للمناسبات', 'kids', 'v1', 38, 12, 540, 'dress', ['pink', 'white', 'sky'], K, 0, 'Satin with tulle lining', 'ساتان مع بطانة تول'],
      ['KD-1016', 'Kids Thobe', 'ثوب أطفال', 'kids', 'v2', 48, 12, 780, 'thobe', ['white', 'beige', 'grey'], K, 0, 'Easy-iron polyester blend', 'قماش مخلوط سهل الكي'],
      ['SU-1017', 'School Uniform Shirt', 'قميص زي مدرسي', 'uniforms', 'platform', 22, 50, 6400, 'tshirt', ['white', 'sky'], K.concat(['S', 'M']), 0, 'Poly-cotton poplin', 'بوبلين قطن مخلوط'],
      ['WW-1018', 'Workwear Coverall', 'أفرول عمل', 'uniforms', 'v1', 70, 20, 950, 'hoodie', ['navy', 'grey', 'olive'], S, 0, 'Heavy-duty twill, 260 GSM', 'تويل شديد التحمل، ٢٦٠ جرام'],
      ['CJ-1019', 'Chef Jacket', 'جاكيت شيف', 'uniforms', 'v2', 58, 10, 420, 'hoodie', ['white', 'black'], S, 0, 'Poly-cotton, double breasted', 'قطن مخلوط، صدر مزدوج'],
      ['MS-1020', 'Medical Scrubs Set', 'طقم سكراب طبي', 'uniforms', 'platform', 65, 20, 1300, 'tshirt', ['sky', 'navy', 'green', 'burgundy'], S, 0, 'Antimicrobial poly-viscose', 'بوليستر فيسكوز مضاد للبكتيريا'],
      ['SD-1021', 'Leather Sandals', 'صندل جلد', 'footwear', 'v1', 52, 12, 600, 'shoe', ['brown', 'black', 'beige'], F, 0, 'Genuine leather upper', 'جلد طبيعي'],
      ['SN-1022', 'Sports Sneakers', 'حذاء رياضي', 'footwear', 'platform', 88, 12, 18, 'shoe', ['white', 'black', 'grey'], F, 0, 'Breathable knit mesh', 'قماش شبكي يسمح بالتهوية'],
      ['TB-1023', 'Canvas Tote Bag', 'حقيبة قماش', 'accessories', 'platform', 9, 50, 7800, 'bag', ['beige', 'black', 'olive'], O, 0, '10 oz cotton canvas', 'قماش كانفاس قطني'],
      ['CP-1024', 'Baseball Cap', 'قبعة بيسبول', 'accessories', 'v2', 11, 48, 3600, 'cap', ['black', 'navy', 'white', 'red'], O, 0, 'Cotton twill, adjustable', 'قطن تويل، قابل للتعديل'],
      ['MD-1025', 'Women’s Maxi Dress', 'فستان ماكسي نسائي', 'women', 'v1', 72, 10, 0, 'dress', ['olive', 'burgundy', 'navy'], ['S', 'M', 'L', 'XL'], 0, 'Flowing viscose crepe', 'كريب فيسكوز انسيابي'],
      ['PD-1026', 'Prayer Dress Set', 'طقم ملابس صلاة', 'women', 'platform', 42, 12, 1650, 'abaya', ['white', 'beige', 'pink', 'sky'], O, 0, 'Lightweight cotton blend', 'قطن مخلوط خفيف'],
      ['LS-1027', 'Linen Summer Shirt', 'قميص كتان صيفي', 'men', 'v1', 49, 12, 500, 'tshirt', ['white', 'beige', 'sky'], S, 0, 'Linen-cotton blend', 'كتان وقطن مخلوط', 'pending'],
      ['KJ-1028', 'Kids Winter Jacket', 'جاكيت شتوي أطفال', 'kids', 'v2', 64, 12, 300, 'hoodie', ['navy', 'red', 'olive'], K, 0, 'Padded polyester shell', 'بوليستر مبطن', 'pending'],
      ['BS-1029', 'Embroidered Bisht', 'بشت مطرز', 'traditional', 'v2', 320, 4, 90, 'abaya', ['black', 'brown', 'beige'], O, 0, 'Fine wool with gold zari trim', 'صوف فاخر مع تطريز زري ذهبي', 'pending'],
      ['SK-1030', 'Sport Socks (3-pack)', 'جوارب رياضية (٣ قطع)', 'accessories', 'v1', 7, 100, 2000, 'bag', ['white', 'black'], O, 0, 'Cotton terry', 'قطن وبري', 'rejected']
    ];
    /* Goods are sold by the pack (carton) exactly as packed by the seller: the seller states how many pieces are in a
       pack and which sizes. Buyers choose a number of packs only — no size or colour choice. All quantities in the
       data (moq, tiers[].min, stock, order qty) stay in PIECES and are always multiples of pack.qty. */
    function packSizes(sizes, qty) {
      if (sizes.length === 1) return sizes[0];
      var base = Math.floor(qty / sizes.length), extra = qty - base * sizes.length, mid = Math.floor((sizes.length - extra) / 2);
      return sizes.map(function (z, k) { return z + '-' + (base + (k >= mid && k < mid + extra ? 1 : 0)); }).filter(function (z) { return !/-0$/.test(z); }).join(', ');
    }
    P.forEach(function (x, i) {
      var price = x[5], packQty = price >= 80 ? 6 : 12, moq = Math.max(1, Math.round(x[6] / packQty)) * packQty;
      db.products.push({
        id: 'p' + (i + 1), sku: x[0], name: { en: x[1], ar: x[2] }, cat: x[3], sellerId: x[4],
        desc: {
          en: x[1] + ' made for wholesale buyers: consistent sizing, reinforced stitching and retail-ready individual packaging. Custom labels available on large orders.',
          ar: x[2] + ' مخصص لمشتري الجملة: مقاسات موحدة، خياطة متينة وتغليف فردي جاهز للبيع. تتوفر ملصقات خاصة للطلبات الكبيرة.'
        },
        fabric: { en: x[12], ar: x[13] },
        price: price, moq: moq,
        tiers: [{ min: moq, price: price }, { min: moq * 5, price: round(price * 0.93) }, { min: moq * 20, price: round(price * 0.85) }],
        stock: x[7], art: x[8],
        colors: x[9].map(function (c) { return { id: c, en: COLORS[c].en, ar: COLORS[c].ar, hex: COLORS[c].hex }; }),
        pack: { qty: packQty, sizes: packSizes(x[10], packQty) },
        discount: x[11] ? { pct: x[11], until: now + (10 + i) * DAY } : null,
        status: x[14] || 'approved', active: true, rejectReason: x[14] === 'rejected' ? 'Product photos and fabric details are missing.' : '',
        featured: [0, 2, 4, 6, 10, 16, 21, 3].indexOf(i) > -1,
        sold: 0, createdAt: now - (200 - i * 5) * DAY, updatedAt: now - (30 - i) * DAY
      });
    });
    db.products.filter(function (p) { return p.status === 'pending'; }).forEach(function (p, i) { p.createdAt = now - (i + 1) * DAY / 2; p.updatedAt = p.createdAt; });

    // ---- historical orders (so reports have data) ----
    var custs = db.users.filter(function (u) { return u.role === 'customer'; });
    var sellers = ['platform', 'platform', 'platform', 'v1', 'v1', 'v2'];
    var pays = ['mada', 'card', 'applepay', 'stcpay', 'bank'];
    var list = [];
    for (var n = 0; n < 58; n++) {
      var age = Math.floor(Math.pow(r(), 1.15) * 88) + 1;
      if (n < 9) age = [0, 0, 1, 1, 2, 3, 4, 5, 6][n];
      list.push(age);
    }
    list.sort(function (a, b) { return b - a; });
    list.forEach(function (age, n) {
      var at = now - age * DAY - Math.floor(r() * 9 * 3600000) - 600000;
      var sellerId = sellers[Math.floor(r() * sellers.length)];
      var pool = db.products.filter(function (p) { return p.sellerId === sellerId && p.status === 'approved' && p.stock > 50; });
      var cust = custs[Math.floor(r() * custs.length)];
      var count = 1 + Math.floor(r() * 3), items = [], used = {};
      for (var k = 0; k < count; k++) {
        var p = pool[Math.floor(r() * pool.length)];
        if (used[p.id]) continue; used[p.id] = 1;
        var qty = p.moq * (1 + Math.floor(r() * 7));
        var unit = p.tiers.reduce(function (a, t) { return qty >= t.min ? t.price : a; }, p.price);
        r(); r();
        items.push({ productId: p.id, sku: p.sku, name: clone(p.name), art: p.art, hex: p.colors[0].hex, pack: clone(p.pack), packs: qty / p.pack.qty, qty: qty, unitPrice: unit, lineTotal: round(unit * qty) });
        p.sold += qty;
      }
      var subtotal = round(items.reduce(function (a, it) { return a + it.lineTotal; }, 0));
      var hasCoupon = r() < 0.18 && subtotal > 500;
      var discount = hasCoupon ? round(subtotal * 0.1) : 0;
      var dm = r() < 0.75 ? 'standard' : (r() < 0.7 ? 'express' : 'pickup');
      var shipping = dm === 'standard' ? (subtotal >= 3000 ? 0 : 35) : dm === 'express' ? 75 : 0;
      var vat = round((subtotal - discount + shipping) * 0.15);
      var status, roll = r();
      if (age > 7) status = roll < 0.07 ? 'cancelled' : roll < 0.11 ? 'returned' : 'delivered';
      else if (age > 4) status = roll < 0.6 ? 'delivered' : 'shipped';
      else if (age > 2) status = roll < 0.5 ? 'shipped' : 'packed';
      else if (age > 0) status = roll < 0.5 ? 'confirmed' : 'packed';
      else status = 'placed';
      var flow = ['placed', 'confirmed', 'packed', 'shipped', 'delivered'], tl = [{ status: 'placed', at: at, by: 'customer' }];
      if (status === 'cancelled') tl.push({ status: 'cancelled', at: at + 0.4 * DAY, by: 'admin', note: 'Cancelled at customer request' });
      else {
        var upto = status === 'returned' ? 4 : flow.indexOf(status);
        for (var f = 1; f <= upto; f++) tl.push({ status: flow[f], at: Math.min(now - 60000, at + f * 0.8 * DAY), by: f < 4 ? (sellerId === 'platform' ? 'admin' : 'vendor') : 'courier' });
        if (status === 'returned') tl.push({ status: 'returned', at: Math.min(now - 60000, at + 6 * DAY), by: 'admin', note: 'Returned — damaged carton' });
      }
      var pm = pays[Math.floor(r() * pays.length)];
      var vendor = db.vendors.filter(function (v) { return v.id === sellerId; })[0];
      var wantsTax = !!cust.vat || r() < 0.35;
      var addr = clone(cust.addresses[0]);
      db.orders.push({
        id: 'JM-' + (db.seq.order++), groupId: 'G' + (5000 + n), invoiceNo: 'INV-' + new Date(at).getFullYear() + '-' + String(db.seq.invoice++).padStart(5, '0'),
        customerId: cust.id, sellerId: sellerId, items: items,
        subtotal: subtotal, discount: discount, coupon: hasCoupon ? 'WELCOME10' : '', shipping: shipping, vatRate: 0.15, vat: vat, total: round(subtotal - discount + shipping + vat),
        address: addr, deliveryMethod: dm, tracking: flow.indexOf(status) >= 3 || status === 'returned' ? 'SMSA' + Math.floor(100000000 + r() * 899999999) : '',
        payment: { method: pm, status: status === 'cancelled' || status === 'returned' ? 'refunded' : (pm === 'bank' && age < 2 ? 'pending' : 'paid') },
        receiptType: wantsTax ? 'zatca' : 'simple',
        buyer: { name: cust.name, company: cust.company || '', vat: cust.vat || '', cr: cust.cr || '' },
        notes: '', status: status, timeline: tl, createdAt: at,
        commissionRate: vendor ? vendor.commission : 0,
        payoutStatus: vendor ? (status === 'delivered' && age > 21 ? 'paid' : 'pending') : 'na',
        invoiceEdit: null
      });
    });
    /* ---- demo cases for vendor order acceptance (24 h to accept, reminder, then auto-cancel) ---- */
    function ofSeller(id) { return db.orders.filter(function (o) { return o.sellerId === id; }).sort(function (a, b) { return b.createdAt - a.createdAt; }); }
    function reopen(o, at) { o.createdAt = at; o.status = 'placed'; o.timeline = [{ status: 'placed', at: at, by: 'customer' }]; o.tracking = ''; o.payment.status = o.payment.method === 'bank' ? 'pending' : 'paid'; o.payoutStatus = 'pending'; }
    function note(to, type, orderId, at, read) { db.notifications.push({ id: 'n' + (db.notifications.length + 1), to: to, type: type, orderId: orderId || '', at: at, read: !!read }); }
    var a1 = ofSeller('v1'), a2 = ofSeller('v2'), H = 3600000;
    reopen(a1[0], now - 3 * H); note('v1', 'order.new', a1[0].id, a1[0].createdAt);
    reopen(a1[1], now - 26 * H); a1[1].reminderAt = a1[1].createdAt + 24 * H;
    note('v1', 'order.new', a1[1].id, a1[1].createdAt, true); note('v1', 'order.reminder', a1[1].id, a1[1].reminderAt); note('admin', 'order.late', a1[1].id, a1[1].reminderAt);
    reopen(a1[2], now - 3 * DAY); a1[2].reminderAt = a1[2].createdAt + 24 * H; a1[2].status = 'cancelled'; a1[2].payment.status = 'refunded';
    a1[2].timeline.push({ status: 'cancelled', at: a1[2].createdAt + 30 * H, by: 'system', reason: 'expired', note: '' });
    note('v1', 'order.expired', a1[2].id, a1[2].createdAt + 30 * H, true); note('admin', 'order.expired', a1[2].id, a1[2].createdAt + 30 * H, true);
    reopen(a2[0], now - 2 * DAY); a2[0].status = 'cancelled'; a2[0].payment.status = 'refunded';
    a2[0].timeline.push({ status: 'cancelled', at: a2[0].createdAt + 5 * H, by: 'vendor', reason: 'rejected', note: 'This pack is out of stock at the factory.' });
    note('admin', 'order.rejected', a2[0].id, a2[0].createdAt + 5 * H);
    reopen(a2[1], now - 9 * H); note('v2', 'order.new', a2[1].id, a2[1].createdAt);
    /* ---- one open return request and two support tickets ---- */
    var buyer = db.users.filter(function (u) { return u.id === 'u_c1'; })[0];
    var del = db.orders.filter(function (o) { return o.status === 'delivered'; }).sort(function (a, b) { return b.createdAt - a.createdAt; })[0];
    if (del) {
      del.customerId = buyer.id; del.address = clone(buyer.addresses[0]); del.buyer = { name: buyer.name, company: buyer.company, vat: buyer.vat, cr: buyer.cr };
      var dAt = now - 2 * DAY; del.timeline[del.timeline.length - 1].at = dAt;
      del.returnReq = { status: 'requested', reason: 'damaged', note: 'Two cartons arrived wet and the pieces are stained.', at: now - 5 * H, decidedAt: null, reply: '' };
      note('admin', 'return.new', del.id, now - 5 * H);
      db.tickets.push({ id: 'T-' + (db.seq.ticket++), userId: buyer.id, role: 'customer', name: buyer.name, contact: buyer.phone, orderId: del.id, subject: 'Delivery arrived one carton short', message: 'The delivery note says 10 cartons but we received 9. Please check with the courier.', at: now - 20 * H, status: 'open', reply: '', repliedAt: null });
    }
    db.tickets.push({ id: 'T-' + (db.seq.ticket++), userId: 'u_c2', role: 'customer', name: 'Sara Al-Qahtani', contact: '+966 55 987 2211', orderId: '', subject: 'Can I get a tax invoice for an old order?', message: 'I chose the simple receipt by mistake. I need the tax invoice for my accountant.', at: now - 4 * DAY, status: 'closed', reply: 'Done — the tax invoice is now available on the order page in your account.', repliedAt: now - 4 * DAY + 3 * H });
    note('admin', 'ticket.new', '', now - 20 * H);
    db.orders.sort(function (a, b) { return b.createdAt - a.createdAt; });
    db.notifications.sort(function (a, b) { return b.at - a.at; });
    db.session = null;
    return db;
  }

  /* ------------------------------------------------------------------ */
  /* DB                                                                  */
  /* ------------------------------------------------------------------ */
  var DB;
  function load() {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(KEY)); } catch (e) { raw = null; }
    if (!raw || raw.version !== 4) { raw = seed(); }
    DB = raw;
    Object.defineProperty(DB, 'save', { enumerable: false, value: function () {
      try { localStorage.setItem(KEY, JSON.stringify(DB)); }
      catch (e) { console.warn('Could not persist demo data', e); }
      document.dispatchEvent(new CustomEvent('dbchange'));
    } });
    Object.defineProperty(DB, 'reset', { enumerable: false, value: function () {
      var lang = DB.lang; localStorage.removeItem(KEY);
      var fresh = seed(); fresh.lang = lang; localStorage.setItem(KEY, JSON.stringify(fresh)); location.reload();
    } });
    Object.defineProperty(DB, 'COLORS', { enumerable: false, value: COLORS });
    try { if (!localStorage.getItem(KEY)) localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { /* ignore */ }
  }
  load();

  /* ------------------------------------------------------------------ */
  /* I18n                                                                */
  /* ------------------------------------------------------------------ */
  var dict = { en: {}, ar: {} };
  var I18n = {
    get lang() { return DB.lang === 'ar' ? 'ar' : 'en'; },
    get rtl() { return I18n.lang === 'ar'; },
    add: function (d) { Object.assign(dict.en, d.en || {}); Object.assign(dict.ar, d.ar || {}); },
    t: function (key, vars) {
      var s = dict[I18n.lang][key]; if (s == null) s = dict.en[key]; if (s == null) s = key;
      if (vars) Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
      return s;
    },
    /** pick the current language from a bilingual object {en, ar} (or return plain strings as-is) */
    L: function (o) { if (o == null) return ''; if (typeof o !== 'object') return String(o); return o[I18n.lang] || o.en || o.ar || ''; },
    apply: function () { var h = document.documentElement; h.lang = I18n.lang; h.dir = I18n.rtl ? 'rtl' : 'ltr'; },
    setLang: function (l) {
      DB.lang = l === 'ar' ? 'ar' : 'en'; DB.save(); I18n.apply();
      document.dispatchEvent(new CustomEvent('langchange'));
    }
  };
  var t = I18n.t, L = I18n.L;
  I18n.apply();

  I18n.add({
    en: {
      'brand': 'Jumla', 'lang.en': 'English', 'lang.ar': 'العربية',
      'save': 'Save', 'cancel': 'Cancel', 'close': 'Close', 'confirm': 'Confirm', 'delete': 'Delete', 'edit': 'Edit', 'add': 'Add', 'view': 'View', 'back': 'Back',
      'search': 'Search', 'filter': 'Filter', 'all': 'All', 'yes': 'Yes', 'no': 'No', 'actions': 'Actions', 'export': 'Export CSV', 'print': 'Print', 'apply': 'Apply', 'remove': 'Remove',
      'approve': 'Approve', 'reject': 'Reject', 'suspend': 'Suspend', 'reactivate': 'Reactivate', 'submit': 'Submit', 'continue': 'Continue', 'optional': 'optional',
      'saved': 'Saved', 'required': 'This field is required', 'areYouSure': 'Are you sure?', 'reason': 'Reason', 'none': 'None', 'total': 'Total', 'date': 'Date', 'status': 'Status',
      'name': 'Name', 'email': 'Email', 'password': 'Password', 'phone': 'Phone', 'city': 'City', 'company': 'Company', 'address': 'Address', 'notes': 'Notes',
      'vatNumber': 'VAT number', 'crNumber': 'Commercial registration (CR)', 'iban': 'IBAN',
      'signIn': 'Sign in', 'signOut': 'Sign out', 'signUp': 'Create account', 'myAccount': 'My account', 'myOrders': 'My orders',
      'home': 'Home', 'shop': 'Shop', 'cart': 'Cart', 'categories': 'Categories', 'products': 'Products', 'product': 'Product', 'orders': 'Orders', 'order': 'Order', 'customers': 'Customers', 'customer': 'Customer',
      'vendors': 'Vendors', 'vendor': 'Vendor', 'reports': 'Reports', 'settings': 'Settings', 'dashboard': 'Dashboard', 'discounts': 'Discounts', 'payouts': 'Payouts', 'delivery': 'Delivery',
      'price': 'Price', 'qty': 'Qty', 'quantity': 'Quantity', 'stock': 'Stock', 'sku': 'SKU', 'category': 'Category', 'color': 'Color', 'size': 'Size', 'unitPrice': 'Unit price',
      'subtotal': 'Subtotal', 'discount': 'Discount', 'shipping': 'Delivery', 'vat': 'VAT ({pct}%)', 'grandTotal': 'Total incl. VAT', 'exVat': 'excl. VAT', 'inclVat': 'incl. VAT', 'free': 'Free',
      'perPiece': 'per piece', 'pieces': 'pieces', 'moq': 'Min. order', 'moqN': 'Min. order {n} pcs',
      'pack': 'Pack', 'packs': 'Packs', 'packsN': '{n} packs', 'packOf': 'Pack of {n}', 'pcsPerPack': 'Pieces per pack', 'packSizes': 'Sizes in the pack', 'perPack': 'per pack', 'minPacks': 'Min. order {n} packs', 'pcs': 'pcs',
      'left.h': '{n} h left', 'left.m': '{n} min left', 'comingSoon': 'Coming soon', 'autoTranslate': 'Auto-translate', 'help': 'Help', 'terms': 'Terms & conditions', 'returnPolicy': 'Return policy', 'support': 'Support',
      'accept': 'Accept', 'acceptOrder': 'Accept order', 'rejectOrder': 'Reject order',
      'cancel.rejected': 'Rejected by the vendor', 'cancel.expired': 'Cancelled automatically — the vendor did not respond in time', 'cancel.customer': 'We could not fulfil this order. Any payment made is refunded in full.',
      'rr.requested': 'Return requested', 'rr.approved': 'Return approved', 'rr.rejected': 'Return declined',
      'rreason.damaged': 'Damaged goods', 'rreason.wrong': 'Wrong item received', 'rreason.short': 'Missing pieces', 'rreason.other': 'Other',
      'tk.open': 'Open', 'tk.closed': 'Closed',
      'ntf.title': 'Notifications', 'ntf.empty': 'No notifications yet', 'ntf.channels': 'Also sent by WhatsApp, SMS and email.',
      'ntf.order.new': 'New order {id} is waiting for acceptance', 'ntf.order.reminder': 'Reminder: order {id} is still waiting. It will be cancelled if you do not respond.', 'ntf.order.late': 'Order {id} was not accepted in time — reminder sent to the vendor',
      'ntf.order.expired': 'Order {id} was cancelled — no response in time', 'ntf.order.rejected': 'Order {id} was rejected by the vendor', 'ntf.order.confirmed': 'Your order {id} is confirmed', 'ntf.order.cancelled': 'Your order {id} was cancelled and refunded',
      'ntf.return.new': 'Return requested for order {id}', 'ntf.return.approved': 'Your return for order {id} was approved', 'ntf.return.rejected': 'Your return for order {id} was declined',
      'ntf.ticket.new': 'New support request', 'ntf.ticket.reply': 'Support replied to your request', 'ntf.vendor.new': 'New vendor application',
      'src.platform': 'Sold by Jumla', 'src.vendor': 'Verified partner vendor', 'src.platform.short': 'Jumla', 'src.vendor.short': 'Partner vendor',
      'src.platform.desc': 'Stocked, sold and shipped directly by Jumla.', 'src.vendor.desc': 'Supplied by a verified partner vendor. Payment, delivery and support are handled by Jumla.',
      'st.placed': 'Order placed', 'st.confirmed': 'Confirmed', 'st.packed': 'Packed', 'st.shipped': 'Shipped', 'st.delivered': 'Delivered', 'st.cancelled': 'Cancelled', 'st.returned': 'Returned',
      'pay.paid': 'Paid', 'pay.pending': 'Awaiting payment', 'pay.refunded': 'Refunded',
      'ps.approved': 'Live', 'ps.pending': 'Pending approval', 'ps.rejected': 'Rejected', 'ps.draft': 'Draft', 'ps.hidden': 'Hidden',
      'vs.approved': 'Approved', 'vs.pending': 'Pending review', 'vs.rejected': 'Rejected', 'vs.suspended': 'Suspended',
      'po.pending': 'Pending payout', 'po.paid': 'Paid out', 'po.na': '—',
      'stock.in': 'In stock', 'stock.low': 'Low stock', 'stock.out': 'Out of stock',
      'rc.zatca': 'Tax invoice (ZATCA compliant)', 'rc.simple': 'Simple receipt (non-tax)',
      'by.customer': 'Customer', 'by.admin': 'Jumla team', 'by.vendor': 'Vendor', 'by.courier': 'Courier', 'by.system': 'System',
      'store.search': 'Search products, SKUs, categories…', 'store.sell': 'Sell on Jumla', 'store.track': 'Track order', 'store.help': 'Help: 920 000 000',
      'store.topline': 'Wholesale prices · VAT invoices · Delivery across the Kingdom',
      'foot.about': 'Jumla is the wholesale marketplace for clothing and apparel in Saudi Arabia.', 'foot.shop': 'Shop', 'foot.sellers': 'For vendors', 'foot.support': 'Support',
      'foot.apply': 'Become a vendor', 'foot.vendorLogin': 'Vendor portal', 'foot.returns': 'Returns & refunds', 'foot.deliveryInfo': 'Delivery information', 'foot.contact': 'Help & contact', 'foot.vendorTerms': 'Vendor agreement',
      'foot.rights': '© {y} Jumla Trading Company. All rights reserved.', 'foot.vatline': 'VAT No. {vat} · CR {cr}',
      'dash.viewStore': 'View store', 'portal.admin': 'Admin', 'portal.vendor': 'Vendor portal',
      'demo.title': 'Demo', 'demo.switch': 'Switch role', 'demo.customer': 'Customer (buyer)', 'demo.vendor': 'Vendor', 'demo.vendorPending': 'Vendor (pending approval)', 'demo.admin': 'Super admin', 'demo.guest': 'Guest (signed out)', 'demo.reset': 'Reset demo data', 'demo.resetQ': 'Reset all demo data to the original sample data?',
      'err.login': 'Wrong email or password', 'err.emailUsed': 'This email is already registered', 'err.inactive': 'This account is disabled',
      'err.coupon.invalid': 'Coupon code is not valid', 'err.coupon.expired': 'This coupon has expired', 'err.coupon.min': 'Minimum order of {amount} required for this coupon', 'err.coupon.limit': 'This coupon has reached its usage limit',
      'empty.title': 'Nothing here yet', 'empty.text': 'Items will appear here once available.',
      'days': 'days', 'today': 'Today', 'last7': 'Last 7 days', 'last30': 'Last 30 days', 'last90': 'Last 90 days', 'thisMonth': 'This month'
    },
    ar: {
      'brand': 'جملة', 'lang.en': 'English', 'lang.ar': 'العربية',
      'save': 'حفظ', 'cancel': 'إلغاء', 'close': 'إغلاق', 'confirm': 'تأكيد', 'delete': 'حذف', 'edit': 'تعديل', 'add': 'إضافة', 'view': 'عرض', 'back': 'رجوع',
      'search': 'بحث', 'filter': 'تصفية', 'all': 'الكل', 'yes': 'نعم', 'no': 'لا', 'actions': 'إجراءات', 'export': 'تصدير CSV', 'print': 'طباعة', 'apply': 'تطبيق', 'remove': 'إزالة',
      'approve': 'موافقة', 'reject': 'رفض', 'suspend': 'إيقاف', 'reactivate': 'إعادة تفعيل', 'submit': 'إرسال', 'continue': 'متابعة', 'optional': 'اختياري',
      'saved': 'تم الحفظ', 'required': 'هذا الحقل مطلوب', 'areYouSure': 'هل أنت متأكد؟', 'reason': 'السبب', 'none': 'لا يوجد', 'total': 'الإجمالي', 'date': 'التاريخ', 'status': 'الحالة',
      'name': 'الاسم', 'email': 'البريد الإلكتروني', 'password': 'كلمة المرور', 'phone': 'الجوال', 'city': 'المدينة', 'company': 'المنشأة', 'address': 'العنوان', 'notes': 'ملاحظات',
      'vatNumber': 'الرقم الضريبي', 'crNumber': 'السجل التجاري', 'iban': 'الآيبان',
      'signIn': 'تسجيل الدخول', 'signOut': 'تسجيل الخروج', 'signUp': 'إنشاء حساب', 'myAccount': 'حسابي', 'myOrders': 'طلباتي',
      'home': 'الرئيسية', 'shop': 'المتجر', 'cart': 'السلة', 'categories': 'الأقسام', 'products': 'المنتجات', 'product': 'المنتج', 'orders': 'الطلبات', 'order': 'الطلب', 'customers': 'العملاء', 'customer': 'العميل',
      'vendors': 'الموردون', 'vendor': 'المورد', 'reports': 'التقارير', 'settings': 'الإعدادات', 'dashboard': 'لوحة التحكم', 'discounts': 'الخصومات', 'payouts': 'المستحقات', 'delivery': 'التوصيل',
      'price': 'السعر', 'qty': 'الكمية', 'quantity': 'الكمية', 'stock': 'المخزون', 'sku': 'رمز المنتج', 'category': 'القسم', 'color': 'اللون', 'size': 'المقاس', 'unitPrice': 'سعر الوحدة',
      'subtotal': 'المجموع الفرعي', 'discount': 'الخصم', 'shipping': 'التوصيل', 'vat': 'ضريبة القيمة المضافة ({pct}٪)', 'grandTotal': 'الإجمالي شامل الضريبة', 'exVat': 'غير شامل الضريبة', 'inclVat': 'شامل الضريبة', 'free': 'مجاني',
      'perPiece': 'للقطعة', 'pieces': 'قطعة', 'moq': 'الحد الأدنى للطلب', 'moqN': 'الحد الأدنى {n} قطعة',
      'pack': 'عبوة', 'packs': 'العبوات', 'packsN': '{n} عبوة', 'packOf': 'عبوة من {n} قطعة', 'pcsPerPack': 'عدد القطع في العبوة', 'packSizes': 'المقاسات في العبوة', 'perPack': 'للعبوة', 'minPacks': 'الحد الأدنى {n} عبوة', 'pcs': 'قطعة',
      'left.h': 'باقي {n} ساعة', 'left.m': 'باقي {n} دقيقة', 'comingSoon': 'قريباً', 'autoTranslate': 'ترجمة تلقائية', 'help': 'المساعدة', 'terms': 'الشروط والأحكام', 'returnPolicy': 'سياسة الإرجاع', 'support': 'الدعم',
      'accept': 'قبول', 'acceptOrder': 'قبول الطلب', 'rejectOrder': 'رفض الطلب',
      'cancel.rejected': 'رفضه المورد', 'cancel.expired': 'ألغي تلقائياً — لم يرد المورد في الوقت المحدد', 'cancel.customer': 'تعذر علينا تنفيذ هذا الطلب. تم استرداد المبلغ المدفوع كاملاً.',
      'rr.requested': 'طلب إرجاع', 'rr.approved': 'تمت الموافقة على الإرجاع', 'rr.rejected': 'تم رفض الإرجاع',
      'rreason.damaged': 'بضاعة تالفة', 'rreason.wrong': 'منتج غير المطلوب', 'rreason.short': 'قطع ناقصة', 'rreason.other': 'سبب آخر',
      'tk.open': 'مفتوح', 'tk.closed': 'مغلق',
      'ntf.title': 'الإشعارات', 'ntf.empty': 'لا توجد إشعارات بعد', 'ntf.channels': 'ترسل أيضاً عبر واتساب والرسائل النصية والبريد الإلكتروني.',
      'ntf.order.new': 'طلب جديد {id} بانتظار القبول', 'ntf.order.reminder': 'تذكير: الطلب {id} ما زال بانتظار ردك وسيلغى إذا لم ترد.', 'ntf.order.late': 'لم يقبل الطلب {id} في الوقت المحدد — أرسل تذكير للمورد',
      'ntf.order.expired': 'ألغي الطلب {id} لعدم الرد في الوقت المحدد', 'ntf.order.rejected': 'رفض المورد الطلب {id}', 'ntf.order.confirmed': 'تم تأكيد طلبك {id}', 'ntf.order.cancelled': 'ألغي طلبك {id} وتم استرداد المبلغ',
      'ntf.return.new': 'طلب إرجاع للطلب {id}', 'ntf.return.approved': 'تمت الموافقة على إرجاع الطلب {id}', 'ntf.return.rejected': 'تم رفض إرجاع الطلب {id}',
      'ntf.ticket.new': 'طلب دعم جديد', 'ntf.ticket.reply': 'رد فريق الدعم على طلبك', 'ntf.vendor.new': 'طلب انضمام مورد جديد',
      'src.platform': 'يباع من جملة', 'src.vendor': 'مورد شريك موثّق', 'src.platform.short': 'جملة', 'src.vendor.short': 'مورد شريك',
      'src.platform.desc': 'منتج متوفر في مخازن جملة ويباع ويشحن مباشرة منها.', 'src.vendor.desc': 'منتج من مورد شريك موثّق. الدفع والتوصيل وخدمة العملاء عبر جملة.',
      'st.placed': 'تم الطلب', 'st.confirmed': 'مؤكد', 'st.packed': 'تم التجهيز', 'st.shipped': 'تم الشحن', 'st.delivered': 'تم التوصيل', 'st.cancelled': 'ملغي', 'st.returned': 'مرتجع',
      'pay.paid': 'مدفوع', 'pay.pending': 'بانتظار الدفع', 'pay.refunded': 'مسترد',
      'ps.approved': 'معروض', 'ps.pending': 'بانتظار الموافقة', 'ps.rejected': 'مرفوض', 'ps.draft': 'مسودة', 'ps.hidden': 'مخفي',
      'vs.approved': 'معتمد', 'vs.pending': 'قيد المراجعة', 'vs.rejected': 'مرفوض', 'vs.suspended': 'موقوف',
      'po.pending': 'مستحقات معلقة', 'po.paid': 'تم التحويل', 'po.na': '—',
      'stock.in': 'متوفر', 'stock.low': 'كمية محدودة', 'stock.out': 'غير متوفر',
      'rc.zatca': 'فاتورة ضريبية (متوافقة مع هيئة الزكاة والضريبة)', 'rc.simple': 'إيصال بسيط (غير ضريبي)',
      'by.customer': 'العميل', 'by.admin': 'فريق جملة', 'by.vendor': 'المورد', 'by.courier': 'شركة الشحن', 'by.system': 'النظام',
      'store.search': 'ابحث عن منتج أو رمز أو قسم…', 'store.sell': 'بع على جملة', 'store.track': 'تتبع الطلب', 'store.help': 'المساعدة: 920 000 000',
      'store.topline': 'أسعار الجملة · فواتير ضريبية · توصيل لجميع مناطق المملكة',
      'foot.about': 'جملة هي سوق الجملة للملابس والأزياء في المملكة العربية السعودية.', 'foot.shop': 'تسوق', 'foot.sellers': 'للموردين', 'foot.support': 'الدعم',
      'foot.apply': 'انضم كمورد', 'foot.vendorLogin': 'بوابة الموردين', 'foot.returns': 'الإرجاع والاسترداد', 'foot.deliveryInfo': 'معلومات التوصيل', 'foot.contact': 'المساعدة والتواصل', 'foot.vendorTerms': 'اتفاقية الموردين',
      'foot.rights': '© {y} شركة جملة للتجارة. جميع الحقوق محفوظة.', 'foot.vatline': 'الرقم الضريبي {vat} · السجل التجاري {cr}',
      'dash.viewStore': 'عرض المتجر', 'portal.admin': 'الإدارة', 'portal.vendor': 'بوابة الموردين',
      'demo.title': 'تجربة', 'demo.switch': 'تبديل الدور', 'demo.customer': 'عميل (مشتري)', 'demo.vendor': 'مورد', 'demo.vendorPending': 'مورد (بانتظار الموافقة)', 'demo.admin': 'المدير العام', 'demo.guest': 'زائر (بدون تسجيل)', 'demo.reset': 'إعادة ضبط البيانات', 'demo.resetQ': 'إعادة جميع البيانات التجريبية إلى وضعها الأصلي؟',
      'err.login': 'البريد الإلكتروني أو كلمة المرور غير صحيحة', 'err.emailUsed': 'هذا البريد مسجل مسبقاً', 'err.inactive': 'هذا الحساب معطل',
      'err.coupon.invalid': 'رمز الخصم غير صحيح', 'err.coupon.expired': 'انتهت صلاحية رمز الخصم', 'err.coupon.min': 'الحد الأدنى للطلب {amount} لاستخدام هذا الرمز', 'err.coupon.limit': 'تم استنفاد عدد مرات استخدام هذا الرمز',
      'empty.title': 'لا يوجد شيء بعد', 'empty.text': 'ستظهر العناصر هنا عند توفرها.',
      'days': 'أيام', 'today': 'اليوم', 'last7': 'آخر ٧ أيام', 'last30': 'آخر ٣٠ يوماً', 'last90': 'آخر ٩٠ يوماً', 'thisMonth': 'هذا الشهر'
    }
  });

  /* ------------------------------------------------------------------ */
  /* Auth                                                                */
  /* ------------------------------------------------------------------ */
  var PORTAL = { admin: 'admin.html', vendor: 'vendor.html', customer: 'index.html' };
  var Auth = {
    PORTAL: PORTAL,
    user: function () { return DB.session ? DB.users.filter(function (u) { return u.id === DB.session; })[0] || null : null; },
    /** the vendor record of the signed-in vendor user (or null) */
    vendor: function () { var u = Auth.user(); return u && u.vendorId ? DB.vendors.filter(function (v) { return v.id === u.vendorId; })[0] || null : null; },
    login: function (email, password) {
      var u = DB.users.filter(function (x) { return x.email.toLowerCase() === String(email).trim().toLowerCase(); })[0];
      if (!u || u.password !== password) return { ok: false, error: t('err.login') };
      if (!u.active) return { ok: false, error: t('err.inactive') };
      DB.session = u.id; DB.save(); return { ok: true, user: u };
    },
    loginAs: function (userId) { DB.session = userId; DB.save(); return Auth.user(); },
    logout: function () { DB.session = null; DB.save(); },
    /** Guard a page. Returns the user, or redirects to login.html and returns null. */
    require: function (role) {
      var u = Auth.user();
      if (u && (!role || u.role === role)) return u;
      var here = (location.pathname.split('/').pop() || 'index.html') + location.search + location.hash;
      location.replace('login.html?role=' + (role || '') + '&next=' + encodeURIComponent(here));
      return null;
    },
    registerCustomer: function (d) {
      if (DB.users.some(function (u) { return u.email.toLowerCase() === d.email.trim().toLowerCase(); })) return { ok: false, error: t('err.emailUsed') };
      var u = { id: uid('u'), role: 'customer', name: d.name, email: d.email.trim(), password: d.password, phone: d.phone || '', company: d.company || '', vat: d.vat || '', cr: d.cr || '', active: true, createdAt: Date.now(), addresses: [] };
      DB.users.push(u); DB.session = u.id; DB.save(); return { ok: true, user: u };
    },
    /** Vendor onboarding: creates a vendor user + a vendor application with status 'pending'. */
    applyVendor: function (d) {
      if (DB.users.some(function (u) { return u.email.toLowerCase() === d.email.trim().toLowerCase(); })) return { ok: false, error: t('err.emailUsed') };
      var vid = uid('v'), u = { id: uid('u'), role: 'vendor', vendorId: vid, name: d.contactName, email: d.email.trim(), password: d.password, phone: d.phone || '', active: true, createdAt: Date.now() };
      var v = { id: vid, code: 'V-' + (DB.seq.vendor++), userId: u.id, company: { en: d.companyEn || d.companyAr || '', ar: d.companyAr || d.companyEn || '' }, cr: d.cr || '', vat: d.vat || '', iban: d.iban || '', bank: d.bank || '', contactName: d.contactName, phone: d.phone || '', email: d.email.trim(), city: d.city || 'riyadh', address: d.address || '', categories: d.categories || [], docs: d.docs || [], status: 'pending', commission: DB.settings.defaultCommission, agreedAt: Date.now(), appliedAt: Date.now(), decidedAt: null, note: '' };
      DB.users.push(u); DB.vendors.push(v); DB.session = u.id; Notify.push('admin', 'vendor.new', ''); DB.save(); return { ok: true, user: u, vendor: v };
    }
  };

  /* ------------------------------------------------------------------ */
  /* Catalog & pricing                                                   */
  /* ------------------------------------------------------------------ */
  var Catalog = {
    byId: function (id) { return DB.products.filter(function (p) { return p.id === id; })[0] || null; },
    vendorById: function (id) { return DB.vendors.filter(function (v) { return v.id === id; })[0] || null; },
    cat: function (id) { return DB.categories.filter(function (c) { return c.id === id; })[0] || null; },
    city: function (id) { var c = DB.cities.filter(function (x) { return x.id === id; })[0]; return c ? L(c) : (id || ''); },
    /** 'platform' or 'vendor' — the ONLY seller information customers may see */
    sellerType: function (pOrSellerId) { var s = typeof pOrSellerId === 'string' ? pOrSellerId : pOrSellerId.sellerId; return s === 'platform' ? 'platform' : 'vendor'; },
    /** internal seller name — admin screens only, never the storefront */
    sellerName: function (sellerId) { if (sellerId === 'platform') return L(DB.settings.brand); var v = Catalog.vendorById(sellerId); return v ? L(v.company) : '—'; },
    /** is this product visible on the storefront? */
    isLive: function (p) {
      if (!p || p.status !== 'approved' || !p.active) return false;
      if (p.sellerId === 'platform') return true;
      var v = Catalog.vendorById(p.sellerId); return !!v && v.status === 'approved';
    },
    visible: function () { return DB.products.filter(Catalog.isLive); },
    /** pieces in one pack, and the smallest number of packs a buyer may order */
    packQty: function (p) { return Math.max(1, (p.pack && p.pack.qty) || 1); },
    minPacks: function (p) { return Math.max(1, Math.ceil((p.moq || 1) / Catalog.packQty(p))); },
    stockPacks: function (p) { return Math.floor(Math.max(0, p.stock) / Catalog.packQty(p)); },
    stockState: function (p) { return p.stock <= 0 || p.stock < p.moq ? 'out' : p.stock < p.moq * 5 ? 'low' : 'in'; },
    discountPct: function (p) { return p.discount && p.discount.pct > 0 && (!p.discount.until || p.discount.until > Date.now()) ? p.discount.pct : 0; }
  };

  var Pricing = {
    round: round,
    /** Unit price for buying `qty` pieces of product p (ex VAT). Applies quantity tiers, then any active discount. */
    unit: function (p, qty) {
      qty = Math.max(Number(qty) || 0, 0);
      var tiers = (p.tiers && p.tiers.length ? p.tiers : [{ min: p.moq || 1, price: p.price }]).slice().sort(function (a, b) { return a.min - b.min; });
      var tier = tiers[0];
      tiers.forEach(function (x) { if (qty >= x.min) tier = x; });
      var pct = Catalog.discountPct(p);
      return { list: tier.price, unit: round(tier.price * (1 - pct / 100)), tierMin: tier.min, discountPct: pct, base: tiers[0].price };
    },
    /** lowest possible unit price (best tier + discount) — for "from SAR x" labels */
    from: function (p) { var tiers = p.tiers && p.tiers.length ? p.tiers : [{ price: p.price }]; var low = Math.min.apply(null, tiers.map(function (x) { return x.price; })); return round(low * (1 - Catalog.discountPct(p) / 100)); },
    /** tiers with discount applied: [{min, max, list, unit}] */
    tiers: function (p) {
      var pct = Catalog.discountPct(p), tiers = (p.tiers || []).slice().sort(function (a, b) { return a.min - b.min; });
      return tiers.map(function (x, i) { return { min: x.min, max: tiers[i + 1] ? tiers[i + 1].min - 1 : null, list: x.price, unit: round(x.price * (1 - pct / 100)) }; });
    }
  };

  /* ------------------------------------------------------------------ */
  /* Cart                                                                */
  /* ------------------------------------------------------------------ */
  function couponCheck(code, subtotal) {
    if (!code) return { ok: false, error: '' };
    var c = DB.coupons.filter(function (x) { return x.code.toLowerCase() === String(code).trim().toLowerCase(); })[0];
    if (!c || !c.active) return { ok: false, error: t('err.coupon.invalid') };
    if (c.expires && c.expires < Date.now()) return { ok: false, error: t('err.coupon.expired') };
    if (c.limit && c.used >= c.limit) return { ok: false, error: t('err.coupon.limit') };
    if (subtotal < (c.minSubtotal || 0)) return { ok: false, error: t('err.coupon.min', { amount: UI.money(c.minSubtotal) }) };
    var amount = c.type === 'pct' ? round(subtotal * c.value / 100) : Math.min(c.value, subtotal);
    return { ok: true, coupon: c, amount: round(amount) };
  }
  var Cart = {
    /** raw lines: [{productId, packs}] — buyers order whole packs only, never a size or colour */
    lines: function () { return DB.cart; },
    /** total packs in the cart */
    count: function () { return DB.cart.reduce(function (a, l) { return a + l.packs; }, 0); },
    lineCount: function () { return DB.cart.length; },
    packsOf: function (productId) { var l = DB.cart.filter(function (x) { return x.productId === productId; })[0]; return l ? l.packs : 0; },
    add: function (productId, packs) {
      packs = Math.max(parseInt(packs, 10) || 0, 0); if (!packs) return;
      var l = DB.cart.filter(function (x) { return x.productId === productId; })[0];
      if (l) l.packs += packs; else DB.cart.push({ productId: productId, packs: packs });
      DB.save();
    },
    /** set the number of packs of cart line `index` (0 removes the line) */
    setQty: function (index, packs) { packs = Math.max(parseInt(packs, 10) || 0, 0); if (!DB.cart[index]) return; if (packs <= 0) DB.cart.splice(index, 1); else DB.cart[index].packs = packs; DB.save(); },
    remove: function (index) { DB.cart.splice(index, 1); DB.save(); },
    removeProduct: function (productId) { DB.cart = DB.cart.filter(function (l) { return l.productId !== productId; }); DB.save(); },
    clear: function () { DB.cart = []; DB.save(); },
    /**
     * Priced cart, one group per product. The tier price is based on the total PIECES (packs × pieces per pack).
     * returns { groups:[{index, product, packs, packQty, qty(pieces), unit, list, base, discountPct, packPrice, total, moqOk, stockOk}], subtotal, units(pieces), packs, ok, sellers:[ids] }
     */
    detail: function () {
      var groups = [];
      DB.cart.forEach(function (l, index) {
        var p = Catalog.byId(l.productId); if (!p || !Catalog.isLive(p)) return;
        var pq = Catalog.packQty(p);
        groups.push({ index: index, product: p, packs: l.packs, packQty: pq, qty: l.packs * pq });
      });
      var subtotal = 0, units = 0, packs = 0, ok = groups.length > 0, sellers = [];
      groups.forEach(function (g) {
        var pr = Pricing.unit(g.product, g.qty);
        g.unit = pr.unit; g.list = pr.list; g.base = pr.base; g.discountPct = pr.discountPct;
        g.packPrice = round(g.unit * g.packQty);
        g.total = round(g.qty * g.unit);
        g.moqOk = g.qty >= g.product.moq; g.stockOk = g.qty <= g.product.stock;
        if (!g.moqOk || !g.stockOk) ok = false;
        subtotal += g.total; units += g.qty; packs += g.packs;
        if (sellers.indexOf(g.product.sellerId) < 0) sellers.push(g.product.sellerId);
      });
      return { groups: groups, subtotal: round(subtotal), units: units, packs: packs, ok: ok, sellers: sellers };
    },
    /** totals for the checkout summary. opts: {coupon, deliveryMethod} */
    totals: function (opts) {
      opts = opts || {};
      var d = Cart.detail(), cp = couponCheck(opts.coupon, d.subtotal);
      var discount = cp.ok ? cp.amount : 0;
      var m = DB.settings.delivery.filter(function (x) { return x.id === opts.deliveryMethod; })[0];
      var shipping = !m ? 0 : (m.freeOver && d.subtotal - discount >= m.freeOver ? 0 : m.fee);
      var rate = DB.settings.vatRate, vat = round((d.subtotal - discount + shipping) * rate);
      return { subtotal: d.subtotal, units: d.units, discount: discount, coupon: cp.ok ? cp.coupon.code : '', couponError: opts.coupon && !cp.ok ? cp.error : '', shipping: shipping, vatRate: rate, vat: vat, total: round(d.subtotal - discount + shipping + vat), ok: d.ok, detail: d };
    },
    checkCoupon: couponCheck
  };

  /* ------------------------------------------------------------------ */
  /* Orders                                                              */
  /* ------------------------------------------------------------------ */
  var FLOW = ['placed', 'confirmed', 'packed', 'shipped', 'delivered'];
  var NEXT = { placed: ['confirmed', 'cancelled'], confirmed: ['packed', 'cancelled'], packed: ['shipped', 'cancelled'], shipped: ['delivered'], delivered: ['returned'], cancelled: [], returned: [] };
  var Orders = {
    STATUSES: ['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'],
    FLOW: FLOW,
    byId: function (id) { return DB.orders.filter(function (o) { return o.id === id; })[0] || null; },
    forCustomer: function (userId) { return DB.orders.filter(function (o) { return o.customerId === userId; }); },
    /** sellerId: 'platform' or a vendor id */
    forSeller: function (sellerId) { return DB.orders.filter(function (o) { return o.sellerId === sellerId; }); },
    customer: function (o) { return DB.users.filter(function (u) { return u.id === o.customerId; })[0] || null; },
    units: function (o) { return o.items.reduce(function (a, i) { return a + i.qty; }, 0); },
    isValid: function (o) { return o.status !== 'cancelled' && o.status !== 'returned'; },
    /** statuses the given role may move this order to. Vendors fulfil up to "shipped" (handover to courier); admin can do everything. */
    next: function (o, role) {
      var n = NEXT[o.status] || [];
      if (role === 'admin') return n.slice();
      /* a vendor accepts or rejects a new order with Orders.accept / Orders.reject — not through setStatus */
      if (role === 'vendor') return n.filter(function (s) { return s === 'packed' || s === 'shipped'; });
      if (role === 'customer') return o.status === 'placed' ? ['cancelled'] : [];
      return [];
    },
    setStatus: function (id, status, opts) {
      opts = opts || {};
      var o = Orders.byId(id); if (!o) return null;
      o.status = status;
      var entry = { status: status, at: Date.now(), by: opts.by || (Auth.user() ? Auth.user().role : 'system'), note: opts.note || '' };
      if (opts.reason) entry.reason = opts.reason;
      o.timeline.push(entry);
      if (opts.tracking) o.tracking = opts.tracking;
      if (status === 'shipped' && !o.tracking) o.tracking = 'SMSA' + Math.floor(100000000 + Math.random() * 899999999);
      if (status === 'cancelled' || status === 'returned') {
        o.items.forEach(function (it) { var p = Catalog.byId(it.productId); if (p) { p.stock += it.qty; p.sold = Math.max(0, (p.sold || 0) - it.qty); } });
        if (o.payment.status === 'paid') o.payment.status = 'refunded';
      }
      DB.save(); return o;
    },
    packs: function (o) { return o.items.reduce(function (a, i) { return a + (i.packs || 0); }, 0); },
    /* ---------- vendor acceptance: 24 h to accept, then a reminder, then automatic cancellation ---------- */
    /**
     * Where a vendor order stands in the acceptance window. null for platform orders and for orders already decided.
     * returns { deadline, cancelAt, late (reminder stage), reminded, msLeft (to the next step), hoursLeft }
     */
    acceptState: function (o) {
      if (!o || o.sellerId === 'platform' || o.status !== 'placed') return null;
      var H = 3600000, deadline = o.createdAt + (DB.settings.acceptHours || 24) * H, cancelAt = deadline + (DB.settings.acceptGraceHours || 0) * H, now = Date.now(), late = now >= deadline;
      var left = Math.max(0, (late ? cancelAt : deadline) - now);
      return { deadline: deadline, cancelAt: cancelAt, late: late, reminded: !!o.reminderAt, msLeft: left, hoursLeft: Math.ceil(left / H) };
    },
    /** the cancellation reason code of a cancelled order: 'rejected' (by vendor), 'expired' (no answer in time) or '' */
    cancelReason: function (o) { var e = o.timeline.filter(function (x) { return x.status === 'cancelled'; })[0]; return (e && e.reason) || ''; },
    accept: function (id) {
      var o = Orders.byId(id); if (!o || o.status !== 'placed') return null;
      Orders.setStatus(id, 'confirmed', { by: Auth.user() ? Auth.user().role : 'vendor' });
      Notify.push(o.customerId, 'order.confirmed', o.id);
      DB.save(); return o;
    },
    reject: function (id, reasonText) {
      var o = Orders.byId(id); if (!o || o.status !== 'placed') return null;
      Orders.setStatus(id, 'cancelled', { by: 'vendor', reason: 'rejected', note: reasonText || '' });
      Notify.push('admin', 'order.rejected', o.id); Notify.push(o.customerId, 'order.cancelled', o.id);
      DB.save(); return o;
    },
    /** send reminders and cancel unanswered vendor orders. Runs on every page load. */
    sweep: function () {
      var changed = false;
      DB.orders.forEach(function (o) {
        var a = Orders.acceptState(o); if (!a || !a.late) return;
        if (!o.reminderAt) { o.reminderAt = Date.now(); Notify.push(o.sellerId, 'order.reminder', o.id); Notify.push('admin', 'order.late', o.id); changed = true; }
        if (Date.now() >= a.cancelAt) {
          Orders.setStatus(o.id, 'cancelled', { by: 'system', reason: 'expired' });
          Notify.push(o.sellerId, 'order.expired', o.id); Notify.push('admin', 'order.expired', o.id); Notify.push(o.customerId, 'order.cancelled', o.id); changed = true;
        }
      });
      if (changed) DB.save();
      return changed;
    },
    /** DEMO ONLY: jump an unanswered vendor order to its next step (reminder, then auto-cancel) without waiting. */
    fastForward: function (id) {
      var o = Orders.byId(id), a = Orders.acceptState(o); if (!a) return null;
      var H = 3600000, age = (a.late ? (DB.settings.acceptHours + DB.settings.acceptGraceHours) : DB.settings.acceptHours) * H + 60000;
      o.createdAt = Date.now() - age; o.timeline[0].at = o.createdAt;
      if (a.late && !o.reminderAt) o.reminderAt = o.createdAt + DB.settings.acceptHours * H;
      Orders.sweep(); DB.save(); return o;
    },
    /* ---------- returns: customer asks, admin decides ---------- */
    deliveredAt: function (o) { var e = o.timeline.filter(function (x) { return x.status === 'delivered'; })[0]; return e ? e.at : null; },
    RETURN_REASONS: ['damaged', 'wrong', 'short', 'other'],
    canReturn: function (o) {
      if (!o || o.status !== 'delivered' || o.returnReq) return false;
      var d = Orders.deliveredAt(o); return !!d && Date.now() - d <= (DB.settings.returnDays || 7) * DAY;
    },
    requestReturn: function (id, reason, noteText) {
      var o = Orders.byId(id); if (!Orders.canReturn(o)) return null;
      o.returnReq = { status: 'requested', reason: reason || 'other', note: noteText || '', at: Date.now(), decidedAt: null, reply: '' };
      Notify.push('admin', 'return.new', o.id); DB.save(); return o;
    },
    /** admin decision. approve=true marks the order returned (stock back, payment refunded). */
    decideReturn: function (id, approve, reply) {
      var o = Orders.byId(id); if (!o || !o.returnReq || o.returnReq.status !== 'requested') return null;
      o.returnReq.status = approve ? 'approved' : 'rejected'; o.returnReq.decidedAt = Date.now(); o.returnReq.reply = reply || '';
      if (approve) Orders.setStatus(id, 'returned', { by: 'admin', note: reply || '' });
      Notify.push(o.customerId, approve ? 'return.approved' : 'return.rejected', o.id);
      DB.save(); return o;
    },
    setPayment: function (id, status) { var o = Orders.byId(id); if (o) { o.payment.status = status; DB.save(); } return o; },
    /** money split for an order: goods (net of discount), commission kept by platform, vendor earnings */
    earnings: function (o) {
      var goods = round(o.subtotal - o.discount), commission = round(goods * (o.commissionRate || 0) / 100);
      return { goods: goods, commission: commission, net: round(goods - commission) };
    },
    /**
     * Place an order from the cart. One order is created per seller (platform / each vendor) so each
     * can be fulfilled and tracked on its own; delivery fee and coupon are shared out by value.
     * opts: { address, deliveryMethod, paymentMethod, receiptType:'zatca'|'simple', buyer:{name,company,vat,cr}, coupon, notes }
     * returns { ok, orders:[...], groupId } or { ok:false, error }
     */
    place: function (opts) {
      var user = Auth.user(); if (!user) return { ok: false, error: 'auth' };
      var tot = Cart.totals({ coupon: opts.coupon, deliveryMethod: opts.deliveryMethod });
      if (!tot.ok) return { ok: false, error: 'cart' };
      var now = Date.now(), groupId = 'G' + String(now).slice(-7), bySeller = {}, order = [];
      tot.detail.groups.forEach(function (g) { if (!bySeller[g.product.sellerId]) { bySeller[g.product.sellerId] = []; order.push(g.product.sellerId); } bySeller[g.product.sellerId].push(g); });
      order.sort(function (a, b) { return a === 'platform' ? -1 : b === 'platform' ? 1 : 0; });
      var leftDisc = tot.discount, leftShip = tot.shipping, leftVat = tot.vat, created = [];
      order.forEach(function (sellerId, i) {
        var groups = bySeller[sellerId], items = [], sub = 0, last = i === order.length - 1;
        groups.forEach(function (g) {
          items.push({ productId: g.product.id, sku: g.product.sku, name: clone(g.product.name), art: g.product.art, hex: (g.product.colors && g.product.colors[0] && g.product.colors[0].hex) || '', pack: clone(g.product.pack || { qty: 1, sizes: '' }), packs: g.packs, qty: g.qty, unitPrice: g.unit, lineTotal: g.total });
          g.product.stock -= g.qty; g.product.sold = (g.product.sold || 0) + g.qty; sub += g.total;
        });
        sub = round(sub);
        var share = tot.subtotal ? sub / tot.subtotal : 0;
        var disc = last ? round(leftDisc) : round(tot.discount * share); leftDisc -= disc;
        var ship = last ? round(leftShip) : round(tot.shipping * share); leftShip -= ship;
        var vat = last ? round(leftVat) : round((sub - disc + ship) * tot.vatRate); leftVat -= vat;
        var vendor = Catalog.vendorById(sellerId);
        var pay = opts.paymentMethod || 'mada';
        var o = {
          id: 'JM-' + (DB.seq.order++), groupId: groupId, invoiceNo: DB.settings.invoice.prefix + '-' + new Date(now).getFullYear() + '-' + String(DB.seq.invoice++).padStart(5, '0'),
          customerId: user.id, sellerId: sellerId, items: items,
          subtotal: sub, discount: disc, coupon: tot.coupon, shipping: ship, vatRate: tot.vatRate, vat: vat, total: round(sub - disc + ship + vat),
          address: clone(opts.address || {}), deliveryMethod: opts.deliveryMethod, tracking: '',
          payment: { method: pay, status: pay === 'bank' ? 'pending' : 'paid' },
          receiptType: opts.receiptType === 'zatca' ? 'zatca' : 'simple',
          buyer: clone(opts.buyer || { name: user.name, company: user.company || '', vat: user.vat || '', cr: user.cr || '' }),
          notes: opts.notes || '', status: 'placed', timeline: [{ status: 'placed', at: now, by: 'customer' }], createdAt: now,
          commissionRate: vendor ? vendor.commission : 0, payoutStatus: vendor ? 'pending' : 'na', invoiceEdit: null
        };
        DB.orders.unshift(o); created.push(o);
        Notify.push(vendor ? sellerId : 'admin', 'order.new', o.id);
      });
      if (tot.coupon) { var c = DB.coupons.filter(function (x) { return x.code === tot.coupon; })[0]; if (c) c.used++; }
      DB.cart = []; DB.save();
      return { ok: true, orders: created, groupId: groupId };
    }
  };

  /* ------------------------------------------------------------------ */
  /* Notifications, support tickets, auto-translation                    */
  /* ------------------------------------------------------------------ */
  /**
   * In-app notifications. `to` is 'admin', a vendor id ('v1') or a customer user id.
   * In the real system the same events also go out by WhatsApp / SMS / email — here they are only listed in the portal.
   * types: order.new, order.reminder, order.late, order.expired, order.rejected, order.confirmed, order.cancelled,
   *        return.new, return.approved, return.rejected, ticket.new, ticket.reply, vendor.new   (text: t('ntf.' + type, {id}))
   */
  var Notify = {
    push: function (to, type, orderId) { DB.notifications.unshift({ id: uid('n'), to: to, type: type, orderId: orderId || '', at: Date.now(), read: false }); if (DB.notifications.length > 300) DB.notifications.length = 300; },
    list: function (to) { return DB.notifications.filter(function (n) { return n.to === to; }); },
    unread: function (to) { return Notify.list(to).filter(function (n) { return !n.read; }).length; },
    markRead: function (to) { Notify.list(to).forEach(function (n) { n.read = true; }); DB.save(); },
    text: function (n) { return t('ntf.' + n.type, { id: n.orderId }); },
    /** the inbox id of the signed-in user: 'admin', their vendor id, or their user id */
    me: function () { var u = Auth.user(); return !u ? '' : u.role === 'admin' ? 'admin' : u.role === 'vendor' ? u.vendorId : u.id; }
  };

  /** Help desk. Customers and vendors write to the platform (never to each other); the admin replies. */
  var Support = {
    /** d: { subject, message, orderId?, name?, contact? } — works for guests too */
    open: function (d) {
      var u = Auth.user();
      var tk = { id: 'T-' + (DB.seq.ticket++), userId: u ? u.id : '', role: u ? u.role : 'guest', name: d.name || (u ? u.name : ''), contact: d.contact || (u ? (u.phone || u.email) : ''), orderId: d.orderId || '', subject: d.subject || '', message: d.message || '', at: Date.now(), status: 'open', reply: '', repliedAt: null };
      DB.tickets.unshift(tk); Notify.push('admin', 'ticket.new', tk.orderId); DB.save(); return tk;
    },
    list: function () { return DB.tickets.slice().sort(function (a, b) { return b.at - a.at; }); },
    mine: function () { var u = Auth.user(); return u ? Support.list().filter(function (x) { return x.userId === u.id; }) : []; },
    byId: function (id) { return DB.tickets.filter(function (x) { return x.id === id; })[0] || null; },
    openCount: function () { return DB.tickets.filter(function (x) { return x.status === 'open'; }).length; },
    /** admin reply; close=true also closes the ticket */
    reply: function (id, text, close) {
      var tk = Support.byId(id); if (!tk) return null;
      tk.reply = text || tk.reply; tk.repliedAt = Date.now(); if (close) tk.status = 'closed';
      if (tk.userId) { var u = DB.users.filter(function (x) { return x.id === tk.userId; })[0]; if (u) Notify.push(u.role === 'vendor' ? u.vendorId : u.id, 'ticket.reply', tk.orderId); }
      DB.save(); return tk;
    },
    /** wa.me link of the platform support number */
    whatsapp: function (text) { return 'https://wa.me/' + String(DB.settings.support.whatsapp).replace(/[^0-9]/g, '') + (text ? '?text=' + encodeURIComponent(text) : ''); }
  };

  /* Auto-translation for product forms. MOCKUP: a small built-in word list stands in for a real translation
     service, so a seller can type one language and get a draft of the other, which they can still edit. */
  var WORDS = [['t-shirt', 'تيشيرت'], ['shirt', 'قميص'], ['polo', 'بولو'], ['thobe', 'ثوب'], ['abaya', 'عباءة'], ['dress', 'فستان'], ['pants', 'بنطال'], ['trousers', 'بنطال'], ['jeans', 'جينز'], ['hoodie', 'هودي'], ['jacket', 'جاكيت'], ['tracksuit', 'بدلة رياضية'], ['jersey', 'قميص رياضي'], ['uniform', 'زي موحد'], ['scarf', 'وشاح'], ['shemagh', 'شماغ'], ['ghutra', 'غترة'], ['cap', 'قبعة'], ['bag', 'حقيبة'], ['socks', 'جوارب'], ['sandals', 'صندل'], ['sneakers', 'حذاء رياضي'], ['shoes', 'أحذية'], ['set', 'طقم'], ['pack', 'عبوة'], ['carton', 'كرتون'],
    ['cotton', 'قطن'], ['linen', 'كتان'], ['wool', 'صوف'], ['polyester', 'بوليستر'], ['denim', 'دنيم'], ['leather', 'جلد'], ['silk', 'حرير'], ['fabric', 'قماش'], ['blend', 'مخلوط'],
    ['men', 'رجالي'], ['mens', 'رجالي'], ['women', 'نسائي'], ['womens', 'نسائي'], ['kids', 'أطفال'], ['girls', 'بناتي'], ['boys', 'ولادي'], ['school', 'مدرسي'], ['sports', 'رياضي'], ['sport', 'رياضي'], ['winter', 'شتوي'], ['summer', 'صيفي'], ['classic', 'كلاسيكي'], ['premium', 'فاخر'], ['embroidered', 'مطرز'], ['plain', 'سادة'], ['printed', 'مطبوع'], ['soft', 'ناعم'], ['heavy', 'ثقيل'], ['light', 'خفيف'], ['new', 'جديد'], ['quality', 'جودة'], ['high', 'عالية'], ['wholesale', 'جملة'], ['assorted', 'متنوعة'], ['sizes', 'مقاسات'], ['size', 'مقاس'], ['colors', 'ألوان'], ['colours', 'ألوان'], ['pieces', 'قطع'], ['piece', 'قطعة'],
    ['white', 'أبيض'], ['black', 'أسود'], ['navy', 'كحلي'], ['grey', 'رمادي'], ['gray', 'رمادي'], ['beige', 'بيج'], ['olive', 'زيتي'], ['red', 'أحمر'], ['blue', 'أزرق'], ['green', 'أخضر'], ['brown', 'بني'], ['pink', 'وردي'],
    ['with', 'مع'], ['and', 'و'], ['for', 'لـ'], ['of', 'من'], ['in', 'في'], ['the', ''], ['a', ''], ['made', 'مصنوع'], ['saudi', 'سعودي']];
  /** I18n.translate('Classic cotton shirt', 'ar') -> draft translation (to: 'ar' | 'en'). Unknown words are kept as typed. */
  I18n.translate = function (text, to) {
    var toAr = to === 'ar', map = {};
    WORDS.forEach(function (w) { var k = toAr ? w[0] : w[1]; if (k && map[k] == null) map[k] = toAr ? w[1] : w[0]; });
    var words = String(text || '').split(/(\s+)/).map(function (w) {
      if (/^\s*$/.test(w)) return w;
      var m = w.match(/^([^\w\u0600-\u06FF]*)(.*?)([^\w\u0600-\u06FF]*)$/), core = m[2], key = toAr ? core.toLowerCase().replace(/[’']s?$/, '') : core.replace(/^ال/, '');
      var hit = map[key] != null ? map[key] : (!toAr && map[core] != null ? map[core] : null);
      if (hit == null) return w;
      if (!toAr && hit) hit = hit.charAt(0).toUpperCase() === hit.charAt(0) ? hit : hit;
      return m[1] + hit + m[3];
    }).join('').replace(/\s{2,}/g, ' ').trim();
    if (!toAr && words) words = words.charAt(0).toUpperCase() + words.slice(1);
    return words;
  };

  /* ------------------------------------------------------------------ */
  /* Reports                                                             */
  /* ------------------------------------------------------------------ */
  var Reports = {
    /** opts: {from (ms), to (ms), sellerId ('platform' | vendorId | undefined = all)} */
    build: function (opts) {
      opts = opts || {};
      var from = opts.from || 0, to = opts.to || Date.now() + DAY;
      var inRange = DB.orders.filter(function (o) { return o.createdAt >= from && o.createdAt <= to && (!opts.sellerId || o.sellerId === opts.sellerId); });
      var valid = inRange.filter(Orders.isValid);
      var R = { orders: valid, all: inRange, count: valid.length, units: 0, goods: 0, shipping: 0, vat: 0, total: 0, discount: 0, commission: 0, vendorNet: 0, platformGoods: 0, vendorGoods: 0, byStatus: {}, byDay: [], byCategory: [], bySeller: [], byCity: [], top: [], cancelled: 0, returned: 0 };
      var day = {}, cat = {}, seller = {}, prod = {}, city = {};
      inRange.forEach(function (o) { R.byStatus[o.status] = (R.byStatus[o.status] || 0) + 1; });
      R.cancelled = R.byStatus.cancelled || 0; R.returned = R.byStatus.returned || 0;
      valid.forEach(function (o) {
        var e = Orders.earnings(o), u = Orders.units(o);
        R.units += u; R.goods += e.goods; R.shipping += o.shipping; R.vat += o.vat; R.total += o.total; R.discount += o.discount; R.commission += e.commission;
        if (o.sellerId === 'platform') R.platformGoods += e.goods; else { R.vendorGoods += e.goods; R.vendorNet += e.net; }
        var d = new Date(o.createdAt), key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        if (!day[key]) day[key] = { date: key, total: 0, goods: 0, orders: 0 };
        day[key].total += o.total; day[key].goods += e.goods; day[key].orders++;
        if (!seller[o.sellerId]) seller[o.sellerId] = { id: o.sellerId, name: Catalog.sellerName(o.sellerId), orders: 0, units: 0, goods: 0, commission: 0, net: 0 };
        var s = seller[o.sellerId]; s.orders++; s.units += u; s.goods += e.goods; s.commission += e.commission; s.net += e.net;
        var cid = o.address && o.address.city || '—';
        if (!city[cid]) city[cid] = { id: cid, name: Catalog.city(cid), orders: 0, total: 0 };
        city[cid].orders++; city[cid].total += o.total;
        o.items.forEach(function (it) {
          var p = Catalog.byId(it.productId), cidd = p ? p.cat : 'other';
          if (!cat[cidd]) { var c = Catalog.cat(cidd); cat[cidd] = { id: cidd, name: c ? L(c) : cidd, units: 0, total: 0 }; }
          cat[cidd].units += it.qty; cat[cidd].total += it.lineTotal;
          if (!prod[it.productId]) prod[it.productId] = { productId: it.productId, name: L(it.name), sku: it.sku, art: it.art, sellerId: o.sellerId, units: 0, total: 0 };
          prod[it.productId].units += it.qty; prod[it.productId].total += it.lineTotal;
        });
      });
      ['goods', 'shipping', 'vat', 'total', 'discount', 'commission', 'vendorNet', 'platformGoods', 'vendorGoods'].forEach(function (k) { R[k] = round(R[k]); });
      R.aov = R.count ? round(R.total / R.count) : 0;
      /* platform revenue = own goods + commission earned on vendor goods */
      R.platformRevenue = round(R.platformGoods + R.commission);
      function vals(o, key) { return Object.keys(o).map(function (k) { var x = o[k]; ['total', 'goods', 'commission', 'net'].forEach(function (f) { if (typeof x[f] === 'number') x[f] = round(x[f]); }); return x; }).sort(function (a, b) { return b[key] - a[key]; }); }
      R.byDay = Object.keys(day).sort().map(function (k) { day[k].total = round(day[k].total); day[k].goods = round(day[k].goods); return day[k]; });
      R.byCategory = vals(cat, 'total'); R.bySeller = vals(seller, 'goods'); R.byCity = vals(city, 'total'); R.top = vals(prod, 'total');
      return R;
    },
    /** fill missing days so charts have a continuous axis. returns [{date, total, goods, orders}] */
    series: function (R, from, to) {
      var out = [], map = {}; R.byDay.forEach(function (d) { map[d.date] = d; });
      var d = new Date(from); d.setHours(0, 0, 0, 0);
      var end = new Date(to || Date.now());
      while (d <= end) {
        var key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        out.push(map[key] || { date: key, total: 0, goods: 0, orders: 0 });
        d.setDate(d.getDate() + 1);
      }
      return out;
    }
  };

  /* ------------------------------------------------------------------ */
  /* Art — product imagery (inline SVG, no network)                      */
  /* ------------------------------------------------------------------ */
  var SHAPES = {
    tshirt: 'M72 42 50 52 24 78l18 20 16-12v82h84V86l16 12 18-20-26-26-22-10q-28 20-56 0Z',
    thobe: 'M80 24 58 34 30 108l18 9 16-38-8 100h88l-8-100 16 38 18-9-28-74-22-10q-20 14-40 0Z',
    abaya: 'M84 22q16 12 32 0l22 12 40 96-21 9-11-28 12 72H42l12-72-11 28-21-9 40-96Z',
    hoodie: 'M74 40 48 52 22 138l22 8 16-52-2 78h84l-2-78 16 52 22-8-26-86-26-12q-26 26-52 0Z',
    pants: 'M64 28h72l10 148h-38l-8-96-8 96H54Z',
    dress: 'M82 24h36l8 34-10 16 44 104H40L84 74 74 58Z',
    shoe: 'M28 128q34-4 54-36l24 16q26 20 66 26v22H28Z',
    bag: 'M48 78h104l10 94H38Z',
    cap: 'M46 122q0-62 54-62t54 62l32 10-32 6H46Z',
    scarf: 'M44 56h112v88H44Z'
  };
  function tint(hex, a) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255;
    return 'rgb(' + Math.round(r + (255 - r) * a) + ',' + Math.round(g + (255 - g) * a) + ',' + Math.round(b + (255 - b) * a) + ')';
  }
  var Art = {
    SHAPES: SHAPES,
    /** returns an html string (<img> if the product has an uploaded image, otherwise an <svg> illustration) */
    product: function (p, colorHex) {
      if (p && p.image) return '<img src="' + esc(p.image) + '" alt="' + esc(L(p.name)) + '" loading="lazy">';
      var kind = (p && p.art) || 'tshirt', hex = colorHex || (p && p.colors && p.colors[0] && p.colors[0].hex) || '#0e6b4e';
      return Art.shape(kind, hex);
    },
    shape: function (kind, hex) {
      var path = SHAPES[kind] || SHAPES.tshirt, n = parseInt(hex.slice(1), 16), lum = (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255));
      var light = lum > 200, bg = light ? '#e9e6dc' : tint(hex, 0.86), stroke = light ? '#c9c4b4' : 'rgba(0,0,0,.14)';
      var extra = '';
      if (kind === 'bag') extra = '<path d="M76 78q0-38 24-38t24 38" fill="none" stroke="' + hex + '" stroke-width="7" stroke-linecap="round"/>';
      if (kind === 'scarf') extra = '<path d="M44 78h112M44 100h112M44 122h112M72 56v88M100 56v88M128 56v88" stroke="' + (light ? '#d5d0c0' : 'rgba(255,255,255,.35)') + '" stroke-width="3"/>';
      if (kind === 'thobe' || kind === 'hoodie') extra = '<path d="M100 44v' + (kind === 'thobe' ? 46 : 126) + '" stroke="' + stroke + '" stroke-width="2"/>';
      if (kind === 'shoe') extra = '<path d="M28 144h144" stroke="#fff" stroke-width="5" opacity=".8"/>';
      return '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid slice">' +
        '<rect width="200" height="200" fill="' + bg + '"/>' +
        '<ellipse cx="100" cy="184" rx="62" ry="6" fill="rgba(0,0,0,.07)"/>' +
        '<path d="' + path + '" fill="' + hex + '" stroke="' + stroke + '" stroke-width="2" stroke-linejoin="round"/>' + extra + '</svg>';
    }
  };

  /* ------------------------------------------------------------------ */
  /* UI                                                                  */
  /* ------------------------------------------------------------------ */
  var ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.2a1 1 0 0 0 1 .8h9.3a1 1 0 0 0 1-.8L20.5 7H6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.3a7 7 0 0 1 4 5.7"/>',
    store: '<path d="M4 9v11h16V9"/><path d="M2.5 9 4.5 4h15l2 5a3 3 0 0 1-5.6 1 3.2 3.2 0 0 1-5.8 0A3 3 0 0 1 2.5 9z"/><path d="M9.5 20v-5h5v5"/>',
    tag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.3"/>',
    truck: '<path d="M2 6h12v10H2zM14 9h4l4 4v3h-8z"/><circle cx="6.5" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/>',
    chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-5M12 16V8M16 16v-3M20 16V6"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3.1 14H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 3.1V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    edit: '<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m14.5 6.5 3 3"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M3 3l18 18M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.5 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7a10 10 0 0 0 4.3-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    download: '<path d="M12 3v12M7 10.5l5 4.5 5-4.5M4 20h16"/>', upload: '<path d="M12 16V4M7 8.5 12 4l5 4.5M4 20h16"/>',
    printer: '<path d="M7 8V3h10v5M7 17H4v-7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7h-3"/><path d="M7 14h10v7H7z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    chevronRight: '<path d="m9 5 7 7-7 7"/>', chevronLeft: '<path d="m15 5-7 7 7 7"/>', chevronDown: '<path d="m5 9 7 7 7-7"/>',
    arrowRight: '<path d="M4 12h16M13 5l7 7-7 7"/>', arrowLeft: '<path d="M20 12H4M11 5l-7 7 7 7"/>',
    logout: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 16l4-4-4-4M14 12H3"/>',
    file: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    receipt: '<path d="M5 3v18l2.5-1.5L10 21l2-1.5 2 1.5 2.5-1.5L19 21V3z"/><path d="M9 8h6M9 12h6"/>',
    wallet: '<path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v11a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1V10a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2z"/><circle cx="16.5" cy="14.5" r="1.2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    shield: '<path d="M12 3 4 6v6c0 4.6 3.2 7.7 8 9 4.8-1.3 8-4.4 8-9V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
    alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17.2v.1"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.1"/>',
    filter: '<path d="M3 5h18l-7 8v6l-4-2v-4z"/>',
    percent: '<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.800l1.1-6.1L3.200 9.400l6.1-.8z"/>',
    pin: '<path d="M12 21s7-6.2 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
    phone: '<path d="M5 3h4l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.500-4L3 9M3 4v5h5M4 13a8 8 0 0 0 14.500 4L21 15M21 20v-5h-5"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
    building: '<path d="M4 21V4a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v17M15 9h4a1 1 0 0 1 1 1v11M2 21h20M8 7h3M8 11h3M8 15h3"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    heart: '<path d="M12 20s-8-5-8-11a4.500 4.500 0 0 1 8-2.800A4.500 4.500 0 0 1 20 9c0 6-8 11-8 11z"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m4 18 5-5 4 4 3-3 4 4"/>',
    more: '<circle cx="5" cy="12" r="1.400"/><circle cx="12" cy="12" r="1.400"/><circle cx="19" cy="12" r="1.400"/>'
  };
  var FLIP = { chevronRight: 1, chevronLeft: 1, arrowRight: 1, arrowLeft: 1, logout: 1, truck: 1, external: 1 };

  var UI = {
    esc: esc,
    icon: function (name, cls) { return '<svg class="ico ' + (FLIP[name] ? 'flip ' : '') + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>'; },
    num: function (n, dec) { return Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec == null ? 2 : dec }); },
    /** "SAR 1,250.00" / "1,250.00 ر.س" */
    money: function (n, opts) {
      var v = Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: opts && opts.dec === 0 ? 0 : 2, maximumFractionDigits: opts && opts.dec === 0 ? 0 : 2 });
      return I18n.rtl ? v + ' ' + DB.settings.currency.ar : DB.settings.currency.en + ' ' + v;
    },
    /** compact money for KPI tiles: SAR 12.4K */
    moneyShort: function (n) {
      n = Number(n || 0); var v = Math.abs(n) >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : Math.abs(n) >= 1e4 ? (n / 1e3).toFixed(1) + 'K' : n.toLocaleString('en-US', { maximumFractionDigits: 0 });
      return I18n.rtl ? v + ' ' + DB.settings.currency.ar : DB.settings.currency.en + ' ' + v;
    },
    date: function (ts) { return new Date(ts).toLocaleDateString(I18n.rtl ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); },
    dateShort: function (ts) { return new Date(ts).toLocaleDateString(I18n.rtl ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { day: 'numeric', month: 'short' }); },
    dateTime: function (ts) { return new Date(ts).toLocaleString(I18n.rtl ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); },
    /** Hijri (Umm al-Qura) date, used on tax invoices */
    hijri: function (ts) { try { return new Date(ts).toLocaleDateString((I18n.rtl ? 'ar-SA' : 'en') + '-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } },
    initials: function (name) { return String(name || '?').split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join('').toUpperCase(); },

    statusBadge: function (status) {
      var cls = { placed: 'badge-info', confirmed: 'badge-info', packed: 'badge-warn', shipped: 'badge-warn', delivered: 'badge-ok', cancelled: 'badge-danger', returned: 'badge-danger' }[status] || '';
      return '<span class="badge ' + cls + '">' + esc(t('st.' + status)) + '</span>';
    },
    payBadge: function (status) { var cls = { paid: 'badge-ok', pending: 'badge-warn', refunded: '' }[status] || ''; return '<span class="badge ' + cls + '">' + esc(t('pay.' + status)) + '</span>'; },
    productStatusBadge: function (p) {
      var s = p.status === 'approved' && !p.active ? 'hidden' : p.status;
      var cls = { approved: 'badge-ok', pending: 'badge-warn', rejected: 'badge-danger', hidden: '', draft: '' }[s] || '';
      return '<span class="badge ' + cls + '">' + esc(t('ps.' + s)) + '</span>';
    },
    vendorStatusBadge: function (status) { var cls = { approved: 'badge-ok', pending: 'badge-warn', rejected: 'badge-danger', suspended: 'badge-danger' }[status] || ''; return '<span class="badge ' + cls + '">' + esc(t('vs.' + status)) + '</span>'; },
    stockBadge: function (p) { var s = Catalog.stockState(p); var cls = { in: 'badge-ok', low: 'badge-warn', out: 'badge-danger' }[s]; return '<span class="badge ' + cls + '">' + esc(t('stock.' + s)) + '</span>'; },
    /** Customers are never told who supplies a product (own stock or a vendor): the whole store is one seller.
        Kept as a no-op so nothing customer-facing can show a seller label by accident. Admin screens use Catalog.sellerName. */
    sourceBadge: function () { return ''; },
    /** "Pack of 12 · S-2, M-4, L-4, XL-2" for a product or an order item */
    packLabel: function (x) { var k = x && x.pack; if (!k) return ''; return t('packOf', { n: UI.num(k.qty) }) + (k.sizes ? ' · ' + k.sizes : ''); },
    /** "2 h left" / "45 min left" style countdown text for Orders.acceptState(o).msLeft */
    timeLeft: function (ms) { var m = Math.max(0, Math.round(ms / 60000)); return m >= 60 ? t('left.h', { n: UI.num(Math.round(m / 60)) }) : t('left.m', { n: UI.num(m) }); },
    thumb: function (p, cls) { return '<span class="thumb ' + (cls || '') + '">' + Art.product(p) + '</span>'; },
    /** thumbnail for an order line item (uses the color that was ordered) */
    itemThumb: function (it, cls) { var p = Catalog.byId(it.productId); return '<span class="thumb ' + (cls || '') + '">' + (p && p.image ? Art.product(p) : Art.shape(it.art || (p && p.art) || 'tshirt', it.hex || (it.color && it.color.hex) || '#0e6b4e')) + '</span>'; },
    empty: function (title, text, icon) { return '<div class="empty">' + UI.icon(icon || 'box') + '<h3>' + esc(title || t('empty.title')) + '</h3><p>' + esc(text == null ? t('empty.text') : text) + '</p></div>'; },

    langToggle: function () {
      return '<div class="lang" role="group" aria-label="Language"><button type="button" data-lang="en" class="' + (I18n.lang === 'en' ? 'active' : '') + '">EN</button><button type="button" data-lang="ar" class="' + (I18n.lang === 'ar' ? 'active' : '') + '">عربي</button></div>';
    },

    toast: function (msg, kind) {
      var box = document.querySelector('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; document.body.appendChild(box); }
      var el = document.createElement('div'); el.className = 'toast' + (kind === 'error' ? ' err' : ''); el.setAttribute('role', 'status');
      el.innerHTML = UI.icon(kind === 'error' ? 'alert' : 'check') + '<span>' + esc(msg) + '</span>'; box.appendChild(el);
      setTimeout(function () { el.remove(); }, 3200);
    },

    /**
     * UI.modal({ title, body: htmlString, size: 'sm'|'lg', actions: [{label, kind:'primary'|'danger'|'ghost', onClick(close, modalEl)}], onOpen(modalEl) })
     * returns { el, close }. An action without onClick just closes.
     */
    modal: function (cfg) {
      var back = document.createElement('div'); back.className = 'modal-back';
      var acts = (cfg.actions || []).map(function (a, i) {
        var cls = a.kind === 'primary' ? 'btn-primary' : a.kind === 'danger' ? 'btn-danger-solid' : a.kind === 'ghost' ? 'btn-ghost' : '';
        return '<button type="button" class="btn ' + cls + '" data-act="' + i + '">' + esc(a.label) + '</button>';
      }).join('');
      back.innerHTML = '<div class="modal ' + (cfg.size || '') + '" role="dialog" aria-modal="true"><div class="modal-head"><h3>' + esc(cfg.title || '') + '</h3><button type="button" class="btn btn-ghost btn-icon btn-sm" data-close aria-label="' + esc(t('close')) + '">' + UI.icon('x') + '</button></div><div class="modal-body">' + (cfg.body || '') + '</div>' + (acts ? '<div class="modal-foot">' + acts + '</div>' : '') + '</div>';
      var el = back.querySelector('.modal');
      function close() { back.remove(); document.removeEventListener('keydown', onKey); if (cfg.onClose) cfg.onClose(); }
      function onKey(e) { if (e.key === 'Escape') close(); }
      back.addEventListener('mousedown', function (e) { if (e.target === back) close(); });
      back.querySelector('[data-close]').addEventListener('click', close);
      back.querySelectorAll('[data-act]').forEach(function (b) {
        b.addEventListener('click', function () { var a = cfg.actions[+b.dataset.act]; if (a.onClick) a.onClick(close, el); else close(); });
      });
      document.addEventListener('keydown', onKey); document.body.appendChild(back);
      if (cfg.onOpen) cfg.onOpen(el);
      var first = el.querySelector('.modal-body input, .modal-body select, .modal-body textarea'); if (first) first.focus();
      return { el: el, close: close };
    },
    /** returns Promise<boolean> */
    confirm: function (message, opts) {
      opts = opts || {};
      return new Promise(function (res) {
        var done = false;
        UI.modal({ title: opts.title || t('areYouSure'), size: 'sm', body: '<p>' + esc(message) + '</p>', onClose: function () { if (!done) res(false); },
          actions: [{ label: t('cancel'), kind: 'ghost' }, { label: opts.ok || t('confirm'), kind: opts.danger ? 'danger' : 'primary', onClick: function (close) { done = true; close(); res(true); } }] });
      });
    },
    /** returns Promise<string|null> — e.g. to ask for a rejection reason */
    promptText: function (title, opts) {
      opts = opts || {};
      return new Promise(function (res) {
        var done = false;
        UI.modal({ title: title, size: 'sm', body: '<div class="field"><label>' + esc(opts.label || '') + '</label><textarea class="textarea" data-val placeholder="' + esc(opts.placeholder || '') + '">' + esc(opts.value || '') + '</textarea></div>', onClose: function () { if (!done) res(null); },
          actions: [{ label: t('cancel'), kind: 'ghost' }, { label: opts.ok || t('confirm'), kind: opts.danger ? 'danger' : 'primary', onClick: function (close, el) {
            var v = el.querySelector('[data-val]').value.trim(); if (opts.required && !v) { el.querySelector('[data-val]').classList.add('invalid'); return; } done = true; close(); res(v);
          } }] });
      });
    },
    /** read all named inputs of a form/container into an object (checkbox -> boolean, number -> Number) */
    formData: function (root) {
      var o = {};
      root.querySelectorAll('[name]').forEach(function (el) {
        if (el.type === 'checkbox') { if (el.dataset.multi != null) { o[el.name] = o[el.name] || []; if (el.checked) o[el.name].push(el.value); } else o[el.name] = el.checked; }
        else if (el.type === 'radio') { if (el.checked) o[el.name] = el.value; else if (!(el.name in o)) o[el.name] = ''; }
        else if (el.type === 'number') o[el.name] = el.value === '' ? '' : Number(el.value);
        else o[el.name] = el.value.trim();
      });
      return o;
    },
    /** mark empty [required] fields invalid; returns true when the form is valid */
    validate: function (root) {
      var ok = true;
      root.querySelectorAll('[required]').forEach(function (el) { var bad = !String(el.value).trim(); el.classList.toggle('invalid', bad); if (bad) ok = false; });
      if (!ok) { var f = root.querySelector('.invalid'); if (f) f.focus(); }
      return ok;
    },
    downloadCSV: function (filename, rows) {
      var csv = rows.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })); a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    },
    /** read an image <input type=file> file and downscale it to a small JPEG data URL (keeps localStorage light) */
    readImage: function (file, max) {
      max = max || 480;
      return new Promise(function (res, rej) {
        var fr = new FileReader(); fr.onerror = rej;
        fr.onload = function () {
          var img = new Image(); img.onerror = rej;
          img.onload = function () {
            var s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
            c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
            var ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
            res(c.toDataURL('image/jpeg', 0.8));
          };
          img.src = fr.result;
        };
        fr.readAsDataURL(file);
      });
    },

    /* ---- charts (pure HTML/SVG) ---- */
    /** vertical bars. items: [{label, value, title?}] */
    chartBars: function (items, opts) {
      opts = opts || {}; var max = Math.max.apply(null, items.map(function (i) { return i.value; }).concat([1])), h = opts.height || 180;
      var every = Math.ceil(items.length / (opts.maxLabels || 10));
      return '<div class="bars" style="height:' + h + 'px">' + items.map(function (it, i) {
        return '<div class="b" title="' + esc(it.title || (it.label + ': ' + UI.num(it.value))) + '"><i style="height:' + Math.max(1, it.value / max * (h - 26)) + 'px"></i><span>' + (i % every === 0 ? esc(it.label) : '&nbsp;') + '</span></div>';
      }).join('') + '</div>';
    },
    /** horizontal ranked bars. items: [{label, value, display?}] */
    chartHBars: function (items) {
      var max = Math.max.apply(null, items.map(function (i) { return i.value; }).concat([1]));
      return items.map(function (it) {
        return '<div class="hbar"><span class="truncate">' + esc(it.label) + '</span><span class="track"><span class="fill" style="width:' + (it.value / max * 100) + '%;display:block"></span></span><span class="num strong">' + esc(it.display != null ? it.display : UI.num(it.value)) + '</span></div>';
      }).join('');
    },
    /** area line chart. points: [{label, value}] */
    chartLine: function (points, opts) {
      opts = opts || {}; var W = 640, H = opts.height || 180, pad = 6;
      if (!points.length) return '';
      var max = Math.max.apply(null, points.map(function (p) { return p.value; }).concat([1]));
      var step = points.length > 1 ? (W - pad * 2) / (points.length - 1) : 0;
      var xy = points.map(function (p, i) { return [pad + i * step, H - pad - (p.value / max) * (H - pad * 2 - 8)]; });
      var line = xy.map(function (c, i) { return (i ? 'L' : 'M') + c[0].toFixed(1) + ' ' + c[1].toFixed(1); }).join(' ');
      var area = line + ' L' + xy[xy.length - 1][0].toFixed(1) + ' ' + (H - pad) + ' L' + xy[0][0].toFixed(1) + ' ' + (H - pad) + ' Z';
      var grid = [0.25, 0.5, 0.75].map(function (g) { var y = H - pad - g * (H - pad * 2 - 8); return '<path d="M' + pad + ' ' + y + 'H' + (W - pad) + '" stroke="#efede6" stroke-width="1"/>'; }).join('');
      var id = 'lg' + Math.random().toString(36).slice(2, 7);
      return '<div class="linechart" dir="ltr"><svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" style="height:' + H + 'px"><defs><linearGradient id="' + id + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0e6b4e" stop-opacity=".22"/><stop offset="1" stop-color="#0e6b4e" stop-opacity="0"/></linearGradient></defs>' + grid + '<path d="' + area + '" fill="url(#' + id + ')"/><path d="' + line + '" fill="none" stroke="#0e6b4e" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg><div class="axis"><span>' + esc(points[0].label) + '</span><span>' + esc(points[Math.floor(points.length / 2)].label) + '</span><span>' + esc(points[points.length - 1].label) + '</span></div></div>';
    },

    brandHtml: function (sub) {
      return '<span class="brand-mark">' + (I18n.rtl ? 'ج' : 'J') + '</span><span>' + esc(L(DB.settings.brand)) + (sub ? ' <small>' + esc(sub) + '</small>' : '') + '</span>';
    },

    /**
     * Storefront header + footer. Call once on customer-facing pages:
     *   UI.storeChrome({ headerEl, footerEl })  — both optional; if omitted they are inserted at the start/end of <body>.
     * Re-renders itself on language / cart / session changes.
     */
    storeChrome: function (cfg) {
      cfg = cfg || {};
      var head = cfg.headerEl || document.getElementById('storeHeader'), foot = cfg.footerEl || document.getElementById('storeFooter');
      if (!head) { head = document.createElement('div'); head.id = 'storeHeader'; document.body.insertBefore(head, document.body.firstChild); }
      if (!foot) { foot = document.createElement('div'); foot.id = 'storeFooter'; document.body.appendChild(foot); }
      function draw() {
        var u = Auth.user(), q = '', c = Cart.count();
        var m = /[?&]q=([^&]*)/.exec(location.hash); if (m) q = decodeURIComponent(m[1]);
        var account;
        if (!u) account = '<a class="btn btn-ghost" href="login.html">' + UI.icon('user') + '<span class="hide-sm">' + esc(t('signIn')) + '</span></a>';
        else {
          var items = u.role === 'customer'
            ? '<a href="account.html#/orders">' + UI.icon('box') + esc(t('myOrders')) + '</a><a href="account.html#/profile">' + UI.icon('user') + esc(t('myAccount')) + '</a>'
            : '<a href="' + PORTAL[u.role] + '">' + UI.icon('grid') + esc(t(u.role === 'admin' ? 'portal.admin' : 'portal.vendor')) + '</a>';
          account = '<div class="menu"><button type="button" class="btn btn-ghost" data-menu>' + '<span class="avatar">' + esc(UI.initials(u.name)) + '</span><span class="hide-sm">' + esc(u.name.split(' ')[0]) + '</span></button><div class="menu-pop hidden">' + items + '<hr><button type="button" data-logout>' + UI.icon('logout') + esc(t('signOut')) + '</button></div></div>';
        }
        head.innerHTML =
          '<div class="store-top no-print"><div class="wrap"><span class="hide-xs">' + esc(t('store.topline')) + '</span><span class="row" style="gap:18px"><a href="login.html?tab=vendor">' + esc(t('store.sell')) + '</a><a href="account.html#/orders" class="hide-xs">' + esc(t('store.track')) + '</a><a href="index.html#/help">' + esc(t('help')) + '</a></span></div></div>' +
          '<header class="store-head no-print"><div class="wrap">' +
          '<a class="brand" href="index.html#/">' + UI.brandHtml() + '</a>' +
          '<form class="search" data-search role="search"><input class="input" name="q" type="search" autocomplete="off" placeholder="' + esc(t('store.search')) + '" value="' + esc(q) + '" aria-label="' + esc(t('search')) + '">' + UI.icon('search') + '</form>' +
          '<nav class="store-nav"><a class="btn btn-ghost hide-sm" href="index.html#/shop">' + esc(t('shop')) + '</a>' + UI.langToggle() + account +
          '<a class="btn btn-ghost btn-icon cart-btn" href="index.html#/cart" aria-label="' + esc(t('cart')) + '">' + UI.icon('cart') + (c ? '<span class="cart-count">' + (c > 999 ? '999+' : c) + '</span>' : '') + '</a></nav>' +
          '</div></header>';
        var co = DB.settings.company;
        foot.innerHTML = '<footer class="store-foot no-print"><div class="wrap"><div class="grid g4">' +
          '<div><a class="brand" href="index.html#/">' + UI.brandHtml() + '</a><p class="mt-1">' + esc(t('foot.about')) + '</p></div>' +
          '<div><h4>' + esc(t('foot.shop')) + '</h4>' + DB.categories.slice(0, 5).map(function (c2) { return '<a href="index.html#/shop?cat=' + c2.id + '">' + esc(L(c2)) + '</a>'; }).join('') + '</div>' +
          '<div><h4>' + esc(t('foot.sellers')) + '</h4><a href="login.html?tab=vendor">' + esc(t('foot.apply')) + '</a><a href="vendor.html">' + esc(t('foot.vendorLogin')) + '</a><a href="index.html#/info/vendor-terms">' + esc(t('foot.vendorTerms')) + '</a></div>' +
          '<div><h4>' + esc(t('foot.support')) + '</h4><a href="account.html#/orders">' + esc(t('store.track')) + '</a><a href="index.html#/info/delivery">' + esc(t('foot.deliveryInfo')) + '</a><a href="index.html#/info/returns">' + esc(t('foot.returns')) + '</a><a href="index.html#/info/terms">' + esc(t('terms')) + '</a><a href="index.html#/help">' + esc(t('foot.contact')) + '</a></div>' +
          '</div><div class="legal"><span>' + esc(t('foot.rights', { y: new Date().getFullYear() })) + '</span><span class="ltr">' + esc(t('foot.vatline', { vat: co.vat, cr: co.cr })) + '</span></div></div></footer>';
      }
      head.addEventListener('submit', function (e) {
        var f = e.target.closest('[data-search]'); if (!f) return; e.preventDefault();
        location.href = 'index.html#/shop?q=' + encodeURIComponent(f.q.value.trim());
      });
      head.addEventListener('click', function (e) {
        var m = e.target.closest('[data-menu]'); if (m) { m.nextElementSibling.classList.toggle('hidden'); return; }
        if (e.target.closest('[data-logout]')) { Auth.logout(); location.href = 'index.html'; }
      });
      document.addEventListener('click', function (e) { if (!e.target.closest('.store-head .menu')) { var p = head.querySelector('.menu-pop'); if (p) p.classList.add('hidden'); } });
      document.addEventListener('langchange', draw); document.addEventListener('dbchange', function () {
        var el = head.querySelector('.cart-btn'), c = Cart.count(); if (!el) return;
        var b = el.querySelector('.cart-count'); if (c && !b) { b = document.createElement('span'); b.className = 'cart-count'; el.appendChild(b); }
        if (b) { if (c) b.textContent = c > 999 ? '999+' : c; else b.remove(); }
      });
      draw();
      return { refresh: draw };
    },

    /**
     * Dashboard shell for admin.html and vendor.html (sidebar + top bar + routed content).
     *   UI.dash({
     *     role: 'admin' | 'vendor',
     *     portal: () => 'Admin',                               // small label beside the logo
     *     nav: () => [{ id, icon, label, badge?, sep? }],      // sep: 'Section title' renders a group heading before the item
     *     routes: { dashboard(el, args, query) {...}, ... },   // el = content element; args = extra hash segments
     *     home: 'dashboard',
     *     titles: () => ({ dashboard: 'Dashboard', ... })      // optional, defaults to the nav label
     *   })
     * Navigation is hash based: #/orders, #/orders/JM-10001, #/products?status=pending
     * After changing data call Router.refresh() to redraw the current screen and the sidebar badges.
     */
    dash: function (cfg) {
      var user = Auth.require(cfg.role); if (!user) return null;
      document.body.innerHTML = '<div class="dash" id="dash"><aside class="dash-side no-print" id="dashSide"></aside><div style="min-width:0"><header class="dash-top no-print" id="dashTop"></header><main class="dash-main" id="view"></main></div></div>';
      var side = document.getElementById('dashSide'), top = document.getElementById('dashTop'), root = document.getElementById('dash');
      function chrome() {
        var nav = cfg.nav(), cur = Router.name || cfg.home, u = Auth.user() || user;
        side.innerHTML = '<a class="brand" href="#/' + cfg.home + '">' + UI.brandHtml(cfg.portal ? cfg.portal() : '') + '</a>' +
          nav.map(function (n) { return (n.sep ? '<div class="sep">' + esc(n.sep) + '</div>' : '') + '<a class="dash-link ' + (n.id === cur ? 'active' : '') + '" href="#/' + n.id + '">' + UI.icon(n.icon) + '<span>' + esc(n.label) + '</span>' + (n.badge ? '<span class="badge">' + esc(n.badge) + '</span>' : '') + '</a>'; }).join('') +
          '<div class="foot"><a class="dash-link" href="index.html" target="_blank" rel="noopener">' + UI.icon('external') + '<span>' + esc(t('dash.viewStore')) + '</span></a></div>';
        var titles = cfg.titles ? cfg.titles() : {}, item = nav.filter(function (n) { return n.id === cur; })[0];
        top.innerHTML = '<button type="button" class="btn btn-ghost btn-icon dash-burger" data-burger aria-label="Menu">' + UI.icon('menu') + '</button><h1 class="grow truncate">' + esc(titles[cur] || (item ? item.label : '')) + '</h1>' + UI.langToggle() +
          '<div class="menu"><button type="button" class="btn btn-ghost" data-menu><span class="avatar">' + esc(UI.initials(u.name)) + '</span><span class="hide-sm">' + esc(u.name) + '</span>' + UI.icon('chevronDown', 'ico-sm') + '</button><div class="menu-pop hidden"><div class="small muted" style="padding:8px 10px">' + esc(u.email) + '</div><hr><button type="button" data-logout>' + UI.icon('logout') + esc(t('signOut')) + '</button></div></div>';
      }
      root.addEventListener('click', function (e) {
        if (e.target.closest('[data-burger]')) { root.classList.toggle('open'); return; }
        var m = e.target.closest('[data-menu]'); if (m) { m.nextElementSibling.classList.toggle('hidden'); return; }
        if (e.target.closest('[data-logout]')) { Auth.logout(); location.href = 'login.html'; return; }
        if (e.target.closest('.dash-link') || e.target === root) root.classList.remove('open');
        var p = top.querySelector('.menu-pop'); if (p && !e.target.closest('.menu')) p.classList.add('hidden');
      });
      Router.start({ mount: '#view', routes: cfg.routes, home: cfg.home, onChange: chrome });
      setTimeout(UI.demoBar, 0);
      return { refresh: Router.refresh };
    },

    /** floating role switcher so the client can jump between customer / vendor / admin during the demo */
    demoBar: function () {
      if (document.body.hasAttribute('data-no-demo') || document.querySelector('.demo')) return;
      var el = document.createElement('div'); el.className = 'demo no-print';
      function draw() {
        var u = Auth.user();
        el.innerHTML = '<div class="menu-pop hidden"><div class="cap">' + esc(t('demo.switch')) + '</div>' +
          '<button type="button" data-as="u_c1" data-to="index.html">' + UI.icon('cart') + esc(t('demo.customer')) + '</button>' +
          '<button type="button" data-as="u_v1" data-to="vendor.html">' + UI.icon('store') + esc(t('demo.vendor')) + '</button>' +
          '<button type="button" data-as="u_v3" data-to="vendor.html">' + UI.icon('clock') + esc(t('demo.vendorPending')) + '</button>' +
          '<button type="button" data-as="u_admin" data-to="admin.html">' + UI.icon('shield') + esc(t('demo.admin')) + '</button>' +
          '<button type="button" data-as="" data-to="index.html">' + UI.icon('user') + esc(t('demo.guest')) + '</button><hr>' +
          '<button type="button" data-reset>' + UI.icon('refresh') + esc(t('demo.reset')) + '</button></div>' +
          '<button type="button" data-toggle>' + UI.icon('layers', 'ico-sm') + esc(t('demo.title')) + ' · ' + esc(u ? t(u.role === 'admin' ? 'demo.admin' : u.role === 'vendor' ? 'demo.vendor' : 'demo.customer') : t('demo.guest')) + '</button>';
      }
      el.addEventListener('click', function (e) {
        if (e.target.closest('[data-toggle]')) { el.querySelector('.menu-pop').classList.toggle('hidden'); return; }
        var b = e.target.closest('[data-as]'); if (b) { if (b.dataset.as) Auth.loginAs(b.dataset.as); else Auth.logout(); location.href = b.dataset.to; return; }
        if (e.target.closest('[data-reset]')) { UI.confirm(t('demo.resetQ'), { danger: true }).then(function (ok) { if (ok) DB.reset(); }); }
      });
      document.addEventListener('click', function (e) { if (!el.contains(e.target)) { var p = el.querySelector('.menu-pop'); if (p) p.classList.add('hidden'); } });
      document.addEventListener('langchange', draw);
      draw(); document.body.appendChild(el);
    }
  };

  /* ------------------------------------------------------------------ */
  /* Router (hash based)                                                 */
  /* ------------------------------------------------------------------ */
  var Router = {
    name: '', args: [], query: {}, _cfg: null,
    parse: function () {
      var h = location.hash.replace(/^#\/?/, ''), qi = h.indexOf('?'), q = {};
      if (qi > -1) { h.slice(qi + 1).split('&').forEach(function (kv) { if (!kv) return; var p = kv.split('='); q[decodeURIComponent(p[0])] = decodeURIComponent((p[1] || '').replace(/\+/g, ' ')); }); h = h.slice(0, qi); }
      var parts = h.split('/').filter(Boolean).map(decodeURIComponent);
      return { name: parts[0] || '', args: parts.slice(1), query: q };
    },
    /**
     * Router.start({ mount: '#view' | element, routes: { name(el, args, query) }, home: 'name', onChange(name) })
     * Unknown routes fall back to `home`. Re-renders on hashchange and on language change.
     */
    start: function (cfg) {
      Router._cfg = cfg;
      var el = typeof cfg.mount === 'string' ? document.querySelector(cfg.mount) : cfg.mount;
      Router.el = el;
      function render(keepScroll) {
        var r = Router.parse(); if (!cfg.routes[r.name]) { r.name = cfg.home; r.args = []; }
        Router.name = r.name; Router.args = r.args; Router.query = r.query;
        if (cfg.onChange) cfg.onChange(r.name);
        var y = window.scrollY;
        el.innerHTML = '';
        try { cfg.routes[r.name](el, r.args, r.query); }
        catch (err) { console.error(err); el.innerHTML = '<div class="notice danger">' + esc(String(err && err.message || err)) + '</div>'; }
        window.scrollTo(0, keepScroll ? y : 0);
      }
      Router._render = render;
      window.addEventListener('hashchange', function () { render(false); });
      document.addEventListener('langchange', function () { render(true); });
      render(false);
    },
    /** redraw the current screen (keeps scroll position). Call after you change data. */
    refresh: function () { if (Router._render) Router._render(true); },
    /** navigate: Router.go('#/orders/JM-10001') */
    go: function (hash) { if (location.hash === hash) Router.refresh(); else location.hash = hash; },
    /** build a hash with query params: Router.url('shop', {cat:'men', q:'thobe'}) -> '#/shop?cat=men&q=thobe' */
    url: function (path, query) {
      var qs = Object.keys(query || {}).filter(function (k) { return query[k] !== '' && query[k] != null; }).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(query[k]); }).join('&');
      return '#/' + path + (qs ? '?' + qs : '');
    }
  };

  /* global language toggle + demo bar */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-lang]');
    if (b && b.closest('.lang')) I18n.setLang(b.dataset.lang);
  });
  document.addEventListener('langchange', function () {
    document.querySelectorAll('.lang [data-lang]').forEach(function (b) { b.classList.toggle('active', b.dataset.lang === I18n.lang); });
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', UI.demoBar); else setTimeout(UI.demoBar, 0);
  Orders.sweep();

  window.DB = DB; window.I18n = I18n; window.Auth = Auth; window.Catalog = Catalog; window.Pricing = Pricing; window.Cart = Cart;
  window.Orders = Orders; window.Notify = Notify; window.Support = Support; window.Reports = Reports; window.UI = UI; window.Router = Router; window.Art = Art;
  window.t = t; window.L = L;
})();
