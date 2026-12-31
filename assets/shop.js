/* ==========================================================================
   Jumla — customer storefront (shop.js)
   Routes: #/  #/shop  #/product/<id>  #/cart  #/checkout  #/done/<groupId>  #/help
           #/info/terms  #/info/vendor-terms  #/info/returns  #/info/delivery
   Depends on core.js globals (DB, I18n, t, L, Auth, Catalog, Pricing, Cart,
   Orders, Support, UI, Router, Art). Buyers buy whole packs only and never see who
   supplies a product: no vendor name and no own-stock / vendor-stock hint anywhere.
   ========================================================================== */
(function () {
  'use strict';

  var esc = UI.esc;

  /* ------------------------------------------------------------------ */
  /* strings                                                             */
  /* ------------------------------------------------------------------ */
  I18n.add({
    en: {
      'shop.title.home': 'Wholesale clothing for retailers',
      'shop.hero.eyebrow': 'Wholesale marketplace · Saudi Arabia',
      'shop.hero.title': 'Stock your store at wholesale prices.',
      'shop.hero.text': 'Buy apparel in bulk, packed and ready for your shelves. Order by the pack, get a lower price per piece as you order more, and a ZATCA-compliant tax invoice with every order.',
      'shop.hero.cta': 'Browse the catalog',
      'shop.hero.stat.products': 'live products', 'shop.hero.stat.cats': 'categories', 'shop.hero.stat.cities': 'cities served',
      'shop.hero.card': 'How bulk pricing works', 'shop.hero.cardNote': 'The price per piece drops automatically as your total quantity grows.',
      'shop.cats.title': 'Shop by category', 'shop.cats.count': '{n} products',
      'shop.featured.title': 'Featured products', 'shop.featured.sub': 'Fast-moving lines selected by our buying team',
      'shop.deals.title': 'Current deals', 'shop.deals.sub': 'Limited-time discounts, applied on top of quantity pricing',
      'shop.viewAll': 'View all',
      'shop.how.title': 'How it works',
      'shop.how.1.t': 'Choose products', 'shop.how.1.d': 'Browse by category. Each product is sold in packs with the sizes listed.',
      'shop.how.2.t': 'Unlock bulk prices', 'shop.how.2.d': 'Choose how many packs you need. The price per piece drops as your quantity grows.',
      'shop.how.3.t': 'Pay and get your VAT invoice', 'shop.how.3.d': 'Pay by mada, card, Apple Pay, STC Pay or bank transfer and receive a tax invoice.',
      'shop.how.4.t': 'Track your delivery', 'shop.how.4.d': 'Follow every shipment from confirmation to your door.',
      'shop.trust.1.t': 'ZATCA-compliant invoices', 'shop.trust.1.d': 'Tax invoices with your company VAT and CR details.',
      'shop.trust.2.t': 'Quality checked', 'shop.trust.2.d': 'Every product is reviewed before it goes on sale.',
      'shop.trust.3.t': 'Secure payments', 'shop.trust.3.d': 'mada, cards, Apple Pay, STC Pay and bank transfer.',
      'shop.trust.4.t': 'Kingdom-wide delivery', 'shop.trust.4.d': 'Tracked delivery to every region, or pickup in Riyadh.',
      'shop.sell.title': 'Are you a manufacturer or wholesaler?',
      'shop.sell.text': 'Reach retailers across the Kingdom. Jumla handles payments, invoicing and delivery for you.',
      'shop.sell.cta': 'Apply as a vendor',

      'shop.fromPrice': 'From {price} / piece', 'shop.perPiece': '{price} / piece', 'shop.perPack': '{price} / pack', 'shop.off': '{n}% off',
      'shop.exVatNote': 'Prices exclude 15% VAT',

      'shop.catalog': 'All products', 'shop.results': '{n} products', 'shop.results1': '1 product',
      'shop.filters': 'Filters', 'shop.f.category': 'Category', 'shop.f.allCats': 'All categories',
      'shop.f.availability': 'Availability & offers',
      'shop.f.sale': 'On sale', 'shop.f.stock': 'In stock only',
      'shop.sort': 'Sort by', 'shop.sort.featured': 'Featured', 'shop.sort.priceAsc': 'Price: low to high', 'shop.sort.priceDesc': 'Price: high to low',
      'shop.sort.newest': 'Newest', 'shop.sort.best': 'Best selling',
      'shop.clear': 'Clear filters', 'shop.searchFor': 'Results for “{q}”', 'shop.removeFilter': 'Remove filter',
      'shop.empty.title': 'No products match your filters', 'shop.empty.text': 'Try another search term or clear some filters.',
      'shop.showResults': 'Show {n} results',

      'shop.pd.notFound': 'This product is not available', 'shop.pd.notFoundText': 'It may have been removed or is no longer offered.',
      'shop.backToShop': 'Back to shop',
      'shop.pd.tiers': 'Quantity pricing',
      'shop.pd.tierRange': '{a}–{b} packs', 'shop.pd.tierPlus': '{a}+ packs', 'shop.pd.tierPcs': '{a}–{b} pcs', 'shop.pd.tierPcsPlus': '{a}+ pcs', 'shop.pd.save': 'Save {n}%',
      'shop.pd.thQty': 'You order', 'shop.pd.thPiece': 'Per piece', 'shop.pd.thPack': 'Per pack',
      'shop.pd.tierNote': 'The more packs you order, the lower the price of every piece. The price applies to the whole quantity.',
      'shop.pd.packTitle': 'Ordered by the pack',
      'shop.pd.packText': 'Each pack contains {n} pieces in these sizes: {sizes}. Sizes and colours are packed as listed — you only choose how many packs.',
      'shop.pd.order': 'Choose your quantity', 'shop.pd.howMany': 'Number of packs',
      'shop.pd.calc': '{packs} × {per} pcs = {pcs} pieces',
      'shop.pd.pcs': '{n} pcs', 'shop.pd.packsPcs': '{packs} · {pcs} pcs', 'shop.pack1': '1 pack', 'shop.minPack1': 'Min. order 1 pack',
      'shop.pd.totalPcs': 'Total pieces', 'shop.pd.lineTotal': 'Total (excl. VAT)', 'shop.pd.savings': 'You save vs. base price',
      'shop.pd.nudge': 'Add {n} more to pay {price} per piece.',
      'shop.pd.bestTier': 'You have unlocked the best price for this product.',
      'shop.pd.belowMoq': 'Minimum order is {moq} packs. Add {n} more to continue.',
      'shop.pd.overStock': 'Only {n} packs are available.',
      'shop.pd.allInCart': 'All available packs are already in your cart.',
      'shop.pd.inCart': 'Already in your cart: {n}. Pricing uses the combined quantity.',
      'shop.pd.add': 'Add to cart', 'shop.pd.added': '{n} added to your cart', 'shop.pd.goCart': 'Go to cart',
      'shop.pd.outTitle': 'Currently out of stock', 'shop.pd.outText': 'This product cannot be ordered right now. Browse similar products below.',
      'shop.pd.details': 'Product details', 'shop.pd.fabric': 'Fabric', 'shop.pd.colors': 'Colours in the pack', 'shop.pd.available': 'Available',
      'shop.pd.desc': 'Description', 'shop.pd.delivery': 'Delivery & returns',
      'shop.pd.deliveryText': 'Delivery across the Kingdom in {eta}. Free standard delivery on orders over {amount}.',
      'shop.pd.returnText': 'Damaged, wrong or missing goods can be returned within {n} days of delivery.',
      'shop.pd.moreDelivery': 'Delivery information', 'shop.pd.moreReturns': 'Return policy',
      'shop.pd.related': 'More in {cat}',
      'shop.dec': 'Decrease', 'shop.inc': 'Increase',

      'shop.cart.title': 'Your cart', 'shop.cart.items': '{n} products · {k} packs · {p} pieces',
      'shop.cart.empty.title': 'Your cart is empty', 'shop.cart.empty.text': 'Browse the catalog and add products by the pack to get started.',
      'shop.cart.tier': 'Tier {min}+ packs', 'shop.cart.removeProduct': 'Remove',
      'shop.cart.continue': 'Continue shopping', 'shop.cart.summary': 'Order summary',
      'shop.cart.coupon': 'Coupon code', 'shop.cart.couponApplied': 'Coupon {code} applied', 'shop.cart.couponRemove': 'Remove coupon',
      'shop.cart.deliveryLater': 'Calculated at checkout', 'shop.cart.checkout': 'Proceed to checkout',
      'shop.cart.blocked': 'Resolve the highlighted items before checkout.',
      'shop.cart.split': 'Your order will arrive in {n} separate shipments, each with its own tracking number and invoice.',
      'shop.cart.moqWarn': 'Minimum order for this product is {moq} packs — add {n} more.',
      'shop.cart.stockWarn': 'Only {n} packs available — please reduce the quantity.',
      'shop.cart.gone': 'Some items are no longer available and were removed from your cart.',
      'shop.cart.packsFor': 'Number of packs — {name}',

      'shop.co.title': 'Checkout',
      'shop.co.notCustomer': 'Ordering needs a customer account',
      'shop.co.notCustomerText': 'You are signed in as {role}. Sign in with a customer account to place orders.',
      'shop.co.signInCustomer': 'Sign in as a customer', 'shop.role.admin': 'an administrator', 'shop.role.vendor': 'a vendor',
      'shop.co.s1': 'Delivery address', 'shop.co.s2': 'Delivery method', 'shop.co.s3': 'Payment method', 'shop.co.s4': 'Receipt type', 'shop.co.s5': 'Order notes',
      'shop.co.newAddr': 'Add a new address', 'shop.co.addrLabel': 'Address label', 'shop.co.addrLabelPh': 'e.g. Main shop',
      'shop.co.recipient': 'Recipient name', 'shop.co.district': 'District', 'shop.co.street': 'Street', 'shop.co.building': 'Building no.', 'shop.co.postal': 'Postal code',
      'shop.co.saveAddr': 'Save address', 'shop.co.addrSaved': 'Address saved',
      'shop.co.freeOver': 'Free over {amount}', 'shop.co.freeNow': 'Free for this order',
      'shop.co.bankInfo': 'Transfer the order total to the account below. Your order is confirmed once the payment is received.',
      'shop.co.bank': 'Bank', 'shop.co.beneficiary': 'Beneficiary', 'shop.co.refNote': 'Use your order number as the transfer reference.',
      'shop.co.cardMock': 'Demo: payment is simulated and no amount will be charged.',
      'shop.co.soonNote': 'Not available yet',
      'shop.co.zatcaDesc': 'For VAT-registered businesses. Shows your company name, VAT and CR numbers.',
      'shop.co.simpleDesc': 'A simple receipt without your company tax details.',
      'shop.co.companyName': 'Company name', 'shop.co.saveProfile': 'Save these details to my profile',
      'shop.co.vatHint': '15 digits, starts and ends with 3', 'shop.co.crHint': '10 digits',
      'shop.co.notesPh': 'Delivery instructions, preferred time, packing requests…',
      'shop.co.place': 'Place order',
      'shop.co.agree': 'I agree to the {terms} and {returns}.',
      'shop.co.agreeNeeded': 'Tick the box to agree to the terms before placing your order.',
      'shop.co.fix': 'Please complete the highlighted fields.', 'shop.co.cartIssue': 'Your cart needs attention before checkout.',
      'shop.co.editCart': 'Edit cart', 'shop.co.shipments': 'Delivered as {n} separate shipments.',
      'shop.err.phone': 'Enter a valid Saudi mobile number', 'shop.err.postal': 'Postal code must be 5 digits',
      'shop.err.vat': 'VAT number must be 15 digits, starting and ending with 3', 'shop.err.cr': 'CR number must be 10 digits',

      'shop.done.title': 'Thank you — your order is placed',
      'shop.done.text': 'You can follow its progress at any time from My orders.',
      'shop.done.split': 'Your purchase was placed as {n} orders. Each one ships separately with its own tracking number and invoice.',
      'shop.done.shipment': 'Shipment {i} of {n}', 'shop.done.ref': 'Reference {id}', 'shop.done.invoice': 'View tax invoice', 'shop.done.receipt': 'View receipt',
      'shop.done.bankPending': 'Awaiting your bank transfer of {amount} to {iban}.',
      'shop.done.notFound': 'We could not find this order.',

      'shop.info.draft': 'Placeholder text for the demo. The final legal wording will be supplied by the company.',
      'shop.info.updated': 'Last updated: {date}',
      'shop.info.delivery.intro': 'We deliver to every region of the Kingdom. Each order is packed, handed to our courier and tracked until it reaches you.',
      'shop.info.options': 'Delivery options', 'shop.info.fee': 'Fee', 'shop.info.eta': 'Estimated time',
      'shop.info.tracking': 'Tracking', 'shop.info.trackingText': 'Once your order ships you receive a tracking number. You can follow every step from My orders.',
      'shop.info.split': 'Separate shipments', 'shop.info.splitText': 'Some orders arrive in more than one shipment. Each shipment has its own order number, tracking and invoice; you pay once at checkout.',
      'shop.info.cities': 'Main cities served',

      'shop.info.returns.intro': 'We want every wholesale order to arrive right. If something is wrong, we will make it right.',
      'shop.info.r1.t': 'Return window', 'shop.info.r1.d': 'You can request a return within {n} days of delivery.',
      'shop.info.r5.t': 'What can be returned', 'shop.info.r5.d': 'Goods that arrived damaged or faulty, wrong items (a different product, pack or quantity than ordered) and missing items.',
      'shop.info.r2.t': 'How to request a return',
      'shop.info.r2.d': 'Open the order in My orders and choose “Request a return”. Pick the reason and add a short note or photos. Our team reviews every request and approves or declines it — usually within 2 business days.',
      'shop.info.r3.t': 'Refunds', 'shop.info.r3.d': 'Once a return is approved we arrange collection. The refund goes back to the original payment method within 5–10 business days after the goods are checked.',
      'shop.info.r4.t': 'Not returnable', 'shop.info.r4.d': 'Change of mind, goods that have been worn, washed or altered, and items with custom labels or printing.',

      'shop.info.terms.intro': 'These terms apply to every purchase made on Jumla. By placing an order you accept them.',
      'shop.info.t1.t': 'Your account', 'shop.info.t1.d': 'Jumla sells to businesses and retailers. Keep your company name, VAT and CR details accurate — they are printed on your tax invoices.',
      'shop.info.t2.t': 'Ordering by the pack', 'shop.info.t2.d': 'Products are sold in packs exactly as described on the product page (pieces per pack and the sizes in it). Sizes and colours cannot be chosen separately. Each product has a minimum order in packs.',
      'shop.info.t3.t': 'Prices and payment', 'shop.info.t3.d': 'Prices are per piece and exclude 15% VAT. The price per piece depends on the total quantity of that product in your order. Payment is taken when you place the order; bank transfers must arrive before the order is processed.',
      'shop.info.t4.t': 'Delivery', 'shop.info.t4.d': 'Delivery times are estimates. An order may arrive in several shipments, each with its own tracking number and invoice.',
      'shop.info.t5.t': 'Cancellations', 'shop.info.t5.d': 'If we cannot fulfil an order, we cancel it and refund any payment in full.',
      'shop.info.t6.t': 'Returns', 'shop.info.t6.d': 'Returns follow our return policy.',
      'shop.info.t7.t': 'Support', 'shop.info.t7.d': 'All questions and complaints are handled by Jumla customer support.',
      'shop.info.t8.t': 'Governing law', 'shop.info.t8.d': 'These terms are governed by the laws of the Kingdom of Saudi Arabia.',

      'shop.info.vendor.intro': 'This agreement applies to every vendor selling through Jumla. Vendors accept it when they apply.',
      'shop.info.v1.t': 'Commission', 'shop.info.v1.d': 'Jumla charges a commission on the value of goods in each delivered order, at the rate agreed between the vendor and the platform. The standard rate is {pct}%. Jumla may change a vendor’s rate by mutual agreement; the current rate is always shown in the vendor portal.',
      'shop.info.v2.t': 'Payouts', 'shop.info.v2.d': 'The order value minus commission is paid to the vendor’s registered bank account (IBAN) after the order has been delivered, in the next payout cycle.',
      'shop.info.v3.t': 'Accepting orders within {h} hours', 'shop.info.v3.d': 'Vendors are notified of each new order and must accept it, or reject it with a reason, within {h} hours. A reminder is sent if there is no answer; if there is still no answer {g} hours later, the order is cancelled automatically and the buyer is refunded.',
      'shop.info.v4.t': 'No direct contact with buyers', 'shop.info.v4.d': 'Jumla is the only point of contact for buyers. Vendors receive only the items and the delivery city, and must not contact buyers directly or include their own contact details in parcels.',
      'shop.info.v5.t': 'Products and packs', 'shop.info.v5.d': 'Vendors describe each product accurately, including pieces per pack and the sizes in each pack, and keep stock up to date. Products go on sale after Jumla approves them.',
      'shop.info.v6.t': 'Returns', 'shop.info.v6.d': 'Returns approved by Jumla under the buyer return policy are deducted from the vendor’s payout.',

      'shop.help.title': 'Help & contact', 'shop.help.intro': 'Answers to common questions, and a quick way to reach our support team.',
      'shop.help.faq': 'Frequently asked questions',
      'shop.help.q1': 'How does ordering by the pack work?', 'shop.help.a1': 'Every product is sold in packs. The product page shows how many pieces are in a pack and which sizes it contains (for example “S-2, M-4, L-4, XL-2”). You choose only the number of packs; each product has a minimum order in packs.',
      'shop.help.q2': 'Why does the price per piece change?', 'shop.help.a2': 'Prices drop as you order more. The price table on each product shows the price per piece and per pack for each quantity.',
      'shop.help.q3': 'How long does delivery take?', 'shop.help.a3': 'Standard delivery takes a few working days across the Kingdom; express delivery and pickup in Riyadh are also available. Some orders arrive in more than one shipment, each with its own tracking number.',
      'shop.help.q4': 'Will I get a tax invoice?', 'shop.help.a4': 'Yes. Choose “Tax invoice” at checkout and enter your company VAT and CR numbers. You can download every invoice from My orders.',
      'shop.help.q5': 'How do I return goods?', 'shop.help.a5': 'If goods arrive damaged, wrong or missing, open the order in My orders and choose “Request a return” within {n} days of delivery. Our team reviews it and gets back to you.',
      'shop.help.contact': 'Contact support', 'shop.help.whatsapp': 'Chat on WhatsApp', 'shop.help.phone': 'Phone', 'shop.help.email': 'Email', 'shop.help.hours': 'Working hours',
      'shop.help.form': 'Send us a message', 'shop.help.formSub': 'We usually reply within one working day.',
      'shop.help.name': 'Your name', 'shop.help.contactField': 'Phone or email', 'shop.help.subject': 'Subject', 'shop.help.message': 'Message',
      'shop.help.order': 'Order number', 'shop.help.send': 'Send message',
      'shop.help.sent': 'Thank you — your request {id} has been received.', 'shop.help.sentText': 'Our support team will reply to you soon. Please keep the request number for reference.',
      'shop.help.another': 'Send another message', 'shop.help.fab': 'Help',
      'shop.err.contact': 'Enter a valid phone number or email'
    },
    ar: {
      'shop.title.home': 'ملابس بالجملة لتجار التجزئة',
      'shop.hero.eyebrow': 'سوق الجملة · المملكة العربية السعودية',
      'shop.hero.title': 'جهّز متجرك بأسعار الجملة.',
      'shop.hero.text': 'اشترِ الملابس بالجملة مغلّفة وجاهزة للعرض في متجرك. اطلب بالعبوة، واحصل على سعر أقل للقطعة كلما زادت الكمية، وفاتورة ضريبية متوافقة مع متطلبات هيئة الزكاة والضريبة والجمارك مع كل طلب.',
      'shop.hero.cta': 'تصفّح المنتجات',
      'shop.hero.stat.products': 'منتج متاح', 'shop.hero.stat.cats': 'أقسام', 'shop.hero.stat.cities': 'مدينة نخدمها',
      'shop.hero.card': 'كيف تعمل أسعار الجملة', 'shop.hero.cardNote': 'ينخفض سعر القطعة تلقائياً كلما زادت الكمية الإجمالية.',
      'shop.cats.title': 'تسوّق حسب القسم', 'shop.cats.count': '{n} منتج',
      'shop.featured.title': 'منتجات مختارة', 'shop.featured.sub': 'أصناف عالية الطلب اختارها فريق المشتريات لدينا',
      'shop.deals.title': 'عروض حالية', 'shop.deals.sub': 'خصومات لفترة محدودة تُضاف إلى أسعار الكميات',
      'shop.viewAll': 'عرض الكل',
      'shop.how.title': 'كيف تعمل جملة',
      'shop.how.1.t': 'اختر المنتجات', 'shop.how.1.d': 'تصفّح الأقسام. كل منتج يباع بالعبوة مع توضيح المقاسات التي تحتويها.',
      'shop.how.2.t': 'احصل على سعر الجملة', 'shop.how.2.d': 'اختر عدد العبوات التي تحتاجها، وينخفض سعر القطعة كلما زادت الكمية.',
      'shop.how.3.t': 'ادفع واستلم فاتورتك الضريبية', 'shop.how.3.d': 'ادفع عبر مدى أو البطاقة أو Apple Pay أو STC Pay أو التحويل البنكي، واستلم فاتورة ضريبية.',
      'shop.how.4.t': 'تابع التوصيل', 'shop.how.4.d': 'تابع كل شحنة من تأكيد الطلب حتى وصولها إليك.',
      'shop.trust.1.t': 'فواتير متوافقة مع الهيئة', 'shop.trust.1.d': 'فواتير ضريبية تتضمن الرقم الضريبي والسجل التجاري لمنشأتك.',
      'shop.trust.2.t': 'جودة مضمونة', 'shop.trust.2.d': 'نراجع كل منتج قبل عرضه للبيع.',
      'shop.trust.3.t': 'مدفوعات آمنة', 'shop.trust.3.d': 'مدى والبطاقات وApple Pay وSTC Pay والتحويل البنكي.',
      'shop.trust.4.t': 'توصيل لجميع المناطق', 'shop.trust.4.d': 'توصيل مع التتبع لكل مناطق المملكة، أو الاستلام من الرياض.',
      'shop.sell.title': 'هل أنت مصنع أو تاجر جملة؟',
      'shop.sell.text': 'صِل إلى تجار التجزئة في جميع أنحاء المملكة، وتتولى جملة عنك الدفع والفوترة والتوصيل.',
      'shop.sell.cta': 'قدّم طلب الانضمام كمورد',

      'shop.fromPrice': 'من {price} للقطعة', 'shop.perPiece': '{price} للقطعة', 'shop.perPack': '{price} للعبوة', 'shop.off': 'خصم {n}٪',
      'shop.exVatNote': 'الأسعار لا تشمل ضريبة القيمة المضافة ١٥٪',

      'shop.catalog': 'جميع المنتجات', 'shop.results': '{n} منتج', 'shop.results1': 'منتج واحد',
      'shop.filters': 'التصفية', 'shop.f.category': 'القسم', 'shop.f.allCats': 'جميع الأقسام',
      'shop.f.availability': 'التوفر والعروض',
      'shop.f.sale': 'عليها خصم', 'shop.f.stock': 'المتوفر فقط',
      'shop.sort': 'ترتيب حسب', 'shop.sort.featured': 'المميزة', 'shop.sort.priceAsc': 'السعر: من الأقل إلى الأعلى', 'shop.sort.priceDesc': 'السعر: من الأعلى إلى الأقل',
      'shop.sort.newest': 'الأحدث', 'shop.sort.best': 'الأكثر مبيعاً',
      'shop.clear': 'مسح التصفية', 'shop.searchFor': 'نتائج البحث عن «{q}»', 'shop.removeFilter': 'إزالة عامل التصفية',
      'shop.empty.title': 'لا توجد منتجات مطابقة', 'shop.empty.text': 'جرّب كلمة بحث أخرى أو أزل بعض عوامل التصفية.',
      'shop.showResults': 'عرض {n} نتيجة',

      'shop.pd.notFound': 'هذا المنتج غير متاح', 'shop.pd.notFoundText': 'ربما أُزيل أو لم يعد معروضاً.',
      'shop.backToShop': 'العودة إلى المتجر',
      'shop.pd.tiers': 'أسعار الكميات',
      'shop.pd.tierRange': '{a}–{b} عبوة', 'shop.pd.tierPlus': '{a} عبوة فأكثر', 'shop.pd.tierPcs': '{a}–{b} قطعة', 'shop.pd.tierPcsPlus': '{a} قطعة فأكثر', 'shop.pd.save': 'وفّر {n}٪',
      'shop.pd.thQty': 'الكمية', 'shop.pd.thPiece': 'سعر القطعة', 'shop.pd.thPack': 'سعر العبوة',
      'shop.pd.tierNote': 'كلما زاد عدد العبوات انخفض سعر كل قطعة، ويُطبَّق السعر على الكمية كاملة.',
      'shop.pd.packTitle': 'الطلب بالعبوة',
      'shop.pd.packText': 'تحتوي كل عبوة على {n} قطعة بالمقاسات التالية: {sizes}. المقاسات والألوان معبّأة كما هو موضح، وتختار أنت عدد العبوات فقط.',
      'shop.pd.order': 'اختر الكمية', 'shop.pd.howMany': 'عدد العبوات',
      'shop.pd.calc': '{packs} × {per} قطعة = {pcs} قطعة',
      'shop.pd.pcs': '{n} قطعة', 'shop.pd.packsPcs': '{packs} · {pcs} قطعة', 'shop.pack1': 'عبوة واحدة', 'shop.minPack1': 'الحد الأدنى عبوة واحدة',
      'shop.pd.totalPcs': 'إجمالي القطع', 'shop.pd.lineTotal': 'الإجمالي (غير شامل الضريبة)', 'shop.pd.savings': 'توفيرك مقارنة بالسعر الأساسي',
      'shop.pd.nudge': 'أضف {n} أخرى ليصبح سعر القطعة {price}.',
      'shop.pd.bestTier': 'حصلت على أفضل سعر لهذا المنتج.',
      'shop.pd.belowMoq': 'الحد الأدنى للطلب {moq} عبوة. أضف {n} أخرى للمتابعة.',
      'shop.pd.overStock': 'المتوفر {n} عبوة فقط.',
      'shop.pd.allInCart': 'كل العبوات المتوفرة موجودة في سلتك.',
      'shop.pd.inCart': 'في سلتك حالياً {n}، ويُحتسب السعر على الكمية الإجمالية.',
      'shop.pd.add': 'أضف إلى السلة', 'shop.pd.added': 'تمت إضافة {n} إلى سلتك', 'shop.pd.goCart': 'الذهاب إلى السلة',
      'shop.pd.outTitle': 'غير متوفر حالياً', 'shop.pd.outText': 'لا يمكن طلب هذا المنتج حالياً. تصفّح المنتجات المشابهة أدناه.',
      'shop.pd.details': 'تفاصيل المنتج', 'shop.pd.fabric': 'الخامة', 'shop.pd.colors': 'الألوان في العبوة', 'shop.pd.available': 'الكمية المتوفرة',
      'shop.pd.desc': 'الوصف', 'shop.pd.delivery': 'التوصيل والإرجاع',
      'shop.pd.deliveryText': 'توصيل لجميع مناطق المملكة خلال {eta}. التوصيل العادي مجاني للطلبات التي تتجاوز {amount}.',
      'shop.pd.returnText': 'يمكن إرجاع البضاعة التالفة أو الخاطئة أو الناقصة خلال {n} أيام من الاستلام.',
      'shop.pd.moreDelivery': 'معلومات التوصيل', 'shop.pd.moreReturns': 'سياسة الإرجاع',
      'shop.pd.related': 'المزيد من قسم {cat}',
      'shop.dec': 'إنقاص', 'shop.inc': 'زيادة',

      'shop.cart.title': 'سلة المشتريات', 'shop.cart.items': '{n} منتج · {k} عبوة · {p} قطعة',
      'shop.cart.empty.title': 'سلتك فارغة', 'shop.cart.empty.text': 'تصفّح المنتجات وأضف ما تحتاجه بالعبوة للبدء.',
      'shop.cart.tier': 'شريحة {min} عبوة فأكثر', 'shop.cart.removeProduct': 'إزالة',
      'shop.cart.continue': 'متابعة التسوق', 'shop.cart.summary': 'ملخص الطلب',
      'shop.cart.coupon': 'رمز الخصم', 'shop.cart.couponApplied': 'تم تطبيق رمز الخصم {code}', 'shop.cart.couponRemove': 'إزالة رمز الخصم',
      'shop.cart.deliveryLater': 'يُحتسب عند إتمام الطلب', 'shop.cart.checkout': 'المتابعة لإتمام الطلب',
      'shop.cart.blocked': 'يرجى معالجة الملاحظات الظاهرة قبل إتمام الطلب.',
      'shop.cart.split': 'سيصلك طلبك في {n} شحنات منفصلة، لكل منها رقم تتبع وفاتورة مستقلة.',
      'shop.cart.moqWarn': 'الحد الأدنى لطلب هذا المنتج {moq} عبوة — أضف {n} أخرى.',
      'shop.cart.stockWarn': 'المتوفر {n} عبوة فقط — يرجى تقليل الكمية.',
      'shop.cart.gone': 'بعض المنتجات لم تعد متاحة وتمت إزالتها من سلتك.',
      'shop.cart.packsFor': 'عدد العبوات — {name}',

      'shop.co.title': 'إتمام الطلب',
      'shop.co.notCustomer': 'الطلب يتطلب حساب عميل',
      'shop.co.notCustomerText': 'أنت مسجّل الدخول بصفة {role}. سجّل الدخول بحساب عميل لتتمكن من الطلب.',
      'shop.co.signInCustomer': 'تسجيل الدخول كعميل', 'shop.role.admin': 'مسؤول', 'shop.role.vendor': 'مورد',
      'shop.co.s1': 'عنوان التوصيل', 'shop.co.s2': 'طريقة التوصيل', 'shop.co.s3': 'طريقة الدفع', 'shop.co.s4': 'نوع الإيصال', 'shop.co.s5': 'ملاحظات الطلب',
      'shop.co.newAddr': 'إضافة عنوان جديد', 'shop.co.addrLabel': 'اسم العنوان', 'shop.co.addrLabelPh': 'مثال: المحل الرئيسي',
      'shop.co.recipient': 'اسم المستلم', 'shop.co.district': 'الحي', 'shop.co.street': 'الشارع', 'shop.co.building': 'رقم المبنى', 'shop.co.postal': 'الرمز البريدي',
      'shop.co.saveAddr': 'حفظ العنوان', 'shop.co.addrSaved': 'تم حفظ العنوان',
      'shop.co.freeOver': 'مجاني للطلبات فوق {amount}', 'shop.co.freeNow': 'مجاني لهذا الطلب',
      'shop.co.bankInfo': 'حوّل إجمالي الطلب إلى الحساب أدناه، وسيتم تأكيد طلبك فور استلام المبلغ.',
      'shop.co.bank': 'البنك', 'shop.co.beneficiary': 'المستفيد', 'shop.co.refNote': 'اكتب رقم الطلب في خانة مرجع التحويل.',
      'shop.co.cardMock': 'تجربة: عملية الدفع محاكاة ولن يُخصم أي مبلغ.',
      'shop.co.soonNote': 'غير متاح حالياً',
      'shop.co.zatcaDesc': 'للمنشآت المسجلة في ضريبة القيمة المضافة، وتتضمن اسم المنشأة والرقم الضريبي والسجل التجاري.',
      'shop.co.simpleDesc': 'إيصال مبسّط لا يتضمن البيانات الضريبية لمنشأتك.',
      'shop.co.companyName': 'اسم المنشأة', 'shop.co.saveProfile': 'حفظ هذه البيانات في ملفي',
      'shop.co.vatHint': '١٥ رقماً يبدأ وينتهي بالرقم ٣', 'shop.co.crHint': '١٠ أرقام',
      'shop.co.notesPh': 'تعليمات التوصيل أو الوقت المفضّل أو طلبات التغليف…',
      'shop.co.place': 'تأكيد الطلب',
      'shop.co.agree': 'أوافق على {terms} و{returns}.',
      'shop.co.agreeNeeded': 'يرجى تحديد خانة الموافقة على الشروط قبل تأكيد الطلب.',
      'shop.co.fix': 'يرجى استكمال الحقول المحددة.', 'shop.co.cartIssue': 'سلتك تحتاج إلى مراجعة قبل إتمام الطلب.',
      'shop.co.editCart': 'تعديل السلة', 'shop.co.shipments': 'سيصل الطلب في {n} شحنات منفصلة.',
      'shop.err.phone': 'أدخل رقم جوال سعودي صحيح', 'shop.err.postal': 'الرمز البريدي يتكون من ٥ أرقام',
      'shop.err.vat': 'الرقم الضريبي ١٥ رقماً يبدأ وينتهي بالرقم ٣', 'shop.err.cr': 'رقم السجل التجاري يتكون من ١٠ أرقام',

      'shop.done.title': 'شكراً لك — تم استلام طلبك',
      'shop.done.text': 'يمكنك متابعة حالة الطلب في أي وقت من صفحة طلباتي.',
      'shop.done.split': 'تم تسجيل مشترياتك في {n} طلبات، يُشحن كل منها بشكل منفصل برقم تتبع وفاتورة مستقلة.',
      'shop.done.shipment': 'الشحنة {i} من {n}', 'shop.done.ref': 'المرجع {id}', 'shop.done.invoice': 'عرض الفاتورة الضريبية', 'shop.done.receipt': 'عرض الإيصال',
      'shop.done.bankPending': 'بانتظار تحويلك البنكي بمبلغ {amount} إلى الحساب {iban}.',
      'shop.done.notFound': 'لم نتمكن من العثور على هذا الطلب.',

      'shop.info.draft': 'نص مبدئي لأغراض العرض. ستزوّدنا الشركة بالصياغة القانونية النهائية.',
      'shop.info.updated': 'آخر تحديث: {date}',
      'shop.info.delivery.intro': 'نوصل الطلبات إلى جميع مناطق المملكة. يُجهَّز كل طلب ويُسلَّم لشركة الشحن ويمكنك تتبعه حتى يصل إليك.',
      'shop.info.options': 'خيارات التوصيل', 'shop.info.fee': 'الرسوم', 'shop.info.eta': 'المدة المتوقعة',
      'shop.info.tracking': 'التتبع', 'shop.info.trackingText': 'عند شحن طلبك يصلك رقم تتبع، ويمكنك متابعة كل مرحلة من صفحة طلباتي.',
      'shop.info.split': 'الشحنات المنفصلة', 'shop.info.splitText': 'قد تصل بعض الطلبات في أكثر من شحنة. لكل شحنة رقم طلب وتتبع وفاتورة مستقلة، وتدفع مرة واحدة عند إتمام الطلب.',
      'shop.info.cities': 'أبرز المدن التي نخدمها',

      'shop.info.returns.intro': 'نحرص على أن يصلك كل طلب جملة كما ينبغي، وإن حدث خطأ فسنعالجه.',
      'shop.info.r1.t': 'مدة الإرجاع', 'shop.info.r1.d': 'يمكنك طلب الإرجاع خلال {n} أيام من استلام الطلب.',
      'shop.info.r5.t': 'ما يمكن إرجاعه', 'shop.info.r5.d': 'البضاعة التي وصلت تالفة أو معيبة، والمنتجات الخاطئة (منتج أو عبوة أو كمية تختلف عن الطلب)، والمنتجات الناقصة.',
      'shop.info.r2.t': 'طريقة طلب الإرجاع',
      'shop.info.r2.d': 'افتح الطلب من صفحة طلباتي واختر «طلب إرجاع»، ثم حدّد السبب وأضف ملاحظة قصيرة أو صوراً. يراجع فريقنا كل طلب ويقبله أو يرفضه — عادةً خلال يومي عمل.',
      'shop.info.r3.t': 'استرداد المبلغ', 'shop.info.r3.d': 'بعد قبول الإرجاع نرتب استلام البضاعة، ويُعاد المبلغ إلى وسيلة الدفع الأصلية خلال ٥–١٠ أيام عمل بعد فحصها.',
      'shop.info.r4.t': 'منتجات لا تُرجع', 'shop.info.r4.d': 'تغيير الرأي، والبضاعة التي استُخدمت أو غُسلت أو عُدّلت، والمنتجات ذات الملصقات أو الطباعة الخاصة.',

      'shop.info.terms.intro': 'تنطبق هذه الشروط على جميع المشتريات عبر جملة، وبتأكيد الطلب فإنك توافق عليها.',
      'shop.info.t1.t': 'حسابك', 'shop.info.t1.d': 'تبيع جملة للمنشآت ومحلات التجزئة. يرجى الحفاظ على صحة اسم المنشأة والرقم الضريبي والسجل التجاري، فهي تظهر في فواتيرك الضريبية.',
      'shop.info.t2.t': 'الطلب بالعبوة', 'shop.info.t2.d': 'تباع المنتجات بالعبوات كما هي موصوفة في صفحة المنتج (عدد القطع في العبوة ومقاساتها)، ولا يمكن اختيار المقاسات أو الألوان بشكل منفصل. لكل منتج حد أدنى للطلب بالعبوات.',
      'shop.info.t3.t': 'الأسعار والدفع', 'shop.info.t3.d': 'الأسعار للقطعة ولا تشمل ضريبة القيمة المضافة ١٥٪. يعتمد سعر القطعة على إجمالي كمية المنتج في طلبك. يتم الدفع عند تأكيد الطلب، ويجب أن يصل التحويل البنكي قبل تجهيز الطلب.',
      'shop.info.t4.t': 'التوصيل', 'shop.info.t4.d': 'مواعيد التوصيل تقديرية، وقد يصل الطلب في عدة شحنات لكل منها رقم تتبع وفاتورة مستقلة.',
      'shop.info.t5.t': 'الإلغاء', 'shop.info.t5.d': 'إذا تعذر علينا تنفيذ طلب نلغيه ونعيد المبلغ المدفوع كاملاً.',
      'shop.info.t6.t': 'الإرجاع', 'shop.info.t6.d': 'يخضع الإرجاع لسياسة الإرجاع لدينا.',
      'shop.info.t7.t': 'الدعم', 'shop.info.t7.d': 'يتولى فريق خدمة العملاء في جملة جميع الاستفسارات والشكاوى.',
      'shop.info.t8.t': 'القانون المطبق', 'shop.info.t8.d': 'تخضع هذه الشروط لأنظمة المملكة العربية السعودية.',

      'shop.info.vendor.intro': 'تنطبق هذه الاتفاقية على كل مورد يبيع عبر جملة، ويوافق عليها المورد عند تقديم طلب الانضمام.',
      'shop.info.v1.t': 'العمولة', 'shop.info.v1.d': 'تتقاضى جملة عمولة من قيمة البضاعة في كل طلب تم توصيله، بالنسبة المتفق عليها بين المورد والمنصة. النسبة المعتادة {pct}٪، ويمكن لجملة تعديل نسبة المورد باتفاق الطرفين، وتظهر النسبة الحالية دائماً في بوابة الموردين.',
      'shop.info.v2.t': 'المستحقات', 'shop.info.v2.d': 'تُحوَّل قيمة الطلب بعد خصم العمولة إلى الحساب البنكي المسجل للمورد (الآيبان) بعد توصيل الطلب، ضمن دورة الصرف التالية.',
      'shop.info.v3.t': 'قبول الطلبات خلال {h} ساعة', 'shop.info.v3.d': 'يصل المورد إشعار بكل طلب جديد، وعليه قبوله أو رفضه مع ذكر السبب خلال {h} ساعة. يُرسل تذكير عند عدم الرد، وإذا لم يرد خلال {g} ساعات بعدها يُلغى الطلب تلقائياً ويُعاد المبلغ للمشتري.',
      'shop.info.v4.t': 'لا تواصل مباشر مع المشترين', 'shop.info.v4.d': 'جملة هي جهة التواصل الوحيدة مع المشترين. يستلم المورد المنتجات ومدينة التوصيل فقط، ولا يجوز له التواصل مع المشترين مباشرة أو وضع بيانات تواصله في الشحنات.',
      'shop.info.v5.t': 'المنتجات والعبوات', 'shop.info.v5.d': 'يصف المورد كل منتج بدقة، بما في ذلك عدد القطع في العبوة ومقاساتها، ويحدّث المخزون باستمرار. تُعرض المنتجات للبيع بعد اعتمادها من جملة.',
      'shop.info.v6.t': 'الإرجاع', 'shop.info.v6.d': 'تُخصم قيمة المرتجعات التي تعتمدها جملة وفق سياسة الإرجاع من مستحقات المورد.',

      'shop.help.title': 'المساعدة والتواصل', 'shop.help.intro': 'إجابات للأسئلة الشائعة وطريقة سريعة للتواصل مع فريق الدعم.',
      'shop.help.faq': 'الأسئلة الشائعة',
      'shop.help.q1': 'كيف يتم الطلب بالعبوة؟', 'shop.help.a1': 'كل منتج يباع بالعبوة. توضح صفحة المنتج عدد القطع في العبوة والمقاسات التي تحتويها (مثل «S-2, M-4, L-4, XL-2»). تختار أنت عدد العبوات فقط، ولكل منتج حد أدنى للطلب بالعبوات.',
      'shop.help.q2': 'لماذا يتغير سعر القطعة؟', 'shop.help.a2': 'تنخفض الأسعار كلما زادت الكمية. يوضح جدول الأسعار في كل منتج سعر القطعة وسعر العبوة لكل كمية.',
      'shop.help.q3': 'كم يستغرق التوصيل؟', 'shop.help.a3': 'يستغرق التوصيل العادي بضعة أيام عمل لجميع مناطق المملكة، ويتوفر أيضاً التوصيل السريع والاستلام من الرياض. قد تصل بعض الطلبات في أكثر من شحنة لكل منها رقم تتبع.',
      'shop.help.q4': 'هل أحصل على فاتورة ضريبية؟', 'shop.help.a4': 'نعم. اختر «فاتورة ضريبية» عند إتمام الطلب وأدخل الرقم الضريبي والسجل التجاري لمنشأتك، ويمكنك تنزيل جميع فواتيرك من صفحة طلباتي.',
      'shop.help.q5': 'كيف أرجع البضاعة؟', 'shop.help.a5': 'إذا وصلت البضاعة تالفة أو خاطئة أو ناقصة، افتح الطلب من صفحة طلباتي واختر «طلب إرجاع» خلال {n} أيام من الاستلام، وسيراجعه فريقنا ويتواصل معك.',
      'shop.help.contact': 'تواصل مع الدعم', 'shop.help.whatsapp': 'تواصل عبر واتساب', 'shop.help.phone': 'الهاتف', 'shop.help.email': 'البريد الإلكتروني', 'shop.help.hours': 'ساعات العمل',
      'shop.help.form': 'أرسل لنا رسالة', 'shop.help.formSub': 'نرد عادةً خلال يوم عمل واحد.',
      'shop.help.name': 'الاسم', 'shop.help.contactField': 'الجوال أو البريد الإلكتروني', 'shop.help.subject': 'الموضوع', 'shop.help.message': 'الرسالة',
      'shop.help.order': 'رقم الطلب', 'shop.help.send': 'إرسال الرسالة',
      'shop.help.sent': 'شكراً لك — تم استلام طلبك رقم {id}.', 'shop.help.sentText': 'سيتواصل معك فريق الدعم قريباً. يرجى الاحتفاظ برقم الطلب للمراجعة.',
      'shop.help.another': 'إرسال رسالة أخرى', 'shop.help.fab': 'مساعدة',
      'shop.err.contact': 'أدخل رقم جوال أو بريداً إلكترونياً صحيحاً'
    }
  });

  /* ------------------------------------------------------------------ */
  /* helpers                                                             */
  /* ------------------------------------------------------------------ */
  function m(n) { return esc(UI.money(n)); }
  function num(n) { return UI.num(n, 0); }
  /** "1 pack" / "3 packs" */
  function pk(n) { return n === 1 ? t('shop.pack1') : t('packsN', { n: num(n) }); }
  function minTxt(n) { return n === 1 ? t('shop.minPack1') : t('minPacks', { n: num(n) }); }
  /** t() with HTML placeholders: the template is escaped, the given vars are inserted raw */
  function th(key, vars) {
    var marks = {}, v2 = {}, i = 0;
    Object.keys(vars || {}).forEach(function (k) { var mk = '\u0001' + (i++) + '\u0002'; marks[mk] = vars[k]; v2[k] = mk; });
    var s = esc(t(key, v2));
    Object.keys(marks).forEach(function (mk) { s = s.split(mk).join(marks[mk]); });
    return s;
  }
  function setTitle(s) { document.title = (s ? s + ' · ' : '') + L(DB.settings.brand); }
  function ss(k, v) {
    try {
      if (v === undefined) return sessionStorage.getItem(k);
      if (v === null || v === '') sessionStorage.removeItem(k); else sessionStorage.setItem(k, v);
    } catch (e) { /* storage unavailable */ }
    return null;
  }
  function norm(s) {
    return String(s || '').toLowerCase()
      .replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  }
  function listSep() { return I18n.rtl ? '، ' : ', '; }
  function find(list, fn) { for (var i = 0; i < list.length; i++) if (fn(list[i])) return list[i]; return null; }
  function uid(p) { return p + '_' + Math.random().toString(36).slice(2, 9); }
  function activeDelivery() { return DB.settings.delivery.filter(function (d) { return d.active; }); }
  /** methods shown at checkout (incl. "coming soon" ones) and the ones that can actually be chosen */
  function shownPayments() { return DB.settings.payments.filter(function (p) { return p.active; }); }
  function activePayments() { return DB.settings.payments.filter(function (p) { return p.active && !p.soon; }); }
  function crumbs(items) {
    return '<nav class="crumbs" aria-label="Breadcrumb">' + items.map(function (it, i) {
      return (i ? UI.icon('chevronRight', 'ico-sm') : '') + (it[1] ? '<a href="' + it[1] + '">' + esc(it[0]) + '</a>' : '<span aria-current="page">' + esc(it[0]) + '</span>');
    }).join('') + '</nav>';
  }
  function stepper(attrs, val, label) {
    return '<div class="qty"><button type="button" data-step="-1" aria-label="' + esc(t('shop.dec')) + '">' + UI.icon('minus', 'ico-sm') + '</button>' +
      '<input type="number" inputmode="numeric" min="0" step="1" ' + attrs + ' value="' + (val || '') + '" placeholder="0" aria-label="' + esc(label) + '">' +
      '<button type="button" data-step="1" aria-label="' + esc(t('shop.inc')) + '">' + UI.icon('plus', 'ico-sm') + '</button></div>';
  }
  function swatchDots(p, max) {
    var extra = p.colors.length - max;
    return '<span class="dots" aria-hidden="true">' + p.colors.slice(0, max).map(function (c) { return '<i style="background:' + esc(c.hex) + '"></i>'; }).join('') + (extra > 0 ? '<em>+' + extra + '</em>' : '') + '</span>';
  }
  /** tier ranges in packs (tiers are stored in pieces, always multiples of the pack size) */
  function tierPacks(p, tr) { var pq = Catalog.packQty(p); return { a: Math.ceil(tr.min / pq), b: tr.max ? Math.floor(tr.max / pq) : 0 }; }
  function tierLabel(p, tr) { var k = tierPacks(p, tr); return k.b && k.b > k.a ? t('shop.pd.tierRange', { a: num(k.a), b: num(k.b) }) : k.b ? t('packsN', { n: num(k.a) }) : t('shop.pd.tierPlus', { a: num(k.a) }); }
  function tierPcsLabel(p, tr) { var k = tierPacks(p, tr), pq = Catalog.packQty(p); return k.b ? t('shop.pd.tierPcs', { a: num(k.a * pq), b: num(k.b * pq) }) : t('shop.pd.tierPcsPlus', { a: num(k.a * pq) }); }
  /** packs still needed to reach the next tier (or 0) */
  function packsToNext(p, nt, pieces) { return nt ? Math.ceil((nt.min - pieces) / Catalog.packQty(p)) : 0; }
  function nextTier(p, qty) {
    var tiers = Pricing.tiers(p);
    for (var i = 0; i < tiers.length; i++) if (tiers[i].min > qty && qty >= tiers[0].min) return tiers[i];
    return null;
  }
  /** "Pack of 12 · S-2, M-3" — the sizes part is free text from the seller, kept left-to-right */
  function packHtml(x) { var k = x && x.pack; if (!k) return ''; return esc(t('packOf', { n: num(k.qty) })) + (k.sizes ? ' · <span class="ltr">' + esc(k.sizes) + '</span>' : ''); }

  /** product card (catalog grid) */
  function card(p) {
    var st = Catalog.stockState(p), pct = Catalog.discountPct(p), flags = '';
    if (pct) flags += '<span class="badge badge-gold">' + esc(t('shop.off', { n: pct })) + '</span>';
    if (st === 'out') flags += '<span class="badge badge-danger">' + esc(t('stock.out')) + '</span>';
    else if (st === 'low') flags += '<span class="badge badge-warn">' + esc(t('stock.low')) + '</span>';
    return '<a class="pcard' + (st === 'out' ? ' is-out' : '') + '" href="#/product/' + encodeURIComponent(p.id) + '">' +
      '<div class="pcard-img">' + Art.product(p) + (flags ? '<div class="pcard-flags">' + flags + '</div>' : '') + '</div>' +
      '<div class="pcard-body">' +
      '<h3 class="pcard-name">' + esc(L(p.name)) + '</h3>' +
      '<div class="pcard-pack">' + packHtml(p) + '</div>' +
      '<div class="pcard-price">' + th('shop.fromPrice', { price: '<strong>' + m(Pricing.from(p)) + '</strong>' }) +
        '<span class="d-block xs">' + esc(t('shop.perPack', { price: UI.money(Pricing.round(Pricing.from(p) * Catalog.packQty(p))) })) + '</span></div>' +
      '<div class="pcard-moq row between"><span>' + esc(minTxt(Catalog.minPacks(p))) + '</span>' + swatchDots(p, 4) + '</div></div></a>';
  }
  function grid(list) { return '<div class="pgrid">' + list.map(card).join('') + '</div>'; }
  function secHead(title, sub, href) {
    return '<div class="sec-head"><div><h2>' + esc(title) + '</h2>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>' +
      (href ? '<a class="link-arrow" href="' + href + '">' + esc(t('shop.viewAll')) + UI.icon('arrowRight', 'ico-sm') + '</a>' : '') + '</div>';
  }

  var CAT_COLOR = { men: 'navy', women: 'burgundy', kids: 'sky', traditional: 'beige', sportswear: 'olive', uniforms: 'grey', footwear: 'brown', accessories: 'black' };

  /* ------------------------------------------------------------------ */
  /* home                                                                */
  /* ------------------------------------------------------------------ */
  function home(el) {
    setTitle(t('shop.title.home'));
    var vis = Catalog.visible();
    var featured = vis.filter(function (p) { return p.featured; }).slice(0, 8);
    var deals = vis.filter(function (p) { return Catalog.discountPct(p) > 0; }).sort(function (a, b) { return Catalog.discountPct(b) - Catalog.discountPct(a); }).slice(0, 4);
    var ex = find(vis, function (p) { return p.sku === 'TS-1001'; }) || vis[0];
    var counts = {}; vis.forEach(function (p) { counts[p.cat] = (counts[p.cat] || 0) + 1; });

    var exCard = '';
    if (ex) {
      var tiers = Pricing.tiers(ex);
      exCard = '<a class="hero-card" href="#/product/' + encodeURIComponent(ex.id) + '">' +
        '<div class="hero-card-head"><span class="eyebrow">' + esc(t('shop.hero.card')) + '</span></div>' +
        '<div class="row"><span class="thumb thumb-lg">' + Art.product(ex) + '</span><div class="grow"><div class="strong">' + esc(L(ex.name)) + '</div><div class="small muted">' + packHtml(ex) + '</div><div class="xs muted">' + esc(minTxt(Catalog.minPacks(ex))) + '</div></div></div>' +
        '<ol class="tier-list">' + tiers.map(function (tr, i) {
          var save = i && tiers[0].unit ? Math.round((1 - tr.unit / tiers[0].unit) * 100) : 0;
          return '<li class="' + (i === tiers.length - 1 ? 'best' : '') + '"><span>' + esc(tierLabel(ex, tr)) + ' <span class="xs muted d-block">' + esc(tierPcsLabel(ex, tr)) + '</span></span><span class="num strong">' + m(tr.unit) + '</span><span class="save">' + (save ? esc(t('shop.pd.save', { n: save })) : '') + '</span></li>';
        }).join('') + '</ol><p class="xs muted">' + esc(t('shop.hero.cardNote')) + ' ' + esc(t('exVat')) + '</p></a>';
    }

    el.innerHTML =
      '<section class="hero"><div class="wrap hero-in">' +
        '<div class="hero-copy"><span class="eyebrow">' + esc(t('shop.hero.eyebrow')) + '</span>' +
        '<h1>' + esc(t('shop.hero.title')) + '</h1><p class="lead">' + esc(t('shop.hero.text')) + '</p>' +
        '<div class="row row-wrap hero-ctas"><a class="btn btn-primary btn-lg" href="#/shop">' + esc(t('shop.hero.cta')) + UI.icon('arrowRight', 'ico-sm') + '</a>' +
        '<a class="btn btn-lg" href="login.html?tab=vendor">' + esc(t('store.sell')) + '</a></div>' +
        '<dl class="hero-stats"><div><dt class="num">' + num(vis.length) + '</dt><dd>' + esc(t('shop.hero.stat.products')) + '</dd></div>' +
        '<div><dt class="num">' + num(DB.categories.length) + '</dt><dd>' + esc(t('shop.hero.stat.cats')) + '</dd></div>' +
        '<div><dt class="num">' + num(DB.cities.length) + '+</dt><dd>' + esc(t('shop.hero.stat.cities')) + '</dd></div></dl></div>' +
        exCard +
      '</div></section>' +

      '<section class="wrap sec">' + secHead(t('shop.cats.title'), '', '#/shop') +
        '<div class="cat-grid">' + DB.categories.map(function (c) {
          var hex = (DB.COLORS[CAT_COLOR[c.id]] || DB.COLORS.navy).hex;
          return '<a class="cat-tile" href="#/shop?cat=' + encodeURIComponent(c.id) + '"><span class="cat-art">' + Art.shape(c.art, hex) + '</span><span class="cat-txt"><strong>' + esc(L(c)) + '</strong><span class="xs muted">' + esc(t('shop.cats.count', { n: num(counts[c.id] || 0) })) + '</span></span></a>';
        }).join('') + '</div></section>' +

      (featured.length ? '<section class="wrap sec">' + secHead(t('shop.featured.title'), t('shop.featured.sub'), '#/shop?sort=featured') + grid(featured) + '</section>' : '') +

      (deals.length ? '<section class="wrap sec">' + secHead(t('shop.deals.title'), t('shop.deals.sub'), '#/shop?sale=1') + grid(deals) + '</section>' : '') +

      '<section class="wrap sec"><div class="how card">' + '<h2>' + esc(t('shop.how.title')) + '</h2><ol class="how-steps">' +
        [['search', 1], ['layers', 2], ['receipt', 3], ['truck', 4]].map(function (s) {
          return '<li><span class="how-ico">' + UI.icon(s[0]) + '</span><span class="how-n num">0' + s[1] + '</span><h3>' + esc(t('shop.how.' + s[1] + '.t')) + '</h3><p>' + esc(t('shop.how.' + s[1] + '.d')) + '</p></li>';
        }).join('') + '</ol></div></section>' +

      '<section class="wrap sec"><div class="trust">' +
        [['receipt', 1], ['shield', 2], ['card', 3], ['truck', 4]].map(function (s) {
          return '<div class="trust-item">' + UI.icon(s[0], 'ico-lg') + '<div><h3>' + esc(t('shop.trust.' + s[1] + '.t')) + '</h3><p>' + esc(t('shop.trust.' + s[1] + '.d')) + '</p></div></div>';
        }).join('') + '</div></section>' +

      '<section class="wrap sec"><div class="sell-band"><div><h2>' + esc(t('shop.sell.title')) + '</h2><p>' + esc(t('shop.sell.text')) + '</p></div>' +
        '<a class="btn btn-lg sell-btn" href="login.html?tab=vendor">' + UI.icon('store') + esc(t('shop.sell.cta')) + '</a></div></section>';
  }

  /* ------------------------------------------------------------------ */
  /* catalog                                                             */
  /* ------------------------------------------------------------------ */
  var SORTS = ['featured', 'best', 'newest', 'priceAsc', 'priceDesc'];

  function matches(p, st, ignoreCat) {
    if (!ignoreCat && st.cat && p.cat !== st.cat) return false;
    if (st.sale && !Catalog.discountPct(p)) return false;
    if (st.stock && Catalog.stockState(p) === 'out') return false;
    if (st.qn) {
      var c = Catalog.cat(p.cat);
      var hay = norm([p.name.en, p.name.ar, p.sku, c ? c.en : '', c ? c.ar : ''].join(' '));
      var words = st.qn.split(/\s+/).filter(Boolean);
      for (var i = 0; i < words.length; i++) if (hay.indexOf(words[i]) < 0) return false;
    }
    return true;
  }
  function sortList(list, sort) {
    var f = {
      featured: function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || (b.sold || 0) - (a.sold || 0); },
      best: function (a, b) { return (b.sold || 0) - (a.sold || 0); },
      newest: function (a, b) { return b.createdAt - a.createdAt; },
      priceAsc: function (a, b) { return Pricing.from(a) - Pricing.from(b); },
      priceDesc: function (a, b) { return Pricing.from(b) - Pricing.from(a); }
    }[sort];
    return list.slice().sort(f);
  }

  function shop(el, args, query) {
    var st = {
      cat: Catalog.cat(query.cat) ? query.cat : '', q: (query.q || '').trim(),
      sort: SORTS.indexOf(query.sort) > -1 ? query.sort : 'featured',
      sale: query.sale === '1' ? '1' : '', stock: query.stock === '1' ? '1' : ''
    };
    var vis = Catalog.visible();

    function filtersHtml() {
      function radio(name, val, label, count) {
        return '<label class="fopt"><input type="radio" name="' + name + '" value="' + esc(val) + '"' + (st[name] === val ? ' checked' : '') + '><span class="grow">' + esc(label) + '</span>' + (count != null ? '<span class="fcount num" data-count-' + name + '="' + esc(val) + '"></span>' : '') + '</label>';
      }
      return '<div class="filters-head"><h3>' + esc(t('shop.filters')) + '</h3><button type="button" class="btn btn-ghost btn-icon btn-sm" data-close aria-label="' + esc(t('close')) + '">' + UI.icon('x') + '</button></div>' +
        '<div class="filters-body">' +
        '<fieldset class="fgroup"><legend>' + esc(t('shop.f.category')) + '</legend>' + radio('cat', '', t('shop.f.allCats'), 1) +
          DB.categories.map(function (c) { return radio('cat', c.id, L(c), 1); }).join('') + '</fieldset>' +
        '<fieldset class="fgroup"><legend>' + esc(t('shop.f.availability')) + '</legend>' +
          '<label class="fopt"><input type="checkbox" name="sale"' + (st.sale ? ' checked' : '') + '><span class="grow">' + esc(t('shop.f.sale')) + '</span></label>' +
          '<label class="fopt"><input type="checkbox" name="stock"' + (st.stock ? ' checked' : '') + '><span class="grow">' + esc(t('shop.f.stock')) + '</span></label></fieldset>' +
        '</div><div class="filters-foot"><button type="button" class="btn btn-primary btn-block" data-close data-show-n></button></div>';
    }

    el.innerHTML = '<div class="wrap shop">' +
      '<div class="page-top">' + crumbs([[t('home'), '#/'], [t('shop'), null]]) + '<h1 data-h1></h1><p class="muted small" data-count></p></div>' +
      '<div class="shop-layout" data-layout>' +
        '<aside class="filters" data-filters aria-label="' + esc(t('shop.filters')) + '">' + filtersHtml() + '</aside>' +
        '<div class="drawer-back" data-close></div>' +
        '<section class="shop-main">' +
          '<div class="shop-bar"><button type="button" class="btn filters-btn" data-open>' + UI.icon('filter', 'ico-sm') + esc(t('shop.filters')) + '<span class="fbadge" data-nfilters></span></button>' +
          '<div class="chips-active" data-chips></div>' +
          '<label class="sort"><span class="small muted hide-sm">' + esc(t('shop.sort')) + '</span><select class="select input-sm" data-sort aria-label="' + esc(t('shop.sort')) + '">' +
            SORTS.map(function (s) { return '<option value="' + s + '"' + (st.sort === s ? ' selected' : '') + '>' + esc(t('shop.sort.' + s)) + '</option>'; }).join('') + '</select></label></div>' +
          '<div data-grid></div><p class="xs muted vat-foot">' + esc(t('shop.exVatNote')) + '</p>' +
        '</section></div></div>';

    var gridEl = el.querySelector('[data-grid]'), layout = el.querySelector('[data-layout]');

    function apply(pushUrl) {
      st.qn = norm(st.q);
      var list = sortList(vis.filter(function (p) { return matches(p, st); }), st.sort);
      var cat = Catalog.cat(st.cat);
      el.querySelector('[data-h1]').textContent = st.q ? t('shop.searchFor', { q: st.q }) : cat ? L(cat) : t('shop.catalog');
      var countTxt = list.length === 1 ? t('shop.results1') : t('shop.results', { n: num(list.length) });
      el.querySelector('[data-count]').textContent = countTxt;
      el.querySelector('[data-show-n]').textContent = t('shop.showResults', { n: num(list.length) });
      setTitle(el.querySelector('[data-h1]').textContent);
      // per-category counts (ignoring the category filter itself)
      var cc = { '': 0 };
      vis.forEach(function (p) { if (matches(p, st, true)) { cc[''] += 1; cc[p.cat] = (cc[p.cat] || 0) + 1; } });
      el.querySelectorAll('[data-count-cat]').forEach(function (s) { s.textContent = num(cc[s.getAttribute('data-count-cat')] || 0); });
      // active filter chips
      var chips = [];
      if (st.q) chips.push(['q', '“' + st.q + '”']);
      if (cat) chips.push(['cat', L(cat)]);
      if (st.sale) chips.push(['sale', t('shop.f.sale')]);
      if (st.stock) chips.push(['stock', t('shop.f.stock')]);
      el.querySelector('[data-chips]').innerHTML = chips.map(function (c) {
        return '<button type="button" class="chip chip-x" data-unset="' + c[0] + '" aria-label="' + esc(t('shop.removeFilter') + ': ' + c[1]) + '">' + esc(c[1]) + UI.icon('x', 'ico-sm') + '</button>';
      }).join('') + (chips.length > 1 ? '<button type="button" class="btn btn-ghost btn-sm" data-clear>' + esc(t('shop.clear')) + '</button>' : '');
      var nf = chips.filter(function (c) { return c[0] !== 'q'; }).length;
      el.querySelector('[data-nfilters]').textContent = nf ? nf : '';
      gridEl.innerHTML = list.length ? grid(list) :
        '<div class="card">' + UI.empty(t('shop.empty.title'), t('shop.empty.text'), 'search').replace('</div>', (chips.length ? '<button type="button" class="btn mt-2" data-clear>' + esc(t('shop.clear')) + '</button>' : '') + '</div>') + '</div>';
      if (pushUrl) {
        var hash = Router.url('shop', { cat: st.cat, q: st.q, sort: st.sort === 'featured' ? '' : st.sort, sale: st.sale, stock: st.stock });
        try { history.replaceState(null, '', hash); } catch (e) { /* file:// in some browsers */ }
      }
    }
    function setDrawer(open) { layout.classList.toggle('open', open); document.body.classList.toggle('shop-lock', open); }

    el.addEventListener('change', function (e) {
      var tg = e.target;
      if (tg.matches('[data-sort]')) st.sort = tg.value;
      else if (tg.name === 'cat') st[tg.name] = tg.value;
      else if (tg.name === 'sale' || tg.name === 'stock') st[tg.name] = tg.checked ? '1' : '';
      else return;
      apply(true);
    });
    el.addEventListener('click', function (e) {
      var u = e.target.closest('[data-unset]'), clr = e.target.closest('[data-clear]');
      if (u || clr) {
        if (clr) { st.cat = st.q = st.sale = st.stock = ''; }
        else st[u.getAttribute('data-unset')] = '';
        if (clr || (u && u.getAttribute('data-unset') === 'q')) { var hi = document.querySelector('.store-head input[name=q]'); if (hi) hi.value = ''; }
        el.querySelector('[data-filters]').innerHTML = filtersHtml();
        apply(true); return;
      }
      if (e.target.closest('[data-open]')) { setDrawer(true); var f = el.querySelector('.filters input'); if (f) f.focus(); return; }
      if (e.target.closest('[data-close]')) setDrawer(false);
    });
    el.addEventListener('keydown', function (e) { if (e.key === 'Escape' && layout.classList.contains('open')) setDrawer(false); });
    apply(false);
  }

  /* ------------------------------------------------------------------ */
  /* product                                                             */
  /* ------------------------------------------------------------------ */
  /* the buyer only chooses a number of packs; PD keeps it while re-rendering the same product */
  var PD = { id: null, packs: 0 };

  function notFound(el, title, text) {
    setTitle(title);
    el.innerHTML = '<div class="wrap page-narrow"><div class="card">' + UI.empty(title, text, 'box').replace('</div>', '<a class="btn btn-primary mt-2" href="#/shop">' + esc(t('shop.backToShop')) + '</a></div>') + '</div></div>';
  }

  function product(el, args) {
    var p = Catalog.byId(args[0]);
    if (!p || !Catalog.isLive(p)) return notFound(el, t('shop.pd.notFound'), t('shop.pd.notFoundText'));
    setTitle(L(p.name));
    var cat = Catalog.cat(p.cat), out = Catalog.stockState(p) === 'out';
    var tiers = Pricing.tiers(p), pct = Catalog.discountPct(p);
    var pq = Catalog.packQty(p), minP = Catalog.minPacks(p), stockP = Catalog.stockPacks(p);
    var std = find(activeDelivery(), function (d) { return d.id === 'standard'; }) || activeDelivery()[0];
    var related = Catalog.visible().filter(function (x) { return x.cat === p.cat && x.id !== p.id; }).slice(0, 4);

    function inCart() { return out ? 0 : Cart.packsOf(p.id); }
    /** most packs that can still be added, and a sensible starting value */
    function maxAdd() { return Math.max(0, stockP - inCart()); }
    function startPacks() { var c = inCart(); return Math.min(maxAdd(), c >= minP ? 1 : minP - c); }
    if (PD.id !== p.id) PD = { id: p.id, packs: startPacks() };
    PD.packs = Math.min(PD.packs, maxAdd());

    var orderBox = out
      ? '<div class="notice warn">' + UI.icon('alert') + '<div><strong>' + esc(t('shop.pd.outTitle')) + '</strong><div>' + esc(t('shop.pd.outText')) + '</div></div></div>'
      : '<div class="order-box card" id="order">' +
          '<div class="ob-head"><h2>' + esc(t('shop.pd.order')) + '</h2><span class="small muted">' + esc(minTxt(minP)) + '</span></div>' +
          '<div class="ob-sec ob-qty"><label class="ob-label" for="pd_packs">' + esc(t('shop.pd.howMany')) + '</label>' +
            '<div class="row row-wrap" style="gap:14px">' + stepper('id="pd_packs" data-packs max="' + maxAdd() + '"', PD.packs, t('shop.pd.howMany')) +
            '<span class="small muted" data-calc></span></div></div>' +
          '<div class="ob-sum" data-sum></div>' +
        '</div>';

    var tierRows = tiers.map(function (tr, i) {
      var save = i && tiers[0].unit ? Math.round((1 - tr.unit / tiers[0].unit) * 100) : 0;
      return '<tr data-tier="' + tr.min + '"><td><span class="strong">' + esc(tierLabel(p, tr)) + '</span><span class="xs muted d-block">' + esc(tierPcsLabel(p, tr)) + '</span></td>' +
        '<td class="num strong">' + m(tr.unit) + '</td><td class="num">' + m(Pricing.round(tr.unit * pq)) + '</td>' +
        '<td class="end">' + (save ? '<span class="badge badge-ok">' + esc(t('shop.pd.save', { n: save })) + '</span>' : '') + '</td></tr>';
    }).join('');

    el.innerHTML = '<div class="wrap pd">' +
      crumbs([[t('home'), '#/'], [t('shop'), '#/shop'], [cat ? L(cat) : '', cat ? '#/shop?cat=' + encodeURIComponent(cat.id) : null], [L(p.name), null]]) +
      '<div class="pd-layout">' +
        '<div class="pd-gallery"><div class="pd-img">' + Art.product(p) + '</div>' +
          (pct ? '<span class="badge badge-gold pd-flag">' + esc(t('shop.off', { n: pct })) + '</span>' : '') + '</div>' +
        '<div class="pd-info">' +
          '<div class="row row-wrap pd-meta">' + (cat ? '<span class="badge">' + esc(L(cat)) + '</span>' : '') + UI.stockBadge(p) + '</div>' +
          '<h1 class="pd-title">' + esc(L(p.name)) + '</h1>' +
          '<div class="small muted pd-sku"><span>' + esc(t('sku')) + ' <span class="ltr">' + esc(p.sku) + '</span></span><span>·</span><span>' + esc(minTxt(minP)) + '</span></div>' +
          '<div class="pd-price"><span class="pd-price-v num" data-price></span><span class="muted small">' + esc(t('perPiece')) + ' · ' + esc(t('exVat')) + '</span>' +
            (pct ? '<s class="muted small num" data-list></s>' : '') + '</div>' +
          '<div class="small pd-packprice"><strong class="num" data-packprice></strong> <span class="muted">' + esc(t('perPack')) + ' (' + esc(t('shop.pd.pcs', { n: num(pq) })) + ')</span></div>' +
          '<div class="pack-box">' + UI.icon('box', 'ico-lg') + '<div><strong>' + packHtml(p) + '</strong><p>' + th('shop.pd.packText', { n: num(pq), sizes: '<span class="ltr">' + esc(p.pack && p.pack.sizes || '') + '</span>' }) + '</p></div></div>' +
          '<div class="tiers"><div class="row between"><h3>' + esc(t('shop.pd.tiers')) + '</h3><span class="xs muted">' + esc(t('exVat')) + '</span></div>' +
            '<div class="table-scroll"><table class="tier-table"><thead><tr><th>' + esc(t('shop.pd.thQty')) + '</th><th>' + esc(t('shop.pd.thPiece')) + '</th><th>' + esc(t('shop.pd.thPack')) + '</th><th></th></tr></thead><tbody>' + tierRows + '</tbody></table></div>' +
            '<p class="xs muted">' + esc(t('shop.pd.tierNote')) + '</p></div>' +
          orderBox +
        '</div>' +
      '</div>' +
      '<div class="pd-more">' +
        '<section class="card card-pad"><h3>' + esc(t('shop.pd.details')) + '</h3><dl class="specs">' +
          '<div><dt>' + esc(t('shop.pd.fabric')) + '</dt><dd>' + esc(L(p.fabric)) + '</dd></div>' +
          '<div><dt>' + esc(t('pcsPerPack')) + '</dt><dd class="num">' + num(pq) + '</dd></div>' +
          '<div><dt>' + esc(t('packSizes')) + '</dt><dd class="ltr">' + esc(p.pack && p.pack.sizes || '—') + '</dd></div>' +
          '<div><dt>' + esc(t('shop.pd.colors')) + '</dt><dd>' + esc((p.colors || []).map(L).join(listSep())) + '</dd></div>' +
          '<div><dt>' + esc(t('moq')) + '</dt><dd>' + esc(t('shop.pd.packsPcs', { packs: pk(minP), pcs: num(minP * pq) })) + '</dd></div>' +
          '<div><dt>' + esc(t('shop.pd.available')) + '</dt><dd>' + esc(t('packsN', { n: num(stockP) })) + '</dd></div>' +
          '<div><dt>' + esc(t('sku')) + '</dt><dd class="ltr">' + esc(p.sku) + '</dd></div></dl></section>' +
        '<section class="card card-pad"><h3>' + esc(t('shop.pd.desc')) + '</h3><p class="prose">' + esc(L(p.desc)) + '</p></section>' +
        '<section class="card card-pad"><h3>' + esc(t('shop.pd.delivery')) + '</h3>' +
          '<ul class="ticks"><li>' + UI.icon('truck', 'ico-sm') + '<span>' + esc(t('shop.pd.deliveryText', { eta: std ? L(std.eta) : '', amount: UI.money(std ? std.freeOver : 0, { dec: 0 }) })) + '</span></li>' +
          '<li>' + UI.icon('refresh', 'ico-sm') + '<span>' + esc(t('shop.pd.returnText', { n: num(DB.settings.returnDays || 7) })) + '</span></li>' +
          '<li>' + UI.icon('receipt', 'ico-sm') + '<span>' + esc(t('shop.trust.1.d')) + '</span></li></ul>' +
          '<div class="row row-wrap mt-2"><a class="link-arrow" href="#/info/delivery">' + esc(t('shop.pd.moreDelivery')) + UI.icon('arrowRight', 'ico-sm') + '</a><a class="link-arrow" href="#/info/returns">' + esc(t('shop.pd.moreReturns')) + UI.icon('arrowRight', 'ico-sm') + '</a></div></section>' +
      '</div>' +
      (related.length ? '<section class="sec">' + secHead(t('shop.pd.related', { cat: cat ? L(cat) : '' }), '', '#/shop?cat=' + encodeURIComponent(p.cat)) + grid(related) + '</section>' : '') +
      '</div>' +
      (out ? '' : '<div class="sticky-bar" data-sticky><div class="grow"><div class="strong num" data-st-total></div><div class="xs muted" data-st-pcs></div></div><button type="button" class="btn btn-primary" data-add>' + UI.icon('cart', 'ico-sm') + esc(t('shop.pd.add')) + '</button></div>');

    if (!out) document.body.classList.add('shop-has-sticky');

    function update() {
      var n = PD.packs, c = inCart(), combined = (n + c) * pq, pieces = n * pq;
      var pr = Pricing.unit(p, Math.max(combined, p.moq));
      var base = tiers.length ? tiers[0].unit : pr.unit;
      el.querySelector('[data-price]').textContent = UI.money(pr.unit);
      el.querySelector('[data-packprice]').textContent = UI.money(Pricing.round(pr.unit * pq));
      var lst = el.querySelector('[data-list]'); if (lst) lst.textContent = UI.money(pr.list);
      el.querySelectorAll('[data-tier]').forEach(function (r) { r.classList.toggle('on', +r.getAttribute('data-tier') === pr.tierMin); });
      if (out) return;
      el.querySelector('[data-calc]').innerHTML = n ? '<span class="ltr-num">' + esc(t('shop.pd.calc', { packs: num(n), per: num(pq), pcs: num(pieces) })) + '</span>' : '';
      var msgs = [], ok = n > 0;
      if (c) msgs.push('<div class="notice">' + UI.icon('cart') + '<span>' + esc(t('shop.pd.inCart', { n: pk(c) })) + '</span></div>');
      if (!maxAdd()) { ok = false; msgs.push('<div class="notice warn">' + UI.icon('alert') + '<span>' + esc(t('shop.pd.allInCart')) + '</span></div>'); }
      else if (n + c < minP) { ok = false; msgs.push('<div class="notice warn">' + UI.icon('alert') + '<span>' + esc(t('shop.pd.belowMoq', { moq: num(minP), n: pk(minP - n - c) })) + '</span></div>'); }
      if (n > maxAdd()) { ok = false; msgs.push('<div class="notice danger">' + UI.icon('alert') + '<span>' + esc(t('shop.pd.overStock', { n: num(stockP) })) + '</span></div>'); }
      if (ok) {
        var nt = nextTier(p, combined);
        if (nt && packsToNext(p, nt, combined) <= maxAdd() - n) msgs.push('<div class="nudge">' + UI.icon('tag', 'ico-sm') + '<span>' + th('shop.pd.nudge', { n: '<strong>' + esc(pk(packsToNext(p, nt, combined))) + '</strong>', price: '<strong>' + m(nt.unit) + '</strong>' }) + '</span></div>');
        else if (!nt && tiers.length > 1) msgs.push('<div class="nudge ok">' + UI.icon('check', 'ico-sm') + '<span>' + esc(t('shop.pd.bestTier')) + '</span></div>');
      }
      var lineTotal = Pricing.round(pieces * pr.unit), savings = Pricing.round((base - pr.unit) * pieces);
      el.querySelector('[data-sum]').innerHTML =
        (n ? '<dl class="sum-rows">' +
          '<div><dt>' + esc(t('packs')) + '</dt><dd class="num">' + num(n) + ' × ' + esc(t('shop.pd.pcs', { n: num(pq) })) + '</dd></div>' +
          '<div><dt>' + esc(t('shop.pd.totalPcs')) + '</dt><dd class="num">' + num(pieces) + '</dd></div>' +
          '<div><dt>' + esc(t('unitPrice')) + '</dt><dd class="num">' + m(pr.unit) + ' <span class="xs muted">' + esc(t('perPiece')) + '</span></dd></div>' +
          '<div><dt>' + esc(t('shop.pd.thPack')) + '</dt><dd class="num">' + m(Pricing.round(pr.unit * pq)) + '</dd></div>' +
          (savings > 0 ? '<div class="save-row"><dt>' + esc(t('shop.pd.savings')) + '</dt><dd class="num">−' + m(savings) + '</dd></div>' : '') +
          '<div class="tot"><dt>' + esc(t('shop.pd.lineTotal')) + '</dt><dd class="num">' + m(lineTotal) + '</dd></div></dl>' : '') +
        msgs.join('') +
        '<div class="ob-actions"><button type="button" class="btn btn-primary btn-lg grow" data-add' + (ok ? '' : ' disabled') + '>' + UI.icon('cart', 'ico-sm') + esc(t('shop.pd.add')) + '</button>' +
        (c ? '<a class="btn btn-lg" href="#/cart">' + esc(t('shop.pd.goCart')) + '</a>' : '') + '</div>';
      var stb = document.querySelector('body > [data-sticky]') || el.querySelector('[data-sticky]');
      if (stb) {
        stb.querySelector('[data-st-total]').textContent = n ? UI.money(lineTotal) : t('shop.pd.order');
        stb.querySelector('[data-st-pcs]').textContent = n ? t('shop.pd.packsPcs', { packs: pk(n), pcs: num(pieces) }) + ' · ' + UI.money(pr.unit) + ' ' + t('perPiece') : minTxt(minP);
        stb.querySelector('[data-add]').disabled = !ok;
      }
    }
    function setPacks(v, fromInput) {
      v = Math.max(0, Math.min(parseInt(v, 10) || 0, maxAdd()));
      PD.packs = v;
      var inp = el.querySelector('[data-packs]');
      if (inp && !fromInput) inp.value = v || '';
      update();
    }
    function addToCart() {
      var n = PD.packs, c = inCart();
      if (!n || n + c < minP || n > maxAdd()) { update(); return; }
      Cart.add(p.id, n);
      UI.toast(t('shop.pd.added', { n: pk(n) }));
      var inp = el.querySelector('[data-packs]'); if (inp) inp.max = maxAdd();
      setPacks(Math.min(1, maxAdd()));
    }

    el.addEventListener('click', function (e) {
      var st = e.target.closest('[data-step]');
      if (st) { var inp = st.parentNode.querySelector('input'); setPacks((parseInt(inp.value, 10) || 0) + (+st.getAttribute('data-step'))); return; }
      if (e.target.closest('[data-add]')) addToCart();
    });
    el.addEventListener('input', function (e) { if (e.target.matches('[data-packs]')) setPacks(e.target.value, true); });
    el.addEventListener('change', function (e) { if (e.target.matches('[data-packs]')) setPacks(e.target.value); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches('[data-packs]')) { e.preventDefault(); setPacks(e.target.value); addToCart(); } });
    // sticky bar (phones) lives outside #view
    var bar = el.querySelector('[data-sticky]');
    if (bar) { document.body.appendChild(bar); bar.addEventListener('click', function (e) { if (e.target.closest('[data-add]')) addToCart(); }); }

    update();
  }

  /* ------------------------------------------------------------------ */
  /* cart                                                                */
  /* ------------------------------------------------------------------ */
  function couponCode() { return ss('jumla.shop.coupon') || ''; }

  function cart(el) {
    setTitle(t('shop.cart.title'));
    // drop lines whose product is no longer live
    var gone = DB.cart.some(function (l) { return !Catalog.isLive(Catalog.byId(l.productId)); });
    if (gone) { DB.cart = DB.cart.filter(function (l) { return Catalog.isLive(Catalog.byId(l.productId)); }); DB.save(); }
    var tot = Cart.totals({ coupon: couponCode() }), d = tot.detail;

    if (!d.groups.length) {
      el.innerHTML = '<div class="wrap page-narrow">' + (gone ? '<div class="notice warn mb-2">' + UI.icon('alert') + '<span>' + esc(t('shop.cart.gone')) + '</span></div>' : '') +
        '<div class="card">' + UI.empty(t('shop.cart.empty.title'), t('shop.cart.empty.text'), 'cart').replace('</div>', '<a class="btn btn-primary mt-2" href="#/shop">' + esc(t('shop.hero.cta')) + '</a></div>') + '</div></div>';
      return;
    }

    var groupsHtml = d.groups.map(function (g) {
      var p = g.product, warn = '', minP = Catalog.minPacks(p), stockP = Catalog.stockPacks(p);
      if (!g.moqOk) warn += '<div class="notice warn">' + UI.icon('alert') + '<span>' + esc(t('shop.cart.moqWarn', { moq: num(minP), n: pk(minP - g.packs) })) + '</span></div>';
      if (!g.stockOk) warn += '<div class="notice danger">' + UI.icon('alert') + '<span>' + esc(t('shop.cart.stockWarn', { n: num(stockP) })) + '</span></div>';
      var nt = g.moqOk && g.stockOk ? nextTier(p, g.qty) : null, need = packsToNext(p, nt, g.qty);
      if (nt && g.packs + need <= stockP) warn += '<div class="nudge">' + UI.icon('tag', 'ico-sm') + '<span>' + th('shop.pd.nudge', { n: '<strong>' + esc(pk(need)) + '</strong>', price: '<strong>' + m(nt.unit) + '</strong>' }) + '</span></div>';
      var pr = Pricing.unit(p, g.qty);
      return '<article class="cgroup card' + (g.moqOk && g.stockOk ? '' : ' has-issue') + '">' +
        '<header class="cg-head"><a class="thumb thumb-lg" href="#/product/' + encodeURIComponent(p.id) + '">' + Art.product(p) + '</a>' +
          '<div class="grow"><span class="xs muted ltr">' + esc(p.sku) + '</span>' +
          '<a class="cg-name" href="#/product/' + encodeURIComponent(p.id) + '">' + esc(L(p.name)) + '</a>' +
          '<div class="small muted">' + packHtml(p) + '</div>' +
          '<div class="small muted">' + th('shop.perPiece', { price: '<strong class="num ink">' + m(g.unit) + '</strong>' }) + ' · ' + th('shop.perPack', { price: '<strong class="num ink">' + m(g.packPrice) + '</strong>' }) +
            ' · ' + esc(t('shop.cart.tier', { min: num(Math.ceil(pr.tierMin / g.packQty)) })) + '</div></div>' +
        '</header>' +
        '<div class="cline">' +
          '<span class="cl-var">' + stepper('data-line="' + g.index + '" max="' + stockP + '"', g.packs, t('shop.cart.packsFor', { name: L(p.name) })) +
            '<span class="small muted">' + esc(t('packs')) + ' · ' + esc(t('shop.pd.pcs', { n: num(g.qty) })) + '</span></span>' +
          '<span class="cl-total"><span class="strong num">' + m(g.total) + '</span></span>' +
          '<button type="button" class="btn btn-ghost btn-sm btn-danger" data-rmp="' + esc(p.id) + '" aria-label="' + esc(t('shop.cart.removeProduct') + ' — ' + L(p.name)) + '">' + UI.icon('trash', 'ico-sm') + '<span class="hide-xs">' + esc(t('shop.cart.removeProduct')) + '</span></button></div>' +
        (warn ? '<div class="cg-warn">' + warn + '</div>' : '') +
        '</article>';
    }).join('');

    var code = couponCode();
    el.innerHTML = '<div class="wrap">' +
      '<div class="page-top">' + crumbs([[t('home'), '#/'], [t('cart'), null]]) + '<h1>' + esc(t('shop.cart.title')) + '</h1><p class="muted small">' + esc(t('shop.cart.items', { n: num(d.groups.length), k: num(d.packs), p: num(d.units) })) + '</p></div>' +
      (gone ? '<div class="notice warn mb-2">' + UI.icon('alert') + '<span>' + esc(t('shop.cart.gone')) + '</span></div>' : '') +
      '<div class="two-col">' +
        '<div class="col-main">' + (d.sellers.length > 1 ? '<div class="notice">' + UI.icon('truck') + '<span>' + esc(t('shop.cart.split', { n: d.sellers.length })) + '</span></div>' : '') + groupsHtml +
          '<a class="link-arrow" href="#/shop">' + UI.icon('arrowLeft', 'ico-sm') + esc(t('shop.cart.continue')) + '</a></div>' +
        '<aside class="col-side"><div class="summary card">' +
          '<h3>' + esc(t('shop.cart.summary')) + '</h3>' +
          '<form class="coupon" data-coupon><label class="label" for="cpn">' + esc(t('shop.cart.coupon')) + '</label><div class="row"><input id="cpn" class="input" name="code" autocomplete="off" value="' + esc(code) + '" placeholder="WELCOME10"><button class="btn" type="submit">' + esc(t('apply')) + '</button></div>' +
            (tot.couponError ? '<div class="err small">' + esc(tot.couponError) + '</div>' : '') +
            (tot.coupon ? '<div class="row between small ok-txt"><span>' + UI.icon('check', 'ico-sm') + esc(t('shop.cart.couponApplied', { code: tot.coupon })) + '</span><button type="button" class="btn btn-ghost btn-sm" data-uncoupon>' + esc(t('remove')) + '</button></div>' : '') +
          '</form>' +
          summaryRows(tot, false) +
          (d.ok ? '<a class="btn btn-primary btn-lg btn-block" href="#/checkout">' + esc(t('shop.cart.checkout')) + UI.icon('arrowRight', 'ico-sm') + '</a>'
            : '<button class="btn btn-primary btn-lg btn-block" disabled>' + esc(t('shop.cart.checkout')) + '</button><p class="small err-txt">' + esc(t('shop.cart.blocked')) + '</p>') +
          '<p class="xs muted">' + esc(t('shop.exVatNote')) + '</p>' +
        '</div></aside>' +
      '</div></div>';

    el.addEventListener('click', function (e) {
      var st = e.target.closest('[data-step]');
      if (st) { var inp = st.parentNode.querySelector('input'); Cart.setQty(+inp.getAttribute('data-line'), Math.max(0, (parseInt(inp.value, 10) || 0) + (+st.getAttribute('data-step')))); Router.refresh(); return; }
      var rmp = e.target.closest('[data-rmp]'); if (rmp) { Cart.removeProduct(rmp.getAttribute('data-rmp')); Router.refresh(); return; }
      if (e.target.closest('[data-uncoupon]')) { ss('jumla.shop.coupon', null); Router.refresh(); }
    });
    el.addEventListener('change', function (e) { if (e.target.matches('[data-line]')) { Cart.setQty(+e.target.getAttribute('data-line'), e.target.value); Router.refresh(); } });
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches('[data-line]')) { e.preventDefault(); e.target.blur(); } });
    el.querySelector('[data-coupon]').addEventListener('submit', function (e) {
      e.preventDefault(); var v = this.code.value.trim().toUpperCase();
      ss('jumla.shop.coupon', v || null); Router.refresh();
    });
  }

  /** totals rows shared by cart and checkout. withShipping=false shows "calculated at checkout". */
  function summaryRows(tot, withShipping) {
    return '<dl class="sum-rows">' +
      '<div><dt>' + esc(t('subtotal')) + ' <span class="xs muted">(' + esc(t('exVat')) + ')</span></dt><dd class="num">' + m(tot.subtotal) + '</dd></div>' +
      (tot.discount ? '<div class="save-row"><dt>' + esc(t('discount')) + ' <span class="xs ltr">' + esc(tot.coupon) + '</span></dt><dd class="num">−' + m(tot.discount) + '</dd></div>' : '') +
      '<div><dt>' + esc(t('shipping')) + '</dt><dd class="num">' + (withShipping ? (tot.shipping ? m(tot.shipping) : esc(t('free'))) : '<span class="small muted">' + esc(t('shop.cart.deliveryLater')) + '</span>') + '</dd></div>' +
      '<div><dt>' + esc(t('vat', { pct: Math.round(tot.vatRate * 100) })) + '</dt><dd class="num">' + m(tot.vat) + '</dd></div>' +
      '<div class="tot"><dt>' + esc(t('grandTotal')) + '</dt><dd class="num">' + m(tot.total) + '</dd></div></dl>';
  }

  /* ------------------------------------------------------------------ */
  /* checkout                                                            */
  /* ------------------------------------------------------------------ */
  var CO = null;
  function coState(u) {
    if (!CO || CO.uid !== u.id) {
      var del = activeDelivery(), pay = activePayments();
      CO = {
        uid: u.id, addr: u.addresses && u.addresses.length ? u.addresses[0].id : 'new',
        delivery: del[0] ? del[0].id : '', payment: pay[0] ? pay[0].id : '',
        receipt: u.vat ? 'zatca' : 'simple', saveProfile: true, notes: '', agree: false,
        buyer: { company: u.company || '', vat: u.vat || '', cr: u.cr || '' },
        na: { label: '', name: u.name || '', phone: u.phone || '', city: 'riyadh', district: '', street: '', building: '', postal: '' }
      };
    }
    if (!find(activeDelivery(), function (d) { return d.id === CO.delivery; }) && activeDelivery()[0]) CO.delivery = activeDelivery()[0].id;
    if (!find(activePayments(), function (p) { return p.id === CO.payment; }) && activePayments()[0]) CO.payment = activePayments()[0].id;
    return CO;
  }
  function digits(s) { return String(s || '').replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 1632); }).replace(/\D/g, ''); }
  function validPhone(s) { var d = String(s || '').replace(/[\s\-()]/g, ''); d = d.replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 1632); }); return /^(\+?966|00966|0)?5\d{8}$/.test(d); }

  function checkout(el) {
    setTitle(t('shop.co.title'));
    var u = Auth.user();
    if (!u) { location.href = 'login.html?role=customer&next=' + encodeURIComponent('index.html#/checkout'); return; }
    if (u.role !== 'customer') {
      el.innerHTML = '<div class="wrap page-narrow"><div class="card">' + UI.empty(t('shop.co.notCustomer'), t('shop.co.notCustomerText', { role: t('shop.role.' + u.role) }), 'user').replace('</div>',
        '<div class="row row-wrap mt-2" style="justify-content:center"><button type="button" class="btn btn-primary" data-switch>' + esc(t('shop.co.signInCustomer')) + '</button><a class="btn" href="#/cart">' + esc(t('cart')) + '</a></div></div>') + '</div></div>';
      el.querySelector('[data-switch]').addEventListener('click', function () { Auth.logout(); location.href = 'login.html?role=customer&next=' + encodeURIComponent('index.html#/checkout'); });
      return;
    }
    var d = Cart.detail();
    if (!d.groups.length) { Router.go('#/cart'); return; }
    var s = coState(u);
    u.addresses = u.addresses || [];
    var co = DB.settings.company;

    function sec(n, title, body) { return '<section class="co-sec card"><h2><span class="ob-n">' + n + '</span>' + esc(title) + '</h2>' + body + '</section>'; }
    function field(key, label, attrs, val, hint) {
      return '<div class="field" data-f="' + key + '"><label for="f_' + key + '">' + esc(label) + '</label><input class="input" id="f_' + key + '" data-bind="' + key + '" value="' + esc(val) + '" ' + (attrs || '') + '>' + (hint ? '<span class="hint">' + esc(hint) + '</span>' : '') + '<span class="err hidden"></span></div>';
    }
    function addrText(a) { return [a.building, a.street, a.district, Catalog.city(a.city), a.postal].filter(Boolean).join(listSep()); }

    var addrHtml = '<div class="opts">' + u.addresses.map(function (a) {
      return '<label class="opt"><input type="radio" name="addr" value="' + esc(a.id) + '"' + (s.addr === a.id ? ' checked' : '') + '><span class="grow"><strong>' + esc(a.label || a.name) + '</strong><span class="small muted d-block">' + esc(a.name) + ' · <span class="ltr">' + esc(a.phone) + '</span></span><span class="small d-block">' + esc(addrText(a)) + '</span></span></label>';
    }).join('') +
      '<label class="opt"><input type="radio" name="addr" value="new"' + (s.addr === 'new' ? ' checked' : '') + '><span class="grow"><strong>' + UI.icon('plus', 'ico-sm inline') + esc(t('shop.co.newAddr')) + '</strong></span></label></div>' +
      '<div class="addr-form" data-panel="addr:new"><div class="grid g2">' +
        field('na.label', t('shop.co.addrLabel') + ' (' + t('optional') + ')', 'placeholder="' + esc(t('shop.co.addrLabelPh')) + '"', s.na.label) +
        field('na.name', t('shop.co.recipient'), 'required autocomplete="name"', s.na.name) +
        field('na.phone', t('phone'), 'required type="tel" autocomplete="tel" dir="ltr" placeholder="+966 5X XXX XXXX"', s.na.phone) +
        '<div class="field" data-f="na.city"><label for="f_na.city">' + esc(t('city')) + '</label><select class="select" id="f_na.city" data-bind="na.city">' + DB.cities.map(function (c) { return '<option value="' + esc(c.id) + '"' + (s.na.city === c.id ? ' selected' : '') + '>' + esc(L(c)) + '</option>'; }).join('') + '</select></div>' +
        field('na.district', t('shop.co.district'), 'required', s.na.district) +
        field('na.street', t('shop.co.street'), 'required autocomplete="address-line1"', s.na.street) +
        field('na.building', t('shop.co.building'), 'required inputmode="numeric" dir="ltr"', s.na.building) +
        field('na.postal', t('shop.co.postal'), 'required inputmode="numeric" maxlength="5" dir="ltr" autocomplete="postal-code"', s.na.postal) +
      '</div><button type="button" class="btn mt-2" data-save-addr>' + UI.icon('check', 'ico-sm') + esc(t('shop.co.saveAddr')) + '</button></div>';

    var delHtml = '<div class="opts">' + activeDelivery().map(function (dm) {
      return '<label class="opt"><input type="radio" name="delivery" value="' + esc(dm.id) + '"' + (s.delivery === dm.id ? ' checked' : '') + '><span class="grow"><strong>' + esc(L(dm.name)) + '</strong><span class="small muted d-block">' + esc(L(dm.eta)) + '</span></span>' +
        '<span class="end small"><span class="strong num d-block" data-fee="' + esc(dm.id) + '"></span>' + (dm.freeOver ? '<span class="xs muted">' + esc(t('shop.co.freeOver', { amount: UI.money(dm.freeOver, { dec: 0 }) })) + '</span>' : '') + '</span></label>';
    }).join('') + '</div>';

    var payHtml = '<div class="opts opts-2">' + shownPayments().map(function (pm) {
      var ico = UI.icon(pm.id === 'bank' ? 'building' : pm.id === 'applepay' || pm.id === 'stcpay' ? 'phone' : pm.id === 'tamara' ? 'clock' : 'card', 'ico-sm muted');
      // "coming soon" methods are listed but can never be selected
      if (pm.soon) return '<div class="opt opt-soon" aria-disabled="true"><input type="radio" name="payment_soon" disabled tabindex="-1" aria-hidden="true"><span class="grow"><strong>' + esc(L(pm.name)) + '</strong><span class="xs muted d-block">' + esc(t('shop.co.soonNote')) + '</span></span><span class="badge badge-soon">' + esc(t('comingSoon')) + '</span></div>';
      return '<label class="opt"><input type="radio" name="payment" value="' + esc(pm.id) + '"' + (s.payment === pm.id ? ' checked' : '') + '><span class="grow"><strong>' + esc(L(pm.name)) + '</strong></span>' + ico + '</label>';
    }).join('') + '</div>' +
      '<div class="notice ok mt-2" data-panel="payment:bank">' + UI.icon('building') + '<div><p>' + esc(t('shop.co.bankInfo')) + '</p><dl class="bank">' +
        '<div><dt>' + esc(t('shop.co.beneficiary')) + '</dt><dd>' + esc(L(co.name)) + '</dd></div>' +
        '<div><dt>' + esc(t('shop.co.bank')) + '</dt><dd>' + esc(L(co.bank)) + '</dd></div>' +
        '<div><dt>' + esc(t('iban')) + '</dt><dd class="ltr strong">' + esc(co.iban) + '</dd></div></dl><p class="xs">' + esc(t('shop.co.refNote')) + '</p></div></div>' +
      '<p class="small muted mt-2" data-panel="payment:!bank">' + UI.icon('shield', 'ico-sm inline') + esc(t('shop.co.cardMock')) + '</p>';

    var rcHtml = '<div class="opts opts-2">' +
      '<label class="opt"><input type="radio" name="receipt" value="zatca"' + (s.receipt === 'zatca' ? ' checked' : '') + '><span class="grow"><strong>' + esc(t('rc.zatca')) + '</strong><span class="small muted d-block">' + esc(t('shop.co.zatcaDesc')) + '</span></span></label>' +
      '<label class="opt"><input type="radio" name="receipt" value="simple"' + (s.receipt === 'simple' ? ' checked' : '') + '><span class="grow"><strong>' + esc(t('rc.simple')) + '</strong><span class="small muted d-block">' + esc(t('shop.co.simpleDesc')) + '</span></span></label></div>' +
      '<div class="zatca-form" data-panel="receipt:zatca"><div class="grid g3">' +
        field('buyer.company', t('shop.co.companyName'), 'required autocomplete="organization"', s.buyer.company) +
        field('buyer.vat', t('vatNumber'), 'required inputmode="numeric" maxlength="15" dir="ltr"', s.buyer.vat, t('shop.co.vatHint')) +
        field('buyer.cr', t('crNumber'), 'required inputmode="numeric" maxlength="10" dir="ltr"', s.buyer.cr, t('shop.co.crHint')) +
      '</div><label class="check mt-2"><input type="checkbox" data-bind-check="saveProfile"' + (s.saveProfile ? ' checked' : '') + '>' + esc(t('shop.co.saveProfile')) + '</label></div>';

    var notesHtml = '<label class="sr-only" for="f_notes">' + esc(t('shop.co.s5')) + '</label><textarea class="textarea" id="f_notes" data-bind="notes" maxlength="500" placeholder="' + esc(t('shop.co.notesPh')) + '">' + esc(s.notes) + '</textarea>';

    el.innerHTML = '<div class="wrap">' +
      '<div class="page-top">' + crumbs([[t('cart'), '#/cart'], [t('shop.co.title'), null]]) + '<h1>' + esc(t('shop.co.title')) + '</h1></div>' +
      '<div class="two-col">' +
        '<div class="col-main">' +
          sec(1, t('shop.co.s1'), addrHtml) + sec(2, t('shop.co.s2'), delHtml) + sec(3, t('shop.co.s3'), payHtml) +
          sec(4, t('shop.co.s4'), rcHtml) + sec(5, t('shop.co.s5') + ' (' + t('optional') + ')', notesHtml) +
        '</div>' +
        '<aside class="col-side"><div class="summary card" data-summary></div></aside>' +
      '</div></div>' +
      '<div class="sticky-bar co-bar" data-cobar><div class="grow"><div class="xs muted">' + esc(t('grandTotal')) + '</div><div class="strong num" data-cobar-total></div></div><button type="button" class="btn btn-primary" data-place>' + esc(t('shop.co.place')) + '</button></div>';

    document.body.classList.add('shop-has-sticky');
    var bar = el.querySelector('[data-cobar]'); document.body.appendChild(bar);
    bar.addEventListener('click', function (e) { if (e.target.closest('[data-place]')) place(); });

    function panels() {
      el.querySelectorAll('[data-panel]').forEach(function (p) {
        var k = p.getAttribute('data-panel').split(':'), v = k[1], neg = v.charAt(0) === '!';
        var match = neg ? s[k[0]] !== v.slice(1) : s[k[0]] === v;
        p.classList.toggle('hidden', !match);
      });
    }
    function summary() {
      var tot = Cart.totals({ coupon: couponCode(), deliveryMethod: s.delivery }), dd = tot.detail;
      activeDelivery().forEach(function (dm) {
        var f = el.querySelector('[data-fee="' + dm.id + '"]'); if (!f) return;
        var fee = dm.freeOver && tot.subtotal - tot.discount >= dm.freeOver ? 0 : dm.fee;
        f.textContent = fee ? UI.money(fee) : (dm.fee ? t('shop.co.freeNow') : t('free'));
      });
      el.querySelector('[data-summary]').innerHTML = '<div class="row between"><h3>' + esc(t('shop.cart.summary')) + '</h3><a class="small link" href="#/cart">' + esc(t('shop.co.editCart')) + '</a></div>' +
        '<ul class="mini-items">' + dd.groups.map(function (g) {
          return '<li><span class="thumb">' + Art.product(g.product) + '</span><span class="grow"><span class="d-block small strong truncate">' + esc(L(g.product.name)) + '</span><span class="xs muted d-block">' + esc(t('shop.pd.packsPcs', { packs: pk(g.packs), pcs: num(g.qty) })) + ' × ' + m(g.unit) + '</span></span><span class="small num">' + m(g.total) + '</span></li>';
        }).join('') + '</ul>' +
        summaryRows(tot, true) +
        (dd.sellers.length > 1 ? '<p class="small muted row" style="gap:6px;align-items:flex-start">' + UI.icon('truck', 'ico-sm') + '<span>' + esc(t('shop.co.shipments', { n: dd.sellers.length })) + '</span></p>' : '') +
        (dd.ok ? '' : '<div class="notice warn">' + UI.icon('alert') + '<span>' + esc(t('shop.co.cartIssue')) + '</span></div>') +
        '<label class="check agree"><input type="checkbox" data-agree' + (s.agree ? ' checked' : '') + ' aria-describedby="agree_hint">' +
          '<span>' + th('shop.co.agree', { terms: '<a class="link" href="index.html#/info/terms" target="_blank" rel="noopener">' + esc(t('terms')) + '</a>', returns: '<a class="link" href="index.html#/info/returns" target="_blank" rel="noopener">' + esc(t('returnPolicy')) + '</a>' }) + '</span></label>' +
        '<p class="xs agree-hint' + (s.agree ? ' hidden' : '') + '" id="agree_hint">' + esc(t('shop.co.agreeNeeded')) + '</p>' +
        '<button type="button" class="btn btn-primary btn-lg btn-block" data-place' + (dd.ok && s.agree ? '' : ' disabled') + '>' + UI.icon('check', 'ico-sm') + esc(t('shop.co.place')) + '</button>';
      bar.querySelector('[data-cobar-total]').textContent = UI.money(tot.total);
      syncPlace(dd.ok);
    }
    /** "Place order" stays disabled until the cart is valid AND the terms box is ticked */
    function syncPlace(cartOk) {
      if (cartOk == null) cartOk = Cart.detail().ok;
      var on = cartOk && s.agree;
      el.querySelectorAll('[data-place]').forEach(function (b) { b.disabled = !on; });
      bar.querySelector('[data-place]').disabled = !on;
      var h = el.querySelector('.agree-hint'); if (h) h.classList.toggle('hidden', s.agree);
    }
    function setErr(key, msg) {
      var f = el.querySelector('[data-f="' + key + '"]'); if (!f) return;
      var inp = f.querySelector('input,select'), er = f.querySelector('.err');
      if (inp) { inp.classList.toggle('invalid', !!msg); inp.setAttribute('aria-invalid', msg ? 'true' : 'false'); }
      if (er) { er.textContent = msg || ''; er.classList.toggle('hidden', !msg); }
    }
    function validateAddr() {
      var ok = true, a = s.na;
      ['na.name', 'na.district', 'na.street', 'na.building'].forEach(function (k) { var bad = !String(a[k.slice(3)] || '').trim(); setErr(k, bad ? t('required') : ''); if (bad) ok = false; });
      if (!validPhone(a.phone)) { setErr('na.phone', a.phone ? t('shop.err.phone') : t('required')); ok = false; } else setErr('na.phone', '');
      if (!/^\d{5}$/.test(digits(a.postal))) { setErr('na.postal', a.postal ? t('shop.err.postal') : t('required')); ok = false; } else setErr('na.postal', '');
      return ok;
    }
    function saveAddr() {
      if (!validateAddr()) { focusErr(); return false; }
      var a = s.na, rec = { id: uid('a'), label: a.label.trim() || a.district.trim(), name: a.name.trim(), phone: a.phone.trim(), city: a.city, district: a.district.trim(), street: a.street.trim(), building: digits(a.building) || a.building.trim(), postal: digits(a.postal) };
      u.addresses.push(rec); DB.save();
      s.addr = rec.id; s.na = { label: '', name: u.name || '', phone: u.phone || '', city: 'riyadh', district: '', street: '', building: '', postal: '' };
      return true;
    }
    function validateBuyer() {
      if (s.receipt !== 'zatca') return true;
      var ok = true, b = s.buyer;
      if (!b.company.trim()) { setErr('buyer.company', t('required')); ok = false; } else setErr('buyer.company', '');
      if (!/^3\d{13}3$/.test(digits(b.vat))) { setErr('buyer.vat', b.vat ? t('shop.err.vat') : t('required')); ok = false; } else setErr('buyer.vat', '');
      if (!/^\d{10}$/.test(digits(b.cr))) { setErr('buyer.cr', b.cr ? t('shop.err.cr') : t('required')); ok = false; } else setErr('buyer.cr', '');
      return ok;
    }
    function focusErr() { var f = el.querySelector('.invalid'); if (f) { f.focus(); f.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }
    function place() {
      var tot = Cart.totals({ coupon: couponCode(), deliveryMethod: s.delivery });
      if (!tot.ok) { UI.toast(t('shop.co.cartIssue'), 'error'); Router.go('#/cart'); return; }
      if (!s.agree) { UI.toast(t('shop.co.agreeNeeded'), 'error'); var ag = el.querySelector('[data-agree]'); if (ag) { ag.focus(); ag.scrollIntoView({ block: 'center', behavior: 'smooth' }); } return; }
      if (!find(activePayments(), function (pm) { return pm.id === s.payment; })) { UI.toast(t('shop.co.fix'), 'error'); return; }
      var ok = true;
      if (s.addr === 'new') { if (!saveAddr()) ok = false; }
      if (!validateBuyer()) ok = false;
      if (!ok) { UI.toast(t('shop.co.fix'), 'error'); focusErr(); return; }
      var addr = find(u.addresses, function (a) { return a.id === s.addr; });
      if (!addr) { UI.toast(t('shop.co.fix'), 'error'); return; }
      var zatca = s.receipt === 'zatca';
      var buyer = zatca
        ? { name: u.name, company: s.buyer.company.trim(), vat: digits(s.buyer.vat), cr: digits(s.buyer.cr) }
        : { name: u.name, company: u.company || '', vat: '', cr: '' };
      if (zatca && s.saveProfile) { u.company = buyer.company; u.vat = buyer.vat; u.cr = buyer.cr; }
      var res = Orders.place({ address: addr, deliveryMethod: s.delivery, paymentMethod: s.payment, receiptType: zatca ? 'zatca' : 'simple', buyer: buyer, coupon: tot.coupon, notes: s.notes.trim() });
      if (!res.ok) { UI.toast(t('shop.co.cartIssue'), 'error'); Router.go('#/cart'); return; }
      ss('jumla.shop.coupon', null); CO = null;
      location.hash = '#/done/' + encodeURIComponent(res.groupId);
    }

    el.addEventListener('input', function (e) {
      var k = e.target.getAttribute('data-bind'); if (!k) return;
      var parts = k.split('.'); if (parts.length === 2) s[parts[0]][parts[1]] = e.target.value; else s[k] = e.target.value;
      if (e.target.classList.contains('invalid')) setErr(k, '');
    });
    el.addEventListener('change', function (e) {
      var tg = e.target;
      if (tg.matches('[data-bind-check]')) { s[tg.getAttribute('data-bind-check')] = tg.checked; return; }
      if (tg.matches('[data-agree]')) { s.agree = tg.checked; syncPlace(); return; }
      if (tg.matches('select[data-bind]')) { var p2 = tg.getAttribute('data-bind').split('.'); s[p2[0]][p2[1]] = tg.value; return; }
      if (['addr', 'delivery', 'payment', 'receipt'].indexOf(tg.name) > -1) { s[tg.name] = tg.value; panels(); if (tg.name === 'delivery') summary(); }
    });
    el.addEventListener('click', function (e) {
      if (e.target.closest('[data-save-addr]')) { if (saveAddr()) { UI.toast(t('shop.co.addrSaved')); Router.refresh(); } return; }
      if (e.target.closest('[data-place]')) place();
    });
    panels(); summary();
  }

  /* ------------------------------------------------------------------ */
  /* confirmation                                                        */
  /* ------------------------------------------------------------------ */
  function done(el, args) {
    setTitle(t('shop.done.title'));
    var u = Auth.user(), gid = args[0] || '';
    var orders = u ? DB.orders.filter(function (o) { return o.groupId === gid && o.customerId === u.id; }).sort(function (a, b) { return a.id < b.id ? -1 : 1; }) : [];
    if (!orders.length) return notFound(el, t('shop.done.notFound'), '');
    var co = DB.settings.company;
    el.innerHTML = '<div class="wrap page-narrow done">' +
      '<div class="done-head"><span class="done-ico">' + UI.icon('check', 'ico-lg') + '</span><h1>' + esc(t('shop.done.title')) + '</h1>' +
      '<p class="muted">' + esc(t('shop.done.text')) + '</p><p class="xs muted ltr">' + esc(t('shop.done.ref', { id: gid })) + '</p>' +
      (orders.length > 1 ? '<div class="notice mt-2">' + UI.icon('truck') + '<span>' + esc(t('shop.done.split', { n: orders.length })) + '</span></div>' : '') + '</div>' +
      orders.map(function (o, oi) {
        var pcs = Orders.units(o), dm = find(DB.settings.delivery, function (x) { return x.id === o.deliveryMethod; });
        return '<article class="card done-order"><div class="do-head"><div><div class="xs muted">' + esc(t('order')) + '</div><div class="do-id ltr">' + esc(o.id) + '</div></div>' + (orders.length > 1 ? '<span class="badge">' + esc(t('shop.done.shipment', { i: num(oi + 1), n: num(orders.length) })) + '</span>' : '') + '</div>' +
          '<div class="do-items">' + o.items.slice(0, 6).map(function (it) { return UI.itemThumb(it); }).join('') + (o.items.length > 6 ? '<span class="thumb more">+' + (o.items.length - 6) + '</span>' : '') + '</div>' +
          '<dl class="sum-rows">' +
            '<div><dt>' + esc(t('quantity')) + '</dt><dd class="num">' + esc(t('shop.pd.packsPcs', { packs: pk(Orders.packs(o)), pcs: num(pcs) })) + '</dd></div>' +
            (dm ? '<div><dt>' + esc(t('delivery')) + '</dt><dd>' + esc(L(dm.name)) + ' · ' + esc(L(dm.eta)) + '</dd></div>' : '') +
            '<div><dt>' + esc(t('status')) + '</dt><dd>' + UI.statusBadge(o.status) + ' ' + UI.payBadge(o.payment.status) + '</dd></div>' +
            '<div><dt>' + esc(t('shop.co.s4')) + '</dt><dd>' + esc(t('rc.' + o.receiptType)) + '</dd></div>' +
            '<div class="tot"><dt>' + esc(t('grandTotal')) + '</dt><dd class="num">' + m(o.total) + '</dd></div></dl>' +
          (o.payment.method === 'bank' && o.payment.status === 'pending' ? '<div class="notice warn">' + UI.icon('building') + '<span>' + esc(t('shop.done.bankPending', { amount: UI.money(o.total), iban: co.iban })) + ' ' + esc(t('shop.co.refNote')) + '</span></div>' : '') +
          '<div class="row row-wrap do-actions"><a class="btn btn-primary" href="account.html#/orders/' + encodeURIComponent(o.id) + '">' + UI.icon('truck', 'ico-sm') + esc(t('store.track')) + '</a>' +
          '<a class="btn" href="invoice.html?order=' + encodeURIComponent(o.id) + '">' + UI.icon('receipt', 'ico-sm') + esc(t(o.receiptType === 'zatca' ? 'shop.done.invoice' : 'shop.done.receipt')) + '</a></div></article>';
      }).join('') +
      '<div class="row row-wrap mt-3" style="justify-content:center"><a class="btn" href="account.html#/orders">' + esc(t('myOrders')) + '</a><a class="btn btn-ghost" href="#/shop">' + esc(t('shop.cart.continue')) + '</a></div>' +
      '</div>';
  }

  /* ------------------------------------------------------------------ */
  /* info pages                                                          */
  /* ------------------------------------------------------------------ */
  var INFO_PAGES = ['terms', 'returns', 'delivery', 'vendor-terms'];
  function infoTitle(page) { return t({ terms: 'terms', returns: 'returnPolicy', delivery: 'foot.deliveryInfo', 'vendor-terms': 'foot.vendorTerms' }[page]); }
  /** numbered legal-style sections: [[titleKey, bodyKey, vars?]] */
  function clauses(list) {
    return '<ol class="clauses">' + list.map(function (c) {
      return '<li><h2>' + esc(t(c[0], c[2])) + '</h2><p>' + esc(t(c[1], c[2])) + '</p></li>';
    }).join('') + '</ol>';
  }

  function info(el, args) {
    var page = INFO_PAGES.indexOf(args[0]) > -1 ? args[0] : 'delivery', body, draft = page !== 'delivery';
    var title = infoTitle(page), days = { n: num(DB.settings.returnDays || 7) };
    setTitle(title);
    if (page === 'delivery') {
      body = '<p class="lead">' + esc(t('shop.info.delivery.intro')) + '</p>' +
        '<h2>' + esc(t('shop.info.options')) + '</h2><div class="card table-wrap"><table class="table"><thead><tr><th>' + esc(t('delivery')) + '</th><th>' + esc(t('shop.info.eta')) + '</th><th class="end">' + esc(t('shop.info.fee')) + '</th></tr></thead><tbody>' +
        activeDelivery().map(function (dm) {
          return '<tr><td class="strong">' + esc(L(dm.name)) + '</td><td>' + esc(L(dm.eta)) + '</td><td class="end num">' + (dm.fee ? m(dm.fee) : esc(t('free'))) + (dm.freeOver ? '<div class="xs muted">' + esc(t('shop.co.freeOver', { amount: UI.money(dm.freeOver, { dec: 0 }) })) + '</div>' : '') + '</td></tr>';
        }).join('') + '</tbody></table></div><p class="xs muted">' + esc(t('shop.exVatNote')) + '</p>' +
        '<h2>' + esc(t('shop.info.tracking')) + '</h2><p>' + esc(t('shop.info.trackingText')) + '</p>' +
        '<h2>' + esc(t('shop.info.split')) + '</h2><p>' + esc(t('shop.info.splitText')) + '</p>' +
        '<h2>' + esc(t('shop.info.cities')) + '</h2><div class="row row-wrap" style="gap:8px">' + DB.cities.map(function (c) { return '<span class="badge">' + esc(L(c)) + '</span>'; }).join('') + '</div>';
    } else if (page === 'returns') {
      body = '<p class="lead">' + esc(t('shop.info.returns.intro')) + '</p><div class="info-list">' +
        [['clock', 'shop.info.r1.t', t('shop.info.r1.d', days)], ['box', 'shop.info.r5.t', t('shop.info.r5.d')], ['refresh', 'shop.info.r2.t', t('shop.info.r2.d')], ['wallet', 'shop.info.r3.t', t('shop.info.r3.d')], ['alert', 'shop.info.r4.t', t('shop.info.r4.d')]].map(function (r) {
          return '<div class="info-item">' + UI.icon(r[0], 'ico-lg') + '<div><h3>' + esc(t(r[1])) + '</h3><p>' + esc(r[2]) + '</p></div></div>';
        }).join('') + '</div>';
    } else if (page === 'terms') {
      body = '<p class="lead">' + esc(t('shop.info.terms.intro')) + '</p>' +
        clauses([1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return ['shop.info.t' + i + '.t', 'shop.info.t' + i + '.d']; })) +
        '<p class="mt-2"><a class="link-arrow" href="#/info/returns">' + esc(t('returnPolicy')) + UI.icon('arrowRight', 'ico-sm') + '</a></p>';
    } else {
      var v = { pct: num(DB.settings.defaultCommission), h: num(DB.settings.acceptHours || 24), g: num(DB.settings.acceptGraceHours || 6) };
      body = '<p class="lead">' + esc(t('shop.info.vendor.intro')) + '</p>' +
        clauses([1, 2, 3, 4, 5, 6].map(function (i) { return ['shop.info.v' + i + '.t', 'shop.info.v' + i + '.d', v]; }));
    }
    var others = INFO_PAGES.filter(function (x) { return x !== page; });
    el.innerHTML = '<div class="wrap page-narrow info">' + crumbs([[t('home'), '#/'], [title, null]]) + '<h1>' + esc(title) + '</h1>' +
      (draft ? '<p class="draft-note">' + UI.icon('info', 'ico-sm') + '<span>' + esc(t('shop.info.draft')) + '</span></p>' : '') + body +
      '<div class="row row-wrap mt-3">' + others.map(function (x) { return '<a class="btn" href="#/info/' + x + '">' + esc(infoTitle(x)) + '</a>'; }).join('') +
      '<a class="btn btn-ghost" href="#/help">' + UI.icon('phone', 'ico-sm') + esc(t('foot.contact')) + '</a></div></div>';
  }

  /* ------------------------------------------------------------------ */
  /* help                                                                */
  /* ------------------------------------------------------------------ */
  var WA_ICON = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z"/><path d="M9 8.5c0 3.5 2.6 6.5 6.5 6.5l1-1.6-2-1-1 .9c-1-.4-2-1.4-2.4-2.4l.9-1-1-2z"/></svg>';
  function validContact(s) { s = String(s || '').trim(); return validPhone(s) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s); }

  function help(el) {
    setTitle(t('shop.help.title'));
    var u = Auth.user(), sp = DB.settings.support, days = { n: num(DB.settings.returnDays || 7) };
    var faqs = [1, 2, 3, 4, 5].map(function (i) {
      return '<details class="faq"' + (i === 1 ? ' open' : '') + '><summary>' + esc(t('shop.help.q' + i)) + UI.icon('chevronRight', 'ico-sm') + '</summary><p>' + esc(t('shop.help.a' + i, days)) + '</p></details>';
    }).join('');
    function f(key, label, input, req) {
      return '<div class="field" data-f="' + key + '"><label for="h_' + key + '">' + esc(label) + (req ? '' : ' <span class="muted">(' + esc(t('optional')) + ')</span>') + '</label>' + input + '<span class="err hidden"></span></div>';
    }
    var form = '<form class="help-form" data-help novalidate>' +
      (u ? '' : '<div class="grid g2">' +
        f('name', t('shop.help.name'), '<input class="input" id="h_name" name="name" autocomplete="name" required>', true) +
        f('contact', t('shop.help.contactField'), '<input class="input" id="h_contact" name="contact" dir="ltr" autocomplete="tel" required>', true) + '</div>') +
      '<div class="grid g2">' +
        f('subject', t('shop.help.subject'), '<input class="input" id="h_subject" name="subject" maxlength="120" required>', true) +
        f('orderId', t('shop.help.order'), '<input class="input" id="h_orderId" name="orderId" dir="ltr" placeholder="JM-10001" maxlength="20">', false) + '</div>' +
      f('message', t('shop.help.message'), '<textarea class="textarea" id="h_message" name="message" rows="5" maxlength="1500" required></textarea>', true) +
      '<button class="btn btn-primary" type="submit">' + esc(t('shop.help.send')) + '</button></form>';

    el.innerHTML = '<div class="wrap help">' +
      '<div class="page-top">' + crumbs([[t('home'), '#/'], [t('help'), null]]) + '<h1>' + esc(t('shop.help.title')) + '</h1><p class="muted">' + esc(t('shop.help.intro')) + '</p></div>' +
      '<div class="two-col">' +
        '<div class="col-main">' +
          '<section class="card card-pad"><h2 class="h-sec">' + esc(t('shop.help.faq')) + '</h2><div class="faqs">' + faqs + '</div>' +
            '<div class="row row-wrap mt-2">' + ['terms', 'returns', 'delivery'].map(function (x) { return '<a class="link-arrow" href="#/info/' + x + '">' + esc(infoTitle(x)) + UI.icon('arrowRight', 'ico-sm') + '</a>'; }).join('') + '</div></section>' +
          '<section class="card card-pad" data-form-box><h2 class="h-sec">' + esc(t('shop.help.form')) + '</h2><p class="small muted mb-2">' + esc(t('shop.help.formSub')) + '</p>' + form + '</section>' +
        '</div>' +
        '<aside class="col-side"><div class="summary card">' +
          '<h3>' + esc(t('shop.help.contact')) + '</h3>' +
          '<a class="btn btn-wa btn-lg btn-block" href="' + esc(Support.whatsapp()) + '" target="_blank" rel="noopener">' + WA_ICON + esc(t('shop.help.whatsapp')) + '</a>' +
          '<dl class="specs">' +
            '<div><dt>' + esc(t('shop.help.phone')) + '</dt><dd><a class="link ltr" href="tel:' + esc(String(sp.phone).replace(/\s/g, '')) + '">' + esc(sp.phone) + '</a></dd></div>' +
            '<div><dt>WhatsApp</dt><dd class="ltr">' + esc(sp.whatsapp) + '</dd></div>' +
            '<div><dt>' + esc(t('shop.help.email')) + '</dt><dd><a class="link ltr" href="mailto:' + esc(sp.email) + '">' + esc(sp.email) + '</a></dd></div>' +
            '<div><dt>' + esc(t('shop.help.hours')) + '</dt><dd>' + esc(L(sp.hours)) + '</dd></div></dl>' +
        '</div></aside>' +
      '</div></div>';

    var box = el.querySelector('[data-form-box]');
    function setErr(form, key, msg) {
      var fl = form.querySelector('[data-f="' + key + '"]'); if (!fl) return;
      var inp = fl.querySelector('input,textarea'), er = fl.querySelector('.err');
      inp.classList.toggle('invalid', !!msg); inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
      er.textContent = msg || ''; er.classList.toggle('hidden', !msg);
    }
    box.addEventListener('submit', function (e) {
      var form = e.target.closest('[data-help]'); if (!form) return;
      e.preventDefault();
      var d = {}, ok = true;
      ['name', 'contact', 'subject', 'orderId', 'message'].forEach(function (k) { d[k] = form[k] ? form[k].value.trim() : ''; });
      if (!u) {
        setErr(form, 'name', d.name ? '' : t('required')); if (!d.name) ok = false;
        var cOk = validContact(d.contact); setErr(form, 'contact', cOk ? '' : d.contact ? t('shop.err.contact') : t('required')); if (!cOk) ok = false;
      }
      setErr(form, 'subject', d.subject ? '' : t('required')); if (!d.subject) ok = false;
      setErr(form, 'message', d.message ? '' : t('required')); if (!d.message) ok = false;
      if (!ok) { var bad = form.querySelector('.invalid'); if (bad) bad.focus(); return; }
      var tk = Support.open({ subject: d.subject, message: d.message, orderId: d.orderId.toUpperCase(), name: d.name, contact: d.contact });
      box.innerHTML = '<div class="help-sent" role="status"><span class="done-ico">' + UI.icon('check', 'ico-lg') + '</span>' +
        '<h2>' + th('shop.help.sent', { id: '<span class="ltr">' + esc(tk.id) + '</span>' }) + '</h2><p class="muted">' + esc(t('shop.help.sentText')) + '</p>' +
        '<button type="button" class="btn mt-2" data-again>' + esc(t('shop.help.another')) + '</button></div>';
      box.querySelector('[data-again]').addEventListener('click', function () { Router.refresh(); });
    });
    box.addEventListener('input', function (e) { if (e.target.classList.contains('invalid')) { e.target.classList.remove('invalid'); var er = e.target.parentNode.querySelector('.err'); if (er) er.classList.add('hidden'); } });
  }

  /** small floating help button on every storefront page (opposite corner from the demo switcher) */
  function helpFab() {
    var a = document.querySelector('.help-fab');
    if (!a) { a = document.createElement('a'); a.className = 'help-fab no-print'; a.href = '#/help'; document.body.appendChild(a); }
    a.innerHTML = WA_ICON + '<span>' + esc(t('shop.help.fab')) + '</span>';
    a.setAttribute('aria-label', t('shop.help.title'));
    a.classList.toggle('hidden', Router.name === 'help');
  }

  /* ------------------------------------------------------------------ */
  /* boot                                                                */
  /* ------------------------------------------------------------------ */
  var views = { home: home, shop: shop, product: product, cart: cart, checkout: checkout, done: done, info: info, help: help };
  /* Router reuses #view for every render, so each render gets a fresh root element:
     listeners attached by a screen are discarded with it on the next render. */
  var routes = {};
  Object.keys(views).forEach(function (k) {
    routes[k] = function (el, args, query) { var root = document.createElement('div'); root.className = 'view-' + k; el.appendChild(root); views[k](root, args, query); };
  });

  function onChange() {
    document.body.classList.remove('shop-has-sticky', 'shop-lock');
    document.querySelectorAll('body > .sticky-bar').forEach(function (b) { b.remove(); });
    setTimeout(helpFab, 0);
  }

  /* index.html boots with: UI.storeChrome(); Router.start({ mount: '#view', routes: Shop.routes, home: 'home', onChange: Shop.onChange }) */
  window.Shop = { routes: routes, onChange: onChange, matches: matches, sortList: sortList, norm: norm, validPhone: validPhone, nextTier: nextTier };
})();
