/* ==========================================================================
   Jumla — customer account (account.js)
   Routes: #/orders · #/orders/<id> · #/support · #/addresses · #/profile
   Customer-facing: the whole store is one seller (Jumla). Nothing on these
   screens may hint at who supplies an item — no vendor name, no source badge,
   no vendor/system actor or vendor note in the order history.
   ========================================================================== */
(function () {
  'use strict';

  I18n.add({
    en: {
      'acc.nav.orders': 'My orders', 'acc.nav.addresses': 'Addresses', 'acc.nav.profile': 'Profile & business',
      'acc.hello': 'Hello, {name}', 'acc.memberSince': 'Customer since {date}',
      'acc.orders.sub': 'Track shipments, download invoices and reorder in one tap.',
      'acc.tile.orders': 'Total orders', 'acc.tile.active': 'In progress', 'acc.tile.spent': 'Total spent', 'acc.tile.spentNote': 'Incl. VAT, excluding cancelled and returned orders',
      'acc.f.all': 'All', 'acc.f.active': 'In progress', 'acc.f.delivered': 'Delivered', 'acc.f.closed': 'Cancelled & returned',
      'acc.search': 'Search by order number or product',
      'acc.items': '{n} items · {p} packs · {u} pieces', 'acc.more': '+{n}',
      'acc.view': 'View details',
      'acc.empty.title': 'No orders yet', 'acc.empty.text': 'Browse wholesale clothing and place your first order.', 'acc.empty.cta': 'Start shopping',
      'acc.noMatch': 'No orders match your filters.', 'acc.clear': 'Clear filters',
      'acc.order': 'Order {id}', 'acc.placedOn': 'Placed on {date}', 'acc.backOrders': 'All orders',
      'acc.nf.title': 'Order not found', 'acc.nf.text': 'This order does not exist or is not linked to your account.',
      'acc.shipment': 'Shipment {x} of {n}', 'acc.shipmentNote': 'Your checkout was split into {n} shipments. Each one is delivered and invoiced separately.',
      'acc.tracking': 'Tracking', 'acc.trackNo': 'Tracking number', 'acc.copy': 'Copy', 'acc.copied': 'Tracking number copied', 'acc.copiedIban': 'IBAN copied',
      'acc.history': 'Order history', 'acc.upcoming': 'Upcoming', 'acc.closedOn': '{status} on {date}',
      'acc.delivery': 'Delivery', 'acc.address': 'Delivery address', 'acc.payment': 'Payment', 'acc.receipt': 'Invoice type',
      'acc.bankTitle': 'Complete your bank transfer', 'acc.bankText': 'Transfer {amount} to the account below and write your order number as the reference.',
      'acc.beneficiary': 'Beneficiary', 'acc.bank': 'Bank', 'acc.reference': 'Reference', 'acc.amount': 'Amount',
      'acc.itemsTitle': 'Items', 'acc.summary': 'Order summary', 'acc.coupon': 'Coupon {code}',
      'acc.invoice': 'Download / print invoice', 'acc.reorder': 'Order again',
      'acc.reorderDone': 'Packs added to your cart', 'acc.reorderSome': '{n} item(s) are no longer available and were skipped', 'acc.reorderNone': 'These items are no longer available',
      'acc.col.packs': 'Packs', 'acc.col.pcs': 'Pieces', 'acc.perPc': 'Price / piece',
      'acc.rt.title': 'Returns', 'acc.rt.btn': 'Request a return', 'acc.rt.until': 'You can request a return until {date}.', 'acc.rt.ended': 'The return period for this order has ended.',
      'acc.rt.reason': 'Reason', 'acc.rt.note': 'Tell us what happened', 'acc.rt.notePh': 'e.g. 2 packs arrived damaged', 'acc.rt.send': 'Send request', 'acc.rt.sent': 'Return request sent. We will reply within 2 working days.',
      'acc.rt.yourNote': 'Your note', 'acc.rt.reply': 'Reply from Jumla', 'acc.rt.waiting': 'Our team is reviewing your request.', 'acc.rt.on': 'Sent {date}', 'acc.rt.policy': 'Return policy',
      'acc.help.btn': 'Report a problem', 'acc.help.title': 'Report a problem with order {id}', 'acc.help.subject': 'Subject', 'acc.help.subjectPh': 'e.g. Missing pieces',
      'acc.help.message': 'Message', 'acc.help.messagePh': 'Describe the problem. Your order number is attached automatically.', 'acc.help.send': 'Send', 'acc.help.sent': 'Your request was sent to Jumla support',
      'acc.nav.support': 'Support', 'acc.sup.sub': 'Your requests to Jumla support and our replies.', 'acc.sup.new': 'New request', 'acc.sup.newTitle': 'Contact Jumla support',
      'acc.sup.empty': 'No support requests yet', 'acc.sup.emptyText': 'Open an order and choose "Report a problem", or send a new request.', 'acc.sup.helpLink': 'Help centre & FAQ',
      'acc.sup.reply': 'Reply from Jumla support', 'acc.sup.waiting': 'Waiting for a reply — we usually answer within one working day.', 'acc.sup.order': 'Order {id}',
      'acc.cancel': 'Cancel order', 'acc.cancelQ': 'Cancel order {id}?', 'acc.cancelReason': 'Reason (optional)', 'acc.cancelOk': 'Yes, cancel order', 'acc.cancelled': 'Order cancelled',
      'acc.addr.sub': 'Saved delivery addresses for faster checkout.', 'acc.addr.add': 'Add address', 'acc.addr.edit': 'Edit address',
      'acc.addr.label': 'Address label', 'acc.addr.labelPh': 'e.g. Main shop', 'acc.addr.recipient': 'Recipient name', 'acc.addr.district': 'District', 'acc.addr.street': 'Street',
      'acc.addr.building': 'Building no.', 'acc.addr.postal': 'Postal code', 'acc.addr.deleteQ': 'Delete this address?', 'acc.addr.empty': 'No saved addresses yet',
      'acc.addr.emptyText': 'Add an address to check out faster.', 'acc.addr.saved': 'Address saved', 'acc.addr.deleted': 'Address deleted', 'acc.addr.untitled': 'Address',
      'acc.prof.sub': 'Your contact details and the business details printed on your tax invoices.',
      'acc.prof.personal': 'Contact details', 'acc.prof.business': 'Business details for tax invoices', 'acc.prof.businessHint': 'Add your VAT number to receive full tax invoices instead of simplified ones.',
      'acc.prof.emailHint': 'Contact support to change your email.', 'acc.prof.vatHint': '15 digits', 'acc.prof.crHint': '10 digits',
      'acc.prof.vatErr': 'VAT number must be 15 digits', 'acc.prof.crErr': 'CR number must be 10 digits', 'acc.prof.saved': 'Profile saved',
      'acc.pw.title': 'Change password', 'acc.pw.current': 'Current password', 'acc.pw.new': 'New password', 'acc.pw.confirm': 'Confirm new password',
      'acc.pw.wrong': 'Current password is incorrect', 'acc.pw.short': 'Use at least 6 characters', 'acc.pw.mismatch': 'Passwords do not match', 'acc.pw.done': 'Password updated', 'acc.pw.btn': 'Update password'
    },
    ar: {
      'acc.nav.orders': 'طلباتي', 'acc.nav.addresses': 'العناوين', 'acc.nav.profile': 'الملف والمنشأة',
      'acc.hello': 'مرحباً، {name}', 'acc.memberSince': 'عميل منذ {date}',
      'acc.orders.sub': 'تتبّع شحناتك، وحمّل فواتيرك، وأعد الطلب بضغطة واحدة.',
      'acc.tile.orders': 'إجمالي الطلبات', 'acc.tile.active': 'قيد التنفيذ', 'acc.tile.spent': 'إجمالي المشتريات', 'acc.tile.spentNote': 'شامل الضريبة، دون الطلبات الملغاة والمرتجعة',
      'acc.f.all': 'الكل', 'acc.f.active': 'قيد التنفيذ', 'acc.f.delivered': 'تم التوصيل', 'acc.f.closed': 'ملغاة ومرتجعة',
      'acc.search': 'ابحث برقم الطلب أو اسم المنتج',
      'acc.items': 'الأصناف: {n} · العبوات: {p} · القطع: {u}', 'acc.more': '+{n}',
      'acc.view': 'عرض التفاصيل',
      'acc.empty.title': 'لا توجد طلبات بعد', 'acc.empty.text': 'تصفّح منتجات الجملة وابدأ طلبك الأول.', 'acc.empty.cta': 'ابدأ التسوق',
      'acc.noMatch': 'لا توجد طلبات مطابقة.', 'acc.clear': 'مسح التصفية',
      'acc.order': 'الطلب {id}', 'acc.placedOn': 'تاريخ الطلب {date}', 'acc.backOrders': 'كل الطلبات',
      'acc.nf.title': 'الطلب غير موجود', 'acc.nf.text': 'هذا الطلب غير موجود أو غير مرتبط بحسابك.',
      'acc.shipment': 'الشحنة {x} من {n}', 'acc.shipmentNote': 'تم تقسيم طلبك إلى {n} شحنات، تُسلَّم كل منها وتصدر لها فاتورة مستقلة.',
      'acc.tracking': 'تتبّع الطلب', 'acc.trackNo': 'رقم التتبع', 'acc.copy': 'نسخ', 'acc.copied': 'تم نسخ رقم التتبع', 'acc.copiedIban': 'تم نسخ الآيبان',
      'acc.history': 'سجل الطلب', 'acc.upcoming': 'لاحقاً', 'acc.closedOn': '{status} بتاريخ {date}',
      'acc.delivery': 'التوصيل', 'acc.address': 'عنوان التوصيل', 'acc.payment': 'الدفع', 'acc.receipt': 'نوع الفاتورة',
      'acc.bankTitle': 'أكمل التحويل البنكي', 'acc.bankText': 'حوّل مبلغ {amount} إلى الحساب أدناه واكتب رقم الطلب في خانة المرجع.',
      'acc.beneficiary': 'المستفيد', 'acc.bank': 'البنك', 'acc.reference': 'المرجع', 'acc.amount': 'المبلغ',
      'acc.itemsTitle': 'المنتجات', 'acc.summary': 'ملخص الطلب', 'acc.coupon': 'كوبون {code}',
      'acc.invoice': 'تحميل / طباعة الفاتورة', 'acc.reorder': 'اطلب مرة أخرى',
      'acc.reorderDone': 'تمت إضافة العبوات إلى السلة', 'acc.reorderSome': 'تم تخطي {n} من المنتجات لعدم توفرها', 'acc.reorderNone': 'هذه المنتجات لم تعد متوفرة',
      'acc.col.packs': 'العبوات', 'acc.col.pcs': 'القطع', 'acc.perPc': 'سعر القطعة',
      'acc.rt.title': 'الإرجاع', 'acc.rt.btn': 'طلب إرجاع', 'acc.rt.until': 'يمكنك طلب الإرجاع حتى {date}.', 'acc.rt.ended': 'انتهت مدة الإرجاع لهذا الطلب.',
      'acc.rt.reason': 'السبب', 'acc.rt.note': 'اشرح لنا ما حدث', 'acc.rt.notePh': 'مثال: وصلت عبوتان تالفتان', 'acc.rt.send': 'إرسال الطلب', 'acc.rt.sent': 'تم إرسال طلب الإرجاع، وسنرد عليك خلال يومي عمل.',
      'acc.rt.yourNote': 'ملاحظتك', 'acc.rt.reply': 'رد جملة', 'acc.rt.waiting': 'فريقنا يراجع طلبك.', 'acc.rt.on': 'أرسل في {date}', 'acc.rt.policy': 'سياسة الإرجاع',
      'acc.help.btn': 'الإبلاغ عن مشكلة', 'acc.help.title': 'الإبلاغ عن مشكلة في الطلب {id}', 'acc.help.subject': 'الموضوع', 'acc.help.subjectPh': 'مثال: قطع ناقصة',
      'acc.help.message': 'الرسالة', 'acc.help.messagePh': 'اشرح المشكلة، وسيُرفق رقم الطلب تلقائياً.', 'acc.help.send': 'إرسال', 'acc.help.sent': 'تم إرسال طلبك إلى دعم جملة',
      'acc.nav.support': 'الدعم', 'acc.sup.sub': 'طلباتك إلى دعم جملة وردودنا عليها.', 'acc.sup.new': 'طلب جديد', 'acc.sup.newTitle': 'تواصل مع دعم جملة',
      'acc.sup.empty': 'لا توجد طلبات دعم بعد', 'acc.sup.emptyText': 'افتح أي طلب واختر «الإبلاغ عن مشكلة»، أو أرسل طلباً جديداً.', 'acc.sup.helpLink': 'مركز المساعدة والأسئلة الشائعة',
      'acc.sup.reply': 'رد دعم جملة', 'acc.sup.waiting': 'بانتظار الرد — نرد عادةً خلال يوم عمل واحد.', 'acc.sup.order': 'الطلب {id}',
      'acc.cancel': 'إلغاء الطلب', 'acc.cancelQ': 'إلغاء الطلب {id}؟', 'acc.cancelReason': 'السبب (اختياري)', 'acc.cancelOk': 'نعم، ألغِ الطلب', 'acc.cancelled': 'تم إلغاء الطلب',
      'acc.addr.sub': 'عناوين محفوظة لإتمام الطلب بسرعة.', 'acc.addr.add': 'إضافة عنوان', 'acc.addr.edit': 'تعديل العنوان',
      'acc.addr.label': 'اسم العنوان', 'acc.addr.labelPh': 'مثال: المحل الرئيسي', 'acc.addr.recipient': 'اسم المستلم', 'acc.addr.district': 'الحي', 'acc.addr.street': 'الشارع',
      'acc.addr.building': 'رقم المبنى', 'acc.addr.postal': 'الرمز البريدي', 'acc.addr.deleteQ': 'هل تريد حذف هذا العنوان؟', 'acc.addr.empty': 'لا توجد عناوين محفوظة',
      'acc.addr.emptyText': 'أضف عنواناً لإتمام طلباتك بسرعة.', 'acc.addr.saved': 'تم حفظ العنوان', 'acc.addr.deleted': 'تم حذف العنوان', 'acc.addr.untitled': 'عنوان',
      'acc.prof.sub': 'بيانات التواصل وبيانات المنشأة التي تظهر في فواتيرك الضريبية.',
      'acc.prof.personal': 'بيانات التواصل', 'acc.prof.business': 'بيانات المنشأة للفواتير الضريبية', 'acc.prof.businessHint': 'أضف الرقم الضريبي لتصلك فواتير ضريبية كاملة بدلاً من المبسطة.',
      'acc.prof.emailHint': 'لتغيير البريد الإلكتروني تواصل مع الدعم.', 'acc.prof.vatHint': '١٥ رقماً', 'acc.prof.crHint': '١٠ أرقام',
      'acc.prof.vatErr': 'يجب أن يتكون الرقم الضريبي من ١٥ رقماً', 'acc.prof.crErr': 'يجب أن يتكون رقم السجل التجاري من ١٠ أرقام', 'acc.prof.saved': 'تم حفظ الملف',
      'acc.pw.title': 'تغيير كلمة المرور', 'acc.pw.current': 'كلمة المرور الحالية', 'acc.pw.new': 'كلمة المرور الجديدة', 'acc.pw.confirm': 'تأكيد كلمة المرور الجديدة',
      'acc.pw.wrong': 'كلمة المرور الحالية غير صحيحة', 'acc.pw.short': 'استخدم ٦ أحرف على الأقل', 'acc.pw.mismatch': 'كلمتا المرور غير متطابقتين', 'acc.pw.done': 'تم تحديث كلمة المرور', 'acc.pw.btn': 'تحديث كلمة المرور'
    }
  });

  var user = Auth.require('customer');
  if (!user) return;

  var esc = UI.esc;
  var ACTIVE = ['placed', 'confirmed', 'packed', 'shipped'];
  var FILTERS = {
    all: function () { return true; },
    active: function (o) { return ACTIVE.indexOf(o.status) > -1; },
    delivered: function (o) { return o.status === 'delivered'; },
    closed: function (o) { return o.status === 'cancelled' || o.status === 'returned'; }
  };

  function me() { return Auth.user() || user; }
  function myOrders() { return Orders.forCustomer(me().id).slice().sort(function (a, b) { return b.createdAt - a.createdAt; }); }
  function deliveryOf(o) { return DB.settings.delivery.filter(function (d) { return d.id === o.deliveryMethod; })[0] || null; }
  function paymentName(id) { var p = DB.settings.payments.filter(function (x) { return x.id === id; })[0]; return p ? L(p.name) : id; }
  function addressLines(a) {
    if (!a) return '';
    var l1 = [a.building, a.street].filter(Boolean).join(' '), l2 = [a.district, Catalog.city(a.city)].filter(Boolean).join(L({ en: ', ', ar: '، ' })) + (a.postal ? ' ' + a.postal : '');
    return [l1, l2].filter(Boolean).map(function (x) { return '<span dir="auto">' + esc(x) + '</span>'; }).join('<br>');
  }
  function lastEvent(o, status) { var e = o.timeline.filter(function (x) { return x.status === status; }); return e[e.length - 1] || null; }
  /* privacy: the buyer sees one seller. Steps done by a vendor, the system or the Jumla team all read "Jumla team";
     only the buyer's own and the courier's steps keep their actor. Notes are shown only when the buyer or the
     Jumla team wrote them for a normal step — never a vendor's note or the internal note of a rejected/expired cancellation. */
  function actorOf(ev) { return ev.by === 'customer' || ev.by === 'courier' ? ev.by : 'admin'; }
  function noteOf(ev) { return ev.note && !ev.reason && (ev.by === 'customer' || ev.by === 'admin') ? ev.note : ''; }
  /** cancelled because a vendor rejected it or did not answer in time: the buyer only gets the neutral message */
  function neutralCancel(o) { return o.status === 'cancelled' && (Orders.cancelReason(o) === 'rejected' || Orders.cancelReason(o) === 'expired'); }
  /* same text as UI.packLabel, with the sizes isolated left-to-right so "S-2, M-3" never flips in Arabic */
  function packHtml(it) { var k = it.pack; return k ? esc(t('packOf', { n: UI.num(k.qty) })) + (k.sizes ? ' · <span dir="ltr">' + esc(k.sizes) + '</span>' : '') : ''; }
  function itemsText(o) { return t('acc.items', { n: o.items.length, p: UI.num(Orders.packs(o)), u: UI.num(Orders.units(o)) }); }

  /* ------------------------------------------------------------------ */
  /* chrome: side nav                                                    */
  /* ------------------------------------------------------------------ */
  UI.storeChrome();
  var nav = document.getElementById('accNav');
  function drawNav(name) {
    var u = me();
    var items = [['orders', 'box', 'acc.nav.orders'], ['support', 'info', 'acc.nav.support'], ['addresses', 'pin', 'acc.nav.addresses'], ['profile', 'user', 'acc.nav.profile']];
    nav.innerHTML = '<div class="acc-who"><span class="avatar">' + esc(UI.initials(u.name)) + '</span><div class="grow"><div class="strong truncate">' + esc(u.name) + '</div><div class="xs muted truncate">' + esc(u.company || u.email) + '</div></div></div>' +
      '<nav class="acc-links">' + items.map(function (i) {
        return '<a class="acc-link' + (name === i[0] ? ' active' : '') + '" href="#/' + i[0] + '"' + (name === i[0] ? ' aria-current="page"' : '') + '>' + UI.icon(i[1]) + '<span>' + esc(t(i[2])) + '</span></a>';
      }).join('') +
      '<button type="button" class="acc-link acc-out" data-signout>' + UI.icon('logout') + '<span>' + esc(t('signOut')) + '</span></button></nav>';
  }
  nav.addEventListener('click', function (e) {
    if (e.target.closest('[data-signout]')) { Auth.logout(); location.href = 'index.html'; }
  });

  /* ------------------------------------------------------------------ */
  /* #/orders                                                            */
  /* ------------------------------------------------------------------ */
  function miniSteps(o) {
    if (!Orders.isValid(o)) {
      var ev = lastEvent(o, o.status);
      return '<div class="acc-closed xs muted">' + UI.icon('info', 'ico-sm') + esc(t('acc.closedOn', { status: t('st.' + o.status), date: UI.date(ev ? ev.at : o.createdAt) })) + '</div>' +
        (neutralCancel(o) ? '<div class="xs muted mt-1">' + esc(t('cancel.customer')) + '</div>' : '');
    }
    var idx = Orders.FLOW.indexOf(o.status);
    return '<div class="steps acc-steps" aria-label="' + esc(t('st.' + o.status)) + '">' + Orders.FLOW.map(function (s, i) {
      return '<div class="step' + (i <= idx ? ' done' : '') + '"><div class="bar"></div><div class="lbl truncate">' + esc(t('st.' + s)) + '</div></div>';
    }).join('') + '</div>';
  }

  function orderCard(o) {
    var thumbs = o.items.slice(0, 4).map(function (it) { return UI.itemThumb(it); }).join('');
    var more = o.items.length > 4 ? '<span class="thumb acc-more">' + esc(t('acc.more', { n: o.items.length - 4 })) + '</span>' : '';
    return '<article class="card acc-order">' +
      '<a class="acc-order-head" href="#/orders/' + encodeURIComponent(o.id) + '">' +
        '<div class="grow"><div class="row row-wrap" style="gap:8px"><span class="strong ltr">' + esc(o.id) + '</span>' + (o.returnReq ? '<span class="badge badge-gold">' + esc(t('rr.' + o.returnReq.status)) + '</span>' : '') + '</div>' +
        '<div class="xs muted mt-1">' + esc(t('acc.placedOn', { date: UI.date(o.createdAt) })) + '</div></div>' +
        '<div class="row row-wrap acc-badges">' + UI.statusBadge(o.status) + UI.payBadge(o.payment.status) + '</div>' +
      '</a>' +
      '<div class="acc-order-body">' +
        '<div class="row acc-thumbs">' + thumbs + more + '</div>' +
        '<div class="grow small muted">' + esc(itemsText(o)) + '</div>' +
        '<div class="acc-total"><div class="xs muted">' + esc(t('total')) + '</div><div class="strong num">' + esc(UI.money(o.total)) + '</div></div>' +
      '</div>' +
      '<div class="acc-order-foot">' + '<div class="grow">' + miniSteps(o) + '</div>' +
        '<a class="btn btn-sm" href="#/orders/' + encodeURIComponent(o.id) + '">' + esc(t('acc.view')) + UI.icon('chevronRight', 'ico-sm') + '</a></div>' +
      '</article>';
  }

  function notifBlock() {
    var all = Notify.list(me().id), unread = all.filter(function (n) { return !n.read; }).length;
    if (!all.length) return '';
    return '<section class="card acc-ntf"><div class="card-head"><h3 class="row" style="gap:8px">' + UI.icon('bell', 'ico-sm') + esc(t('ntf.title')) +
      (unread ? ' <span class="badge badge-warn">' + UI.num(unread) + '</span>' : '') + '</h3><span class="xs muted">' + esc(t('ntf.channels')) + '</span></div>' +
      '<ul class="acc-ntf-list">' + all.slice(0, 5).map(function (n) {
        var mine = n.orderId && Orders.byId(n.orderId) && Orders.byId(n.orderId).customerId === me().id;
        var txt = '<span class="grow">' + esc(Notify.text(n)) + '</span><span class="xs muted nowrap">' + esc(UI.dateShort(n.at)) + '</span>';
        return '<li class="' + (n.read ? '' : 'unread') + '">' + (mine ? '<a class="acc-ntf-row" href="#/orders/' + encodeURIComponent(n.orderId) + '">' + txt + '</a>' : '<div class="acc-ntf-row">' + txt + '</div>') + '</li>';
      }).join('') + '</ul></section>';
  }

  function viewOrders(el, args, query) {
    if (args[0]) return viewOrder(el, args[0]);
    var all = myOrders(), f = FILTERS[query.f] ? query.f : 'all', q = query.q || '';
    var valid = all.filter(Orders.isValid);
    var spent = valid.reduce(function (a, o) { return a + o.total; }, 0);
    var active = all.filter(FILTERS.active).length;
    var u = me();

    el.innerHTML =
      '<div class="page-head"><div><h1>' + esc(t('acc.hello', { name: u.name.split(' ')[0] })) + '</h1><p>' + esc(t('acc.orders.sub')) + '</p></div></div>' +
      '<div class="grid g3 acc-tiles">' +
        '<div class="card stat"><div class="k">' + UI.icon('box', 'ico-sm') + esc(t('acc.tile.orders')) + '</div><div class="v">' + UI.num(all.length) + '</div></div>' +
        '<div class="card stat"><div class="k">' + UI.icon('truck', 'ico-sm') + esc(t('acc.tile.active')) + '</div><div class="v">' + UI.num(active) + '</div></div>' +
        '<div class="card stat"><div class="k">' + UI.icon('wallet', 'ico-sm') + esc(t('acc.tile.spent')) + '</div><div class="v">' + esc(UI.money(spent, { dec: 0 })) + '</div><div class="d">' + esc(t('acc.tile.spentNote')) + '</div></div>' +
      '</div>' +
      (all.length ? '<div class="acc-filters">' +
        '<div class="row acc-chips" role="tablist">' + Object.keys(FILTERS).map(function (k) {
          var n = all.filter(FILTERS[k]).length;
          return '<button type="button" class="chip' + (k === f ? ' active' : '') + '" data-f="' + k + '" role="tab" aria-selected="' + (k === f) + '">' + esc(t('acc.f.' + k)) + ' <span class="acc-chip-n">' + n + '</span></button>';
        }).join('') + '</div>' +
        '<label class="search acc-search">' + UI.icon('search') + '<input class="input" type="search" data-q placeholder="' + esc(t('acc.search')) + '" value="' + esc(q) + '" aria-label="' + esc(t('acc.search')) + '"></label>' +
      '</div>' : '') +
      notifBlock() +
      '<div id="accList" class="col acc-list"></div>';
    /* the list has now been seen: mark the buyer's notifications read (the highlight stays for this view) */
    if (Notify.unread(u.id)) Notify.markRead(u.id);

    var list = el.querySelector('#accList');
    function drawList() {
      if (!all.length) {
        list.innerHTML = '<div class="card">' + UI.empty(t('acc.empty.title'), t('acc.empty.text'), 'box').replace('</div>', '<div class="mt-2"><a class="btn btn-primary" href="index.html#/shop">' + esc(t('acc.empty.cta')) + '</a></div></div>') + '</div>';
        return;
      }
      var needle = q.trim().toLowerCase();
      var rows = all.filter(FILTERS[f]).filter(function (o) {
        if (!needle) return true;
        if (o.id.toLowerCase().indexOf(needle) > -1 || String(o.invoiceNo).toLowerCase().indexOf(needle) > -1) return true;
        return o.items.some(function (it) { return (it.name.en + ' ' + it.name.ar + ' ' + it.sku).toLowerCase().indexOf(needle) > -1; });
      });
      list.innerHTML = rows.length ? rows.map(orderCard).join('') :
        '<div class="card"><div class="empty">' + UI.icon('search') + '<h3>' + esc(t('acc.noMatch')) + '</h3><button type="button" class="btn btn-sm mt-2" data-clear>' + esc(t('acc.clear')) + '</button></div></div>';
    }
    drawList();

    el.addEventListener('click', function (e) {
      var c = e.target.closest('[data-f]');
      if (c) { f = c.dataset.f; syncUrl(); el.querySelectorAll('[data-f]').forEach(function (b) { var on = b.dataset.f === f; b.classList.toggle('active', on); b.setAttribute('aria-selected', on); }); drawList(); return; }
      if (e.target.closest('[data-clear]')) { f = 'all'; q = ''; var inp = el.querySelector('[data-q]'); if (inp) inp.value = ''; syncUrl(); el.querySelectorAll('[data-f]').forEach(function (b) { b.classList.toggle('active', b.dataset.f === 'all'); }); drawList(); }
    });
    var inp = el.querySelector('[data-q]');
    if (inp) inp.addEventListener('input', function () { q = inp.value; syncUrl(); drawList(); });
    function syncUrl() { history.replaceState(null, '', Router.url('orders', { f: f === 'all' ? '' : f, q: q.trim() })); }
  }

  /* ------------------------------------------------------------------ */
  /* #/orders/<id>                                                       */
  /* ------------------------------------------------------------------ */
  function notFound(el) {
    el.innerHTML = '<div class="card">' + UI.empty(t('acc.nf.title'), t('acc.nf.text'), 'search').replace('</div>', '<div class="mt-2"><a class="btn" href="#/orders">' + UI.icon('arrowLeft', 'ico-sm') + esc(t('acc.backOrders')) + '</a></div></div>') + '</div>';
  }

  function trackingBlock(o) {
    var valid = Orders.isValid(o), idx = Orders.FLOW.indexOf(o.status);
    var bar = valid ? '<div class="acc-progress" role="list">' + Orders.FLOW.map(function (s, i) {
      var ev = lastEvent(o, s), done = i <= idx;
      return '<div class="acc-pstep' + (done ? ' done' : '') + (i === idx ? ' current' : '') + '" role="listitem"><span class="dot">' + (done ? UI.icon('check', 'ico-sm') : '') + '</span>' +
        '<span class="lbl">' + esc(t('st.' + s)) + '</span><span class="when">' + (ev && done ? esc(UI.dateShort(ev.at)) : '') + '</span></div>';
    }).join('') + '</div>' : '<div class="notice ' + (o.status === 'cancelled' ? 'danger' : 'warn') + '">' + UI.icon('info') + '<span>' + esc(t('acc.closedOn', { status: t('st.' + o.status), date: UI.dateTime((lastEvent(o, o.status) || {}).at || o.createdAt) })) +
      (neutralCancel(o) ? '<br>' + esc(t('cancel.customer')) : '') + '</span></div>';

    var events = o.timeline.slice().sort(function (a, b) { return a.at - b.at; });
    var items = events.map(function (ev, i) {
      var last = i === events.length - 1;
      return '<li class="done' + (last ? ' current' : '') + '"><div class="t">' + esc(t('st.' + ev.status)) + '</div>' +
        '<div class="s">' + esc(UI.dateTime(ev.at)) + ' · ' + esc(t('by.' + actorOf(ev))) + '</div>' +
        (noteOf(ev) ? '<div class="small acc-note">' + esc(noteOf(ev)) + '</div>' : '') + '</li>';
    });
    if (valid) Orders.FLOW.slice(idx + 1).forEach(function (s) { items.push('<li class="acc-future"><div class="t">' + esc(t('st.' + s)) + '</div><div class="s">' + esc(t('acc.upcoming')) + '</div></li>'); });

    var shipped = o.tracking && (idx >= 3 || o.status === 'returned');
    return '<section class="card"><div class="card-head"><h3>' + esc(t('acc.tracking')) + '</h3>' + UI.statusBadge(o.status) + '</div><div class="card-pad">' + bar +
      (shipped ? '<div class="acc-track"><div><div class="xs muted">' + esc(t('acc.trackNo')) + '</div><div class="strong ltr num">' + esc(o.tracking) + '</div></div>' +
        '<button type="button" class="btn btn-sm" data-copy="' + esc(o.tracking) + '">' + UI.icon('copy', 'ico-sm') + esc(t('acc.copy')) + '</button></div>' : '') +
      '<h4 class="mt-3 mb-2">' + esc(t('acc.history')) + '</h4><ol class="timeline">' + items.join('') + '</ol></div></section>';
  }

  function itemsBlock(o) {
    var rows = o.items.map(function (it) {
      var p = Catalog.byId(it.productId), live = p && Catalog.isLive(p);
      var name = live ? '<a class="strong" href="index.html#/product/' + encodeURIComponent(it.productId) + '">' + esc(L(it.name)) + '</a>' : '<span class="strong">' + esc(L(it.name)) + '</span>';
      return '<tr><td><div class="row">' + UI.itemThumb(it) + '<div style="min-width:0">' + name +
        '<div class="xs muted acc-pack">' + packHtml(it) + '</div><div class="xs muted"><span class="ltr">' + esc(it.sku) + '</span></div></div></div></td>' +
        '<td class="end num acc-qty"><div class="acc-packs">' + esc(t('packsN', { n: UI.num(it.packs) })) + '</div><div class="acc-pcs xs">' + UI.num(it.qty) + ' ' + esc(t('pcs')) + '</div></td>' +
        '<td class="end num nowrap acc-unit">' + esc(UI.money(it.unitPrice)) + '</td><td class="end num nowrap strong">' + esc(UI.money(it.lineTotal)) + '</td></tr>';
    }).join('');
    return '<section class="card"><div class="card-head"><h3>' + esc(t('acc.itemsTitle')) + '</h3><span class="small muted">' + esc(itemsText(o)) + '</span></div>' +
      '<div class="table-wrap"><table class="table acc-items"><thead><tr><th>' + esc(t('product')) + '</th><th class="end">' + esc(t('acc.col.packs')) + ' / ' + esc(t('acc.col.pcs')) + '</th><th class="end">' + esc(t('acc.perPc')) + '</th><th class="end">' + esc(t('total')) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div></section>';
  }

  function summaryBlock(o) {
    function line(label, val, cls) { return '<div class="acc-sum-row ' + (cls || '') + '"><span>' + label + '</span><span class="num">' + val + '</span></div>'; }
    return '<section class="card card-pad"><h3 class="mb-2">' + esc(t('acc.summary')) + '</h3>' +
      line(esc(t('subtotal')) + ' <span class="xs muted">' + esc(t('exVat')) + '</span>', esc(UI.money(o.subtotal))) +
      (o.discount ? line(esc(t('discount')) + (o.coupon ? ' <span class="badge badge-gold ltr">' + esc(o.coupon) + '</span>' : ''), '−' + esc(UI.money(o.discount)), 'acc-disc') : '') +
      line(esc(t('shipping')), o.shipping ? esc(UI.money(o.shipping)) : esc(t('free'))) +
      line(esc(t('vat', { pct: Math.round(o.vatRate * 100) })), esc(UI.money(o.vat))) +
      line(esc(t('grandTotal')), esc(UI.money(o.total)), 'acc-grand') + '</section>';
  }

  /* returns: request on a delivered order inside the window; afterwards the request status and Jumla's reply */
  function returnBlock(o) {
    var rr = o.returnReq, policy = '<a class="small" href="index.html#/info/returns">' + UI.icon('file', 'ico-sm') + ' ' + esc(t('acc.rt.policy')) + '</a>';
    if (!rr && o.status !== 'delivered') return '';
    var body;
    if (rr) {
      var cls = rr.status === 'approved' ? 'badge-ok' : rr.status === 'rejected' ? 'badge-danger' : 'badge-warn';
      body = '<div class="row row-wrap" style="gap:8px"><span class="badge ' + cls + '">' + esc(t('rr.' + rr.status)) + '</span><span class="xs muted">' + esc(t('acc.rt.on', { date: UI.dateTime(rr.at) })) + '</span></div>' +
        '<dl class="acc-dl mt-2"><dt>' + esc(t('acc.rt.reason')) + '</dt><dd>' + esc(t('rreason.' + rr.reason)) + '</dd>' +
        (rr.note ? '<dt>' + esc(t('acc.rt.yourNote')) + '</dt><dd><span dir="auto">' + esc(rr.note) + '</span></dd>' : '') + '</dl>' +
        (rr.status === 'requested' ? '<p class="small muted mt-2">' + esc(t('acc.rt.waiting')) + '</p>' :
          (rr.reply ? '<div class="acc-reply mt-2"><div class="xs muted">' + esc(t('acc.rt.reply')) + (rr.decidedAt ? ' · ' + esc(UI.dateTime(rr.decidedAt)) : '') + '</div><div class="small" dir="auto">' + esc(rr.reply) + '</div></div>' : ''));
    } else if (Orders.canReturn(o)) {
      var until = Orders.deliveredAt(o) + (DB.settings.returnDays || 7) * 86400000;
      body = '<p class="small">' + esc(t('acc.rt.until', { date: UI.date(until) })) + '</p><button type="button" class="btn btn-sm mt-2" data-return>' + UI.icon('refresh', 'ico-sm') + esc(t('acc.rt.btn')) + '</button>';
    } else body = '<p class="small muted">' + esc(t('acc.rt.ended')) + '</p>';
    return '<section class="card card-pad acc-return"><div class="row between mb-2"><h3>' + esc(t('acc.rt.title')) + '</h3>' + policy + '</div>' + body + '</section>';
  }

  function requestReturn(o) {
    var opts = Orders.RETURN_REASONS.map(function (r) { return '<option value="' + r + '">' + esc(t('rreason.' + r)) + '</option>'; }).join('');
    UI.modal({
      title: t('acc.rt.btn') + ' · ' + o.id, size: 'sm',
      body: '<form class="col" style="gap:12px" data-form novalidate><div class="field"><label for="rt_reason">' + esc(t('acc.rt.reason')) + '</label><select class="select" id="rt_reason" name="reason">' + opts + '</select></div>' +
        '<div class="field"><label for="rt_note">' + esc(t('acc.rt.note')) + '</label><textarea class="textarea" id="rt_note" name="note" rows="3" dir="auto" placeholder="' + esc(t('acc.rt.notePh')) + '"></textarea></div>' +
        '<a class="small" href="index.html#/info/returns" target="_blank" rel="noopener">' + esc(t('acc.rt.policy')) + '</a></form>',
      actions: [{ label: t('cancel'), kind: 'ghost' }, { label: t('acc.rt.send'), kind: 'primary', onClick: function (close, m) {
        var d = UI.formData(m.querySelector('[data-form]'));
        var res = Orders.requestReturn(o.id, d.reason, d.note);
        close(); if (res) UI.toast(t('acc.rt.sent')); Router.refresh();
      } }]
    });
  }

  /* help: every request goes to the platform's support team, with the order number attached */
  function reportProblem(orderId) {
    UI.modal({
      title: orderId ? t('acc.help.title', { id: orderId }) : t('acc.sup.newTitle'),
      body: '<form class="col" style="gap:12px" data-form novalidate>' +
        '<div class="field"><label for="hp_subject">' + esc(t('acc.help.subject')) + '</label><input class="input" id="hp_subject" name="subject" required dir="auto" placeholder="' + esc(t('acc.help.subjectPh')) + '"></div>' +
        '<div class="field"><label for="hp_message">' + esc(t('acc.help.message')) + '</label><textarea class="textarea" id="hp_message" name="message" rows="4" required dir="auto" placeholder="' + esc(t('acc.help.messagePh')) + '"></textarea></div>' +
        '<a class="small" href="index.html#/help" target="_blank" rel="noopener">' + UI.icon('info', 'ico-sm') + ' ' + esc(t('acc.sup.helpLink')) + '</a></form>',
      actions: [{ label: t('cancel'), kind: 'ghost' }, { label: t('acc.help.send'), kind: 'primary', onClick: function (close, m) {
        var form = m.querySelector('[data-form]'); if (!UI.validate(form)) return;
        var d = UI.formData(form);
        Support.open({ subject: d.subject, message: d.message, orderId: orderId || '' });
        close(); UI.toast(t('acc.help.sent'));
        if (!orderId) Router.refresh();
      } }]
    });
  }

  function sideBlocks(o) {
    var d = deliveryOf(o), co = DB.settings.company;
    var bank = o.payment.method === 'bank' && o.payment.status === 'pending' ?
      '<div class="acc-bank mt-2"><div class="strong small mb-1">' + UI.icon('building', 'ico-sm') + ' ' + esc(t('acc.bankTitle')) + '</div><p class="small muted mb-2">' + esc(t('acc.bankText', { amount: UI.money(o.total) })) + '</p>' +
      '<dl class="acc-dl">' +
        '<dt>' + esc(t('acc.beneficiary')) + '</dt><dd>' + esc(L(co.name)) + '</dd>' +
        '<dt>' + esc(t('acc.bank')) + '</dt><dd>' + esc(L(co.bank)) + '</dd>' +
        '<dt>' + esc(t('iban')) + '</dt><dd><span class="ltr num strong">' + esc(co.iban) + '</span> <button type="button" class="btn btn-ghost btn-icon btn-sm" data-copy="' + esc(co.iban.replace(/\s/g, '')) + '" data-copy-msg="1" aria-label="' + esc(t('acc.copy')) + '">' + UI.icon('copy', 'ico-sm') + '</button></dd>' +
        '<dt>' + esc(t('acc.amount')) + '</dt><dd class="strong num">' + esc(UI.money(o.total)) + '</dd>' +
        '<dt>' + esc(t('acc.reference')) + '</dt><dd class="ltr strong">' + esc(o.id) + '</dd>' +
      '</dl></div>' : '';
    return '<section class="card card-pad acc-info">' +
      '<div class="acc-info-sec"><div class="xs muted">' + esc(t('acc.delivery')) + '</div><div class="strong">' + esc(d ? L(d.name) : o.deliveryMethod) + '</div>' + (d ? '<div class="small muted">' + esc(L(d.eta)) + '</div>' : '') + '</div>' +
      '<div class="acc-info-sec"><div class="xs muted">' + esc(t('acc.address')) + '</div><div class="strong">' + esc(o.address && o.address.name || '') + '</div><div class="small">' + addressLines(o.address) + '</div>' + (o.address && o.address.phone ? '<div class="small muted ltr">' + esc(o.address.phone) + '</div>' : '') + '</div>' +
      '<div class="acc-info-sec"><div class="xs muted">' + esc(t('acc.payment')) + '</div><div class="row row-wrap" style="gap:8px"><span class="strong">' + esc(paymentName(o.payment.method)) + '</span>' + UI.payBadge(o.payment.status) + '</div>' + bank + '</div>' +
      '<div class="acc-info-sec"><div class="xs muted">' + esc(t('acc.receipt')) + '</div><div class="strong">' + esc(t('rc.' + o.receiptType)) + '</div>' +
        (o.receiptType === 'zatca' && o.buyer && (o.buyer.company || o.buyer.vat) ? '<div class="small muted">' + esc(o.buyer.company || o.buyer.name) + (o.buyer.vat ? ' · <span class="ltr">' + esc(t('vatNumber')) + ' ' + esc(o.buyer.vat) + '</span>' : '') + '</div>' : '') + '</div>' +
      '</section>';
  }

  function viewOrder(el, id) {
    var o = Orders.byId(id);
    if (!o || o.customerId !== me().id) return notFound(el);
    var siblings = DB.orders.filter(function (x) { return x.groupId === o.groupId && x.customerId === o.customerId; }).sort(function (a, b) { return a.id < b.id ? -1 : 1; });
    var canCancel = Orders.next(o, 'customer').indexOf('cancelled') > -1;

    var group = siblings.length > 1 ? '<div class="notice acc-group">' + UI.icon('layers') + '<div class="grow"><div class="strong">' + esc(t('acc.shipment', { x: siblings.indexOf(o) + 1, n: siblings.length })) + '</div>' +
      '<div>' + esc(t('acc.shipmentNote', { n: siblings.length })) + '</div><div class="row row-wrap mt-1" style="gap:6px">' + siblings.map(function (s, i) {
        return s.id === o.id ? '<span class="chip active ltr">' + (i + 1) + ' · ' + esc(s.id) + '</span>' : '<a class="chip ltr" href="#/orders/' + encodeURIComponent(s.id) + '">' + (i + 1) + ' · ' + esc(s.id) + '</a>';
      }).join('') + '</div></div></div>' : '';

    el.innerHTML =
      '<a class="acc-back small muted" href="#/orders">' + UI.icon('arrowLeft', 'ico-sm') + esc(t('acc.backOrders')) + '</a>' +
      '<div class="page-head acc-ohead"><div><div class="row row-wrap" style="gap:10px"><h1>' + esc(t('acc.order', { id: '' })).trim() + ' <span class="ltr">' + esc(o.id) + '</span></h1>' + UI.statusBadge(o.status) + '</div>' +
        '<p>' + esc(t('acc.placedOn', { date: UI.dateTime(o.createdAt) })) + '</p></div>' +
        '<div class="row row-wrap acc-actions">' +
          (canCancel ? '<button type="button" class="btn btn-danger" data-cancel>' + UI.icon('x', 'ico-sm') + esc(t('acc.cancel')) + '</button>' : '') +
          '<button type="button" class="btn" data-reorder>' + UI.icon('refresh', 'ico-sm') + esc(t('acc.reorder')) + '</button>' +
          '<button type="button" class="btn" data-help>' + UI.icon('alert', 'ico-sm') + esc(t('acc.help.btn')) + '</button>' +
          '<a class="btn btn-primary" href="invoice.html?order=' + encodeURIComponent(o.id) + '" target="_blank" rel="noopener">' + UI.icon('receipt', 'ico-sm') + esc(t('acc.invoice')) + '</a>' +
        '</div></div>' +
      group +
      '<div class="acc-detail">' +
        '<div class="col acc-detail-main" style="gap:16px">' + trackingBlock(o) + itemsBlock(o) + returnBlock(o) + '</div>' +
        '<div class="col acc-detail-side" style="gap:16px">' + summaryBlock(o) + sideBlocks(o) + '</div>' +
      '</div>';

    el.addEventListener('click', function (e) {
      var c = e.target.closest('[data-copy]');
      if (c) { copyText(c.dataset.copy).then(function () { UI.toast(c.dataset.copyMsg ? t('acc.copiedIban') : t('acc.copied')); }); return; }
      if (e.target.closest('[data-reorder]')) return reorder(o);
      if (e.target.closest('[data-cancel]')) return cancel(o);
      if (e.target.closest('[data-return]')) return requestReturn(o);
      if (e.target.closest('[data-help]')) return reportProblem(o.id);
    });
  }

  function copyText(s) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(s).catch(fallback);
    return Promise.resolve(fallback());
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = s; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) { /* ignore */ } ta.remove();
    }
  }

  function reorder(o) {
    var added = 0, skipped = 0;
    o.items.forEach(function (it) {
      var p = Catalog.byId(it.productId);
      var packs = it.packs || (p ? Math.round(it.qty / Catalog.packQty(p)) : 0);
      if (p && Catalog.isLive(p) && packs > 0) { Cart.add(p.id, packs); added++; }
      else skipped++;
    });
    if (!added) { UI.toast(t('acc.reorderNone'), 'error'); return; }
    UI.toast(skipped ? t('acc.reorderSome', { n: skipped }) : t('acc.reorderDone'), skipped ? 'error' : undefined);
    setTimeout(function () { location.href = 'index.html#/cart'; }, skipped ? 1400 : 500);
  }

  function cancel(o) {
    UI.promptText(t('acc.cancelQ', { id: o.id }), { label: t('acc.cancelReason'), ok: t('acc.cancelOk'), danger: true }).then(function (reason) {
      if (reason === null) return;
      var cur = Orders.byId(o.id);
      if (!cur || Orders.next(cur, 'customer').indexOf('cancelled') < 0) { Router.refresh(); return; }
      Orders.setStatus(o.id, 'cancelled', { by: 'customer', note: reason });
      UI.toast(t('acc.cancelled'));
      Router.refresh();
    });
  }

  /* ------------------------------------------------------------------ */
  /* #/support                                                           */
  /* ------------------------------------------------------------------ */
  function viewSupport(el) {
    var list = Support.mine();
    el.innerHTML = '<div class="page-head"><div><h1>' + esc(t('acc.nav.support')) + '</h1><p>' + esc(t('acc.sup.sub')) + '</p></div>' +
      '<div class="row row-wrap" style="gap:8px"><a class="btn" href="index.html#/help">' + UI.icon('info', 'ico-sm') + esc(t('acc.sup.helpLink')) + '</a>' +
      '<button type="button" class="btn btn-primary" data-new>' + UI.icon('plus', 'ico-sm') + esc(t('acc.sup.new')) + '</button></div></div>' +
      (list.length ? '<div class="col" style="gap:12px">' + list.map(function (tk) {
        var mine = tk.orderId && Orders.byId(tk.orderId) && Orders.byId(tk.orderId).customerId === me().id;
        return '<article class="card card-pad acc-ticket"><div class="row between row-wrap" style="gap:8px"><div class="row row-wrap" style="gap:8px"><span class="strong ltr">' + esc(tk.id) + '</span>' +
          '<span class="badge ' + (tk.status === 'open' ? 'badge-warn' : 'badge-ok') + '">' + esc(t('tk.' + tk.status)) + '</span>' +
          (tk.orderId ? (mine ? '<a class="chip ltr" href="#/orders/' + encodeURIComponent(tk.orderId) + '">' + esc(tk.orderId) + '</a>' : '<span class="chip ltr">' + esc(tk.orderId) + '</span>') : '') + '</div>' +
          '<span class="xs muted">' + esc(UI.dateTime(tk.at)) + '</span></div>' +
          '<h3 class="mt-2" dir="auto">' + esc(tk.subject) + '</h3><p class="small mt-1" dir="auto">' + esc(tk.message) + '</p>' +
          (tk.reply ? '<div class="acc-reply mt-2"><div class="xs muted">' + esc(t('acc.sup.reply')) + (tk.repliedAt ? ' · ' + esc(UI.dateTime(tk.repliedAt)) : '') + '</div><div class="small" dir="auto">' + esc(tk.reply) + '</div></div>'
            : '<p class="xs muted mt-2">' + esc(t('acc.sup.waiting')) + '</p>') + '</article>';
      }).join('') + '</div>' :
      '<div class="card"><div class="empty">' + UI.icon('info') + '<h3>' + esc(t('acc.sup.empty')) + '</h3><p>' + esc(t('acc.sup.emptyText')) + '</p></div></div>');
    el.addEventListener('click', function (e) { if (e.target.closest('[data-new]')) reportProblem(''); });
  }

  /* ------------------------------------------------------------------ */
  /* #/addresses                                                         */
  /* ------------------------------------------------------------------ */
  function viewAddresses(el) {
    var u = me(); u.addresses = u.addresses || [];
    el.innerHTML = '<div class="page-head"><div><h1>' + esc(t('acc.nav.addresses')) + '</h1><p>' + esc(t('acc.addr.sub')) + '</p></div>' +
      '<button type="button" class="btn btn-primary" data-add>' + UI.icon('plus', 'ico-sm') + esc(t('acc.addr.add')) + '</button></div>' +
      (u.addresses.length ? '<div class="grid g2">' + u.addresses.map(function (a) {
        return '<article class="card card-pad acc-addr"><div class="row between"><div class="row" style="gap:8px">' + UI.icon('pin') + '<h3>' + esc(a.label || t('acc.addr.untitled')) + '</h3></div>' +
          '<div class="row" style="gap:4px"><button type="button" class="btn btn-ghost btn-icon btn-sm" data-edit="' + esc(a.id) + '" aria-label="' + esc(t('edit')) + '">' + UI.icon('edit', 'ico-sm') + '</button>' +
          '<button type="button" class="btn btn-ghost btn-icon btn-sm btn-danger" data-del="' + esc(a.id) + '" aria-label="' + esc(t('delete')) + '">' + UI.icon('trash', 'ico-sm') + '</button></div></div>' +
          '<div class="mt-2 strong">' + esc(a.name) + '</div><div class="small">' + addressLines(a) + '</div><div class="small muted ltr mt-1">' + esc(a.phone) + '</div></article>';
      }).join('') + '</div>' :
      '<div class="card"><div class="empty">' + UI.icon('pin') + '<h3>' + esc(t('acc.addr.empty')) + '</h3><p>' + esc(t('acc.addr.emptyText')) + '</p><button type="button" class="btn btn-primary mt-2" data-add>' + UI.icon('plus', 'ico-sm') + esc(t('acc.addr.add')) + '</button></div></div>');

    el.addEventListener('click', function (e) {
      if (e.target.closest('[data-add]')) return editAddress(null);
      var ed = e.target.closest('[data-edit]'); if (ed) return editAddress(ed.dataset.edit);
      var del = e.target.closest('[data-del]');
      if (del) UI.confirm(t('acc.addr.deleteQ'), { danger: true, ok: t('delete') }).then(function (ok) {
        if (!ok) return; var uu = me(); uu.addresses = uu.addresses.filter(function (a) { return a.id !== del.dataset.del; }); DB.save(); UI.toast(t('acc.addr.deleted')); Router.refresh();
      });
    });
  }

  function editAddress(id) {
    var u = me(), a = (u.addresses || []).filter(function (x) { return x.id === id; })[0] || { label: '', name: u.name, phone: u.phone || '', city: 'riyadh', district: '', street: '', building: '', postal: '' };
    function f(name, label, opts) {
      opts = opts || {};
      return '<div class="field' + (opts.wide ? ' acc-wide' : '') + '"><label for="af_' + name + '">' + esc(label) + (opts.req ? '' : ' <span class="muted xs">(' + esc(t('optional')) + ')</span>') + '</label>' +
        '<input class="input" id="af_' + name + '" name="' + name + '" value="' + esc(a[name] || '') + '"' + (opts.req ? ' required' : '') + (opts.ph ? ' placeholder="' + esc(opts.ph) + '"' : '') + (opts.ltr ? ' dir="ltr"' : '') + (opts.type ? ' type="' + opts.type + '"' : '') + (opts.im ? ' inputmode="' + opts.im + '"' : '') + '></div>';
    }
    var cities = DB.cities.map(function (c) { return '<option value="' + esc(c.id) + '"' + (c.id === a.city ? ' selected' : '') + '>' + esc(L(c)) + '</option>'; }).join('');
    UI.modal({
      title: t(id ? 'acc.addr.edit' : 'acc.addr.add'),
      body: '<form class="grid g2 acc-form" data-form novalidate>' +
        f('label', t('acc.addr.label'), { ph: t('acc.addr.labelPh'), wide: true }) +
        f('name', t('acc.addr.recipient'), { req: true }) + f('phone', t('phone'), { req: true, ltr: true, type: 'tel', im: 'tel' }) +
        '<div class="field"><label for="af_city">' + esc(t('city')) + '</label><select class="select" id="af_city" name="city" required>' + cities + '</select></div>' +
        f('district', t('acc.addr.district'), { req: true }) + f('street', t('acc.addr.street'), { req: true, wide: true }) +
        f('building', t('acc.addr.building'), { ltr: true, im: 'numeric' }) + f('postal', t('acc.addr.postal'), { ltr: true, im: 'numeric' }) +
        '</form>',
      actions: [{ label: t('cancel'), kind: 'ghost' }, { label: t('save'), kind: 'primary', onClick: function (close, m) {
        var form = m.querySelector('[data-form]'); if (!UI.validate(form)) return;
        var d = UI.formData(form), uu = me(); uu.addresses = uu.addresses || [];
        if (id) { var cur = uu.addresses.filter(function (x) { return x.id === id; })[0]; if (cur) Object.assign(cur, d); }
        else { d.id = 'a' + Date.now().toString(36); uu.addresses.push(d); }
        DB.save(); close(); UI.toast(t('acc.addr.saved')); Router.refresh();
      } }]
    });
  }

  /* ------------------------------------------------------------------ */
  /* #/profile                                                           */
  /* ------------------------------------------------------------------ */
  function viewProfile(el) {
    var u = me();
    function f(name, label, val, opts) {
      opts = opts || {};
      return '<div class="field' + (opts.wide ? ' acc-wide' : '') + '"><label for="pf_' + name + '">' + esc(label) + '</label>' +
        '<input class="input" id="pf_' + name + '" name="' + name + '" value="' + esc(val || '') + '"' + (opts.req ? ' required' : '') + (opts.ro ? ' readonly disabled' : '') + (opts.ltr ? ' dir="ltr"' : '') + (opts.type ? ' type="' + opts.type + '"' : '') + (opts.im ? ' inputmode="' + opts.im + '"' : '') + (opts.max ? ' maxlength="' + opts.max + '"' : '') + (opts.ac ? ' autocomplete="' + opts.ac + '"' : '') + '>' +
        (opts.hint ? '<span class="hint">' + esc(opts.hint) + '</span>' : '') + '<span class="err hidden"></span></div>';
    }
    el.innerHTML = '<div class="page-head"><div><h1>' + esc(t('acc.nav.profile')) + '</h1><p>' + esc(t('acc.prof.sub')) + '</p></div><span class="small muted">' + esc(t('acc.memberSince', { date: UI.date(u.createdAt || Date.now()) })) + '</span></div>' +
      '<form class="card acc-pform" data-profile novalidate>' +
        '<div class="card-head"><h3>' + esc(t('acc.prof.personal')) + '</h3></div>' +
        '<div class="card-pad grid g2">' + f('name', t('name'), u.name, { req: true, ac: 'name' }) + f('phone', t('phone'), u.phone, { ltr: true, type: 'tel', im: 'tel', ac: 'tel' }) +
          f('email', t('email'), u.email, { ro: true, ltr: true, hint: t('acc.prof.emailHint'), wide: true }) + '</div>' +
        '<div class="card-head acc-sub-head"><div><h3>' + esc(t('acc.prof.business')) + '</h3><p class="xs muted mt-1">' + esc(t('acc.prof.businessHint')) + '</p></div></div>' +
        '<div class="card-pad grid g2">' + f('company', t('company'), u.company, { wide: true, ac: 'organization' }) +
          f('vat', t('vatNumber'), u.vat, { ltr: true, im: 'numeric', max: 15, hint: t('acc.prof.vatHint') }) + f('cr', t('crNumber'), u.cr, { ltr: true, im: 'numeric', max: 10, hint: t('acc.prof.crHint') }) + '</div>' +
        '<div class="acc-form-foot"><button type="submit" class="btn btn-primary">' + esc(t('save')) + '</button></div>' +
      '</form>' +
      '<form class="card mt-3 acc-pform" data-password novalidate>' +
        '<div class="card-head"><h3>' + esc(t('acc.pw.title')) + '</h3></div>' +
        '<div class="card-pad grid g2">' + f('current', t('acc.pw.current'), '', { type: 'password', req: true, wide: true, ac: 'current-password' }) +
          f('next', t('acc.pw.new'), '', { type: 'password', req: true, ac: 'new-password' }) + f('again', t('acc.pw.confirm'), '', { type: 'password', req: true, ac: 'new-password' }) + '</div>' +
        '<div class="acc-form-foot"><button type="submit" class="btn">' + esc(t('acc.pw.btn')) + '</button></div>' +
      '</form>';

    function setErr(form, name, msg) {
      var inp = form.querySelector('[name="' + name + '"]'), e = inp.parentNode.querySelector('.err');
      inp.classList.toggle('invalid', !!msg); e.textContent = msg || ''; e.classList.toggle('hidden', !msg);
      return !msg;
    }
    el.querySelector('[data-profile]').addEventListener('submit', function (e) {
      e.preventDefault();
      var form = e.target, d = UI.formData(form);
      var ok = setErr(form, 'name', d.name ? '' : t('required'));
      ok = setErr(form, 'vat', !d.vat || /^\d{15}$/.test(d.vat) ? '' : t('acc.prof.vatErr')) && ok;
      ok = setErr(form, 'cr', !d.cr || /^\d{10}$/.test(d.cr) ? '' : t('acc.prof.crErr')) && ok;
      if (!ok) { var bad = form.querySelector('.invalid'); if (bad) bad.focus(); return; }
      var uu = me(); uu.name = d.name; uu.phone = d.phone; uu.company = d.company; uu.vat = d.vat; uu.cr = d.cr;
      DB.save(); UI.toast(t('acc.prof.saved')); drawNav('profile');
    });
    el.querySelector('[data-password]').addEventListener('submit', function (e) {
      e.preventDefault();
      var form = e.target, d = UI.formData(form), uu = me();
      ['current', 'next', 'again'].forEach(function (k) { setErr(form, k, ''); });
      var ok = setErr(form, 'current', !d.current ? t('required') : d.current !== uu.password ? t('acc.pw.wrong') : '');
      ok = setErr(form, 'next', String(d.next).length < 6 ? t('acc.pw.short') : '') && ok;
      ok = setErr(form, 'again', d.again !== d.next ? t('acc.pw.mismatch') : '') && ok;
      if (!ok) { var bad = form.querySelector('.invalid'); if (bad) bad.focus(); return; }
      uu.password = d.next; DB.save(); form.reset(); UI.toast(t('acc.pw.done'));
    });
  }

  function fresh(fn) { return function (el, args, query) { var box = document.createElement('div'); box.className = 'acc-view'; el.appendChild(box); fn(box, args, query); }; }

  /* ------------------------------------------------------------------ */
  Router.start({
    mount: '#view',
    home: 'orders',
    /* each render gets a fresh container so delegated listeners never pile up on #view */
    routes: { orders: fresh(viewOrders), support: fresh(viewSupport), addresses: fresh(viewAddresses), profile: fresh(viewProfile) },
    onChange: function (name) {
      drawNav(name);
      document.title = t(name === 'addresses' ? 'acc.nav.addresses' : name === 'profile' ? 'acc.nav.profile' : name === 'support' ? 'acc.nav.support' : 'acc.nav.orders') + ' · ' + L(DB.settings.brand);
    }
  });
})();
