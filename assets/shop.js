/* ==========================================================================
   Jumla — customer storefront (shop.js)
   Routes: #/  #/shop  #/product/<id>  #/cart  #/checkout  #/done/<groupId>
           #/info/delivery  #/info/returns
   Depends on core.js globals (DB, I18n, t, L, Auth, Catalog, Pricing, Cart,
   Orders, UI, Router, Art). Never shows vendor identity — only the source type.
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
      'shop.hero.text': 'Buy apparel in bulk from Jumla and verified partner vendors. Clear minimum quantities, a lower price per piece as you order more, and a ZATCA-compliant tax invoice with every order.',
      'shop.hero.cta': 'Browse the catalog',
      'shop.hero.stat.products': 'live products', 'shop.hero.stat.cats': 'categories', 'shop.hero.stat.cities': 'cities served',
      'shop.hero.card': 'How bulk pricing works', 'shop.hero.cardNote': 'The price per piece drops automatically as your total quantity grows.',
      'shop.cats.title': 'Shop by category', 'shop.cats.count': '{n} products',
      'shop.featured.title': 'Featured products', 'shop.featured.sub': 'Fast-moving lines selected by our buying team',
      'shop.deals.title': 'Current deals', 'shop.deals.sub': 'Limited-time discounts, applied on top of quantity pricing',
      'shop.viewAll': 'View all',
      'shop.how.title': 'How it works',
      'shop.how.1.t': 'Choose products', 'shop.how.1.d': 'Browse by category and compare minimum order quantities.',
      'shop.how.2.t': 'Unlock bulk prices', 'shop.how.2.d': 'Mix colors and sizes. The price per piece drops as your total quantity grows.',
      'shop.how.3.t': 'Pay and get your VAT invoice', 'shop.how.3.d': 'Pay by mada, card, Apple Pay, STC Pay or bank transfer and receive a tax invoice.',
      'shop.how.4.t': 'Track your delivery', 'shop.how.4.d': 'Follow every shipment from confirmation to your door.',
      'shop.trust.1.t': 'ZATCA-compliant invoices', 'shop.trust.1.d': 'Tax invoices with your company VAT and CR details.',
      'shop.trust.2.t': 'Verified suppliers only', 'shop.trust.2.d': 'Every partner vendor is reviewed and approved by Jumla.',
      'shop.trust.3.t': 'Secure payments', 'shop.trust.3.d': 'mada, cards, Apple Pay, STC Pay and bank transfer.',
      'shop.trust.4.t': 'Kingdom-wide delivery', 'shop.trust.4.d': 'Tracked delivery to every region, or pickup in Riyadh.',
      'shop.sell.title': 'Are you a manufacturer or wholesaler?',
      'shop.sell.text': 'Reach retailers across the Kingdom. Jumla handles payments, invoicing and delivery for you.',
      'shop.sell.cta': 'Apply as a vendor',

      'shop.fromPrice': 'From {price} / piece', 'shop.perPiece': '{price} / piece', 'shop.off': '{n}% off',
      'shop.exVatNote': 'Prices exclude 15% VAT',

      'shop.catalog': 'All products', 'shop.results': '{n} products', 'shop.results1': '1 product',
      'shop.filters': 'Filters', 'shop.f.category': 'Category', 'shop.f.allCats': 'All categories',
      'shop.f.source': 'Sold by', 'shop.f.anySource': 'Any', 'shop.f.availability': 'Availability & offers',
      'shop.f.sale': 'On sale', 'shop.f.stock': 'In stock only',
      'shop.sort': 'Sort by', 'shop.sort.featured': 'Featured', 'shop.sort.priceAsc': 'Price: low to high', 'shop.sort.priceDesc': 'Price: high to low',
      'shop.sort.newest': 'Newest', 'shop.sort.best': 'Best selling',
      'shop.clear': 'Clear filters', 'shop.searchFor': 'Results for “{q}”', 'shop.removeFilter': 'Remove filter',
      'shop.empty.title': 'No products match your filters', 'shop.empty.text': 'Try another search term or clear some filters.',
      'shop.showResults': 'Show {n} results',

      'shop.pd.notFound': 'This product is not available', 'shop.pd.notFoundText': 'It may have been removed or is no longer offered.',
      'shop.backToShop': 'Back to shop',
      'shop.pd.unitNow': 'Price per piece', 'shop.pd.tiers': 'Quantity pricing',
      'shop.pd.tierRange': '{a}–{b} pcs', 'shop.pd.tierPlus': '{a}+ pcs', 'shop.pd.save': 'Save {n}%',
      'shop.pd.tierNote': 'The tier is based on the total pieces of this product across all colors and sizes.',
      'shop.pd.order': 'Build your order',
      'shop.pd.step1': 'Choose a color', 'shop.pd.step2': 'Quantity per size — {color}',
      'shop.pd.multiColor': 'You can order several colors. Quantities are kept when you switch colors.',
      'shop.pd.selection': 'Your selection', 'shop.pd.pcs': '{n} pcs',
      'shop.pd.totalPcs': 'Total pieces', 'shop.pd.lineTotal': 'Total (excl. VAT)', 'shop.pd.savings': 'You save vs. base price',
      'shop.pd.nudge': 'Add {n} more pieces to unlock {price} per piece.',
      'shop.pd.bestTier': 'You have unlocked the best price for this product.',
      'shop.pd.belowMoq': 'Minimum order is {moq} pieces. Add {n} more to continue.',
      'shop.pd.overStock': 'Only {n} pieces are available.',
      'shop.pd.inCart': 'Already in your cart: {n} pcs. Pricing uses the combined quantity.',
      'shop.pd.add': 'Add to cart', 'shop.pd.added': '{n} pieces added to your cart', 'shop.pd.goCart': 'Go to cart',
      'shop.pd.startHint': 'Enter quantities to see your price.',
      'shop.pd.outTitle': 'Currently out of stock', 'shop.pd.outText': 'This product cannot be ordered right now. Browse similar products below.',
      'shop.pd.details': 'Product details', 'shop.pd.fabric': 'Fabric', 'shop.pd.sizes': 'Sizes', 'shop.pd.colors': 'Colors', 'shop.pd.available': 'Available',
      'shop.pd.desc': 'Description', 'shop.pd.delivery': 'Delivery & returns',
      'shop.pd.deliveryText': 'Delivery across the Kingdom in {eta}. Free standard delivery on orders over {amount}.',
      'shop.pd.moreDelivery': 'Delivery information', 'shop.pd.moreReturns': 'Returns policy',
      'shop.pd.related': 'More in {cat}', 'shop.pd.clearColor': 'Remove {color}',
      'shop.dec': 'Decrease', 'shop.inc': 'Increase', 'shop.qtyFor': 'Quantity for size {size}',

      'shop.cart.title': 'Your cart', 'shop.cart.items': '{n} products · {p} pieces',
      'shop.cart.empty.title': 'Your cart is empty', 'shop.cart.empty.text': 'Browse the catalog and add products in bulk to get started.',
      'shop.cart.tier': 'Tier {min}+ pcs', 'shop.cart.removeProduct': 'Remove product', 'shop.cart.removeLine': 'Remove line',
      'shop.cart.continue': 'Continue shopping', 'shop.cart.summary': 'Order summary',
      'shop.cart.coupon': 'Coupon code', 'shop.cart.couponApplied': 'Coupon {code} applied', 'shop.cart.couponRemove': 'Remove coupon',
      'shop.cart.deliveryLater': 'Calculated at checkout', 'shop.cart.checkout': 'Proceed to checkout',
      'shop.cart.blocked': 'Resolve the highlighted items before checkout.',
      'shop.cart.split': 'Your cart contains items from {n} sources. They will arrive as {n} separate shipments, each with its own tracking and invoice.',
      'shop.cart.moqWarn': 'Minimum order for this product is {moq} pieces — add {n} more.',
      'shop.cart.stockWarn': 'Only {n} pieces available — please reduce the quantity.',
      'shop.cart.gone': 'Some items are no longer available and were removed from your cart.',
      'shop.cart.pcsTotal': '{n} pcs in total',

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
      'shop.co.zatcaDesc': 'For VAT-registered businesses. Shows your company name, VAT and CR numbers.',
      'shop.co.simpleDesc': 'A simple receipt without your company tax details.',
      'shop.co.companyName': 'Company name', 'shop.co.saveProfile': 'Save these details to my profile',
      'shop.co.vatHint': '15 digits, starts and ends with 3', 'shop.co.crHint': '10 digits',
      'shop.co.notesPh': 'Delivery instructions, preferred time, packing requests…',
      'shop.co.place': 'Place order', 'shop.co.terms': 'By placing this order you agree to the Jumla delivery and returns policy.',
      'shop.co.fix': 'Please complete the highlighted fields.', 'shop.co.cartIssue': 'Your cart needs attention before checkout.',
      'shop.co.editCart': 'Edit cart', 'shop.co.shipments': 'Delivered as {n} separate shipments.',
      'shop.err.phone': 'Enter a valid Saudi mobile number', 'shop.err.postal': 'Postal code must be 5 digits',
      'shop.err.vat': 'VAT number must be 15 digits, starting and ending with 3', 'shop.err.cr': 'CR number must be 10 digits',

      'shop.done.title': 'Thank you — your order is placed',
      'shop.done.text': 'You can follow its progress at any time from My orders.',
      'shop.done.split': 'Your purchase was split into {n} orders because the items ship from different sources.',
      'shop.done.ref': 'Reference {id}', 'shop.done.invoice': 'View tax invoice', 'shop.done.receipt': 'View receipt',
      'shop.done.bankPending': 'Awaiting your bank transfer of {amount} to {iban}.',
      'shop.done.notFound': 'We could not find this order.',

      'shop.info.delivery.intro': 'We deliver to every region of the Kingdom. Each order is packed, handed to our courier and tracked until it reaches you.',
      'shop.info.options': 'Delivery options', 'shop.info.fee': 'Fee', 'shop.info.eta': 'Estimated time',
      'shop.info.tracking': 'Tracking', 'shop.info.trackingText': 'Once your order ships you receive a tracking number. You can follow every step from My orders.',
      'shop.info.split': 'Separate shipments', 'shop.info.splitText': 'Products sold by Jumla and products from partner vendors ship separately. Each shipment has its own order number, tracking and invoice; you pay once at checkout.',
      'shop.info.cities': 'Main cities served',
      'shop.info.returns.intro': 'We want every wholesale order to arrive right. If something is wrong, we will make it right.',
      'shop.info.r1.t': 'Return window', 'shop.info.r2.t': 'How to request a return',
      'shop.info.r2.d': 'Open the order in My orders and contact our support team with the order number. We arrange collection from your address.',
      'shop.info.r3.t': 'Refunds', 'shop.info.r3.d': 'Approved refunds go back to the original payment method within 5–10 business days after inspection.',
      'shop.info.r4.t': 'Not returnable', 'shop.info.r4.d': 'Items with custom labels or printing, and goods that have been worn, washed or removed from their packaging.'
    },
    ar: {
      'shop.title.home': 'ملابس بالجملة لتجار التجزئة',
      'shop.hero.eyebrow': 'سوق الجملة · المملكة العربية السعودية',
      'shop.hero.title': 'جهّز متجرك بأسعار الجملة.',
      'shop.hero.text': 'اشترِ الملابس بالجملة من جملة ومن موردين شركاء موثّقين. حد أدنى واضح للطلب، وسعر أقل للقطعة كلما زادت الكمية، وفاتورة ضريبية متوافقة مع متطلبات هيئة الزكاة والضريبة والجمارك مع كل طلب.',
      'shop.hero.cta': 'تصفّح المنتجات',
      'shop.hero.stat.products': 'منتج متاح', 'shop.hero.stat.cats': 'أقسام', 'shop.hero.stat.cities': 'مدينة نخدمها',
      'shop.hero.card': 'كيف تعمل أسعار الجملة', 'shop.hero.cardNote': 'ينخفض سعر القطعة تلقائياً كلما زادت الكمية الإجمالية.',
      'shop.cats.title': 'تسوّق حسب القسم', 'shop.cats.count': '{n} منتج',
      'shop.featured.title': 'منتجات مختارة', 'shop.featured.sub': 'أصناف عالية الطلب اختارها فريق المشتريات لدينا',
      'shop.deals.title': 'عروض حالية', 'shop.deals.sub': 'خصومات لفترة محدودة تُضاف إلى أسعار الكميات',
      'shop.viewAll': 'عرض الكل',
      'shop.how.title': 'كيف تعمل جملة',
      'shop.how.1.t': 'اختر المنتجات', 'shop.how.1.d': 'تصفّح الأقسام وقارن الحد الأدنى لطلب كل منتج.',
      'shop.how.2.t': 'احصل على سعر الجملة', 'shop.how.2.d': 'نوّع الألوان والمقاسات، وينخفض سعر القطعة كلما زادت الكمية الإجمالية.',
      'shop.how.3.t': 'ادفع واستلم فاتورتك الضريبية', 'shop.how.3.d': 'ادفع عبر مدى أو البطاقة أو Apple Pay أو STC Pay أو التحويل البنكي، واستلم فاتورة ضريبية.',
      'shop.how.4.t': 'تابع التوصيل', 'shop.how.4.d': 'تابع كل شحنة من تأكيد الطلب حتى وصولها إليك.',
      'shop.trust.1.t': 'فواتير متوافقة مع الهيئة', 'shop.trust.1.d': 'فواتير ضريبية تتضمن الرقم الضريبي والسجل التجاري لمنشأتك.',
      'shop.trust.2.t': 'موردون موثّقون فقط', 'shop.trust.2.d': 'تراجع جملة كل مورد شريك وتعتمده قبل عرض منتجاته.',
      'shop.trust.3.t': 'مدفوعات آمنة', 'shop.trust.3.d': 'مدى والبطاقات وApple Pay وSTC Pay والتحويل البنكي.',
      'shop.trust.4.t': 'توصيل لجميع المناطق', 'shop.trust.4.d': 'توصيل مع التتبع لكل مناطق المملكة، أو الاستلام من الرياض.',
      'shop.sell.title': 'هل أنت مصنع أو تاجر جملة؟',
      'shop.sell.text': 'صِل إلى تجار التجزئة في جميع أنحاء المملكة، وتتولى جملة عنك الدفع والفوترة والتوصيل.',
      'shop.sell.cta': 'قدّم طلب الانضمام كمورد',

      'shop.fromPrice': 'من {price} للقطعة', 'shop.perPiece': '{price} للقطعة', 'shop.off': 'خصم {n}٪',
      'shop.exVatNote': 'الأسعار لا تشمل ضريبة القيمة المضافة ١٥٪',

      'shop.catalog': 'جميع المنتجات', 'shop.results': '{n} منتج', 'shop.results1': 'منتج واحد',
      'shop.filters': 'التصفية', 'shop.f.category': 'القسم', 'shop.f.allCats': 'جميع الأقسام',
      'shop.f.source': 'البائع', 'shop.f.anySource': 'الكل', 'shop.f.availability': 'التوفر والعروض',
      'shop.f.sale': 'عليها خصم', 'shop.f.stock': 'المتوفر فقط',
      'shop.sort': 'ترتيب حسب', 'shop.sort.featured': 'المميزة', 'shop.sort.priceAsc': 'السعر: من الأقل إلى الأعلى', 'shop.sort.priceDesc': 'السعر: من الأعلى إلى الأقل',
      'shop.sort.newest': 'الأحدث', 'shop.sort.best': 'الأكثر مبيعاً',
      'shop.clear': 'مسح التصفية', 'shop.searchFor': 'نتائج البحث عن «{q}»', 'shop.removeFilter': 'إزالة عامل التصفية',
      'shop.empty.title': 'لا توجد منتجات مطابقة', 'shop.empty.text': 'جرّب كلمة بحث أخرى أو أزل بعض عوامل التصفية.',
      'shop.showResults': 'عرض {n} نتيجة',

      'shop.pd.notFound': 'هذا المنتج غير متاح', 'shop.pd.notFoundText': 'ربما أُزيل أو لم يعد معروضاً.',
      'shop.backToShop': 'العودة إلى المتجر',
      'shop.pd.unitNow': 'سعر القطعة', 'shop.pd.tiers': 'أسعار الكميات',
      'shop.pd.tierRange': '{a}–{b} قطعة', 'shop.pd.tierPlus': '{a} قطعة فأكثر', 'shop.pd.save': 'وفّر {n}٪',
      'shop.pd.tierNote': 'تُحدَّد الشريحة حسب إجمالي قطع هذا المنتج بجميع ألوانه ومقاساته.',
      'shop.pd.order': 'جهّز طلبك',
      'shop.pd.step1': 'اختر اللون', 'shop.pd.step2': 'الكمية لكل مقاس — {color}',
      'shop.pd.multiColor': 'يمكنك طلب أكثر من لون، وتبقى الكميات محفوظة عند التبديل بين الألوان.',
      'shop.pd.selection': 'اختياراتك', 'shop.pd.pcs': '{n} قطعة',
      'shop.pd.totalPcs': 'إجمالي القطع', 'shop.pd.lineTotal': 'الإجمالي (غير شامل الضريبة)', 'shop.pd.savings': 'توفيرك مقارنة بالسعر الأساسي',
      'shop.pd.nudge': 'أضف {n} قطعة أخرى لتحصل على سعر {price} للقطعة.',
      'shop.pd.bestTier': 'حصلت على أفضل سعر لهذا المنتج.',
      'shop.pd.belowMoq': 'الحد الأدنى للطلب {moq} قطعة. أضف {n} قطعة أخرى للمتابعة.',
      'shop.pd.overStock': 'المتوفر {n} قطعة فقط.',
      'shop.pd.inCart': 'في سلتك حالياً {n} قطعة، ويُحتسب السعر على الكمية الإجمالية.',
      'shop.pd.add': 'أضف إلى السلة', 'shop.pd.added': 'تمت إضافة {n} قطعة إلى سلتك', 'shop.pd.goCart': 'الذهاب إلى السلة',
      'shop.pd.startHint': 'أدخل الكميات لمعرفة السعر.',
      'shop.pd.outTitle': 'غير متوفر حالياً', 'shop.pd.outText': 'لا يمكن طلب هذا المنتج حالياً. تصفّح المنتجات المشابهة أدناه.',
      'shop.pd.details': 'تفاصيل المنتج', 'shop.pd.fabric': 'الخامة', 'shop.pd.sizes': 'المقاسات', 'shop.pd.colors': 'الألوان', 'shop.pd.available': 'الكمية المتوفرة',
      'shop.pd.desc': 'الوصف', 'shop.pd.delivery': 'التوصيل والإرجاع',
      'shop.pd.deliveryText': 'توصيل لجميع مناطق المملكة خلال {eta}. التوصيل العادي مجاني للطلبات التي تتجاوز {amount}.',
      'shop.pd.moreDelivery': 'معلومات التوصيل', 'shop.pd.moreReturns': 'سياسة الإرجاع',
      'shop.pd.related': 'المزيد من قسم {cat}', 'shop.pd.clearColor': 'إزالة {color}',
      'shop.dec': 'إنقاص', 'shop.inc': 'زيادة', 'shop.qtyFor': 'الكمية للمقاس {size}',

      'shop.cart.title': 'سلة المشتريات', 'shop.cart.items': '{n} منتج · {p} قطعة',
      'shop.cart.empty.title': 'سلتك فارغة', 'shop.cart.empty.text': 'تصفّح المنتجات وأضف ما تحتاجه بالجملة للبدء.',
      'shop.cart.tier': 'شريحة {min} قطعة فأكثر', 'shop.cart.removeProduct': 'إزالة المنتج', 'shop.cart.removeLine': 'إزالة السطر',
      'shop.cart.continue': 'متابعة التسوق', 'shop.cart.summary': 'ملخص الطلب',
      'shop.cart.coupon': 'رمز الخصم', 'shop.cart.couponApplied': 'تم تطبيق رمز الخصم {code}', 'shop.cart.couponRemove': 'إزالة رمز الخصم',
      'shop.cart.deliveryLater': 'يُحتسب عند إتمام الطلب', 'shop.cart.checkout': 'المتابعة لإتمام الطلب',
      'shop.cart.blocked': 'يرجى معالجة الملاحظات الظاهرة قبل إتمام الطلب.',
      'shop.cart.split': 'تحتوي سلتك على منتجات من {n} مصادر، وستصلك في {n} شحنات منفصلة لكل منها رقم تتبع وفاتورة مستقلة.',
      'shop.cart.moqWarn': 'الحد الأدنى لطلب هذا المنتج {moq} قطعة — أضف {n} قطعة أخرى.',
      'shop.cart.stockWarn': 'المتوفر {n} قطعة فقط — يرجى تقليل الكمية.',
      'shop.cart.gone': 'بعض المنتجات لم تعد متاحة وتمت إزالتها من سلتك.',
      'shop.cart.pcsTotal': 'الإجمالي {n} قطعة',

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
      'shop.co.zatcaDesc': 'للمنشآت المسجلة في ضريبة القيمة المضافة، وتتضمن اسم المنشأة والرقم الضريبي والسجل التجاري.',
      'shop.co.simpleDesc': 'إيصال مبسّط لا يتضمن البيانات الضريبية لمنشأتك.',
      'shop.co.companyName': 'اسم المنشأة', 'shop.co.saveProfile': 'حفظ هذه البيانات في ملفي',
      'shop.co.vatHint': '١٥ رقماً يبدأ وينتهي بالرقم ٣', 'shop.co.crHint': '١٠ أرقام',
      'shop.co.notesPh': 'تعليمات التوصيل أو الوقت المفضّل أو طلبات التغليف…',
      'shop.co.place': 'تأكيد الطلب', 'shop.co.terms': 'بتأكيد الطلب فإنك توافق على سياسة التوصيل والإرجاع في جملة.',
      'shop.co.fix': 'يرجى استكمال الحقول المحددة.', 'shop.co.cartIssue': 'سلتك تحتاج إلى مراجعة قبل إتمام الطلب.',
      'shop.co.editCart': 'تعديل السلة', 'shop.co.shipments': 'سيصل الطلب في {n} شحنات منفصلة.',
      'shop.err.phone': 'أدخل رقم جوال سعودي صحيح', 'shop.err.postal': 'الرمز البريدي يتكون من ٥ أرقام',
      'shop.err.vat': 'الرقم الضريبي ١٥ رقماً يبدأ وينتهي بالرقم ٣', 'shop.err.cr': 'رقم السجل التجاري يتكون من ١٠ أرقام',

      'shop.done.title': 'شكراً لك — تم استلام طلبك',
      'shop.done.text': 'يمكنك متابعة حالة الطلب في أي وقت من صفحة طلباتي.',
      'shop.done.split': 'تم تقسيم مشترياتك إلى {n} طلبات لأن المنتجات تُشحن من مصادر مختلفة.',
      'shop.done.ref': 'المرجع {id}', 'shop.done.invoice': 'عرض الفاتورة الضريبية', 'shop.done.receipt': 'عرض الإيصال',
      'shop.done.bankPending': 'بانتظار تحويلك البنكي بمبلغ {amount} إلى الحساب {iban}.',
      'shop.done.notFound': 'لم نتمكن من العثور على هذا الطلب.',

      'shop.info.delivery.intro': 'نوصل الطلبات إلى جميع مناطق المملكة. يُجهَّز كل طلب ويُسلَّم لشركة الشحن ويمكنك تتبعه حتى يصل إليك.',
      'shop.info.options': 'خيارات التوصيل', 'shop.info.fee': 'الرسوم', 'shop.info.eta': 'المدة المتوقعة',
      'shop.info.tracking': 'التتبع', 'shop.info.trackingText': 'عند شحن طلبك يصلك رقم تتبع، ويمكنك متابعة كل مرحلة من صفحة طلباتي.',
      'shop.info.split': 'الشحنات المنفصلة', 'shop.info.splitText': 'تُشحن المنتجات التي تبيعها جملة ومنتجات الموردين الشركاء بشكل منفصل. لكل شحنة رقم طلب وتتبع وفاتورة مستقلة، وتدفع مرة واحدة عند إتمام الطلب.',
      'shop.info.cities': 'أبرز المدن التي نخدمها',
      'shop.info.returns.intro': 'نحرص على أن يصلك كل طلب جملة كما ينبغي، وإن حدث خطأ فسنعالجه.',
      'shop.info.r1.t': 'مدة الإرجاع', 'shop.info.r2.t': 'طريقة طلب الإرجاع',
      'shop.info.r2.d': 'افتح الطلب من صفحة طلباتي وتواصل مع فريق الدعم مع ذكر رقم الطلب، وسنرتب استلام البضاعة من عنوانك.',
      'shop.info.r3.t': 'استرداد المبلغ', 'shop.info.r3.d': 'يُعاد المبلغ المعتمد إلى وسيلة الدفع الأصلية خلال ٥–١٠ أيام عمل بعد فحص البضاعة.',
      'shop.info.r4.t': 'منتجات لا تُرجع', 'shop.info.r4.d': 'المنتجات ذات الملصقات أو الطباعة الخاصة، والبضاعة التي استُخدمت أو غُسلت أو أُخرجت من تغليفها.'
    }
  });

  /* ------------------------------------------------------------------ */
  /* helpers                                                             */
  /* ------------------------------------------------------------------ */
  function m(n) { return esc(UI.money(n)); }
  function num(n) { return UI.num(n, 0); }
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
  function activePayments() { return DB.settings.payments.filter(function (p) { return p.active; }); }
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
  function tierLabel(tr) { return tr.max ? t('shop.pd.tierRange', { a: num(tr.min), b: num(tr.max) }) : t('shop.pd.tierPlus', { a: num(tr.min) }); }
  function nextTier(p, qty) {
    var tiers = Pricing.tiers(p);
    for (var i = 0; i < tiers.length; i++) if (tiers[i].min > qty && qty >= tiers[0].min) return tiers[i];
    return null;
  }
  function cartQtyFor(productId) { return Cart.lines().reduce(function (a, l) { return a + (l.productId === productId ? l.qty : 0); }, 0); }

  /** product card (catalog grid) */
  function card(p) {
    var st = Catalog.stockState(p), pct = Catalog.discountPct(p), flags = '';
    if (pct) flags += '<span class="badge badge-gold">' + esc(t('shop.off', { n: pct })) + '</span>';
    if (st === 'out') flags += '<span class="badge badge-danger">' + esc(t('stock.out')) + '</span>';
    else if (st === 'low') flags += '<span class="badge badge-warn">' + esc(t('stock.low')) + '</span>';
    return '<a class="pcard' + (st === 'out' ? ' is-out' : '') + '" href="#/product/' + encodeURIComponent(p.id) + '">' +
      '<div class="pcard-img">' + Art.product(p) + (flags ? '<div class="pcard-flags">' + flags + '</div>' : '') + '</div>' +
      '<div class="pcard-body"><div class="pcard-top">' + UI.sourceBadge(p, true) + swatchDots(p, 4) + '</div>' +
      '<h3 class="pcard-name">' + esc(L(p.name)) + '</h3>' +
      '<div class="pcard-price">' + th('shop.fromPrice', { price: '<strong>' + m(Pricing.from(p)) + '</strong>' }) + '</div>' +
      '<div class="pcard-moq">' + esc(t('moqN', { n: num(p.moq) })) + '</div></div></a>';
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
        '<div class="row"><span class="thumb thumb-lg">' + Art.product(ex) + '</span><div class="grow"><div class="strong">' + esc(L(ex.name)) + '</div><div class="small muted">' + esc(t('moqN', { n: num(ex.moq) })) + '</div></div></div>' +
        '<ol class="tier-list">' + tiers.map(function (tr, i) {
          var save = i && tiers[0].unit ? Math.round((1 - tr.unit / tiers[0].unit) * 100) : 0;
          return '<li class="' + (i === tiers.length - 1 ? 'best' : '') + '"><span>' + esc(tierLabel(tr)) + '</span><span class="num strong">' + m(tr.unit) + '</span><span class="save">' + (save ? esc(t('shop.pd.save', { n: save })) : '') + '</span></li>';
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
    if (st.src && Catalog.sellerType(p) !== st.src) return false;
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
      src: query.src === 'platform' || query.src === 'vendor' ? query.src : '',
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
        '<fieldset class="fgroup"><legend>' + esc(t('shop.f.source')) + '</legend>' + radio('src', '', t('shop.f.anySource')) + radio('src', 'platform', t('src.platform')) + radio('src', 'vendor', t('src.vendor')) + '</fieldset>' +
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
      if (st.src) chips.push(['src', t('src.' + st.src)]);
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
        var hash = Router.url('shop', { cat: st.cat, q: st.q, src: st.src, sort: st.sort === 'featured' ? '' : st.sort, sale: st.sale, stock: st.stock });
        try { history.replaceState(null, '', hash); } catch (e) { /* file:// in some browsers */ }
      }
    }
    function setDrawer(open) { layout.classList.toggle('open', open); document.body.classList.toggle('shop-lock', open); }

    el.addEventListener('change', function (e) {
      var tg = e.target;
      if (tg.matches('[data-sort]')) st.sort = tg.value;
      else if (tg.name === 'cat' || tg.name === 'src') st[tg.name] = tg.value;
      else if (tg.name === 'sale' || tg.name === 'stock') st[tg.name] = tg.checked ? '1' : '';
      else return;
      apply(true);
    });
    el.addEventListener('click', function (e) {
      var u = e.target.closest('[data-unset]'), clr = e.target.closest('[data-clear]');
      if (u || clr) {
        if (clr) { st.cat = st.q = st.src = st.sale = st.stock = ''; }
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
  var PD = { id: null, color: null, q: {} };

  function notFound(el, title, text) {
    setTitle(title);
    el.innerHTML = '<div class="wrap page-narrow"><div class="card">' + UI.empty(title, text, 'box').replace('</div>', '<a class="btn btn-primary mt-2" href="#/shop">' + esc(t('shop.backToShop')) + '</a></div>') + '</div></div>';
  }

  function product(el, args) {
    var p = Catalog.byId(args[0]);
    if (!p || !Catalog.isLive(p)) return notFound(el, t('shop.pd.notFound'), t('shop.pd.notFoundText'));
    if (PD.id !== p.id) PD = { id: p.id, color: p.colors[0].id, q: {} };
    setTitle(L(p.name));
    var cat = Catalog.cat(p.cat), type = Catalog.sellerType(p), out = Catalog.stockState(p) === 'out';
    var tiers = Pricing.tiers(p), pct = Catalog.discountPct(p);
    var std = find(activeDelivery(), function (d) { return d.id === 'standard'; }) || activeDelivery()[0];
    var related = Catalog.visible().filter(function (x) { return x.cat === p.cat && x.id !== p.id; }).slice(0, 4);

    function colorObj(id) { return find(p.colors, function (c) { return c.id === id; }) || p.colors[0]; }
    function pieces() { var n = 0; Object.keys(PD.q).forEach(function (c) { Object.keys(PD.q[c]).forEach(function (s) { n += PD.q[c][s]; }); }); return n; }
    function colorPieces(cid) { var n = 0, o = PD.q[cid] || {}; Object.keys(o).forEach(function (s) { n += o[s]; }); return n; }

    var orderBox = out
      ? '<div class="notice warn">' + UI.icon('alert') + '<div><strong>' + esc(t('shop.pd.outTitle')) + '</strong><div>' + esc(t('shop.pd.outText')) + '</div></div></div>'
      : '<div class="order-box card" id="order">' +
          '<div class="ob-head"><h2>' + esc(t('shop.pd.order')) + '</h2><span class="small muted">' + esc(t('moqN', { n: num(p.moq) })) + '</span></div>' +
          '<div class="ob-sec"><div class="ob-label"><span class="ob-n">1</span>' + esc(t('shop.pd.step1')) + '</div>' +
            '<div class="swatches" role="group" aria-label="' + esc(t('color')) + '">' + p.colors.map(function (c) {
              return '<button type="button" class="sw" data-color="' + esc(c.id) + '" aria-pressed="' + (c.id === PD.color) + '"><i style="background:' + esc(c.hex) + '"></i><span>' + esc(L(c)) + '</span><b class="sw-n num" data-swn="' + esc(c.id) + '"></b></button>';
            }).join('') + '</div>' +
            (p.colors.length > 1 ? '<p class="xs muted mt-1">' + esc(t('shop.pd.multiColor')) + '</p>' : '') + '</div>' +
          '<div class="ob-sec"><div class="ob-label"><span class="ob-n">2</span><span data-step2></span></div><div class="matrix" data-matrix></div></div>' +
          '<div class="ob-sel" data-sel></div>' +
          '<div class="ob-sum" data-sum></div>' +
        '</div>';

    el.innerHTML = '<div class="wrap pd">' +
      crumbs([[t('home'), '#/'], [t('shop'), '#/shop'], [cat ? L(cat) : '', cat ? '#/shop?cat=' + encodeURIComponent(cat.id) : null], [L(p.name), null]]) +
      '<div class="pd-layout">' +
        '<div class="pd-gallery"><div class="pd-img" data-img>' + Art.product(p, colorObj(PD.color).hex) + '</div>' +
          (pct ? '<span class="badge badge-gold pd-flag">' + esc(t('shop.off', { n: pct })) + '</span>' : '') +
          '<div class="pd-thumbs">' + p.colors.map(function (c) {
            return '<button type="button" class="pd-thumb" data-color="' + esc(c.id) + '" aria-pressed="' + (c.id === PD.color) + '" aria-label="' + esc(L(c)) + '"' + (out ? ' disabled' : '') + '>' + Art.product(p, c.hex) + '</button>';
          }).join('') + '</div></div>' +
        '<div class="pd-info">' +
          '<div class="row row-wrap pd-meta">' + UI.sourceBadge(p) + (cat ? '<span class="badge">' + esc(L(cat)) + '</span>' : '') + UI.stockBadge(p) + '</div>' +
          '<h1 class="pd-title">' + esc(L(p.name)) + '</h1>' +
          '<div class="small muted pd-sku"><span>' + esc(t('sku')) + ' <span class="ltr">' + esc(p.sku) + '</span></span><span>·</span><span>' + esc(t('moqN', { n: num(p.moq) })) + '</span></div>' +
          '<div class="pd-price"><span class="pd-price-v num" data-price></span><span class="muted small">' + esc(t('perPiece')) + ' · ' + esc(t('exVat')) + '</span>' +
            (pct ? '<s class="muted small num" data-list></s>' : '') + '</div>' +
          '<div class="src-box src-box-' + type + '">' + UI.icon(type === 'platform' ? 'shield' : 'store', 'ico-lg') + '<div><strong>' + esc(t('src.' + type)) + '</strong><p>' + esc(t('src.' + type + '.desc')) + '</p></div></div>' +
          '<div class="tiers"><div class="row between"><h3>' + esc(t('shop.pd.tiers')) + '</h3><span class="xs muted">' + esc(t('exVat')) + '</span></div>' +
            '<table class="tier-table"><tbody>' + tiers.map(function (tr, i) {
              var save = i && tiers[0].unit ? Math.round((1 - tr.unit / tiers[0].unit) * 100) : 0;
              return '<tr data-tier="' + tr.min + '"><td>' + esc(tierLabel(tr)) + '</td><td class="num strong">' + m(tr.unit) + '</td><td class="end">' + (save ? '<span class="badge badge-ok">' + esc(t('shop.pd.save', { n: save })) + '</span>' : '') + '</td></tr>';
            }).join('') + '</tbody></table><p class="xs muted">' + esc(t('shop.pd.tierNote')) + '</p></div>' +
          orderBox +
        '</div>' +
      '</div>' +
      '<div class="pd-more">' +
        '<section class="card card-pad"><h3>' + esc(t('shop.pd.details')) + '</h3><dl class="specs">' +
          '<div><dt>' + esc(t('shop.pd.fabric')) + '</dt><dd>' + esc(L(p.fabric)) + '</dd></div>' +
          '<div><dt>' + esc(t('shop.pd.sizes')) + '</dt><dd>' + esc(p.sizes.join(' · ')) + '</dd></div>' +
          '<div><dt>' + esc(t('shop.pd.colors')) + '</dt><dd>' + esc(p.colors.map(L).join(listSep())) + '</dd></div>' +
          '<div><dt>' + esc(t('moq')) + '</dt><dd>' + esc(t('shop.pd.pcs', { n: num(p.moq) })) + '</dd></div>' +
          '<div><dt>' + esc(t('shop.pd.available')) + '</dt><dd>' + esc(t('shop.pd.pcs', { n: num(Math.max(p.stock, 0)) })) + '</dd></div>' +
          '<div><dt>' + esc(t('sku')) + '</dt><dd class="ltr">' + esc(p.sku) + '</dd></div></dl></section>' +
        '<section class="card card-pad"><h3>' + esc(t('shop.pd.desc')) + '</h3><p class="prose">' + esc(L(p.desc)) + '</p></section>' +
        '<section class="card card-pad"><h3>' + esc(t('shop.pd.delivery')) + '</h3>' +
          '<ul class="ticks"><li>' + UI.icon('truck', 'ico-sm') + '<span>' + esc(t('shop.pd.deliveryText', { eta: std ? L(std.eta) : '', amount: UI.money(std ? std.freeOver : 0, { dec: 0 }) })) + '</span></li>' +
          '<li>' + UI.icon('refresh', 'ico-sm') + '<span>' + esc(L(DB.settings.invoice.terms)) + '</span></li>' +
          '<li>' + UI.icon('receipt', 'ico-sm') + '<span>' + esc(t('shop.trust.1.d')) + '</span></li></ul>' +
          '<div class="row row-wrap mt-2"><a class="link-arrow" href="#/info/delivery">' + esc(t('shop.pd.moreDelivery')) + UI.icon('arrowRight', 'ico-sm') + '</a><a class="link-arrow" href="#/info/returns">' + esc(t('shop.pd.moreReturns')) + UI.icon('arrowRight', 'ico-sm') + '</a></div></section>' +
      '</div>' +
      (related.length ? '<section class="sec">' + secHead(t('shop.pd.related', { cat: cat ? L(cat) : '' }), '', '#/shop?cat=' + encodeURIComponent(p.cat)) + grid(related) + '</section>' : '') +
      '</div>' +
      (out ? '' : '<div class="sticky-bar" data-sticky><div class="grow"><div class="strong num" data-st-total></div><div class="xs muted" data-st-pcs></div></div><button type="button" class="btn btn-primary" data-add>' + UI.icon('cart', 'ico-sm') + esc(t('shop.pd.add')) + '</button></div>');

    if (!out) document.body.classList.add('shop-has-sticky');

    var imgEl = el.querySelector('[data-img]');

    function drawMatrix() {
      if (out) return;
      var c = colorObj(PD.color), q = PD.q[c.id] || {};
      el.querySelector('[data-step2]').textContent = t('shop.pd.step2', { color: L(c) });
      el.querySelector('[data-matrix]').innerHTML = p.sizes.map(function (s) {
        return '<div class="mrow"><span class="mrow-size">' + esc(s) + '</span>' + stepper('data-size="' + esc(s) + '"', q[s], t('shop.qtyFor', { size: s })) + '<span class="mrow-sub num small muted" data-sub="' + esc(s) + '"></span></div>';
      }).join('');
    }
    function setColor(id) {
      PD.color = id;
      imgEl.innerHTML = Art.product(p, colorObj(id).hex);
      el.querySelectorAll('[data-color]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-color') === id)); });
      drawMatrix(); update();
    }
    function update() {
      var n = pieces(), inCart = out ? 0 : cartQtyFor(p.id), combined = n + inCart;
      var pr = Pricing.unit(p, Math.max(combined, p.moq));
      var base = tiers.length ? tiers[0].unit : pr.unit;
      el.querySelector('[data-price]').textContent = UI.money(pr.unit);
      var lst = el.querySelector('[data-list]'); if (lst) lst.textContent = UI.money(pr.list);
      el.querySelectorAll('[data-tier]').forEach(function (r) { r.classList.toggle('on', +r.getAttribute('data-tier') === pr.tierMin && (combined > 0 || out)); });
      if (out) return;
      // per-size row subtotals
      var q = PD.q[PD.color] || {};
      el.querySelectorAll('[data-sub]').forEach(function (s) { var v = q[s.getAttribute('data-sub')] || 0; s.textContent = v ? UI.money(v * pr.unit) : ''; });
      p.colors.forEach(function (c) { var b = el.querySelector('[data-swn="' + c.id + '"]'); if (b) b.textContent = colorPieces(c.id) ? num(colorPieces(c.id)) : ''; });
      // selection list
      var sel = p.colors.filter(function (c) { return colorPieces(c.id) > 0; });
      el.querySelector('[data-sel]').innerHTML = sel.length ? '<div class="ob-label">' + esc(t('shop.pd.selection')) + '</div><ul class="sel-list">' + sel.map(function (c) {
        var o = PD.q[c.id], parts = p.sizes.filter(function (s) { return o[s]; }).map(function (s) { return '<span class="ltr">' + esc(s) + ' × ' + num(o[s]) + '</span>'; }).join(' ');
        return '<li><i class="dot" style="background:' + esc(c.hex) + '"></i><span class="grow"><strong>' + esc(L(c)) + '</strong> <span class="small muted">' + parts + '</span></span><span class="num small">' + esc(t('shop.pd.pcs', { n: num(colorPieces(c.id)) })) + '</span><button type="button" class="btn btn-ghost btn-icon btn-sm" data-clear-color="' + esc(c.id) + '" aria-label="' + esc(t('shop.pd.clearColor', { color: L(c) })) + '">' + UI.icon('x', 'ico-sm') + '</button></li>';
      }).join('') + '</ul>' : '';
      // summary + validation
      var msgs = [], ok = n > 0;
      if (inCart) msgs.push('<div class="notice">' + UI.icon('cart') + '<span>' + esc(t('shop.pd.inCart', { n: num(inCart) })) + '</span></div>');
      if (n > 0 && combined < p.moq) { ok = false; msgs.push('<div class="notice warn">' + UI.icon('alert') + '<span>' + esc(t('shop.pd.belowMoq', { moq: num(p.moq), n: num(p.moq - combined) })) + '</span></div>'); }
      if (combined > p.stock) { ok = false; msgs.push('<div class="notice danger">' + UI.icon('alert') + '<span>' + esc(t('shop.pd.overStock', { n: num(p.stock) })) + '</span></div>'); }
      var nt = combined >= p.moq ? nextTier(p, combined) : null;
      if (n > 0 && combined >= p.moq && combined <= p.stock) {
        if (nt) msgs.push('<div class="nudge">' + UI.icon('tag', 'ico-sm') + '<span>' + th('shop.pd.nudge', { n: '<strong>' + num(nt.min - combined) + '</strong>', price: '<strong>' + m(nt.unit) + '</strong>' }) + '</span></div>');
        else if (tiers.length > 1) msgs.push('<div class="nudge ok">' + UI.icon('check', 'ico-sm') + '<span>' + esc(t('shop.pd.bestTier')) + '</span></div>');
      }
      var lineTotal = Pricing.round(n * pr.unit), savings = Pricing.round((base - pr.unit) * n);
      el.querySelector('[data-sum]').innerHTML =
        (n ? '<dl class="sum-rows">' +
          '<div><dt>' + esc(t('shop.pd.totalPcs')) + '</dt><dd class="num">' + num(n) + '</dd></div>' +
          '<div><dt>' + esc(t('unitPrice')) + '</dt><dd class="num">' + m(pr.unit) + '</dd></div>' +
          (savings > 0 ? '<div class="save-row"><dt>' + esc(t('shop.pd.savings')) + '</dt><dd class="num">−' + m(savings) + '</dd></div>' : '') +
          '<div class="tot"><dt>' + esc(t('shop.pd.lineTotal')) + '</dt><dd class="num">' + m(lineTotal) + '</dd></div></dl>'
          : '<p class="small muted">' + esc(t('shop.pd.startHint')) + '</p>') +
        msgs.join('') +
        '<div class="ob-actions"><button type="button" class="btn btn-primary btn-lg grow" data-add' + (ok ? '' : ' disabled') + '>' + UI.icon('cart', 'ico-sm') + esc(t('shop.pd.add')) + '</button>' +
        (inCart ? '<a class="btn btn-lg" href="#/cart">' + esc(t('shop.pd.goCart')) + '</a>' : '') + '</div>';
      var stb = el.querySelector('[data-sticky]');
      if (stb) {
        stb.querySelector('[data-st-total]').textContent = n ? UI.money(lineTotal) : t('shop.pd.order');
        stb.querySelector('[data-st-pcs]').textContent = n ? t('shop.pd.pcs', { n: num(n) }) + ' · ' + t('perPiece') + ' ' + UI.money(pr.unit) : t('moqN', { n: num(p.moq) });
        var sb = stb.querySelector('[data-add]'); sb.disabled = !ok;
      }
    }
    function setQty(size, v) {
      v = Math.max(0, Math.min(parseInt(v, 10) || 0, 999999));
      var o = PD.q[PD.color] = PD.q[PD.color] || {};
      if (v) o[size] = v; else delete o[size];
      if (!Object.keys(o).length) delete PD.q[PD.color];
      update();
    }
    function addToCart() {
      var n = pieces(); if (!n) return;
      var combined = n + cartQtyFor(p.id);
      if (combined < p.moq || combined > p.stock) { update(); return; }
      Object.keys(PD.q).forEach(function (cid) { Object.keys(PD.q[cid]).forEach(function (s) { Cart.add(p.id, cid, s, PD.q[cid][s]); }); });
      PD.q = {};
      drawMatrix(); update();
      UI.toast(t('shop.pd.added', { n: num(n) }));
    }

    el.addEventListener('click', function (e) {
      var c = e.target.closest('[data-color]'); if (c && !out) { setColor(c.getAttribute('data-color')); return; }
      var st = e.target.closest('[data-step]');
      if (st) { var inp = st.parentNode.querySelector('input'); var v = Math.max(0, (parseInt(inp.value, 10) || 0) + (+st.getAttribute('data-step'))); inp.value = v || ''; setQty(inp.getAttribute('data-size'), v); return; }
      var cc = e.target.closest('[data-clear-color]'); if (cc) { delete PD.q[cc.getAttribute('data-clear-color')]; drawMatrix(); update(); return; }
      if (e.target.closest('[data-add]')) addToCart();
    });
    el.addEventListener('input', function (e) { if (e.target.matches('[data-size]')) setQty(e.target.getAttribute('data-size'), e.target.value); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches('[data-size]')) { e.preventDefault(); addToCart(); } });
    // sticky bar targets the in-page add button (outside #view)
    var bar = el.querySelector('[data-sticky]');
    if (bar) { document.body.appendChild(bar); bar.addEventListener('click', function (e) { if (e.target.closest('[data-add]')) addToCart(); }); }

    drawMatrix(); update();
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
      var p = g.product, warn = '';
      if (!g.moqOk) warn += '<div class="notice warn">' + UI.icon('alert') + '<span>' + esc(t('shop.cart.moqWarn', { moq: num(p.moq), n: num(p.moq - g.qty) })) + '</span></div>';
      if (!g.stockOk) warn += '<div class="notice danger">' + UI.icon('alert') + '<span>' + esc(t('shop.cart.stockWarn', { n: num(p.stock) })) + '</span></div>';
      var nt = g.moqOk && g.stockOk ? nextTier(p, g.qty) : null;
      if (nt) warn += '<div class="nudge">' + UI.icon('tag', 'ico-sm') + '<span>' + th('shop.pd.nudge', { n: '<strong>' + num(nt.min - g.qty) + '</strong>', price: '<strong>' + m(nt.unit) + '</strong>' }) + '</span></div>';
      var pr = Pricing.unit(p, g.qty);
      return '<article class="cgroup card' + (g.moqOk && g.stockOk ? '' : ' has-issue') + '">' +
        '<header class="cg-head"><a class="thumb thumb-lg" href="#/product/' + encodeURIComponent(p.id) + '">' + Art.product(p) + '</a>' +
          '<div class="grow"><div class="row row-wrap" style="gap:8px">' + UI.sourceBadge(p, true) + '<span class="xs muted ltr">' + esc(p.sku) + '</span></div>' +
          '<a class="cg-name" href="#/product/' + encodeURIComponent(p.id) + '">' + esc(L(p.name)) + '</a>' +
          '<div class="small muted">' + th('shop.perPiece', { price: '<strong class="num ink">' + m(g.unit) + '</strong>' }) + ' · ' + esc(t('shop.cart.tier', { min: num(pr.tierMin) })) + '</div></div>' +
          '<div class="cg-total"><div class="strong num">' + m(g.total) + '</div><div class="xs muted">' + esc(t('shop.cart.pcsTotal', { n: num(g.qty) })) + '</div></div>' +
        '</header>' +
        '<div class="cg-lines">' + g.lines.map(function (l) {
          return '<div class="cline"><span class="cl-var"><i class="dot" style="background:' + esc(l.color.hex) + '"></i>' + esc(L(l.color)) + ' <span class="muted">·</span> <span class="ltr">' + esc(l.size) + '</span></span>' +
            stepper('data-line="' + l.index + '"', l.qty, t('quantity') + ' — ' + L(l.color) + ' ' + l.size) +
            '<span class="cl-total num">' + m(l.lineTotal) + '</span>' +
            '<button type="button" class="btn btn-ghost btn-icon btn-sm" data-rm="' + l.index + '" aria-label="' + esc(t('shop.cart.removeLine')) + '">' + UI.icon('trash', 'ico-sm') + '</button></div>';
        }).join('') + '</div>' +
        (warn ? '<div class="cg-warn">' + warn + '</div>' : '') +
        '<footer class="cg-foot"><a class="btn btn-ghost btn-sm" href="#/product/' + encodeURIComponent(p.id) + '">' + UI.icon('plus', 'ico-sm') + esc(t('shop.pd.order')) + '</a><button type="button" class="btn btn-ghost btn-sm btn-danger" data-rmp="' + esc(p.id) + '">' + UI.icon('trash', 'ico-sm') + esc(t('shop.cart.removeProduct')) + '</button></footer>' +
        '</article>';
    }).join('');

    var code = couponCode();
    el.innerHTML = '<div class="wrap">' +
      '<div class="page-top">' + crumbs([[t('home'), '#/'], [t('cart'), null]]) + '<h1>' + esc(t('shop.cart.title')) + '</h1><p class="muted small">' + esc(t('shop.cart.items', { n: num(d.groups.length), p: num(d.units) })) + '</p></div>' +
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
      var rm = e.target.closest('[data-rm]'); if (rm) { Cart.remove(+rm.getAttribute('data-rm')); Router.refresh(); return; }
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
        receipt: u.vat ? 'zatca' : 'simple', saveProfile: true, notes: '',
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

    var payHtml = '<div class="opts opts-2">' + activePayments().map(function (pm) {
      return '<label class="opt"><input type="radio" name="payment" value="' + esc(pm.id) + '"' + (s.payment === pm.id ? ' checked' : '') + '><span class="grow"><strong>' + esc(L(pm.name)) + '</strong></span>' + UI.icon(pm.id === 'bank' ? 'building' : pm.id === 'applepay' || pm.id === 'stcpay' ? 'phone' : 'card', 'ico-sm muted') + '</label>';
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
          return '<li><span class="thumb">' + Art.product(g.product) + '</span><span class="grow"><span class="d-block small strong truncate">' + esc(L(g.product.name)) + '</span><span class="xs muted">' + esc(t('shop.pd.pcs', { n: num(g.qty) })) + ' × ' + m(g.unit) + '</span></span><span class="small num">' + m(g.total) + '</span></li>';
        }).join('') + '</ul>' +
        summaryRows(tot, true) +
        (dd.sellers.length > 1 ? '<p class="small muted row" style="gap:6px;align-items:flex-start">' + UI.icon('truck', 'ico-sm') + '<span>' + esc(t('shop.co.shipments', { n: dd.sellers.length })) + '</span></p>' : '') +
        (dd.ok ? '' : '<div class="notice warn">' + UI.icon('alert') + '<span>' + esc(t('shop.co.cartIssue')) + '</span></div>') +
        '<button type="button" class="btn btn-primary btn-lg btn-block" data-place' + (dd.ok ? '' : ' disabled') + '>' + UI.icon('check', 'ico-sm') + esc(t('shop.co.place')) + '</button>' +
        '<p class="xs muted">' + esc(t('shop.co.terms')) + '</p>';
      bar.querySelector('[data-cobar-total]').textContent = UI.money(tot.total);
      bar.querySelector('[data-place]').disabled = !dd.ok;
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
      orders.map(function (o) {
        var pcs = Orders.units(o), dm = find(DB.settings.delivery, function (x) { return x.id === o.deliveryMethod; });
        return '<article class="card done-order"><div class="do-head"><div><div class="xs muted">' + esc(t('order')) + '</div><div class="do-id ltr">' + esc(o.id) + '</div></div>' + UI.sourceBadge(o) + '</div>' +
          '<div class="do-items">' + o.items.slice(0, 6).map(function (it) { return UI.itemThumb(it); }).join('') + (o.items.length > 6 ? '<span class="thumb more">+' + (o.items.length - 6) + '</span>' : '') + '</div>' +
          '<dl class="sum-rows">' +
            '<div><dt>' + esc(t('quantity')) + '</dt><dd class="num">' + esc(t('shop.pd.pcs', { n: num(pcs) })) + '</dd></div>' +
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
  function info(el, args) {
    var page = args[0] === 'returns' ? 'returns' : 'delivery', body;
    var title = t(page === 'returns' ? 'foot.returns' : 'foot.deliveryInfo');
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
    } else {
      body = '<p class="lead">' + esc(t('shop.info.returns.intro')) + '</p><div class="info-list">' +
        [['clock', 'shop.info.r1.t', L(DB.settings.invoice.terms)], ['refresh', 'shop.info.r2.t', t('shop.info.r2.d')], ['wallet', 'shop.info.r3.t', t('shop.info.r3.d')], ['alert', 'shop.info.r4.t', t('shop.info.r4.d')]].map(function (r) {
          return '<div class="info-item">' + UI.icon(r[0], 'ico-lg') + '<div><h3>' + esc(t(r[1])) + '</h3><p>' + esc(r[2]) + '</p></div></div>';
        }).join('') + '</div>';
    }
    el.innerHTML = '<div class="wrap page-narrow info">' + crumbs([[t('home'), '#/'], [title, null]]) + '<h1>' + esc(title) + '</h1>' + body +
      '<div class="row row-wrap mt-3"><a class="btn" href="#/info/' + (page === 'returns' ? 'delivery' : 'returns') + '">' + esc(t(page === 'returns' ? 'foot.deliveryInfo' : 'foot.returns')) + '</a><a class="btn btn-ghost" href="mailto:' + esc(DB.settings.company.email) + '">' + esc(t('foot.contact')) + '</a></div></div>';
  }

  /* ------------------------------------------------------------------ */
  /* boot                                                                */
  /* ------------------------------------------------------------------ */
  var views = { home: home, shop: shop, product: product, cart: cart, checkout: checkout, done: done, info: info };
  /* Router reuses #view for every render, so each render gets a fresh root element:
     listeners attached by a screen are discarded with it on the next render. */
  var routes = {};
  Object.keys(views).forEach(function (k) {
    routes[k] = function (el, args, query) { var root = document.createElement('div'); root.className = 'view-' + k; el.appendChild(root); views[k](root, args, query); };
  });

  function onChange() {
    document.body.classList.remove('shop-has-sticky', 'shop-lock');
    document.querySelectorAll('body > .sticky-bar').forEach(function (b) { b.remove(); });
  }

  /* index.html boots with: UI.storeChrome(); Router.start({ mount: '#view', routes: Shop.routes, home: 'home', onChange: Shop.onChange }) */
  window.Shop = { routes: routes, onChange: onChange, matches: matches, sortList: sortList, norm: norm, validPhone: validPhone, nextTier: nextTier };
})();
