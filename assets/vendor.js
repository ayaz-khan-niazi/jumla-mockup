/* ==========================================================================
   Jumla — vendor portal (vendor.html)
   Privacy rule: vendors never see who the buyer is. Orders show number, date,
   items, quantities and the delivery CITY only.
   ========================================================================== */
(function () {
  'use strict';
  var esc = UI.esc, DAY = 86400000;

  I18n.add({
    en: {
      'ven.portal': 'Vendor portal', 'ven.support': 'Vendor support',
      'ven.nav.dashboard': 'Overview', 'ven.nav.products': 'Products', 'ven.nav.orders': 'Orders', 'ven.nav.reports': 'Reports', 'ven.nav.payouts': 'Payouts', 'ven.nav.profile': 'Company profile',
      'ven.nav.sell': 'Sell', 'ven.nav.money': 'Money', 'ven.nav.account': 'Account',
      /* application status screens */
      'ven.app.code': 'Application {code}', 'ven.app.submittedOn': 'Submitted {date}',
      'ven.pending.h': 'Your application is under review', 'ven.pending.p': 'Thank you, {name}. Our team is verifying your company documents and bank details. We usually reply within 2 business days.',
      'ven.tl.submitted': 'Application submitted', 'ven.tl.review': 'Under review by Jumla', 'ven.tl.reviewS': 'Verifying CR, VAT and bank details',
      'ven.tl.decision': 'Decision', 'ven.tl.decisionS': 'We will email you at {email}',
      'ven.next.h': 'What happens next',
      'ven.next.1': 'Jumla verifies your commercial registration, VAT certificate and bank account.',
      'ven.next.2': 'Once approved, you can add products. Each product is reviewed by Jumla before buyers can see it.',
      'ven.next.3': 'Buyers order through Jumla. You pack each order and hand it to the courier; Jumla handles payment, delivery and support.',
      'ven.submitted.h': 'What you submitted', 'ven.docs': 'Documents', 'ven.doc.cr': 'CR certificate', 'ven.doc.vat': 'VAT certificate',
      'ven.questions': 'Questions about your application? Contact {email} or {phone}.',
      'ven.rejected.h': 'Your application needs changes', 'ven.rejected.p': 'Jumla could not approve your application yet. Please review the note below, correct your details and resubmit.',
      'ven.rejected.note': 'Note from Jumla', 'ven.rejected.fix': 'Correct your details', 'ven.resubmit': 'Resubmit application', 'ven.resubmitted': 'Application resubmitted for review',
      'ven.suspended.h': 'Your vendor account is suspended', 'ven.suspended.p': 'Your products are hidden from buyers and you cannot receive new orders while the account is suspended.',
      'ven.suspended.contact': 'To resolve this, contact Jumla vendor support:',
      'ven.noVendor': 'No vendor profile is linked to this account.',
      /* common */
      'ven.f.companyEn': 'Trade name (English)', 'ven.f.companyAr': 'Trade name (Arabic)', 'ven.f.contact': 'Contact person', 'ven.f.bank': 'Bank', 'ven.f.cats': 'Product categories',
      'ven.err.cr': 'CR number must be 10 digits', 'ven.err.vat': 'VAT number must be 15 digits, starting and ending with 3', 'ven.err.iban': 'IBAN must be SA followed by 22 digits',
      'ven.err.phone': 'Enter a Saudi mobile number, e.g. 05XXXXXXXX', 'ven.err.cats': 'Choose at least one category', 'ven.err.fix': 'Please correct the highlighted fields',
      'ven.period': 'Period', 'ven.custom': 'Custom', 'ven.from': 'From', 'ven.to': 'To', 'ven.vsPrev': 'vs previous period', 'ven.viewAll': 'View all',
      /* dashboard */
      'ven.dash.hello': 'Welcome, {name}', 'ven.dash.sub': '{company} · Vendor {code}',
      'ven.kpi.sales': 'Sales (goods value)', 'ven.kpi.orders': 'Orders', 'ven.kpi.units': 'Units sold', 'ven.kpi.net': 'Net earnings', 'ven.kpi.netSub': 'After {pct}% commission',
      'ven.kpi.pending': 'Pending payout', 'ven.kpi.pendingSub': 'Delivered, awaiting transfer',
      'ven.salesChart': 'Sales', 'ven.action.h': 'Orders needing action', 'ven.action.none': 'You are all caught up. New orders will appear here.',
      'ven.action.confirm': 'To confirm', 'ven.action.pack': 'To pack', 'ven.action.ship': 'To hand over',
      'ven.alerts.h': 'Product alerts', 'ven.alerts.none': 'No product alerts.', 'ven.alert.pending': '{n} product(s) waiting for Jumla approval',
      'ven.alert.rejected': 'Rejected: {reason}', 'ven.alert.low': 'Low stock: {n} pcs left', 'ven.alert.out': 'Out of stock',
      'ven.top.h': 'Top products', 'ven.noSales': 'No sales in this period.',
      /* products */
      'ven.p.sub': 'Products you list are visible to buyers after Jumla approves them.',
      'ven.p.add': 'Add product', 'ven.p.tab.all': 'All', 'ven.p.tab.live': 'Live', 'ven.p.tab.pending': 'Pending approval', 'ven.p.tab.rejected': 'Rejected', 'ven.p.tab.hidden': 'Hidden',
      'ven.p.search': 'Search by name or SKU', 'ven.p.from': 'from {price}', 'ven.p.sold': 'Sold', 'ven.p.until': 'until {date}',
      'ven.p.hide': 'Hide from store', 'ven.p.show': 'Show in store', 'ven.p.hidden': 'Product hidden from the store', 'ven.p.shown': 'Product is visible again',
      'ven.p.deleteQ': 'Delete "{name}"? This cannot be undone.', 'ven.p.deleted': 'Product deleted', 'ven.p.cantDelete': 'Products with sales cannot be deleted. Hide it instead.',
      'ven.p.stockSaved': 'Stock updated', 'ven.p.empty': 'No products here', 'ven.p.emptyText': 'Add your first product to start selling on Jumla.',
      'ven.p.noMatch': 'No products match your search.',
      /* product form */
      'ven.pf.new': 'New product', 'ven.pf.edit': 'Edit product', 'ven.pf.basic': 'Product details', 'ven.pf.pricing': 'Pricing & stock', 'ven.pf.variants': 'Pack contents', 'ven.pf.media': 'Image',
      'ven.pf.nameEn': 'Name (English)', 'ven.pf.nameAr': 'Name (Arabic)', 'ven.pf.descEn': 'Description (English)', 'ven.pf.descAr': 'Description (Arabic)',
      'ven.pf.fabricEn': 'Fabric (English)', 'ven.pf.fabricAr': 'Fabric (Arabic)', 'ven.pf.art': 'Illustration', 'ven.pf.artHint': 'Shown when there is no photo.',
      'ven.pf.upload': 'Upload photo', 'ven.pf.removeImg': 'Remove photo', 'ven.pf.colors': 'Colors', 'ven.pf.sizes': 'Sizes', 'ven.pf.sizesHint': 'Separate with commas, e.g. S, M, L, XL',
      'ven.pf.moq': 'Minimum order (pcs)', 'ven.pf.price': 'Price per piece at minimum order', 'ven.pf.stock': 'Stock (pcs)',
      'ven.pf.tiers': 'Volume pricing', 'ven.pf.tiersHint': 'Lower prices for bigger orders. Each tier must start at a higher quantity with a lower price.',
      'ven.pf.tierFrom': 'From qty', 'ven.pf.tierPrice': 'Price per piece', 'ven.pf.addTier': 'Add tier', 'ven.pf.base': 'Base tier',
      'ven.pf.discount': 'Discount', 'ven.pf.discountPct': 'Discount %', 'ven.pf.discountUntil': 'Ends on', 'ven.pf.discountHint': 'Leave empty for no discount.',
      'ven.pf.preview': 'Preview', 'ven.pf.save': 'Save changes', 'ven.pf.submit': 'Submit for approval', 'ven.pf.resubmit': 'Save and resubmit',
      'ven.pf.newNote': 'New products are reviewed by Jumla and become visible to buyers once approved.',
      'ven.pf.liveNote': 'Price, volume pricing, stock and discount changes go live immediately.',
      'ven.pf.editApproval': 'Changes to the name, description or photo are reviewed by Jumla; the product is hidden from buyers until approved.',
      'ven.pf.rejected': 'Rejected by Jumla', 'ven.pf.rejectedHelp': 'Fix the points below and resubmit for approval.',
      'ven.pf.pendingNote': 'This product is waiting for Jumla approval.',
      'ven.pf.created': 'Product submitted. It will be visible after Jumla approves it.', 'ven.pf.saved': 'Product saved', 'ven.pf.sentBack': 'Changes sent to Jumla for approval', 'ven.pf.resubmittedT': 'Product resubmitted for approval',
      'ven.pf.err.sku': 'This SKU is already used', 'ven.pf.err.colors': 'Choose at least one color', 'ven.pf.err.int': 'Enter a whole number of 1 or more', 'ven.pf.err.stock': 'Enter 0 or more',
      'ven.pf.err.price': 'Enter a price above 0', 'ven.pf.err.tiers': 'Each tier needs a higher quantity and a lower price than the one before', 'ven.pf.err.pct': 'Enter a discount between 1 and 90',
      'ven.pf.err.date': 'The end date must be today or later', 'ven.pf.notFound': 'Product not found',
      'ven.art.tshirt': 'T-shirt', 'ven.art.thobe': 'Thobe', 'ven.art.abaya': 'Abaya', 'ven.art.hoodie': 'Hoodie / jacket', 'ven.art.pants': 'Pants', 'ven.art.dress': 'Dress',
      'ven.art.shoe': 'Shoe', 'ven.art.bag': 'Bag', 'ven.art.cap': 'Cap', 'ven.art.scarf': 'Shemagh / scarf',
      /* orders */
      'ven.o.sub': 'Accept, pack and hand over orders to the courier. Jumla handles payment, delivery and buyer support.',
      'ven.o.search': 'Search order number', 'ven.o.items': '{n} items · {p} packs · {u} pcs', 'ven.o.city': 'Delivery city', 'ven.o.goods': 'Goods value', 'ven.o.earn': 'Your earnings',
      'ven.o.empty': 'No orders here', 'ven.o.notFound': 'Order not found', 'ven.o.back': 'All orders',
      'ven.o.privacy': 'Buyer details are kept private. Jumla handles payment, delivery and customer support for this order.',
      'ven.o.itemsH': 'Items', 'ven.o.lineTotal': 'Line total', 'ven.o.subtotal': 'Items subtotal', 'ven.o.couponDisc': 'Coupon discount', 'ven.o.commission': 'Jumla commission ({pct}%)',
      'ven.o.net': 'Your earnings', 'ven.o.deliveryH': 'Delivery', 'ven.o.method': 'Delivery method', 'ven.o.tracking': 'Tracking number', 'ven.o.payout': 'Payout',
      'ven.o.timeline': 'Order history', 'ven.o.packing': 'Print packing slip', 'ven.o.nextStep': 'Next step',
      'ven.o.do.confirmed': 'Confirm order', 'ven.o.do.packed': 'Mark as packed', 'ven.o.do.shipped': 'Hand over to courier',
      'ven.o.help.placed': 'Check stock, then accept or reject this order.', 'ven.o.help.confirmed': 'Pack the items and print the packing slip.',
      'ven.o.help.packed': 'Hand the parcel to the courier. A tracking number is assigned automatically.', 'ven.o.help.done': 'No action needed from you. Jumla will keep you updated.',
      'ven.o.shipQ': 'Confirm that order {id} has been handed over to the courier?', 'ven.o.updated': 'Order {id}: {status}',
      /* reports */
      'ven.r.sub': 'Sales and earnings for your products on Jumla.', 'ven.r.goods': 'Goods sold', 'ven.r.commission': 'Commission', 'ven.r.cancelled': 'Cancelled / returned',
      'ven.r.daily': 'Daily sales', 'ven.r.byCat': 'Sales by category', 'ven.r.top': 'Top products', 'ven.r.exportOrders': 'Export orders', 'ven.r.exportProducts': 'Export product sales',
      'ven.r.units': 'Units', 'ven.r.sales': 'Sales', 'ven.r.rank': '#',
      /* payouts */
      'ven.po.sub': 'Earnings from delivered orders are transferred by Jumla to your bank account on file.',
      'ven.po.pending': 'Pending payout', 'ven.po.pendingSub': 'Delivered orders not yet transferred', 'ven.po.progress': 'In progress', 'ven.po.progressSub': 'Orders not yet delivered',
      'ven.po.paid': 'Paid out to date', 'ven.po.paidSub': 'Transferred to your bank', 'ven.po.statement': 'Statement', 'ven.po.delivered': 'Delivered',
      'ven.po.rate': 'Commission %', 'ven.po.net': 'Net', 'ven.po.bank': 'Bank account on file', 'ven.po.holder': 'Account holder',
      'ven.po.bankNote': 'To change your bank account, contact Jumla vendor support. Changes need verification.', 'ven.po.empty': 'No delivered orders yet',
      /* profile */
      'ven.pr.sub': 'Your company details as shown to the Jumla team.', 'ven.pr.company': 'Company details', 'ven.pr.legal': 'Legal & bank details',
      'ven.pr.legalNote': 'CR, VAT and bank details are verified by Jumla. To change them, contact vendor support.',
      'ven.pr.code': 'Vendor code', 'ven.pr.since': 'Approved on', 'ven.pr.commission': 'Commission rate', 'ven.pr.commissionNote': 'Deducted from the goods value of each delivered order.',
      'ven.pr.password': 'Change password', 'ven.pr.current': 'Current password', 'ven.pr.new': 'New password', 'ven.pr.confirm': 'Confirm new password',
      'ven.pr.wrong': 'Current password is incorrect', 'ven.pr.short': 'Password must be at least 6 characters', 'ven.pr.match': 'Passwords do not match',
      'ven.pr.pwSaved': 'Password changed', 'ven.pr.update': 'Update password', 'ven.pr.loginEmail': 'Sign-in email',
      /* round 2: packs, auto-translate, acceptance, notifications, help */
      'ven.pf.packH': 'Pack contents', 'ven.pf.packQtyHint': 'Whole number, e.g. 6 or 12', 'ven.pf.packSizesHint': 'Size and number of pieces, e.g. S-2, M-4, L-4, XL-2',
      'ven.pf.packColors': 'Colours in the pack', 'ven.pf.packColorsHint': 'For information and the product picture only. Buyers do not choose a colour.',
      'ven.pf.moqPacks': 'Minimum order (packs)', 'ven.pf.stockPacks': 'Stock (packs)', 'ven.pf.tierFromPacks': 'From packs',
      'ven.pf.calcPack': 'Price per pack: {price}', 'ven.pf.calcMoq': 'Minimum order: {packs} = {pcs} pcs', 'ven.pf.calcStock': 'Stock: {packs} = {pcs} pcs',
      'ven.pf.tiersHintPacks': 'Lower prices for bigger orders. Quantities are in packs; prices are per piece. Each tier must start at more packs with a lower price.',
      'ven.pf.err.nameOne': 'Type the name in at least one language',
      'ven.tr.hint': 'Draft translation — please review', 'ven.tr.needText': 'Type the text in one language first', 'ven.tr.bothFilled': 'Both languages are already filled. Clear the one you want translated.',
      'ven.tr.done': 'Translation added — please review it', 'ven.tr.oneLang': 'Type the name, description and fabric in either language and use Auto-translate for the other.',
      'ven.wait.h': 'Waiting for your acceptance', 'ven.wait.p': 'Accept or reject each new order within {h} hours. Unanswered orders are cancelled automatically and the buyer is refunded.',
      'ven.wait.left': '{left} to respond', 'ven.wait.late': 'Overdue — will be cancelled automatically ({left})', 'ven.wait.lateH': 'Reminder: please respond now',
      'ven.acc.accepted': 'Order {id} accepted', 'ven.acc.rejectQ': 'Reject order {id}', 'ven.acc.reasonL': 'Reason for rejecting (shown to the Jumla team)',
      'ven.acc.reasonPh': 'e.g. Out of stock for this pack', 'ven.acc.rejected': 'Order {id} rejected', 'ven.acc.why': 'Why this order was cancelled',
      'ven.ff': 'Demo: skip ahead in time', 'ven.ffHint': 'Demo only — simulates the time passing', 'ven.ff.reminder': 'Demo: 24 hours passed — reminder sent', 'ven.ff.cancelled': 'Demo: no response — order cancelled automatically',
      'ven.o.tab.placed': 'To accept', 'ven.action.accept': 'To accept', 'ven.o.packsCol': 'Packs', 'ven.o.packCol': 'Pack contents', 'ven.o.pcsCol': 'Pieces',
      'ven.o.do.accept': 'Accept order', 'ven.o.do.reject': 'Reject', 'ven.alert.lowPacks': 'Low stock: {n} packs left', 'ven.p.packCol': 'Pack', 'ven.p.stockPcs': '= {n} pcs',
      'ven.ntf.new': '{n} new', 'ven.ntf.open': 'Open order',
      'ven.pr.agreedOn': 'Agreed on {date}', 'ven.pr.commissionSet': 'Your rate is agreed with Jumla and may be adjusted by mutual agreement.', 'ven.pr.agreement': 'Read the vendor agreement',
      'ven.help.h': 'Help / contact Jumla', 'ven.help.p': 'Questions about orders, payouts or your account? Write to the Jumla team — we reply within one business day.',
      'ven.help.centre': 'Help centre', 'ven.help.subject': 'Subject', 'ven.help.message': 'Message', 'ven.help.send': 'Send to Jumla', 'ven.help.sent': 'Message sent to Jumla ({id})', 'ven.help.whatsapp': 'WhatsApp'
    },
    ar: {
      'ven.portal': 'بوابة الموردين', 'ven.support': 'دعم الموردين',
      'ven.nav.dashboard': 'نظرة عامة', 'ven.nav.products': 'المنتجات', 'ven.nav.orders': 'الطلبات', 'ven.nav.reports': 'التقارير', 'ven.nav.payouts': 'المستحقات', 'ven.nav.profile': 'ملف المنشأة',
      'ven.nav.sell': 'البيع', 'ven.nav.money': 'المالية', 'ven.nav.account': 'الحساب',
      'ven.app.code': 'طلب رقم {code}', 'ven.app.submittedOn': 'أُرسل في {date}',
      'ven.pending.h': 'طلبك قيد المراجعة', 'ven.pending.p': 'شكراً لك يا {name}. يتحقق فريقنا من مستندات منشأتك وبياناتك البنكية، ونرد عادةً خلال يومي عمل.',
      'ven.tl.submitted': 'تم إرسال الطلب', 'ven.tl.review': 'قيد المراجعة لدى جملة', 'ven.tl.reviewS': 'التحقق من السجل التجاري والرقم الضريبي والحساب البنكي',
      'ven.tl.decision': 'القرار', 'ven.tl.decisionS': 'سنراسلك على {email}',
      'ven.next.h': 'الخطوات التالية',
      'ven.next.1': 'تتحقق جملة من سجلك التجاري وشهادة ضريبة القيمة المضافة وحسابك البنكي.',
      'ven.next.2': 'بعد الموافقة يمكنك إضافة منتجاتك، وتراجع جملة كل منتج قبل عرضه للمشترين.',
      'ven.next.3': 'يطلب المشترون عبر جملة، وتتولى أنت تجهيز الطلب وتسليمه لشركة الشحن، بينما تتولى جملة الدفع والتوصيل وخدمة العملاء.',
      'ven.submitted.h': 'البيانات المرسلة', 'ven.docs': 'المستندات', 'ven.doc.cr': 'شهادة السجل التجاري', 'ven.doc.vat': 'شهادة ضريبة القيمة المضافة',
      'ven.questions': 'لديك استفسار عن طلبك؟ تواصل معنا على {email} أو {phone}.',
      'ven.rejected.h': 'طلبك يحتاج إلى تعديل', 'ven.rejected.p': 'لم تتمكن جملة من اعتماد طلبك بعد. يرجى الاطلاع على الملاحظة أدناه وتصحيح بياناتك ثم إعادة الإرسال.',
      'ven.rejected.note': 'ملاحظة من جملة', 'ven.rejected.fix': 'تصحيح البيانات', 'ven.resubmit': 'إعادة إرسال الطلب', 'ven.resubmitted': 'أُعيد إرسال الطلب للمراجعة',
      'ven.suspended.h': 'حساب المورد موقوف', 'ven.suspended.p': 'منتجاتك مخفية عن المشترين ولا يمكنك استقبال طلبات جديدة أثناء إيقاف الحساب.',
      'ven.suspended.contact': 'لمعالجة ذلك، تواصل مع دعم الموردين في جملة:',
      'ven.noVendor': 'لا يوجد ملف مورد مرتبط بهذا الحساب.',
      'ven.f.companyEn': 'الاسم التجاري (بالإنجليزية)', 'ven.f.companyAr': 'الاسم التجاري (بالعربية)', 'ven.f.contact': 'الشخص المسؤول', 'ven.f.bank': 'البنك', 'ven.f.cats': 'أقسام المنتجات',
      'ven.err.cr': 'يجب أن يتكون رقم السجل التجاري من ١٠ أرقام', 'ven.err.vat': 'يجب أن يتكون الرقم الضريبي من ١٥ رقماً ويبدأ وينتهي بالرقم ٣', 'ven.err.iban': 'يجب أن يبدأ الآيبان بـ SA ويليه ٢٢ رقماً',
      'ven.err.phone': 'أدخل رقم جوال سعودي، مثل 05XXXXXXXX', 'ven.err.cats': 'اختر قسماً واحداً على الأقل', 'ven.err.fix': 'يرجى تصحيح الحقول المحددة',
      'ven.period': 'الفترة', 'ven.custom': 'مخصص', 'ven.from': 'من', 'ven.to': 'إلى', 'ven.vsPrev': 'مقارنة بالفترة السابقة', 'ven.viewAll': 'عرض الكل',
      'ven.dash.hello': 'مرحباً، {name}', 'ven.dash.sub': '{company} · مورد رقم {code}',
      'ven.kpi.sales': 'المبيعات (قيمة البضاعة)', 'ven.kpi.orders': 'الطلبات', 'ven.kpi.units': 'القطع المباعة', 'ven.kpi.net': 'صافي الأرباح', 'ven.kpi.netSub': 'بعد خصم عمولة {pct}٪',
      'ven.kpi.pending': 'مستحقات معلقة', 'ven.kpi.pendingSub': 'طلبات مُسلَّمة بانتظار التحويل',
      'ven.salesChart': 'المبيعات', 'ven.action.h': 'طلبات تحتاج إجراء', 'ven.action.none': 'لا توجد طلبات معلقة. ستظهر الطلبات الجديدة هنا.',
      'ven.action.confirm': 'بانتظار التأكيد', 'ven.action.pack': 'بانتظار التجهيز', 'ven.action.ship': 'بانتظار التسليم للشحن',
      'ven.alerts.h': 'تنبيهات المنتجات', 'ven.alerts.none': 'لا توجد تنبيهات.', 'ven.alert.pending': '{n} منتج بانتظار موافقة جملة',
      'ven.alert.rejected': 'مرفوض: {reason}', 'ven.alert.low': 'كمية محدودة: متبقٍ {n} قطعة', 'ven.alert.out': 'نفد المخزون',
      'ven.top.h': 'المنتجات الأكثر مبيعاً', 'ven.noSales': 'لا توجد مبيعات في هذه الفترة.',
      'ven.p.sub': 'تظهر منتجاتك للمشترين بعد موافقة جملة عليها.',
      'ven.p.add': 'إضافة منتج', 'ven.p.tab.all': 'الكل', 'ven.p.tab.live': 'معروض', 'ven.p.tab.pending': 'بانتظار الموافقة', 'ven.p.tab.rejected': 'مرفوض', 'ven.p.tab.hidden': 'مخفي',
      'ven.p.search': 'ابحث بالاسم أو رمز المنتج', 'ven.p.from': 'يبدأ من {price}', 'ven.p.sold': 'المباع', 'ven.p.until': 'حتى {date}',
      'ven.p.hide': 'إخفاء من المتجر', 'ven.p.show': 'إظهار في المتجر', 'ven.p.hidden': 'تم إخفاء المنتج من المتجر', 'ven.p.shown': 'المنتج ظاهر في المتجر مجدداً',
      'ven.p.deleteQ': 'حذف "{name}"؟ لا يمكن التراجع عن هذا الإجراء.', 'ven.p.deleted': 'تم حذف المنتج', 'ven.p.cantDelete': 'لا يمكن حذف منتج له مبيعات، يمكنك إخفاؤه بدلاً من ذلك.',
      'ven.p.stockSaved': 'تم تحديث المخزون', 'ven.p.empty': 'لا توجد منتجات هنا', 'ven.p.emptyText': 'أضف منتجك الأول لتبدأ البيع على جملة.',
      'ven.p.noMatch': 'لا توجد منتجات مطابقة لبحثك.',
      'ven.pf.new': 'منتج جديد', 'ven.pf.edit': 'تعديل المنتج', 'ven.pf.basic': 'تفاصيل المنتج', 'ven.pf.pricing': 'الأسعار والمخزون', 'ven.pf.variants': 'محتويات العبوة', 'ven.pf.media': 'الصورة',
      'ven.pf.nameEn': 'الاسم (بالإنجليزية)', 'ven.pf.nameAr': 'الاسم (بالعربية)', 'ven.pf.descEn': 'الوصف (بالإنجليزية)', 'ven.pf.descAr': 'الوصف (بالعربية)',
      'ven.pf.fabricEn': 'الخامة (بالإنجليزية)', 'ven.pf.fabricAr': 'الخامة (بالعربية)', 'ven.pf.art': 'الرسم التوضيحي', 'ven.pf.artHint': 'يظهر عند عدم وجود صورة.',
      'ven.pf.upload': 'رفع صورة', 'ven.pf.removeImg': 'إزالة الصورة', 'ven.pf.colors': 'الألوان', 'ven.pf.sizes': 'المقاسات', 'ven.pf.sizesHint': 'افصل بينها بفاصلة، مثل S, M, L, XL',
      'ven.pf.moq': 'الحد الأدنى للطلب (قطعة)', 'ven.pf.price': 'سعر القطعة عند الحد الأدنى', 'ven.pf.stock': 'المخزون (قطعة)',
      'ven.pf.tiers': 'أسعار الكميات', 'ven.pf.tiersHint': 'أسعار أقل للطلبات الأكبر. يجب أن تبدأ كل شريحة بكمية أعلى وسعر أقل من السابقة.',
      'ven.pf.tierFrom': 'من كمية', 'ven.pf.tierPrice': 'سعر القطعة', 'ven.pf.addTier': 'إضافة شريحة', 'ven.pf.base': 'الشريحة الأساسية',
      'ven.pf.discount': 'الخصم', 'ven.pf.discountPct': 'نسبة الخصم ٪', 'ven.pf.discountUntil': 'ينتهي في', 'ven.pf.discountHint': 'اتركه فارغاً إذا لم يكن هناك خصم.',
      'ven.pf.preview': 'معاينة', 'ven.pf.save': 'حفظ التغييرات', 'ven.pf.submit': 'إرسال للموافقة', 'ven.pf.resubmit': 'حفظ وإعادة الإرسال',
      'ven.pf.newNote': 'تراجع جملة المنتجات الجديدة، وتظهر للمشترين بعد الموافقة عليها.',
      'ven.pf.liveNote': 'تغييرات السعر وأسعار الكميات والمخزون والخصم تُطبَّق فوراً.',
      'ven.pf.editApproval': 'تراجع جملة أي تغيير في الاسم أو الوصف أو الصورة، ويُخفى المنتج عن المشترين حتى الموافقة.',
      'ven.pf.rejected': 'رفضته جملة', 'ven.pf.rejectedHelp': 'صحّح الملاحظات أدناه ثم أعد إرساله للموافقة.',
      'ven.pf.pendingNote': 'هذا المنتج بانتظار موافقة جملة.',
      'ven.pf.created': 'تم إرسال المنتج، وسيظهر للمشترين بعد موافقة جملة.', 'ven.pf.saved': 'تم حفظ المنتج', 'ven.pf.sentBack': 'أُرسلت التغييرات إلى جملة للموافقة', 'ven.pf.resubmittedT': 'أُعيد إرسال المنتج للموافقة',
      'ven.pf.err.sku': 'رمز المنتج مستخدم مسبقاً', 'ven.pf.err.colors': 'اختر لوناً واحداً على الأقل', 'ven.pf.err.int': 'أدخل عدداً صحيحاً لا يقل عن ١', 'ven.pf.err.stock': 'أدخل صفراً أو أكثر',
      'ven.pf.err.price': 'أدخل سعراً أكبر من صفر', 'ven.pf.err.tiers': 'يجب أن تكون كمية كل شريحة أعلى وسعرها أقل من الشريحة السابقة', 'ven.pf.err.pct': 'أدخل نسبة خصم بين ١ و٩٠',
      'ven.pf.err.date': 'يجب أن يكون تاريخ الانتهاء اليوم أو بعده', 'ven.pf.notFound': 'المنتج غير موجود',
      'ven.art.tshirt': 'تيشيرت', 'ven.art.thobe': 'ثوب', 'ven.art.abaya': 'عباءة', 'ven.art.hoodie': 'هودي / جاكيت', 'ven.art.pants': 'بنطال', 'ven.art.dress': 'فستان',
      'ven.art.shoe': 'حذاء', 'ven.art.bag': 'حقيبة', 'ven.art.cap': 'قبعة', 'ven.art.scarf': 'شماغ / وشاح',
      'ven.o.sub': 'اقبل الطلبات وجهّزها وسلّمها لشركة الشحن. تتولى جملة الدفع والتوصيل وخدمة المشترين.',
      'ven.o.search': 'ابحث برقم الطلب', 'ven.o.items': '{n} أصناف · {p} عبوة · {u} قطعة', 'ven.o.city': 'مدينة التوصيل', 'ven.o.goods': 'قيمة البضاعة', 'ven.o.earn': 'أرباحك',
      'ven.o.empty': 'لا توجد طلبات هنا', 'ven.o.notFound': 'الطلب غير موجود', 'ven.o.back': 'كل الطلبات',
      'ven.o.privacy': 'بيانات المشتري سرية. تتولى جملة الدفع والتوصيل وخدمة العملاء لهذا الطلب.',
      'ven.o.itemsH': 'الأصناف', 'ven.o.lineTotal': 'الإجمالي', 'ven.o.subtotal': 'مجموع الأصناف', 'ven.o.couponDisc': 'خصم القسيمة', 'ven.o.commission': 'عمولة جملة ({pct}٪)',
      'ven.o.net': 'أرباحك', 'ven.o.deliveryH': 'التوصيل', 'ven.o.method': 'طريقة التوصيل', 'ven.o.tracking': 'رقم التتبع', 'ven.o.payout': 'التحويل',
      'ven.o.timeline': 'سجل الطلب', 'ven.o.packing': 'طباعة قائمة التعبئة', 'ven.o.nextStep': 'الخطوة التالية',
      'ven.o.do.confirmed': 'تأكيد الطلب', 'ven.o.do.packed': 'تم التجهيز', 'ven.o.do.shipped': 'تسليم لشركة الشحن',
      'ven.o.help.placed': 'تحقق من المخزون ثم اقبل الطلب أو ارفضه.', 'ven.o.help.confirmed': 'جهّز الأصناف واطبع قائمة التعبئة.',
      'ven.o.help.packed': 'سلّم الطرد لشركة الشحن، وسيُنشأ رقم التتبع تلقائياً.', 'ven.o.help.done': 'لا يلزمك أي إجراء، وستبقيك جملة على اطلاع.',
      'ven.o.shipQ': 'هل تؤكد تسليم الطلب {id} لشركة الشحن؟', 'ven.o.updated': 'الطلب {id}: {status}',
      'ven.r.sub': 'مبيعات منتجاتك وأرباحك على جملة.', 'ven.r.goods': 'البضاعة المباعة', 'ven.r.commission': 'العمولة', 'ven.r.cancelled': 'ملغي / مرتجع',
      'ven.r.daily': 'المبيعات اليومية', 'ven.r.byCat': 'المبيعات حسب القسم', 'ven.r.top': 'المنتجات الأكثر مبيعاً', 'ven.r.exportOrders': 'تصدير الطلبات', 'ven.r.exportProducts': 'تصدير مبيعات المنتجات',
      'ven.r.units': 'القطع', 'ven.r.sales': 'المبيعات', 'ven.r.rank': '#',
      'ven.po.sub': 'تحوّل جملة أرباح الطلبات المُسلَّمة إلى حسابك البنكي المسجل.',
      'ven.po.pending': 'مستحقات معلقة', 'ven.po.pendingSub': 'طلبات مُسلَّمة لم تُحوَّل بعد', 'ven.po.progress': 'قيد التنفيذ', 'ven.po.progressSub': 'طلبات لم تُسلَّم بعد',
      'ven.po.paid': 'إجمالي المحوَّل', 'ven.po.paidSub': 'حُوّل إلى حسابك البنكي', 'ven.po.statement': 'كشف الحساب', 'ven.po.delivered': 'تاريخ التسليم',
      'ven.po.rate': 'نسبة العمولة', 'ven.po.net': 'الصافي', 'ven.po.bank': 'الحساب البنكي المسجل', 'ven.po.holder': 'اسم صاحب الحساب',
      'ven.po.bankNote': 'لتغيير حسابك البنكي تواصل مع دعم الموردين في جملة، إذ يتطلب التغيير التحقق.', 'ven.po.empty': 'لا توجد طلبات مُسلَّمة بعد',
      'ven.pr.sub': 'بيانات منشأتك كما تظهر لفريق جملة.', 'ven.pr.company': 'بيانات المنشأة', 'ven.pr.legal': 'البيانات النظامية والبنكية',
      'ven.pr.legalNote': 'تتحقق جملة من السجل التجاري والرقم الضريبي والبيانات البنكية. لتغييرها تواصل مع دعم الموردين.',
      'ven.pr.code': 'رقم المورد', 'ven.pr.since': 'تاريخ الاعتماد', 'ven.pr.commission': 'نسبة العمولة', 'ven.pr.commissionNote': 'تُخصم من قيمة البضاعة لكل طلب مُسلَّم.',
      'ven.pr.password': 'تغيير كلمة المرور', 'ven.pr.current': 'كلمة المرور الحالية', 'ven.pr.new': 'كلمة المرور الجديدة', 'ven.pr.confirm': 'تأكيد كلمة المرور الجديدة',
      'ven.pr.wrong': 'كلمة المرور الحالية غير صحيحة', 'ven.pr.short': 'يجب ألا تقل كلمة المرور عن ٦ أحرف', 'ven.pr.match': 'كلمتا المرور غير متطابقتين',
      'ven.pr.pwSaved': 'تم تغيير كلمة المرور', 'ven.pr.update': 'تحديث كلمة المرور', 'ven.pr.loginEmail': 'بريد تسجيل الدخول',
      'ven.pf.packH': 'محتويات العبوة', 'ven.pf.packQtyHint': 'عدد صحيح، مثل ٦ أو ١٢', 'ven.pf.packSizesHint': 'المقاس وعدد القطع، مثل S-2, M-4, L-4, XL-2',
      'ven.pf.packColors': 'الألوان في العبوة', 'ven.pf.packColorsHint': 'للمعلومية ولصورة المنتج فقط، ولا يختار المشتري اللون.',
      'ven.pf.moqPacks': 'الحد الأدنى للطلب (عبوة)', 'ven.pf.stockPacks': 'المخزون (عبوة)', 'ven.pf.tierFromPacks': 'من عدد عبوات',
      'ven.pf.calcPack': 'سعر العبوة: {price}', 'ven.pf.calcMoq': 'الحد الأدنى: {packs} = {pcs} قطعة', 'ven.pf.calcStock': 'المخزون: {packs} = {pcs} قطعة',
      'ven.pf.tiersHintPacks': 'أسعار أقل للطلبات الأكبر. الكميات بالعبوات والأسعار للقطعة. يجب أن تبدأ كل شريحة بعدد عبوات أكبر وسعر أقل.',
      'ven.pf.err.nameOne': 'اكتب الاسم بلغة واحدة على الأقل',
      'ven.tr.hint': 'ترجمة مبدئية — يرجى المراجعة', 'ven.tr.needText': 'اكتب النص بإحدى اللغتين أولاً', 'ven.tr.bothFilled': 'الحقلان باللغتين ممتلئان. امسح الحقل الذي تريد ترجمته.',
      'ven.tr.done': 'أضيفت الترجمة — يرجى مراجعتها', 'ven.tr.oneLang': 'اكتب الاسم والوصف والخامة بأي لغة، واستخدم الترجمة التلقائية للغة الأخرى.',
      'ven.wait.h': 'طلبات بانتظار قبولك', 'ven.wait.p': 'اقبل كل طلب جديد أو ارفضه خلال {h} ساعة. الطلبات التي لا يرد عليها تلغى تلقائياً ويسترد المشتري المبلغ.',
      'ven.wait.left': 'للرد: {left}', 'ven.wait.late': 'تجاوز المهلة — سيلغى تلقائياً ({left})', 'ven.wait.lateH': 'تذكير: يرجى الرد الآن',
      'ven.acc.accepted': 'تم قبول الطلب {id}', 'ven.acc.rejectQ': 'رفض الطلب {id}', 'ven.acc.reasonL': 'سبب الرفض (يظهر لفريق جملة)',
      'ven.acc.reasonPh': 'مثال: نفدت هذه العبوة من المخزون', 'ven.acc.rejected': 'تم رفض الطلب {id}', 'ven.acc.why': 'سبب إلغاء الطلب',
      'ven.ff': 'تجربة: تقديم الوقت', 'ven.ffHint': 'للتجربة فقط — يحاكي مرور الوقت', 'ven.ff.reminder': 'تجربة: مرت ٢٤ ساعة — أرسل التذكير', 'ven.ff.cancelled': 'تجربة: لم يتم الرد — ألغي الطلب تلقائياً',
      'ven.o.tab.placed': 'بانتظار القبول', 'ven.action.accept': 'بانتظار القبول', 'ven.o.packsCol': 'العبوات', 'ven.o.packCol': 'محتويات العبوة', 'ven.o.pcsCol': 'القطع',
      'ven.o.do.accept': 'قبول الطلب', 'ven.o.do.reject': 'رفض', 'ven.alert.lowPacks': 'كمية محدودة: متبقٍ {n} عبوة', 'ven.p.packCol': 'العبوة', 'ven.p.stockPcs': '= {n} قطعة',
      'ven.ntf.new': '{n} جديد', 'ven.ntf.open': 'فتح الطلب',
      'ven.pr.agreedOn': 'تمت الموافقة في {date}', 'ven.pr.commissionSet': 'النسبة متفق عليها مع جملة، ويمكن تعديلها باتفاق الطرفين.', 'ven.pr.agreement': 'اقرأ اتفاقية الموردين',
      'ven.help.h': 'المساعدة / التواصل مع جملة', 'ven.help.p': 'لديك سؤال عن الطلبات أو المستحقات أو حسابك؟ راسل فريق جملة، ونرد خلال يوم عمل.',
      'ven.help.centre': 'مركز المساعدة', 'ven.help.subject': 'الموضوع', 'ven.help.message': 'الرسالة', 'ven.help.send': 'إرسال إلى جملة', 'ven.help.sent': 'أرسلت رسالتك إلى جملة ({id})', 'ven.help.whatsapp': 'واتساب'
    }
  });

  /* ------------------------------------------------------------------ */
  /* helpers                                                             */
  /* ------------------------------------------------------------------ */
  var BANKS = { 'Al Rajhi Bank': 'مصرف الراجحي', 'Saudi National Bank': 'البنك الأهلي السعودي', 'Riyad Bank': 'بنك الرياض', 'SABB': 'البنك السعودي الأول', 'Alinma Bank': 'مصرف الإنماء',
    'Banque Saudi Fransi': 'البنك السعودي الفرنسي', 'Arab National Bank': 'البنك العربي الوطني', 'Bank AlJazira': 'بنك الجزيرة', 'Bank Albilad': 'بنك البلاد', 'Saudi Investment Bank': 'البنك السعودي للاستثمار', 'Gulf International Bank': 'بنك الخليج الدولي' };
  function bankLabel(en) { return I18n.rtl && BANKS[en] ? BANKS[en] : (en || '—'); }
  function latin(s) { return String(s == null ? '' : s).replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 0x0660; }).replace(/[۰-۹]/g, function (d) { return d.charCodeAt(0) - 0x06F0; }); }
  function digits(s) { return latin(s).replace(/[\s-]/g, ''); }
  var Valid = {
    phone: function (s) { return /^(\+966|00966|966|0)?5\d{8}$/.test(digits(s).replace(/[()]/g, '')); },
    cr: function (s) { return /^\d{10}$/.test(digits(s)); },
    vat: function (s) { return /^3\d{13}3$/.test(digits(s)); },
    iban: function (s) { return /^SA\d{22}$/.test(digits(s).toUpperCase()); }
  };
  function fmtIban(s) { return digits(s).toUpperCase().replace(/(.{4})/g, '$1 ').trim(); }
  function req(v) { return String(v == null ? '' : v).trim() !== ''; }
  function check(rules) { var e = {}; rules.forEach(function (r) { if (!e[r[0]] && !r[1]) e[r[0]] = r[2]; }); return e; }
  function money(n) { return UI.money(n); }
  function catName(id) { var c = Catalog.cat(id); return c ? L(c) : id; }
  function listJoin(arr) { return arr.join(I18n.rtl ? '، ' : ', '); }
  function startOfDay(ts) { var d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function endOfDay(ts) { var d = new Date(ts); d.setHours(23, 59, 59, 999); return d.getTime(); }
  function isoDate(ts) { var d = new Date(ts); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function parseDate(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]).getTime() : null; }

  /** field markup with inline error. o: {type, value, options, hint, err, attrs, cls, dir, ro} */
  function field(name, label, o) {
    o = o || {};
    var id = 'v-' + name, cls = o.err ? ' invalid' : '', input;
    if (o.type === 'select') input = '<select class="select' + cls + '" id="' + id + '" name="' + name + '"' + (o.attrs || '') + '>' + o.options + '</select>';
    else if (o.type === 'textarea') input = '<textarea class="textarea' + cls + '" id="' + id + '" name="' + name + '"' + (o.dir ? ' dir="' + o.dir + '"' : '') + (o.attrs || '') + '>' + esc(o.value) + '</textarea>';
    else input = '<input class="input' + cls + '" id="' + id + '" name="' + name + '" type="' + (o.type || 'text') + '" value="' + esc(o.value == null ? '' : o.value) + '"' + (o.dir ? ' dir="' + o.dir + '"' : '') + (o.ro ? ' readonly' : '') + (o.attrs || '') + '>';
    return '<div class="field' + (o.cls ? ' ' + o.cls : '') + '"><label for="' + id + '">' + esc(label) + '</label>' + input +
      (o.err ? '<div class="err">' + esc(t(o.err)) + '</div>' : (o.hint ? '<div class="hint">' + esc(o.hint) + '</div>' : '')) + '</div>';
  }
  function cityOptions(sel) { return DB.cities.map(function (c) { return '<option value="' + c.id + '"' + (c.id === sel ? ' selected' : '') + '>' + esc(L(c)) + '</option>'; }).join(''); }
  function catChecks(name, sel) {
    return '<div class="v-chips">' + DB.categories.map(function (c) {
      return '<label class="v-chip"><input type="checkbox" name="' + name + '" data-multi value="' + c.id + '"' + (sel.indexOf(c.id) > -1 ? ' checked' : '') + '><span>' + esc(L(c)) + '</span></label>';
    }).join('') + '</div>';
  }
  function dl(rows) { return '<dl class="v-dl">' + rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + (r[2] ? '<span class="ltr">' : '') + (r[3] ? r[1] : esc(r[1] == null || r[1] === '' ? '—' : r[1])) + (r[2] ? '</span>' : '') + '</dd></div>'; }).join('') + '</dl>'; }
  function stat(icon, label, value, sub, extraCls) {
    return '<div class="card stat' + (extraCls ? ' ' + extraCls : '') + '"><div class="k">' + UI.icon(icon, 'ico-sm') + esc(label) + '</div><div class="v">' + value + '</div>' + (sub ? '<div class="d">' + sub + '</div>' : '') + '</div>';
  }
  function cardHtml(title, body, extra, cls) { return '<section class="card' + (cls ? ' ' + cls : '') + '"><div class="card-head"><h3>' + esc(title) + '</h3>' + (extra || '') + '</div>' + body + '</section>'; }
  function pageHead(title, sub, actions) { return '<div class="page-head"><div><h2>' + esc(title) + '</h2>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>' + (actions ? '<div class="row row-wrap">' + actions + '</div>' : '') + '</div>'; }
  function deliveredAt(o) { var e = o.timeline.filter(function (x) { return x.status === 'delivered'; }).pop(); return e ? e.at : null; }
  function deliveryName(id) { var m = DB.settings.delivery.filter(function (d) { return d.id === id; })[0]; return m ? L(m.name) : (id || '—'); }
  function supportLine() { var c = DB.settings.company; return '<a class="ltr" href="mailto:' + esc(c.email) + '">' + esc(c.email) + '</a> · <span class="ltr">' + esc(c.phone) + '</span>'; }

  /* ------------------------------------------------------------------ */
  /* gate                                                                */
  /* ------------------------------------------------------------------ */
  var user = Auth.require('vendor');
  if (!user) return;
  var v = Auth.vendor();
  var app = document.getElementById('app');


  /* ------------------------------------------------------------------ */
  /* application status screens (pending / rejected / suspended)         */
  /* ------------------------------------------------------------------ */
  var rej = null, rejErrs = {};
  function collectRej() { var f = app.querySelector('[data-rej]'); if (f) rej = UI.formData(f); }

  function shell(body) {
    return '<div class="v-status"><header class="v-status-top"><span class="brand">' + UI.brandHtml(t('ven.portal')) + '</span><span class="grow"></span>' + UI.langToggle() +
      '<button type="button" class="btn btn-ghost btn-sm" data-signout>' + UI.icon('logout', 'ico-sm') + '<span class="hide-xs">' + esc(t('signOut')) + '</span></button></header>' +
      '<main class="v-status-main">' + body + '</main></div>';
  }
  function hero(icon, kind, title, text) {
    return '<div class="v-hero"><span class="v-hero-ico ' + kind + '">' + UI.icon(icon, 'ico-lg') + '</span><div class="row row-wrap" style="gap:8px">' + UI.vendorStatusBadge(v.status) +
      '<span class="badge">' + esc(t('ven.app.code', { code: v.code })) + '</span><span class="small muted">' + esc(t('ven.app.submittedOn', { date: UI.date(v.appliedAt) })) + '</span></div>' +
      '<h1>' + esc(title) + '</h1><p>' + esc(text) + '</p></div>';
  }
  function submittedCard() {
    var docs = (v.docs || []).map(function (d) { return '<span class="v-doc">' + UI.icon('file', 'ico-sm') + '<span class="muted">' + esc(t('ven.doc.' + d.type)) + ':</span> ' + esc(d.name) + '</span>'; }).join('');
    return cardHtml(t('ven.submitted.h'), '<div class="card-pad">' + dl([
      [t('ven.f.companyEn'), v.company.en], [t('ven.f.companyAr'), v.company.ar], [t('city'), Catalog.city(v.city)], [t('address'), v.address],
      [t('ven.f.cats'), listJoin((v.categories || []).map(catName))], [t('crNumber'), v.cr, 1], [t('vatNumber'), v.vat, 1], [t('ven.f.bank'), bankLabel(v.bank)], [t('iban'), v.iban, 1],
      [t('ven.f.contact'), v.contactName], [t('phone'), v.phone, 1], [t('email'), v.email, 1]
    ].concat(docs ? [[t('ven.docs'), '<div class="col" style="gap:6px">' + docs + '</div>', 0, 1]] : [])) + '</div>');
  }

  function renderStatus() {
    document.title = L(DB.settings.brand) + ' · ' + t('ven.portal');
    if (!v) { app.innerHTML = shell('<div class="card card-pad">' + UI.empty(t('ven.noVendor'), '', 'alert') + '</div>'); return; }
    var body;
    if (v.status === 'pending') {
      body = hero('clock', 'warn', t('ven.pending.h'), t('ven.pending.p', { name: v.contactName })) +
        '<div class="v-status-grid">' +
        cardHtml(t('status'), '<div class="card-pad"><ul class="timeline">' +
          '<li class="done"><div class="t">' + esc(t('ven.tl.submitted')) + '</div><div class="s">' + esc(UI.dateTime(v.appliedAt)) + '</div></li>' +
          '<li class="current"><div class="t">' + esc(t('ven.tl.review')) + '</div><div class="s">' + esc(t('ven.tl.reviewS')) + '</div></li>' +
          '<li><div class="t">' + esc(t('ven.tl.decision')) + '</div><div class="s">' + esc(t('ven.tl.decisionS', { email: v.email })) + '</div></li></ul></div>') +
        cardHtml(t('ven.next.h'), '<ol class="v-steps-list">' + [1, 2, 3].map(function (i) { return '<li><span class="v-num">' + i + '</span><span>' + esc(t('ven.next.' + i)) + '</span></li>'; }).join('') + '</ol>') +
        '</div>' + submittedCard() +
        '<p class="small muted center mt-3">' + esc(t('ven.questions', { email: '#E#', phone: '#P#' })).replace('#E#', '<a class="ltr" href="mailto:' + esc(DB.settings.company.email) + '">' + esc(DB.settings.company.email) + '</a>').replace('#P#', '<span class="ltr">' + esc(DB.settings.company.phone) + '</span>') + '</p>';
    } else if (v.status === 'rejected') {
      var d = rej || { companyEn: v.company.en, companyAr: v.company.ar, city: v.city, address: v.address, categories: (v.categories || []).slice(), cr: v.cr, vat: v.vat, bank: v.bank, iban: v.iban, contactName: v.contactName, phone: v.phone };
      var bankOpts = Object.keys(BANKS).concat(BANKS[d.bank] || !d.bank ? [] : [d.bank]).map(function (b) { return '<option value="' + esc(b) + '"' + (b === d.bank ? ' selected' : '') + '>' + esc(bankLabel(b)) + '</option>'; }).join('');
      body = hero('alert', 'danger', t('ven.rejected.h'), t('ven.rejected.p')) +
        (v.note ? '<div class="notice danger mb-2">' + UI.icon('info') + '<div><div class="strong">' + esc(t('ven.rejected.note')) + '</div>' + esc(v.note) + '</div></div>' : '') +
        cardHtml(t('ven.rejected.fix'), '<form class="card-pad col" data-rej novalidate style="gap:16px">' +
          '<div class="grid g2">' + field('companyEn', t('ven.f.companyEn'), { value: d.companyEn, err: rejErrs.companyEn, dir: 'ltr' }) + field('companyAr', t('ven.f.companyAr'), { value: d.companyAr, err: rejErrs.companyAr, dir: 'rtl' }) + '</div>' +
          '<div class="grid g2">' + field('city', t('city'), { type: 'select', options: cityOptions(d.city) }) + field('address', t('address'), { value: d.address, err: rejErrs.address }) + '</div>' +
          '<div class="field"><span class="label">' + esc(t('ven.f.cats')) + '</span>' + catChecks('categories', d.categories || []) + (rejErrs.categories ? '<div class="err">' + esc(t(rejErrs.categories)) + '</div>' : '') + '</div>' +
          '<div class="grid g2">' + field('cr', t('crNumber'), { value: d.cr, err: rejErrs.cr, dir: 'ltr', attrs: ' inputmode="numeric"' }) + field('vat', t('vatNumber'), { value: d.vat, err: rejErrs.vat, dir: 'ltr', attrs: ' inputmode="numeric"' }) + '</div>' +
          '<div class="grid g2">' + field('bank', t('ven.f.bank'), { type: 'select', options: bankOpts }) + field('iban', t('iban'), { value: d.iban, err: rejErrs.iban, dir: 'ltr' }) + '</div>' +
          '<div class="grid g2">' + field('contactName', t('ven.f.contact'), { value: d.contactName, err: rejErrs.contactName }) + field('phone', t('phone'), { type: 'tel', value: d.phone, err: rejErrs.phone, dir: 'ltr' }) + '</div>' +
          '<div class="row" style="justify-content:flex-end"><button type="submit" class="btn btn-primary">' + UI.icon('refresh', 'ico-sm') + esc(t('ven.resubmit')) + '</button></div></form>') +
        '<p class="small muted center mt-3">' + esc(t('ven.support')) + ': ' + supportLine() + '</p>';
    } else {
      body = hero('alert', 'danger', t('ven.suspended.h'), t('ven.suspended.p')) +
        (v.note ? '<div class="notice danger mb-2">' + UI.icon('info') + '<div><div class="strong">' + esc(t('reason')) + '</div>' + esc(v.note) + '</div></div>' : '') +
        '<div class="card card-pad v-support"><p>' + esc(t('ven.suspended.contact')) + '</p><div class="row row-wrap mt-1">' +
        '<a class="btn btn-primary" href="mailto:' + esc(DB.settings.company.email) + '">' + UI.icon('external', 'ico-sm') + '<span class="ltr">' + esc(DB.settings.company.email) + '</span></a>' +
        '<a class="btn" href="tel:' + esc(DB.settings.company.phone.replace(/\s/g, '')) + '">' + UI.icon('phone', 'ico-sm') + '<span class="ltr">' + esc(DB.settings.company.phone) + '</span></a></div></div>';
    }
    app.innerHTML = shell(body);
  }

  function initStatus() {
    renderStatus();
    document.addEventListener('langchange', function () { collectRej(); renderStatus(); });
    app.addEventListener('click', function (e) {
      if (e.target.closest('[data-signout]')) { Auth.logout(); location.href = 'login.html'; }
    });
    app.addEventListener('submit', function (e) {
      var f = e.target.closest('[data-rej]'); if (!f) return;
      e.preventDefault(); collectRej();
      var d = rej;
      rejErrs = check([['companyEn', req(d.companyEn), 'required'], ['companyAr', req(d.companyAr), 'required'], ['address', req(d.address), 'required'], ['categories', d.categories.length > 0, 'ven.err.cats'],
        ['cr', Valid.cr(d.cr), 'ven.err.cr'], ['vat', Valid.vat(d.vat), 'ven.err.vat'], ['iban', Valid.iban(d.iban), 'ven.err.iban'], ['contactName', req(d.contactName), 'required'], ['phone', Valid.phone(d.phone), 'ven.err.phone']]);
      if (Object.keys(rejErrs).length) { renderStatus(); UI.toast(t('ven.err.fix'), 'error'); var bad = app.querySelector('.invalid'); if (bad) bad.focus(); return; }
      v.company = { en: d.companyEn, ar: d.companyAr }; v.city = d.city; v.address = d.address; v.categories = d.categories;
      v.cr = digits(d.cr); v.vat = digits(d.vat); v.bank = d.bank; v.iban = fmtIban(d.iban); v.contactName = d.contactName; v.phone = d.phone;
      v.status = 'pending'; v.note = ''; v.appliedAt = Date.now(); v.decidedAt = null;
      user.name = d.contactName; user.phone = d.phone;
      DB.save(); rej = null; rejErrs = {};
      UI.toast(t('ven.resubmitted')); renderStatus(); window.scrollTo(0, 0);
    });
  }

  /* ------------------------------------------------------------------ */
  /* approved vendor dashboard                                           */
  /* ------------------------------------------------------------------ */
  var draft = null;                 // unsaved product form: { key, data, errs }
  var prodQ = '', orderQ = '', curPTab = 'all', curOTab = 'all', lastReport = null;
  var profDraft = null, profErrs = {}, pwErrs = {}, helpErrs = {};
  var ACTIVE = ['placed', 'confirmed', 'packed', 'shipped'];

  function myProducts() { return DB.products.filter(function (p) { return p.sellerId === v.id; }); }
  function myOrders() { return Orders.forSeller(v.id); }
  function myProduct(id) { var p = Catalog.byId(id); return p && p.sellerId === v.id ? p : null; }
  function myOrder(id) { var o = Orders.byId(id); return o && o.sellerId === v.id ? o : null; }
  function needsAction(o) { return o.status === 'placed' || o.status === 'confirmed' || o.status === 'packed'; }
  function hasSales(p) { return (p.sold || 0) > 0 || DB.orders.some(function (o) { return o.items.some(function (i) { return i.productId === p.id; }); }); }
  function itemsLabel(o) { return t('ven.o.items', { n: o.items.length, p: UI.num(Orders.packs(o)), u: UI.num(Orders.units(o)) }); }
  function backLink(href, label) { return '<a class="btn btn-ghost btn-sm v-back" href="' + href + '">' + UI.icon('arrowLeft', 'ico-sm') + esc(label) + '</a>'; }
  function payoutBadge(o) { return o.payoutStatus === 'paid' ? '<span class="badge badge-ok">' + esc(t('po.paid')) + '</span>' : '<span class="badge badge-warn">' + esc(t('po.pending')) + '</span>'; }
  /** "Pack of 12 · S-2, M-3, …" with only the free-text sizes kept left-to-right (reads well in Arabic too) */
  function packHtml(x) { var k = x && x.pack; if (!k) return '—'; return esc(t('packOf', { n: UI.num(k.qty) })) + (k.sizes ? ' · <span class="ltr">' + esc(k.sizes) + '</span>' : ''); }
  function swatch(hex) { return '<i class="v-sw" style="background:' + esc(hex) + '"></i>'; }

  /* ---------- vendor acceptance: accept or reject each new order within DB.settings.acceptHours ---------- */
  function waitingOrders() { return myOrders().filter(function (o) { return Orders.acceptState(o); }).sort(function (a, b) { return a.createdAt - b.createdAt; }); }
  function acceptLine(a) { return t(a.late ? 'ven.wait.late' : 'ven.wait.left', { left: UI.timeLeft(a.msLeft) }); }
  function acceptLeft(o) { var a = Orders.acceptState(o); return a ? '<span class="v-left' + (a.late ? ' late' : '') + '">' + UI.icon(a.late ? 'alert' : 'clock', 'ico-sm') + esc(acceptLine(a)) + '</span>' : ''; }
  function acceptButtons(o, small) {
    var sz = small ? ' btn-sm' : '';
    return '<button type="button" class="btn btn-primary' + sz + '" data-accept="' + esc(o.id) + '">' + UI.icon('check', 'ico-sm') + esc(t('ven.o.do.accept')) + '</button>' +
      '<button type="button" class="btn btn-danger' + sz + '" data-reject="' + esc(o.id) + '">' + UI.icon('x', 'ico-sm') + esc(t('ven.o.do.reject')) + '</button>';
  }
  function ffButton(o) { return '<button type="button" class="v-ff" data-ff="' + esc(o.id) + '" title="' + esc(t('ven.ffHint')) + '">' + UI.icon('clock', 'ico-sm') + esc(t('ven.ff')) + '</button>'; }
  /** why a cancelled order was cancelled (vendor wording, with the vendor's own reject note) — '' if not applicable */
  function cancelNote(o) {
    if (o.status !== 'cancelled') return '';
    var r = Orders.cancelReason(o); if (!r) return '';
    var e = o.timeline.filter(function (x) { return x.status === 'cancelled'; })[0];
    return t('cancel.' + r) + (r === 'rejected' && e && e.note ? ' — ' + e.note : '');
  }

  /* ---------- periods ---------- */
  var PRESETS = ['today', '7', '30', '90', 'month'];
  function presetLabel(k) { return t({ today: 'today', '7': 'last7', '30': 'last30', '90': 'last90', month: 'thisMonth', custom: 'ven.custom' }[k]); }
  function range(q, def) {
    var k = PRESETS.indexOf(q.period) > -1 || q.period === 'custom' ? q.period : def, now = Date.now(), from;
    if (k === 'custom') {
      var f = parseDate(q.from), tt = parseDate(q.to);
      if (f != null && tt != null && tt >= f) return { key: k, from: startOfDay(f), to: endOfDay(tt) };
      k = def;
    }
    if (k === 'today') from = startOfDay(now);
    else if (k === 'month') { var d = new Date(now); from = new Date(d.getFullYear(), d.getMonth(), 1).getTime(); }
    else from = startOfDay(now - (+k - 1) * DAY);
    return { key: k, from: from, to: endOfDay(now) };
  }
  function periodBar(route, rg, allowCustom) {
    var chips = PRESETS.map(function (k) { return '<a class="chip' + (rg.key === k ? ' active' : '') + '" href="' + Router.url(route, { period: k }) + '">' + esc(presetLabel(k)) + '</a>'; }).join('');
    if (allowCustom) chips += '<button type="button" class="chip' + (rg.key === 'custom' ? ' active' : '') + '" data-custom>' + esc(presetLabel('custom')) + '</button>';
    var today = isoDate(Date.now());
    var custom = allowCustom ? '<form class="v-custom' + (rg.key === 'custom' ? '' : ' hidden') + '" data-range="' + route + '"><label class="small muted" for="rf">' + esc(t('ven.from')) + '</label><input id="rf" class="input input-sm" type="date" name="from" value="' + isoDate(rg.from) + '" max="' + today + '" required>' +
      '<label class="small muted" for="rt">' + esc(t('ven.to')) + '</label><input id="rt" class="input input-sm" type="date" name="to" value="' + isoDate(rg.to) + '" max="' + today + '" required><button class="btn btn-sm btn-primary" type="submit">' + esc(t('apply')) + '</button></form>' : '';
    return '<div class="v-period"><div class="v-chiprow" role="group" aria-label="' + esc(t('ven.period')) + '">' + chips + '</div>' + custom + '</div>';
  }
  function seriesPoints(R, rg) {
    return Reports.series(R, rg.from, rg.to).map(function (d) { var ts = parseDate(d.date); return { label: UI.dateShort(ts), value: d.goods, title: UI.dateShort(ts) + ': ' + money(d.goods) }; });
  }

  /* ---------- navigation ---------- */
  function nav() {
    var act = myOrders().filter(needsAction).length, rejected = myProducts().filter(function (p) { return p.status === 'rejected'; }).length;
    return [
      { id: 'dashboard', icon: 'grid', label: t('ven.nav.dashboard') },
      { id: 'products', icon: 'box', label: t('ven.nav.products'), badge: rejected || '', sep: t('ven.nav.sell') },
      { id: 'orders', icon: 'truck', label: t('ven.nav.orders'), badge: act || '' },
      { id: 'reports', icon: 'chart', label: t('ven.nav.reports'), sep: t('ven.nav.money') },
      { id: 'payouts', icon: 'wallet', label: t('ven.nav.payouts') },
      { id: 'profile', icon: 'building', label: t('ven.nav.profile'), sep: t('ven.nav.account') }
    ];
  }
  function titles() { return { dashboard: t('ven.nav.dashboard'), products: t('ven.nav.products'), orders: t('ven.nav.orders'), reports: t('ven.nav.reports'), payouts: t('ven.nav.payouts'), profile: t('ven.nav.profile') }; }

  function startDashboard() {
    var ROUTES = { dashboard: routeDashboard, products: routeProducts, orders: routeOrders, reports: routeReports, payouts: routePayouts, profile: routeProfile }, routes = {};
    Object.keys(ROUTES).forEach(function (k) {
      routes[k] = function (el, args, q) {
        if (!(k === 'products' && args[0])) draft = null;
        if (k !== 'profile') { profDraft = null; profErrs = {}; pwErrs = {}; helpErrs = {}; }
        v = Auth.vendor() || v;
        document.title = L(DB.settings.brand) + ' · ' + titles()[k];
        ROUTES[k](el, args, q);
      };
    });
    UI.dash({ role: 'vendor', portal: function () { return t('ven.portal'); }, nav: nav, routes: routes, home: 'dashboard', titles: titles });
    bindEvents();
  }

  /* ---------- 1. dashboard ---------- */
  function routeDashboard(el, args, q) {
    var rg = range(q, '30'), R = Reports.build({ sellerId: v.id, from: rg.from, to: rg.to });
    var len = rg.to - rg.from, P = Reports.build({ sellerId: v.id, from: rg.from - len - 1, to: rg.from - 1 });
    var all = myOrders(), pendingPayout = 0;
    all.forEach(function (o) { if (o.status === 'delivered' && o.payoutStatus !== 'paid') pendingPayout += Orders.earnings(o).net; });
    function delta(cur, prev) {
      if (!prev) return '';
      var d = Math.round((cur - prev) / prev * 100);
      return '<span class="v-delta ' + (d >= 0 ? 'up' : 'down') + '">' + (d >= 0 ? '+' : '') + d + '%</span> ' + esc(t('ven.vsPrev'));
    }
    var kpis = '<div class="v-kpis">' +
      stat('tag', t('ven.kpi.sales'), esc(UI.moneyShort(R.goods)), delta(R.goods, P.goods)) +
      stat('receipt', t('ven.kpi.orders'), UI.num(R.count), delta(R.count, P.count)) +
      stat('layers', t('ven.kpi.units'), UI.num(R.units), '') +
      stat('wallet', t('ven.kpi.net'), esc(UI.moneyShort(R.vendorNet)), esc(t('ven.kpi.netSub', { pct: v.commission }))) +
      stat('clock', t('ven.kpi.pending'), esc(UI.moneyShort(pendingPayout)), esc(t('ven.kpi.pendingSub')), 'v-stat-accent') + '</div>';

    /* orders needing action */
    var groups = [['placed', 'ven.action.accept'], ['confirmed', 'ven.action.pack'], ['packed', 'ven.action.ship']];
    var waiting = all.filter(needsAction).sort(function (a, b) { return a.createdAt - b.createdAt; });
    var actionBody = '<div class="v-action-tiles">' + groups.map(function (g) {
      var n = all.filter(function (o) { return o.status === g[0]; }).length;
      return '<a class="v-action-tile' + (n ? ' on' : '') + '" href="' + Router.url('orders', { status: g[0] }) + '"><span class="v-action-n">' + n + '</span><span class="small">' + esc(t(g[1])) + '</span></a>';
    }).join('') + '</div>' +
      (waiting.length ? '<div class="v-list">' + waiting.slice(0, 5).map(function (o) {
        return '<a class="v-list-row" href="#/orders/' + encodeURIComponent(o.id) + '"><span class="grow"><span class="strong">' + esc(o.id) + '</span><span class="xs muted">' + esc(UI.dateShort(o.createdAt)) + ' · ' + esc(itemsLabel(o)) + ' · ' + esc(Catalog.city(o.address.city)) + '</span></span>' + UI.statusBadge(o.status) + UI.icon('chevronRight', 'ico-sm') + '</a>';
      }).join('') + '</div>' : '<p class="small muted v-pad">' + esc(t('ven.action.none')) + '</p>');

    /* waiting for acceptance — the most urgent thing on the page */
    var acc = waitingOrders();
    var waitBlock = acc.length ? '<section class="card v-wait mb-2"><div class="card-head"><h3 class="row" style="gap:8px">' + UI.icon('bell') + esc(t('ven.wait.h')) + '<span class="badge badge-warn">' + acc.length + '</span></h3></div>' +
      '<p class="small muted v-pad" style="padding-block:0 4px">' + esc(t('ven.wait.p', { h: UI.num(DB.settings.acceptHours || 24) })) + '</p><div class="v-wait-list">' +
      acc.map(function (o) {
        var a = Orders.acceptState(o);
        return '<div class="v-wait-row' + (a.late ? ' late' : '') + '"><a class="grow v-wait-info" href="#/orders/' + encodeURIComponent(o.id) + '"><span class="strong ltr">' + esc(o.id) + '</span>' +
          '<span class="xs muted">' + esc(UI.dateTime(o.createdAt)) + ' · ' + esc(itemsLabel(o)) + ' · ' + esc(Catalog.city(o.address && o.address.city)) + '</span>' + acceptLeft(o) + '</a>' +
          '<div class="row row-wrap v-wait-acts">' + acceptButtons(o, true) + '</div>' + ffButton(o) + '</div>';
      }).join('') + '</div></section>' : '';

    /* notifications (in the live system also sent by WhatsApp / SMS / email) */
    var inbox = Notify.list(v.id).slice().sort(function (a, b) { return b.at - a.at; }), unread = Notify.unread(v.id);
    var ntfBody = '<p class="xs muted v-pad" style="padding-bottom:0">' + esc(t('ntf.channels')) + '</p>' + (inbox.length ? '<div class="v-list v-ntf">' + inbox.slice(0, 8).map(function (n) {
      var inner = '<span class="v-ntf-dot' + (n.read ? '' : ' on') + '"></span><span class="grow"><span class="small' + (n.read ? '' : ' strong') + '">' + esc(Notify.text(n)) + '</span><span class="xs muted">' + esc(UI.dateTime(n.at)) + '</span></span>';
      return n.orderId && myOrder(n.orderId) ? '<a class="v-list-row" href="#/orders/' + encodeURIComponent(n.orderId) + '" title="' + esc(t('ven.ntf.open')) + '">' + inner + UI.icon('chevronRight', 'ico-sm') + '</a>' : '<div class="v-list-row">' + inner + '</div>';
    }).join('') + '</div>' : '<p class="small muted v-pad">' + esc(t('ntf.empty')) + '</p>');
    var ntfHead = '<span class="v-bell">' + UI.icon('bell', 'ico-sm') + (unread ? '<span class="v-bell-n">' + unread + '</span>' : '') + '</span>';

    /* product alerts */
    var prods = myProducts(), alerts = [], pend = prods.filter(function (p) { return p.status === 'pending'; });
    if (pend.length) alerts.push('<a class="v-list-row" href="' + Router.url('products', { tab: 'pending' }) + '"><span class="v-alert-ico warn">' + UI.icon('clock', 'ico-sm') + '</span><span class="grow small">' + esc(t('ven.alert.pending', { n: pend.length })) + '</span>' + UI.icon('chevronRight', 'ico-sm') + '</a>');
    prods.filter(function (p) { return p.status === 'rejected'; }).forEach(function (p) {
      alerts.push('<a class="v-list-row" href="#/products/' + encodeURIComponent(p.id) + '">' + UI.thumb(p) + '<span class="grow"><span class="strong small">' + esc(L(p.name)) + '</span><span class="xs v-danger-text">' + esc(t('ven.alert.rejected', { reason: p.rejectReason || '—' })) + '</span></span>' + UI.productStatusBadge(p) + '</a>');
    });
    prods.filter(function (p) { return p.status === 'approved' && p.active && Catalog.stockState(p) !== 'in'; }).sort(function (a, b) { return a.stock - b.stock; }).forEach(function (p) {
      var out = Catalog.stockState(p) === 'out';
      alerts.push('<a class="v-list-row" href="' + Router.url('products', { tab: 'live' }) + '">' + UI.thumb(p) + '<span class="grow"><span class="strong small">' + esc(L(p.name)) + '</span><span class="xs muted">' + esc(p.sku) + '</span></span><span class="badge ' + (out ? 'badge-danger' : 'badge-warn') + '">' + esc(out ? t('ven.alert.out') : t('ven.alert.lowPacks', { n: UI.num(Catalog.stockPacks(p)) })) + '</span></a>');
    });

    var top = R.top.slice(0, 5);
    el.innerHTML = '<div class="page-head"><div><h2>' + esc(t('ven.dash.hello', { name: user.name.split(' ')[0] })) + '</h2><p>' + esc(t('ven.dash.sub', { company: L(v.company), code: v.code })) + '</p></div>' + periodBar('dashboard', rg, false) + '</div>' +
      waitBlock + kpis +
      '<div class="v-grid-main mt-2">' +
      cardHtml(t('ven.salesChart'), '<div class="card-pad">' + (R.count ? UI.chartLine(seriesPoints(R, rg), { height: 190 }) : UI.empty(t('ven.noSales'), '', 'chart')) + '</div>', '<span class="strong num">' + esc(money(R.goods)) + '</span>') +
      '<div class="col" style="gap:16px">' + cardHtml(t('ven.action.h'), actionBody, '<a class="btn btn-ghost btn-sm" href="#/orders">' + esc(t('ven.viewAll')) + '</a>') +
      cardHtml(t('ntf.title'), ntfBody, '<span class="row" style="gap:8px">' + (unread ? '<span class="badge badge-warn">' + esc(t('ven.ntf.new', { n: UI.num(unread) })) + '</span>' : '') + ntfHead + '</span>', 'v-ntf-card') + '</div>' +
      '</div><div class="v-grid-2 mt-2">' +
      cardHtml(t('ven.alerts.h'), alerts.length ? '<div class="v-list">' + alerts.slice(0, 7).join('') + '</div>' : '<p class="small muted v-pad">' + esc(t('ven.alerts.none')) + '</p>', '<a class="btn btn-ghost btn-sm" href="#/products">' + esc(t('ven.viewAll')) + '</a>') +
      cardHtml(t('ven.top.h'), '<div class="card-pad">' + (top.length ? UI.chartHBars(top.map(function (x) { return { label: x.name, value: x.total, display: UI.moneyShort(x.total) }; })) : '<p class="small muted">' + esc(t('ven.noSales')) + '</p>') + '</div>') +
      '</div>';
    if (unread) Notify.markRead(v.id);   // seen now; the list above still shows which ones were new
  }

  /* ---------- 2. products ---------- */
  var PTABS = ['all', 'live', 'pending', 'rejected', 'hidden'];
  function inTab(p, k) { return k === 'all' || (k === 'live' && p.status === 'approved' && p.active) || (k === 'pending' && p.status === 'pending') || (k === 'rejected' && p.status === 'rejected') || (k === 'hidden' && !p.active); }

  function routeProducts(el, args, q) {
    if (args[0]) return productForm(el, args[0] === 'new' ? null : args[0]);
    var tab = PTABS.indexOf(q.tab) > -1 ? q.tab : 'all', list = myProducts();
    curPTab = tab;
    el.innerHTML = pageHead(t('ven.nav.products'), t('ven.p.sub'), '<a class="btn btn-primary" href="#/products/new">' + UI.icon('plus') + esc(t('ven.p.add')) + '</a>') +
      '<div class="card"><div class="tabs v-tabs">' + PTABS.map(function (k) {
        return '<a class="tab' + (k === tab ? ' active' : '') + '" href="' + Router.url('products', { tab: k === 'all' ? '' : k }) + '">' + esc(t('ven.p.tab.' + k)) + '<span class="count">' + list.filter(function (p) { return inTab(p, k); }).length + '</span></a>';
      }).join('') + '</div>' +
      '<div class="toolbar"><label class="search"><input class="input" type="search" data-psearch value="' + esc(prodQ) + '" placeholder="' + esc(t('ven.p.search')) + '" aria-label="' + esc(t('search')) + '">' + UI.icon('search') + '</label></div>' +
      '<div data-plist></div></div>';
    drawProductList();
  }
  function drawProductList() {
    var box = document.querySelector('[data-plist]'); if (!box) return;
    var q = prodQ.trim().toLowerCase();
    var rows = myProducts().filter(function (p) { return inTab(p, curPTab); })
      .filter(function (p) { return !q || (p.name.en + ' ' + p.name.ar + ' ' + p.sku).toLowerCase().indexOf(q) > -1; })
      .sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); });
    if (!rows.length) { box.innerHTML = q ? UI.empty(t('ven.p.noMatch'), '', 'search') : UI.empty(t('ven.p.empty'), t('ven.p.emptyText'), 'box'); return; }
    box.innerHTML = '<div class="table-wrap"><table class="table v-ptable"><thead><tr><th>' + esc(t('product')) + '</th><th>' + esc(t('sku')) + '</th><th class="end">' + esc(t('price')) + '</th><th class="end">' + esc(t('moq')) + '</th><th>' + esc(t('ven.pf.stockPacks')) + '</th><th>' + esc(t('discount')) + '</th><th>' + esc(t('status')) + '</th><th class="end">' + esc(t('ven.p.sold')) + '</th><th class="end"><span class="hidden">' + esc(t('actions')) + '</span></th></tr></thead><tbody>' +
      rows.map(function (p) {
        var from = Pricing.from(p), pct = Catalog.discountPct(p), st = Catalog.stockState(p), sales = hasSales(p);
        return '<tr><td><div class="row v-prod">' + UI.thumb(p) + '<div class="grow"><a class="strong v-prod-name" href="#/products/' + encodeURIComponent(p.id) + '">' + esc(L(p.name)) + '</a><div class="xs muted">' + esc(catName(p.cat)) + '</div><div class="xs muted">' + packHtml(p) + '</div>' +
          (p.status === 'rejected' && p.rejectReason ? '<div class="xs v-danger-text v-reason">' + esc(p.rejectReason) + '</div>' : '') + '</div></div></td>' +
          '<td class="nowrap small ltr">' + esc(p.sku) + '</td>' +
          '<td class="end nowrap num">' + esc(money(p.price)) + (from < p.price ? '<div class="xs muted">' + esc(t('ven.p.from', { price: money(from) })) + '</div>' : '') + '</td>' +
          '<td class="end nowrap">' + esc(t('packsN', { n: UI.num(Catalog.minPacks(p)) })) + '<div class="xs muted">' + UI.num(p.moq) + ' ' + esc(t('pcs')) + '</div></td>' +
          '<td><input class="input input-sm v-stock' + (st !== 'in' ? ' ' + st : '') + '" type="number" min="0" step="1" inputmode="numeric" value="' + Catalog.stockPacks(p) + '" data-stock="' + esc(p.id) + '" aria-label="' + esc(t('ven.pf.stockPacks') + ' · ' + L(p.name)) + '"><div class="xs muted">' + esc(t('ven.p.stockPcs', { n: UI.num(p.stock) })) + '</div></td>' +
          '<td class="nowrap">' + (pct ? '<span class="badge badge-gold">−' + pct + '%</span>' + (p.discount.until ? '<div class="xs muted">' + esc(t('ven.p.until', { date: UI.dateShort(p.discount.until) })) + '</div>' : '') : '<span class="muted">—</span>') + '</td>' +
          '<td>' + UI.productStatusBadge(p) + '</td>' +
          '<td class="end num">' + UI.num(p.sold || 0) + '</td>' +
          '<td class="end nowrap"><a class="btn btn-ghost btn-icon btn-sm" href="#/products/' + encodeURIComponent(p.id) + '" title="' + esc(t('edit')) + '" aria-label="' + esc(t('edit')) + '">' + UI.icon('edit', 'ico-sm') + '</a>' +
          '<button type="button" class="btn btn-ghost btn-icon btn-sm" data-active="' + esc(p.id) + '" title="' + esc(t(p.active ? 'ven.p.hide' : 'ven.p.show')) + '" aria-label="' + esc(t(p.active ? 'ven.p.hide' : 'ven.p.show')) + '">' + UI.icon(p.active ? 'eyeOff' : 'eye', 'ico-sm') + '</button>' +
          '<button type="button" class="btn btn-ghost btn-icon btn-sm btn-danger" data-del="' + esc(p.id) + '"' + (sales ? ' disabled title="' + esc(t('ven.p.cantDelete')) + '"' : ' title="' + esc(t('delete')) + '"') + ' aria-label="' + esc(t('delete')) + '">' + UI.icon('trash', 'ico-sm') + '</button></td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  /* product form — quantities are entered in PACKS and stored in PIECES (moq, tiers[].min, stock); prices stay per piece */
  var TR_PAIRS = ['name', 'desc', 'fabric'];
  function blankData() {
    var cat = (v.categories && v.categories[0]) || DB.categories[0].id, c = Catalog.cat(cat);
    return { name_en: '', name_ar: '', desc_en: '', desc_ar: '', fabric_en: '', fabric_ar: '', cat: cat, sku: '', art: (c && c.art) || 'tshirt', image: '', colors: [], packQty: '', packSizes: '', moq: '', price: '', stock: '', tiers: [], dpct: '', duntil: '' };
  }
  function productData(p) {
    var tiers = (p.tiers || []).slice().sort(function (a, b) { return a.min - b.min; }), pq = Catalog.packQty(p);
    return { name_en: p.name.en, name_ar: p.name.ar, desc_en: (p.desc || {}).en || '', desc_ar: (p.desc || {}).ar || '', fabric_en: (p.fabric || {}).en || '', fabric_ar: (p.fabric || {}).ar || '',
      cat: p.cat, sku: p.sku, art: p.art, image: p.image || '', colors: (p.colors || []).map(function (c) { return c.id; }),
      packQty: pq, packSizes: (p.pack && p.pack.sizes) || '',
      moq: Catalog.minPacks(p), price: p.price, stock: Catalog.stockPacks(p), tiers: tiers.slice(1).map(function (x) { return { min: Math.round(x.min / pq), price: x.price }; }),
      dpct: p.discount && p.discount.pct ? p.discount.pct : '', duntil: p.discount && p.discount.until ? isoDate(p.discount.until) : '' };
  }
  function collectForm(f) {
    var d = UI.formData(f);
    d.colors = d.colors || [];
    d.tiers = [].map.call(f.querySelectorAll('[data-tier]'), function (r) { return { min: r.querySelector('[data-tmin]').value.trim(), price: r.querySelector('[data-tprice]').value.trim() }; });
    d.image = draft ? draft.data.image : '';
    d.tr = draft ? draft.data.tr || {} : {};
    return d;
  }
  function previewProduct(d) {
    return { image: d.image, art: d.art, name: { en: d.name_en, ar: d.name_ar }, colors: d.colors.map(function (id) { return { hex: DB.COLORS[id] ? DB.COLORS[id].hex : '#0e6b4e' }; }) };
  }
  /** live "= pieces / per pack" lines under the pricing fields */
  function packCalc(d) {
    var pq = Number.isInteger(+d.packQty) && +d.packQty > 0 ? +d.packQty : 0, out = [];
    if (pq && +d.price > 0) out.push(t('ven.pf.calcPack', { price: money(Pricing.round(+d.price * pq)) }));
    if (pq && +d.moq > 0) out.push(t('ven.pf.calcMoq', { packs: t('packsN', { n: UI.num(+d.moq) }), pcs: UI.num(+d.moq * pq) }));
    if (pq && d.stock !== '' && +d.stock >= 0) out.push(t('ven.pf.calcStock', { packs: t('packsN', { n: UI.num(+d.stock) }), pcs: UI.num(+d.stock * pq) }));
    return out.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('');
  }
  /** Auto-translate button under a bilingual pair (name / desc / fabric) */
  function trRow(key, d) {
    return '<div class="v-tr">' + '<button type="button" class="btn btn-sm btn-ghost" data-tr="' + key + '">' + UI.icon('globe', 'ico-sm') + esc(t('autoTranslate')) + '</button>' +
      ((d.tr || {})[key] ? '<span class="xs v-tr-hint">' + UI.icon('info', 'ico-sm') + esc(t('ven.tr.hint')) + '</span>' : '') + '</div>';
  }
  /** fill the empty language of a pair from the other one. Returns 'ar' | 'en' (the language filled) or an error key */
  function translatePair(d, key) {
    var en = String(d[key + '_en'] || '').trim(), ar = String(d[key + '_ar'] || '').trim();
    if (en && !ar) { d[key + '_ar'] = I18n.translate(en, 'ar'); return 'ar'; }
    if (ar && !en) { d[key + '_en'] = I18n.translate(ar, 'en'); return 'en'; }
    return en && ar ? 'ven.tr.bothFilled' : 'ven.tr.needText';
  }

  function productForm(el, id) {
    var p = id ? myProduct(id) : null;
    if (id && !p) { el.innerHTML = backLink('#/products', t('ven.nav.products')) + '<div class="card mt-2">' + UI.empty(t('ven.pf.notFound'), '', 'box') + '</div>'; return; }
    var key = id || 'new';
    if (!draft || draft.key !== key) draft = { key: key, data: p ? productData(p) : blankData(), errs: {} };
    var d = draft.data, e = draft.errs;
    var notes = '';
    if (!p) notes = '<div class="notice">' + UI.icon('info') + '<span>' + esc(t('ven.pf.newNote')) + '</span></div>';
    else if (p.status === 'rejected') notes = '<div class="notice danger">' + UI.icon('alert') + '<div><div class="strong">' + esc(t('ven.pf.rejected')) + '</div>' + (p.rejectReason ? esc(p.rejectReason) + '<br>' : '') + '<span class="xs">' + esc(t('ven.pf.rejectedHelp')) + '</span></div></div>';
    else if (p.status === 'pending') notes = '<div class="notice warn">' + UI.icon('clock') + '<span>' + esc(t('ven.pf.pendingNote')) + '</span></div>';
    else notes = '<div class="notice ok">' + UI.icon('bolt') + '<span>' + esc(t('ven.pf.liveNote')) + (DB.settings.approvalOnEdit ? ' ' + esc(t('ven.pf.editApproval')) : '') + '</span></div>';

    var catOpts = DB.categories.map(function (c) { return '<option value="' + c.id + '"' + (c.id === d.cat ? ' selected' : '') + '>' + esc(L(c)) + '</option>'; }).join('');
    var artOpts = Object.keys(Art.SHAPES).map(function (k) { return '<option value="' + k + '"' + (k === d.art ? ' selected' : '') + '>' + esc(t('ven.art.' + k)) + '</option>'; }).join('');
    var colors = '<div class="v-chips">' + Object.keys(DB.COLORS).map(function (cid) {
      var c = DB.COLORS[cid];
      return '<label class="v-chip"><input type="checkbox" name="colors" data-multi value="' + cid + '"' + (d.colors.indexOf(cid) > -1 ? ' checked' : '') + '><span>' + swatch(c.hex) + esc(L(c)) + '</span></label>';
    }).join('') + '</div>';
    var tiers = '<div class="v-tiers"><div class="v-tier v-tier-head xs muted"><span>' + esc(t('ven.pf.tierFromPacks')) + '</span><span>' + esc(t('ven.pf.tierPrice')) + '</span><span></span></div>' +
      '<div class="v-tier v-tier-base"><span class="num" data-base-min>' + esc(d.moq ? t('packsN', { n: UI.num(d.moq) }) + '+' : '—') + '</span><span class="num" data-base-price>' + esc(+d.price > 0 ? money(d.price) : '—') + '</span><span class="badge">' + esc(t('ven.pf.base')) + '</span></div>' +
      d.tiers.map(function (x, i) {
        return '<div class="v-tier" data-tier><input class="input input-sm" type="number" min="1" step="1" inputmode="numeric" data-tmin value="' + esc(x.min) + '" aria-label="' + esc(t('ven.pf.tierFromPacks')) + '"><input class="input input-sm" type="number" min="0" step="0.01" inputmode="decimal" data-tprice value="' + esc(x.price) + '" aria-label="' + esc(t('ven.pf.tierPrice')) + '">' +
          '<button type="button" class="btn btn-ghost btn-icon btn-sm" data-deltier="' + i + '" aria-label="' + esc(t('remove')) + '">' + UI.icon('x', 'ico-sm') + '</button></div>';
      }).join('') + '</div>' +
      '<button type="button" class="btn btn-sm mt-1" data-addtier>' + UI.icon('plus', 'ico-sm') + esc(t('ven.pf.addTier')) + '</button>' +
      (e.tiers ? '<div class="err small mt-1">' + esc(t(e.tiers)) + '</div>' : '');
    var submitLabel = !p ? 'ven.pf.submit' : p.status === 'rejected' ? 'ven.pf.resubmit' : 'ven.pf.save';

    el.innerHTML = backLink('#/products', t('ven.nav.products')) +
      '<div class="page-head mt-1"><div><h2>' + esc(p ? t('ven.pf.edit') : t('ven.pf.new')) + '</h2>' + (p ? '<p class="row" style="gap:8px">' + UI.productStatusBadge(p) + '<span class="ltr">' + esc(p.sku) + '</span></p>' : '') + '</div></div>' +
      '<form class="v-form" data-pform novalidate><div class="col v-form-main" style="gap:16px">' + notes +
      cardHtml(t('ven.pf.basic'), '<div class="card-pad col" style="gap:14px"><p class="xs muted">' + esc(t('ven.tr.oneLang')) + '</p>' +
        '<div class="grid g2">' + field('name_en', t('ven.pf.nameEn'), { value: d.name_en, err: e.name_en, dir: 'ltr' }) + field('name_ar', t('ven.pf.nameAr'), { value: d.name_ar, err: e.name_ar, dir: 'rtl' }) + '</div>' + trRow('name', d) +
        '<div class="grid g2">' + field('desc_en', t('ven.pf.descEn'), { type: 'textarea', value: d.desc_en, dir: 'ltr' }) + field('desc_ar', t('ven.pf.descAr'), { type: 'textarea', value: d.desc_ar, dir: 'rtl' }) + '</div>' + trRow('desc', d) +
        '<div class="grid g2">' + field('fabric_en', t('ven.pf.fabricEn'), { value: d.fabric_en, dir: 'ltr' }) + field('fabric_ar', t('ven.pf.fabricAr'), { value: d.fabric_ar, dir: 'rtl' }) + '</div>' + trRow('fabric', d) +
        '<div class="grid g2">' + field('cat', t('category'), { type: 'select', options: catOpts }) + field('sku', t('sku'), { value: d.sku, err: e.sku, dir: 'ltr' }) + '</div></div>') +
      cardHtml(t('ven.pf.packH'), '<div class="card-pad col" style="gap:14px">' +
        '<div class="grid g2">' + field('packQty', t('pcsPerPack'), { type: 'number', value: d.packQty, err: e.packQty, hint: t('ven.pf.packQtyHint'), attrs: ' min="1" step="1" inputmode="numeric"' }) +
        field('packSizes', t('packSizes'), { value: d.packSizes, err: e.packSizes, hint: t('ven.pf.packSizesHint'), dir: 'ltr', attrs: ' placeholder="S-2, M-4, L-4, XL-2"' }) + '</div>' +
        '<div class="field"><span class="label">' + esc(t('ven.pf.packColors')) + '</span><div class="hint" style="margin:0 0 6px">' + esc(t('ven.pf.packColorsHint')) + '</div>' + colors + (e.colors ? '<div class="err">' + esc(t(e.colors)) + '</div>' : '') + '</div></div>') +
      cardHtml(t('ven.pf.pricing'), '<div class="card-pad col" style="gap:14px">' +
        '<div class="grid g3">' + field('moq', t('ven.pf.moqPacks'), { type: 'number', value: d.moq, err: e.moq, attrs: ' min="1" step="1" inputmode="numeric"' }) +
        field('price', t('ven.pf.price'), { type: 'number', value: d.price, err: e.price, attrs: ' min="0" step="0.01" inputmode="decimal"', hint: t('exVat') }) +
        field('stock', t('ven.pf.stockPacks'), { type: 'number', value: d.stock, err: e.stock, attrs: ' min="0" step="1" inputmode="numeric"' }) + '</div>' +
        '<div class="v-packcalc small" data-packcalc>' + packCalc(d) + '</div>' +
        '<div class="field"><span class="label">' + esc(t('ven.pf.tiers')) + '</span><div class="hint">' + esc(t('ven.pf.tiersHintPacks')) + '</div>' + tiers + '</div>' +
        '<hr class="divider" style="margin:4px 0">' +
        '<div class="grid g2">' + field('dpct', t('ven.pf.discountPct'), { type: 'number', value: d.dpct, err: e.dpct, attrs: ' min="0" max="90" step="1" inputmode="numeric"', hint: t('ven.pf.discountHint') }) +
        field('duntil', t('ven.pf.discountUntil'), { type: 'date', value: d.duntil, err: e.duntil, attrs: ' min="' + isoDate(Date.now()) + '"' }) + '</div></div>') +
      '</div><aside class="v-form-side">' +
      cardHtml(t('ven.pf.preview'), '<div class="card-pad col" style="gap:12px"><div class="v-preview" data-preview>' + Art.product(previewProduct(d)) + '</div>' +
        '<div class="strong" data-preview-name>' + esc(L({ en: d.name_en, ar: d.name_ar }) || d.name_en || d.name_ar || '—') + '</div>' +
        '<div class="xs muted" data-preview-pack>' + esc(+d.packQty > 0 ? UI.packLabel({ pack: { qty: +d.packQty, sizes: d.packSizes } }) : '') + '</div>' +
        field('art', t('ven.pf.art'), { type: 'select', options: artOpts, hint: t('ven.pf.artHint') }) +
        '<div class="row row-wrap" style="gap:8px"><label class="btn btn-sm v-upload">' + UI.icon('upload', 'ico-sm') + esc(t('ven.pf.upload')) + '<input type="file" accept="image/*" data-img></label>' +
        (d.image ? '<button type="button" class="btn btn-sm btn-ghost btn-danger" data-rmimg>' + UI.icon('trash', 'ico-sm') + esc(t('ven.pf.removeImg')) + '</button>' : '') + '</div></div>') +
      '<div class="v-form-actions"><button type="submit" class="btn btn-primary btn-lg btn-block">' + UI.icon('check') + esc(t(submitLabel)) + '</button><a class="btn btn-ghost btn-block" href="#/products">' + esc(t('cancel')) + '</a></div>' +
      '</aside></form>';
  }
  function refreshFormBits(f) {
    var d = draft.data, pv = f.querySelector('[data-preview]'), nm = f.querySelector('[data-preview-name]'), pk = f.querySelector('[data-preview-pack]'), pc = f.querySelector('[data-packcalc]');
    if (pv) pv.innerHTML = Art.product(previewProduct(d));
    if (nm) nm.textContent = L({ en: d.name_en, ar: d.name_ar }) || d.name_en || d.name_ar || '—';
    if (pk) pk.textContent = +d.packQty > 0 ? UI.packLabel({ pack: { qty: +d.packQty, sizes: d.packSizes } }) : '';
    if (pc) pc.innerHTML = packCalc(d);
    var bm = f.querySelector('[data-base-min]'), bp = f.querySelector('[data-base-price]');
    if (bm) bm.textContent = d.moq ? t('packsN', { n: UI.num(d.moq) }) + '+' : '—';
    if (bp) bp.textContent = +d.price > 0 ? money(d.price) : '—';
  }
  function validateProduct(d, p) {
    var e = {}, isInt = function (x) { return x !== '' && x != null && Number.isInteger(+x); };
    if (!req(d.name_en) && !req(d.name_ar)) e.name_en = 'ven.pf.err.nameOne';
    if (!req(d.sku)) e.sku = 'required';
    else if (DB.products.some(function (x) { return x !== p && String(x.sku).toLowerCase() === d.sku.toLowerCase(); })) e.sku = 'ven.pf.err.sku';
    if (!d.colors.length) e.colors = 'ven.pf.err.colors';
    if (!isInt(d.packQty) || +d.packQty < 1) e.packQty = 'ven.pf.err.int';
    if (!req(d.packSizes)) e.packSizes = 'required';
    if (!isInt(d.moq) || +d.moq < 1) e.moq = 'ven.pf.err.int';
    if (!(+d.price > 0)) e.price = 'ven.pf.err.price';
    if (!isInt(d.stock) || +d.stock < 0) e.stock = 'ven.pf.err.stock';
    var prevMin = +d.moq || 0, prevPrice = +d.price || 0;
    d.tiers.forEach(function (x) {
      if (e.tiers) return;
      if (!isInt(x.min) || +x.min <= prevMin || !(+x.price > 0) || +x.price >= prevPrice) e.tiers = 'ven.pf.err.tiers';
      prevMin = +x.min; prevPrice = +x.price;
    });
    if (d.dpct !== '' && d.dpct != null && +d.dpct !== 0 && !(+d.dpct >= 1 && +d.dpct <= 90)) e.dpct = 'ven.pf.err.pct';
    if (d.duntil && parseDate(d.duntil) < startOfDay(Date.now())) e.duntil = 'ven.pf.err.date';
    return e;
  }
  function saveProduct(d, p) {
    var now = Date.now(), msg, pq = +d.packQty;
    var tiers = [{ min: +d.moq * pq, price: Pricing.round(+d.price) }].concat(d.tiers.map(function (x) { return { min: +x.min * pq, price: Pricing.round(+x.price) }; }));
    var f = {
      name: { en: d.name_en, ar: d.name_ar }, desc: { en: d.desc_en, ar: d.desc_ar }, fabric: { en: d.fabric_en, ar: d.fabric_ar },
      cat: d.cat, sku: d.sku, art: d.art, image: d.image || '',
      colors: d.colors.map(function (id) { var c = DB.COLORS[id]; return { id: id, en: c.en, ar: c.ar, hex: c.hex }; }),
      pack: { qty: pq, sizes: String(d.packSizes).trim() }, moq: tiers[0].min, price: tiers[0].price, tiers: tiers, stock: +d.stock * pq,
      discount: +d.dpct > 0 ? { pct: +d.dpct, until: d.duntil ? endOfDay(parseDate(d.duntil)) : null } : null,
      updatedAt: now
    };
    if (!p) {
      p = Object.assign({ id: 'p_' + Math.random().toString(36).slice(2, 9), sellerId: v.id, status: 'pending', active: true, sold: 0, featured: false, rejectReason: '', createdAt: now }, f);
      DB.products.push(p); msg = 'ven.pf.created';
    } else {
      var changed = JSON.stringify([p.name, p.desc, p.image || '']) !== JSON.stringify([f.name, f.desc, f.image]);
      Object.assign(p, f);
      if (p.status === 'rejected') { p.status = 'pending'; p.rejectReason = ''; msg = 'ven.pf.resubmittedT'; }
      else if (p.status === 'approved' && DB.settings.approvalOnEdit && changed) { p.status = 'pending'; msg = 'ven.pf.sentBack'; }
      else msg = 'ven.pf.saved';
    }
    delete p.sizes;
    if (!p.image) delete p.image;
    draft = null; DB.save(); UI.toast(t(msg));
    Router.go(p.status === 'pending' ? '#/products?tab=pending' : '#/products');
  }

  /* ---------- 3. orders ---------- */
  var OTABS = ['all', 'placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'];
  function routeOrders(el, args, q) {
    if (args[0]) return orderDetail(el, args[0]);
    var all = myOrders(), tab = OTABS.indexOf(q.status) > -1 ? q.status : 'all';
    curOTab = tab;
    el.innerHTML = pageHead(t('ven.nav.orders'), t('ven.o.sub')) +
      '<div class="card"><div class="tabs v-tabs">' + OTABS.map(function (k) {
        var n = k === 'all' ? all.length : all.filter(function (o) { return o.status === k; }).length;
        if (!n && (k === 'cancelled' || k === 'returned') && tab !== k) return '';
        return '<a class="tab' + (k === tab ? ' active' : '') + '" href="' + Router.url('orders', { status: k === 'all' ? '' : k }) + '">' + esc(k === 'all' ? t('all') : k === 'placed' ? t('ven.o.tab.placed') : t('st.' + k)) + '<span class="count">' + n + '</span></a>';
      }).join('') + '</div>' +
      '<div class="toolbar"><label class="search"><input class="input" type="search" data-osearch value="' + esc(orderQ) + '" placeholder="' + esc(t('ven.o.search')) + '" aria-label="' + esc(t('search')) + '">' + UI.icon('search') + '</label></div>' +
      '<div data-olist></div></div>';
    drawOrderList();
  }
  function drawOrderList() {
    var box = document.querySelector('[data-olist]'); if (!box) return;
    var q = orderQ.trim().toLowerCase();
    var rows = myOrders().filter(function (o) { return (curOTab === 'all' || o.status === curOTab) && (!q || o.id.toLowerCase().indexOf(q) > -1); });
    if (!rows.length) { box.innerHTML = UI.empty(t('ven.o.empty'), '', 'box'); return; }
    box.innerHTML = '<div class="table-wrap"><table class="table"><thead><tr><th>' + esc(t('order')) + '</th><th>' + esc(t('date')) + '</th><th>' + esc(t('ven.o.itemsH')) + '</th><th>' + esc(t('ven.o.city')) + '</th><th class="end">' + esc(t('ven.o.goods')) + '</th><th class="end">' + esc(t('ven.o.earn')) + '</th><th>' + esc(t('status')) + '</th><th><span class="hidden">' + esc(t('actions')) + '</span></th></tr></thead><tbody>' +
      rows.map(function (o) {
        var e = Orders.earnings(o), a = Orders.acceptState(o), why = cancelNote(o);
        return '<tr class="click" data-href="#/orders/' + encodeURIComponent(o.id) + '"><td class="nowrap"><a class="strong ltr" href="#/orders/' + encodeURIComponent(o.id) + '">' + esc(o.id) + '</a></td><td class="nowrap small">' + esc(UI.date(o.createdAt)) + '</td>' +
          '<td class="nowrap small">' + esc(itemsLabel(o)) + '</td><td class="nowrap">' + esc(Catalog.city(o.address && o.address.city)) + '</td>' +
          '<td class="end nowrap num">' + esc(money(e.goods)) + '</td><td class="end nowrap num strong">' + esc(money(e.net)) + '</td>' +
          '<td>' + UI.statusBadge(o.status) + (a ? '<div class="xs mt-1">' + acceptLeft(o) + '</div>' : '') + (why ? '<div class="xs muted v-reason mt-1">' + esc(why) + '</div>' : '') + '</td>' +
          '<td class="nowrap">' + (a ? '<div class="row" style="gap:6px">' + acceptButtons(o, true) + '</div>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function orderDetail(el, id) {
    var o = myOrder(id);
    if (!o) { el.innerHTML = backLink('#/orders', t('ven.o.back')) + '<div class="card mt-2">' + UI.empty(t('ven.o.notFound'), '', 'box') + '</div>'; return; }
    var e = Orders.earnings(o), next = Orders.next(o, 'vendor'), units = Orders.units(o), acc = Orders.acceptState(o), why = cancelNote(o);
    var actions = next.map(function (s) { return '<button type="button" class="btn btn-primary" data-ostatus="' + s + '" data-id="' + esc(o.id) + '">' + UI.icon(s === 'shipped' ? 'truck' : 'check', 'ico-sm') + esc(t('ven.o.do.' + s)) + '</button>'; }).join('');
    var help = needsAction(o) ? t('ven.o.help.' + o.status) : t('ven.o.help.done');
    var items = '<div class="table-wrap"><table class="table"><thead><tr><th>' + esc(t('product')) + '</th><th>' + esc(t('ven.o.packCol')) + '</th><th class="end">' + esc(t('ven.o.packsCol')) + '</th><th class="end">' + esc(t('ven.o.pcsCol')) + '</th><th class="end">' + esc(t('unitPrice')) + '</th><th class="end">' + esc(t('ven.o.lineTotal')) + '</th></tr></thead><tbody>' +
      o.items.map(function (it) {
        return '<tr><td><div class="row">' + UI.itemThumb(it) + '<div><div class="strong small">' + esc(L(it.name)) + '</div><div class="xs muted ltr">' + esc(it.sku) + '</div></div></div></td>' +
          '<td class="small v-packcell">' + packHtml(it) + '</td>' +
          '<td class="end num strong">' + UI.num(it.packs || 0) + '</td><td class="end num">' + UI.num(it.qty) + '</td><td class="end nowrap num">' + esc(money(it.unitPrice)) + '</td><td class="end nowrap num">' + esc(money(it.lineTotal)) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    var sumRow = function (k, val, cls) { return '<div class="v-sum-row' + (cls ? ' ' + cls : '') + '"><span>' + esc(k) + '</span><span class="num">' + esc(val) + '</span></div>'; };
    var money2 = '<div class="card-pad">' + sumRow(t('ven.o.subtotal'), money(o.subtotal)) + (o.discount ? sumRow(t('ven.o.couponDisc'), '−' + money(o.discount)) : '') +
      sumRow(t('ven.o.goods'), money(e.goods), 'strong') + sumRow(t('ven.o.commission', { pct: o.commissionRate || 0 }), '−' + money(e.commission)) +
      '<div class="v-sum-row v-sum-total"><span>' + esc(t('ven.o.net')) + '</span><span class="num">' + esc(money(e.net)) + '</span></div>' +
      (o.status === 'delivered' ? '<div class="v-sum-row mt-1"><span>' + esc(t('ven.o.payout')) + '</span>' + payoutBadge(o) + '</div>' : '') + '</div>';
    var delivery = '<div class="card-pad">' + dl([[t('ven.o.city'), Catalog.city(o.address && o.address.city)], [t('ven.o.method'), deliveryName(o.deliveryMethod)], [t('ven.o.packsCol'), t('packsN', { n: UI.num(Orders.packs(o)) })], [t('quantity'), UI.num(units) + ' ' + t('pieces')]].concat(o.tracking ? [[t('ven.o.tracking'), o.tracking, 1]] : [])) + '</div>';
    var tl = '<div class="card-pad"><ul class="timeline">' + o.timeline.map(function (x, i) {
      var last = i === o.timeline.length - 1;
      return '<li class="done' + (last ? ' current' : '') + '"><div class="t">' + esc(t('st.' + x.status)) + '</div><div class="s">' + esc(UI.dateTime(x.at)) + ' · ' + esc(t('by.' + (x.by || 'system'))) + (x.reason ? ' · ' + esc(t('cancel.' + x.reason)) : '') + (x.note ? ' · ' + esc(x.note) : '') + '</div></li>';
    }).join('') + '</ul></div>';

    el.innerHTML = backLink('#/orders', t('ven.o.back')) +
      '<div class="page-head mt-1"><div><h2 class="row" style="gap:10px"><span class="ltr">' + esc(o.id) + '</span>' + UI.statusBadge(o.status) + '</h2><p>' + esc(UI.dateTime(o.createdAt)) + ' · ' + esc(itemsLabel(o)) + '</p></div>' +
      '<div class="row row-wrap"><a class="btn" href="invoice.html?order=' + encodeURIComponent(o.id) + '&doc=packing" target="_blank" rel="noopener">' + UI.icon('printer', 'ico-sm') + esc(t('ven.o.packing')) + '</a></div></div>' +
      (acc ? '<div class="v-next on v-accept' + (acc.late ? ' late' : '') + '"><div class="grow"><div class="xs muted">' + esc(acc.late ? t('ven.wait.lateH') : t('ven.wait.h')) + '</div><div class="strong">' + esc(t('ven.o.help.placed')) + '</div>' +
          '<div class="small mt-1">' + acceptLeft(o) + '</div></div><div class="row row-wrap">' + acceptButtons(o) + '</div><div class="v-ff-row">' + ffButton(o) + '</div></div>'
        : why ? '<div class="notice danger">' + UI.icon('alert') + '<div><div class="strong">' + esc(t('ven.acc.why')) + '</div>' + esc(why) + '</div></div>'
        : '<div class="v-next' + (next.length ? ' on' : '') + '"><div class="grow"><div class="xs muted">' + esc(t('ven.o.nextStep')) + '</div><div class="strong">' + esc(help) + '</div></div>' + (actions ? '<div class="row row-wrap">' + actions + '</div>' : '') + '</div>') +
      '<div class="v-grid-detail mt-2"><div class="col" style="gap:16px">' + cardHtml(t('ven.o.itemsH'), items) + cardHtml(t('ven.o.timeline'), tl) + '</div>' +
      '<div class="col" style="gap:16px">' + cardHtml(t('ven.o.earn'), money2) + cardHtml(t('ven.o.deliveryH'), delivery) +
      '<div class="notice">' + UI.icon('shield') + '<span>' + esc(t('ven.o.privacy')) + '</span></div></div></div>';
  }

  /* ---------- 4. reports ---------- */
  function routeReports(el, args, q) {
    var rg = range(q, '30'), R = Reports.build({ sellerId: v.id, from: rg.from, to: rg.to });
    lastReport = { R: R, rg: rg };
    var pts = seriesPoints(R, rg);
    var chart = pts.length <= 45 ? UI.chartBars(pts, { height: 200, maxLabels: 8 }) : UI.chartLine(pts, { height: 200 });
    var top = R.top.slice(0, 10);
    el.innerHTML = pageHead(t('ven.nav.reports'), t('ven.r.sub'), '<button type="button" class="btn" data-csv="orders">' + UI.icon('download', 'ico-sm') + esc(t('ven.r.exportOrders')) + '</button><button type="button" class="btn" data-csv="products">' + UI.icon('download', 'ico-sm') + esc(t('ven.r.exportProducts')) + '</button>') +
      '<div class="card card-pad v-period-card">' + periodBar('reports', rg, true) + '<div class="small muted">' + esc(UI.date(rg.from)) + ' – ' + esc(UI.date(rg.to)) + '</div></div>' +
      '<div class="v-kpis v-kpis-6 mt-2">' +
      stat('tag', t('ven.r.goods'), esc(UI.moneyShort(R.goods)), esc(money(R.goods))) +
      stat('layers', t('ven.kpi.units'), UI.num(R.units)) +
      stat('receipt', t('ven.kpi.orders'), UI.num(R.count)) +
      stat('percent', t('ven.r.commission'), esc(UI.moneyShort(R.commission)), esc(money(R.commission))) +
      stat('wallet', t('ven.kpi.net'), esc(UI.moneyShort(R.vendorNet)), esc(money(R.vendorNet)), 'v-stat-accent') +
      stat('x', t('ven.r.cancelled'), UI.num(R.cancelled + R.returned), esc(t('st.cancelled')) + ' ' + R.cancelled + ' · ' + esc(t('st.returned')) + ' ' + R.returned) + '</div>' +
      '<div class="v-grid-main mt-2">' + cardHtml(t('ven.r.daily'), '<div class="card-pad">' + (R.count ? chart : UI.empty(t('ven.noSales'), '', 'chart')) + '</div>') +
      cardHtml(t('ven.r.byCat'), '<div class="card-pad">' + (R.byCategory.length ? UI.chartHBars(R.byCategory.map(function (c) { return { label: c.name, value: c.total, display: UI.moneyShort(c.total) }; })) : '<p class="small muted">' + esc(t('ven.noSales')) + '</p>') + '</div>') + '</div>' +
      cardHtml(t('ven.r.top'), top.length ? '<div class="table-wrap"><table class="table"><thead><tr><th>' + esc(t('ven.r.rank')) + '</th><th>' + esc(t('product')) + '</th><th>' + esc(t('sku')) + '</th><th class="end">' + esc(t('ven.r.units')) + '</th><th class="end">' + esc(t('ven.r.sales')) + '</th></tr></thead><tbody>' +
        top.map(function (x, i) {
          var p = Catalog.byId(x.productId);
          return '<tr><td class="muted num">' + (i + 1) + '</td><td><div class="row">' + (p ? UI.thumb(p) : '<span class="thumb">' + Art.shape(x.art || 'tshirt', '#0e6b4e') + '</span>') + '<span class="strong small">' + esc(p ? L(p.name) : x.name) + '</span></div></td><td class="small ltr nowrap">' + esc(x.sku) + '</td><td class="end num">' + UI.num(x.units) + '</td><td class="end num strong nowrap">' + esc(money(x.total)) + '</td></tr>';
        }).join('') + '</tbody></table></div>' : UI.empty(t('ven.noSales'), '', 'chart'), '', 'mt-2');
  }
  function exportCSV(kind) {
    if (!lastReport) return;
    var R = lastReport.R, rg = lastReport.rg, stamp = isoDate(rg.from) + '_' + isoDate(rg.to);
    if (kind === 'orders') {
      var rows = [[t('order'), t('date'), t('status'), t('ven.o.city'), t('ven.o.itemsH'), t('ven.o.packsCol'), t('ven.r.units'), t('ven.o.goods'), t('ven.po.rate'), t('ven.r.commission'), t('ven.o.net'), t('ven.o.payout')]];
      R.all.slice().sort(function (a, b) { return a.createdAt - b.createdAt; }).forEach(function (o) {
        var e = Orders.earnings(o), valid = Orders.isValid(o);
        rows.push([o.id, isoDate(o.createdAt), t('st.' + o.status), Catalog.city(o.address && o.address.city), o.items.map(function (it) { return it.sku + ' × ' + t('packsN', { n: it.packs || 0 }) + ' (' + UI.packLabel(it) + ', ' + it.qty + ' ' + t('pcs') + ')'; }).join(' | '), Orders.packs(o), Orders.units(o), valid ? e.goods : 0, o.commissionRate || 0, valid ? e.commission : 0, valid ? e.net : 0, o.status === 'delivered' ? t('po.' + o.payoutStatus) : '']);
      });
      UI.downloadCSV('jumla-' + v.code + '-orders-' + stamp + '.csv', rows);
    } else {
      var prow = [[t('sku'), t('product'), t('category'), t('ven.o.packCol'), t('ven.o.packsCol'), t('ven.r.units'), t('ven.r.sales')]];
      R.top.forEach(function (x) { var p = Catalog.byId(x.productId); prow.push([x.sku, p ? L(p.name) : x.name, p ? catName(p.cat) : '', p ? UI.packLabel(p) : '', p ? Math.round(x.units / Catalog.packQty(p)) : '', x.units, x.total]); });
      UI.downloadCSV('jumla-' + v.code + '-product-sales-' + stamp + '.csv', prow);
    }
  }

  /* ---------- 5. payouts ---------- */
  function routePayouts(el, args, q) {
    var all = myOrders(), pend = 0, prog = 0, paid = 0;
    all.forEach(function (o) {
      var n = Orders.earnings(o).net;
      if (o.status === 'delivered') { if (o.payoutStatus === 'paid') paid += n; else pend += n; }
      else if (ACTIVE.indexOf(o.status) > -1) prog += n;
    });
    var tab = ['all', 'pending', 'paid'].indexOf(q.tab) > -1 ? q.tab : 'all';
    var delivered = all.filter(function (o) { return o.status === 'delivered'; });
    var rows = delivered.filter(function (o) { return tab === 'all' || (tab === 'paid' ? o.payoutStatus === 'paid' : o.payoutStatus !== 'paid'); })
      .sort(function (a, b) { return (deliveredAt(b) || b.createdAt) - (deliveredAt(a) || a.createdAt); });
    var cnt = { all: delivered.length, pending: delivered.filter(function (o) { return o.payoutStatus !== 'paid'; }).length, paid: delivered.filter(function (o) { return o.payoutStatus === 'paid'; }).length };
    el.innerHTML = pageHead(t('ven.nav.payouts'), t('ven.po.sub'), '<button type="button" class="btn" data-csv="payouts" data-tab="' + tab + '">' + UI.icon('download', 'ico-sm') + esc(t('export')) + '</button>') +
      '<div class="grid g3">' +
      stat('clock', t('ven.po.pending'), esc(money(pend)), esc(t('ven.po.pendingSub')), 'v-stat-accent') +
      stat('truck', t('ven.po.progress'), esc(money(prog)), esc(t('ven.po.progressSub'))) +
      stat('check', t('ven.po.paid'), esc(money(paid)), esc(t('ven.po.paidSub'))) + '</div>' +
      '<div class="v-grid-detail mt-2"><section class="card"><div class="card-head"><h3>' + esc(t('ven.po.statement')) + '</h3></div><div class="tabs v-tabs">' +
      ['all', 'pending', 'paid'].map(function (k) { return '<a class="tab' + (k === tab ? ' active' : '') + '" href="' + Router.url('payouts', { tab: k === 'all' ? '' : k }) + '">' + esc(k === 'all' ? t('all') : t('po.' + k)) + '<span class="count">' + cnt[k] + '</span></a>'; }).join('') + '</div>' +
      (rows.length ? '<div class="table-wrap"><table class="table"><thead><tr><th>' + esc(t('order')) + '</th><th>' + esc(t('ven.po.delivered')) + '</th><th class="end">' + esc(t('ven.o.goods')) + '</th><th class="end">' + esc(t('ven.po.rate')) + '</th><th class="end">' + esc(t('ven.r.commission')) + '</th><th class="end">' + esc(t('ven.po.net')) + '</th><th>' + esc(t('status')) + '</th></tr></thead><tbody>' +
        rows.map(function (o) {
          var e = Orders.earnings(o), da = deliveredAt(o);
          return '<tr class="click" data-href="#/orders/' + encodeURIComponent(o.id) + '"><td class="nowrap"><a class="strong ltr" href="#/orders/' + encodeURIComponent(o.id) + '">' + esc(o.id) + '</a></td><td class="nowrap small">' + esc(da ? UI.date(da) : '—') + '</td>' +
            '<td class="end nowrap num">' + esc(money(e.goods)) + '</td><td class="end num">' + (o.commissionRate || 0) + '%</td><td class="end nowrap num">−' + esc(money(e.commission)) + '</td><td class="end nowrap num strong">' + esc(money(e.net)) + '</td><td>' + payoutBadge(o) + '</td></tr>';
        }).join('') + '</tbody></table></div>' : UI.empty(t('ven.po.empty'), '', 'wallet')) +
      '</section><div class="col" style="gap:16px">' +
      cardHtml(t('ven.po.bank'), '<div class="card-pad">' + dl([[t('ven.po.holder'), L(v.company)], [t('ven.f.bank'), bankLabel(v.bank)], [t('iban'), v.iban, 1]]) + '<p class="xs muted mt-2">' + esc(t('ven.po.bankNote')) + '</p></div>') +
      '<div class="notice">' + UI.icon('percent') + '<span>' + esc(t('ven.pr.commission')) + ': <strong>' + v.commission + '%</strong> · ' + esc(t('ven.pr.commissionNote')) + '</span></div></div></div>';
  }
  function exportPayouts(tab) {
    var rows = [[t('order'), t('date'), t('ven.po.delivered'), t('ven.o.goods'), t('ven.po.rate'), t('ven.r.commission'), t('ven.po.net'), t('status')]];
    myOrders().filter(function (o) { return o.status === 'delivered' && (tab === 'all' || (tab === 'paid' ? o.payoutStatus === 'paid' : o.payoutStatus !== 'paid')); }).forEach(function (o) {
      var e = Orders.earnings(o), da = deliveredAt(o);
      rows.push([o.id, isoDate(o.createdAt), da ? isoDate(da) : '', e.goods, o.commissionRate || 0, e.commission, e.net, t('po.' + (o.payoutStatus === 'paid' ? 'paid' : 'pending'))]);
    });
    UI.downloadCSV('jumla-' + v.code + '-payouts-' + isoDate(Date.now()) + '.csv', rows);
  }

  /* ---------- 6. profile ---------- */
  function routeProfile(el) {
    var d = profDraft || { companyEn: v.company.en, companyAr: v.company.ar, contactName: v.contactName, phone: v.phone, address: v.address, city: v.city, categories: (v.categories || []).slice() };
    var e = profErrs;
    el.innerHTML = pageHead(t('ven.nav.profile'), t('ven.pr.sub')) +
      '<div class="v-grid-detail"><div class="col" style="gap:16px">' +
      cardHtml(t('ven.pr.company'), '<form class="card-pad col" data-profile novalidate style="gap:14px">' +
        '<div class="grid g2">' + field('companyEn', t('ven.f.companyEn'), { value: d.companyEn, err: e.companyEn, dir: 'ltr' }) + field('companyAr', t('ven.f.companyAr'), { value: d.companyAr, err: e.companyAr, dir: 'rtl' }) + '</div>' +
        '<div class="grid g2">' + field('contactName', t('ven.f.contact'), { value: d.contactName, err: e.contactName }) + field('phone', t('phone'), { type: 'tel', value: d.phone, err: e.phone, dir: 'ltr' }) + '</div>' +
        '<div class="grid g2">' + field('city', t('city'), { type: 'select', options: cityOptions(d.city) }) + field('address', t('address'), { value: d.address, err: e.address }) + '</div>' +
        '<div class="field"><span class="label">' + esc(t('ven.f.cats')) + '</span>' + catChecks('categories', d.categories || []) + (e.categories ? '<div class="err">' + esc(t(e.categories)) + '</div>' : '') + '</div>' +
        '<div class="row" style="justify-content:flex-end"><button class="btn btn-primary" type="submit">' + esc(t('save')) + '</button></div></form>') +
      cardHtml(t('ven.pr.password'), '<form class="card-pad col" data-pw novalidate style="gap:14px"><div class="grid g3">' +
        field('current', t('ven.pr.current'), { type: 'password', err: pwErrs.current, attrs: ' autocomplete="current-password"' }) +
        field('next', t('ven.pr.new'), { type: 'password', err: pwErrs.next, attrs: ' autocomplete="new-password"' }) +
        field('confirm', t('ven.pr.confirm'), { type: 'password', err: pwErrs.confirm, attrs: ' autocomplete="new-password"' }) + '</div>' +
        '<div class="row" style="justify-content:flex-end"><button class="btn" type="submit">' + esc(t('ven.pr.update')) + '</button></div></form>') +
      '</div><div class="col" style="gap:16px">' +
      cardHtml(t('ven.pr.legal'), '<div class="card-pad">' + dl([[t('ven.pr.code'), v.code, 1], [t('status'), UI.vendorStatusBadge(v.status), 0, 1], [t('crNumber'), v.cr, 1], [t('vatNumber'), v.vat, 1], [t('ven.f.bank'), bankLabel(v.bank)], [t('iban'), v.iban, 1], [t('ven.pr.loginEmail'), user.email, 1]].concat(v.decidedAt ? [[t('ven.pr.since'), UI.date(v.decidedAt)]] : [])) +
        '<div class="notice mt-2">' + UI.icon('shield') + '<span>' + esc(t('ven.pr.legalNote')) + '</span></div></div>') +
      cardHtml(t('ven.pr.commission'), '<div class="card-pad"><div class="v-big">' + UI.num(v.commission) + '%</div><p class="small muted mt-1">' + esc(t('ven.pr.commissionNote')) + ' ' + esc(t('ven.pr.commissionSet')) + '</p>' +
        (v.agreedAt ? '<p class="xs muted mt-1">' + esc(t('ven.pr.agreedOn', { date: UI.date(v.agreedAt) })) + '</p>' : '') +
        '<a class="btn btn-sm mt-2" href="index.html#/info/vendor-terms" target="_blank" rel="noopener">' + UI.icon('file', 'ico-sm') + esc(t('ven.pr.agreement')) + '</a></div>') +
      cardHtml(t('ven.help.h'), '<form class="card-pad col" data-help novalidate style="gap:12px"><p class="small muted">' + esc(t('ven.help.p')) + '</p>' +
        field('hsubject', t('ven.help.subject'), { value: helpErrs.d && helpErrs.d.hsubject, err: helpErrs.hsubject }) + field('hmessage', t('ven.help.message'), { type: 'textarea', value: helpErrs.d && helpErrs.d.hmessage, err: helpErrs.hmessage }) +
        '<div class="row row-wrap" style="gap:8px"><button class="btn btn-primary" type="submit">' + esc(t('ven.help.send')) + '</button>' +
        '<a class="btn btn-ghost" href="index.html#/help" target="_blank" rel="noopener">' + UI.icon('info', 'ico-sm') + esc(t('ven.help.centre')) + '</a>' +
        '<a class="btn btn-ghost" href="' + esc(Support.whatsapp()) + '" target="_blank" rel="noopener">' + UI.icon('phone', 'ico-sm') + esc(t('ven.help.whatsapp')) + '</a></div>' +
        '<p class="xs muted">' + supportLine() + '</p></form>') +
      '</div></div>';
  }

  /* ---------- events (delegated, bound once) ---------- */
  function bindEvents() {
    document.addEventListener('click', function (e) {
      var b;
      if (e.target.closest('[data-custom]')) { var c = document.querySelector('.v-custom'); if (c) c.classList.toggle('hidden'); return; }
      if ((b = e.target.closest('[data-active]'))) {
        var p = myProduct(b.dataset.active); if (!p) return;
        p.active = !p.active; p.updatedAt = Date.now(); DB.save(); UI.toast(t(p.active ? 'ven.p.shown' : 'ven.p.hidden')); Router.refresh(); return;
      }
      if ((b = e.target.closest('[data-del]'))) {
        var dp = myProduct(b.dataset.del); if (!dp) return;
        if (hasSales(dp)) { UI.toast(t('ven.p.cantDelete'), 'error'); return; }
        UI.confirm(t('ven.p.deleteQ', { name: L(dp.name) }), { danger: true, ok: t('delete') }).then(function (ok) {
          if (!ok) return; var i = DB.products.indexOf(dp); if (i > -1) DB.products.splice(i, 1); DB.save(); UI.toast(t('ven.p.deleted')); Router.refresh();
        });
        return;
      }
      if ((b = e.target.closest('[data-accept]'))) {
        var ao = myOrder(b.dataset.accept); if (!ao || !Orders.acceptState(ao)) return;
        Orders.accept(ao.id); UI.toast(t('ven.acc.accepted', { id: ao.id })); Router.refresh(); return;
      }
      if ((b = e.target.closest('[data-reject]'))) {
        var ro = myOrder(b.dataset.reject); if (!ro || !Orders.acceptState(ro)) return;
        UI.promptText(t('ven.acc.rejectQ', { id: ro.id }), { label: t('ven.acc.reasonL'), placeholder: t('ven.acc.reasonPh'), required: true, danger: true, ok: t('rejectOrder') }).then(function (why) {
          if (!why || !Orders.acceptState(ro)) return;
          Orders.reject(ro.id, why); UI.toast(t('ven.acc.rejected', { id: ro.id })); Router.refresh();
        });
        return;
      }
      if ((b = e.target.closest('[data-ff]'))) {
        var fo = myOrder(b.dataset.ff); if (!fo) return;
        Orders.fastForward(fo.id); UI.toast(t(fo.status === 'cancelled' ? 'ven.ff.cancelled' : 'ven.ff.reminder')); Router.refresh(); return;
      }
      if ((b = e.target.closest('[data-ostatus]'))) {
        var id = b.dataset.id, to = b.dataset.ostatus, o = myOrder(id);
        if (!o || Orders.next(o, 'vendor').indexOf(to) < 0) return;
        var go = function () { Orders.setStatus(id, to, { by: 'vendor' }); DB.save(); UI.toast(t('ven.o.updated', { id: id, status: t('st.' + to) })); Router.refresh(); };
        if (to === 'shipped') UI.confirm(t('ven.o.shipQ', { id: id }), { ok: t('ven.o.do.shipped') }).then(function (ok) { if (ok) go(); }); else go();
        return;
      }
      if ((b = e.target.closest('[data-csv]'))) { if (b.dataset.csv === 'payouts') exportPayouts(b.dataset.tab || 'all'); else exportCSV(b.dataset.csv); return; }
      var pf = e.target.closest('[data-pform]');
      if (pf && draft) {
        if (e.target.closest('[data-addtier]')) { draft.data = collectForm(pf); draft.data.tiers.push({ min: '', price: '' }); Router.refresh(); var ins = document.querySelectorAll('[data-tmin]'); if (ins.length) ins[ins.length - 1].focus(); return; }
        if ((b = e.target.closest('[data-deltier]'))) { draft.data = collectForm(pf); draft.data.tiers.splice(+b.dataset.deltier, 1); Router.refresh(); return; }
        if ((b = e.target.closest('[data-tr]'))) {
          draft.data = collectForm(pf); var res = translatePair(draft.data, b.dataset.tr);
          if (res !== 'ar' && res !== 'en') { UI.toast(t(res), 'error'); return; }
          draft.data.tr[b.dataset.tr] = 1; Router.refresh(); UI.toast(t('ven.tr.done'));
          var tf = document.querySelector('[name="' + b.dataset.tr + '_' + res + '"]'); if (tf) tf.focus();
          return;
        }
        if (e.target.closest('[data-rmimg]')) { draft.data = collectForm(pf); draft.data.image = ''; Router.refresh(); return; }
      }
      var tr = e.target.closest('tr[data-href]');
      if (tr && !e.target.closest('a, button, input, select, label')) { location.hash = tr.dataset.href; }
    });

    document.addEventListener('submit', function (e) {
      var f = e.target;
      if (f.matches('[data-range]')) {
        e.preventDefault(); var r = UI.formData(f); if (!r.from || !r.to) return;
        if (r.to < r.from) { var x = r.from; r.from = r.to; r.to = x; }
        Router.go(Router.url(f.dataset.range, { period: 'custom', from: r.from, to: r.to })); return;
      }
      if (f.matches('[data-pform]')) {
        e.preventDefault();
        var p = draft && draft.key !== 'new' ? myProduct(draft.key) : null;
        draft.data = collectForm(f);
        /* only one language has to be typed by hand: fill any empty other language before checking */
        TR_PAIRS.forEach(function (k) { var r = translatePair(draft.data, k); if (r === 'ar' || r === 'en') draft.data.tr[k] = 1; });
        draft.errs = validateProduct(draft.data, p);
        if (Object.keys(draft.errs).length) { Router.refresh(); UI.toast(t('ven.err.fix'), 'error'); var bad = document.querySelector('.v-form .invalid, .v-form .err'); if (bad) { bad.scrollIntoView({ block: 'center' }); if (bad.focus) bad.focus(); } return; }
        saveProduct(draft.data, p); return;
      }
      if (f.matches('[data-profile]')) {
        e.preventDefault(); var d = UI.formData(f); d.categories = d.categories || [];
        profErrs = check([['companyEn', req(d.companyEn), 'required'], ['companyAr', req(d.companyAr), 'required'], ['contactName', req(d.contactName), 'required'], ['phone', Valid.phone(d.phone), 'ven.err.phone'], ['address', req(d.address), 'required'], ['categories', d.categories.length > 0, 'ven.err.cats']]);
        if (Object.keys(profErrs).length) { profDraft = d; Router.refresh(); UI.toast(t('ven.err.fix'), 'error'); return; }
        v.company = { en: d.companyEn, ar: d.companyAr }; v.contactName = d.contactName; v.phone = d.phone; v.address = d.address; v.city = d.city; v.categories = d.categories;
        user.name = d.contactName; user.phone = d.phone;
        profDraft = null; profErrs = {}; DB.save(); UI.toast(t('saved')); Router.refresh(); return;
      }
      if (f.matches('[data-help]')) {
        e.preventDefault(); var hd = UI.formData(f);
        helpErrs = check([['hsubject', req(hd.hsubject), 'required'], ['hmessage', req(hd.hmessage), 'required']]);
        if (Object.keys(helpErrs).length) { helpErrs.d = hd; Router.refresh(); return; }
        var tk = Support.open({ subject: hd.hsubject.trim(), message: hd.hmessage.trim(), name: L(v.company), contact: v.phone || user.email });
        helpErrs = {}; UI.toast(t('ven.help.sent', { id: tk.id })); Router.refresh(); return;
      }
      if (f.matches('[data-pw]')) {
        e.preventDefault(); var w = UI.formData(f);
        pwErrs = check([['current', w.current === user.password, 'ven.pr.wrong'], ['next', String(w.next).length >= 6, 'ven.pr.short'], ['confirm', w.confirm === w.next, 'ven.pr.match']]);
        if (Object.keys(pwErrs).length) { Router.refresh(); return; }
        user.password = w.next; pwErrs = {}; DB.save(); UI.toast(t('ven.pr.pwSaved')); Router.refresh();
      }
    });

    function onFormEdit(e) {
      var el = e.target;
      if (el.classList && el.classList.contains('invalid')) { el.classList.remove('invalid'); var er = el.closest('.field') && el.closest('.field').querySelector('.err'); if (er) er.remove(); }
      var pf = el.closest && el.closest('[data-pform]');
      if (pf && draft && !el.matches('[data-img]')) { draft.data = collectForm(pf); refreshFormBits(pf); }
    }
    document.addEventListener('input', function (e) {
      if (e.target.matches('[data-psearch]')) { prodQ = e.target.value; drawProductList(); return; }
      if (e.target.matches('[data-osearch]')) { orderQ = e.target.value; drawOrderList(); return; }
      onFormEdit(e);
    });
    document.addEventListener('change', function (e) {
      var el = e.target;
      if (el.matches('[data-stock]')) {
        var p = myProduct(el.dataset.stock), n = Number(el.value);
        if (!p) return;
        if (el.value === '' || !Number.isInteger(n) || n < 0) { el.value = Catalog.stockPacks(p); UI.toast(t('ven.pf.err.stock'), 'error'); return; }
        n = n * Catalog.packQty(p);
        if (n === p.stock) return;
        p.stock = n; p.updatedAt = Date.now(); DB.save(); UI.toast(t('ven.p.stockSaved')); Router.refresh(); return;
      }
      if (el.matches('[data-img]')) {
        var file = el.files && el.files[0], pf = el.closest('[data-pform]'); if (!file || !pf || !draft) return;
        UI.readImage(file).then(function (url) { draft.data = collectForm(pf); draft.data.image = url; Router.refresh(); }, function () { UI.toast(t('ven.err.fix'), 'error'); });
        return;
      }
      if (el.closest('[data-pform]')) onFormEdit(e);
    });
  }
  /* ---------- boot (last, so every var above is initialised) ---------- */
  if (!v || v.status !== 'approved') initStatus(); else startDashboard();
})();
