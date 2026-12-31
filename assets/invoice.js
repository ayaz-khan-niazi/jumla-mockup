/* ==========================================================================
   Jumla — invoice / receipt / packing slip (invoice.js)
   invoice.html?order=<id>[&edit=1][&doc=packing][&type=zatca|simple]

   Documents
     zatca   bilingual (AR + EN) tax invoice / simplified tax invoice with ZATCA Phase-1 QR
     simple  non-tax receipt in one language
     packing packing slip, no prices (admin: full address · vendor: city only)
   Admin editor (&edit=1): every change lives in order.invoiceEdit — the order's own
   financial fields are never touched. The document renders order ⊕ invoiceEdit.
   Goods are sold by the pack: a product line carries pack {qty, sizes} and packs; qty stays
   in pieces and the unit price is per piece, so qty × unit (and every total / VAT / QR) is
   the same as before. Added custom lines have no pack and are edited as a plain quantity.
   The seller on every document is always the platform (DB.settings.company).
   ========================================================================== */
(function () {
  'use strict';

  I18n.add({
    en: {
      'inv.taxInvoice': 'Tax Invoice', 'inv.simplifiedTaxInvoice': 'Simplified Tax Invoice', 'inv.receipt': 'Receipt', 'inv.packing': 'Packing Slip',
      'inv.type.zatca': 'Tax invoice', 'inv.type.simple': 'Simple receipt', 'inv.type.packing': 'Packing slip',
      'inv.seller': 'Seller', 'inv.buyer': 'Buyer', 'inv.invoiceNo': 'Invoice number', 'inv.orderNo': 'Order number', 'inv.receiptNo': 'Receipt number',
      'inv.issueDate': 'Issue date & time', 'inv.hijri': 'Hijri date', 'inv.supplyDate': 'Supply date', 'inv.date': 'Date',
      'inv.name': 'Name', 'inv.company': 'Company', 'inv.vatNo': 'VAT number', 'inv.crNo': 'CR number', 'inv.address': 'Address', 'inv.customer': 'Customer',
      'inv.no': '#', 'inv.desc': 'Description', 'inv.sku': 'SKU', 'inv.qty': 'Qty (pcs)', 'inv.unitEx': 'Price per piece excl. VAT', 'inv.taxable': 'Taxable amount',
      'inv.vatRate': 'VAT rate', 'inv.vatAmt': 'VAT amount', 'inv.lineTotal': 'Total incl. VAT', 'inv.item': 'Item', 'inv.price': 'Price', 'inv.total': 'Total',
      'inv.packs': 'Packs', 'inv.pcs': 'Pieces', 'inv.totalPacks': 'Total packs', 'inv.perPc': 'Price per piece',
      'inv.totalEx': 'Total excl. VAT', 'inv.discount': 'Discount', 'inv.delivery': 'Delivery', 'inv.totalTaxable': 'Total taxable amount',
      'inv.totalVat': 'Total VAT {pct}%', 'inv.totalDue': 'Total amount due incl. VAT', 'inv.subtotal': 'Subtotal', 'inv.vatLine': 'VAT {pct}%',
      'inv.totalPaid': 'Total paid', 'inv.amountDue': 'Amount due', 'inv.sar': 'SAR', 'inv.amountsIn': 'All amounts in Saudi riyals (SAR)',
      'inv.payMethod': 'Payment method', 'inv.payStatus': 'Payment status',
      'inv.bank': 'Bank details', 'inv.bankName': 'Bank', 'inv.iban': 'IBAN', 'inv.accountName': 'Account name',
      'inv.stamp': 'Company stamp', 'inv.signature': 'Authorised signature', 'inv.terms': 'Terms', 'inv.notes': 'Notes',
      'inv.qrHint': 'Scan with the ZATCA app to verify this invoice',
      'inv.notTax': 'This document is not a tax invoice.', 'inv.thanks': 'Thank you for your business.',
      'inv.pieces': 'Total pieces', 'inv.lines': 'Lines', 'inv.check': 'Packed', 'inv.deliveryMethod': 'Delivery method', 'inv.shipTo': 'Ship to', 'inv.destCity': 'Destination city',
      'inv.packedBy': 'Packed by', 'inv.checkedBy': 'Checked by', 'inv.tracking': 'Tracking number', 'inv.phone': 'Phone',
      'inv.back': 'Back', 'inv.doc': 'Document', 'inv.paper': 'Paper', 'inv.paper.a4': 'A4', 'inv.paper.80': '80 mm roll', 'inv.bilingual': 'Arabic + English',
      'inv.editBtn': 'Edit invoice', 'inv.order': 'Order {id}',
      'inv.nf.title': 'Document not found', 'inv.nf.text': 'We could not find this order. Check the link and try again.',
      'inv.na.title': 'Not available', 'inv.na.text': 'This document is not available for your account.',
      'inv.ed.title': 'Edit invoice', 'inv.ed.sub': 'Changes show instantly on the document. The order itself stays as placed.',
      'inv.ed.doc': 'Document', 'inv.ed.items': 'Line items', 'inv.ed.amounts': 'Amounts', 'inv.ed.details': 'Invoice details', 'inv.ed.buyer': 'Buyer', 'inv.ed.notes': 'Notes on the document', 'inv.ed.show': 'Show on document',
      'inv.ed.lang': 'Receipt language', 'inv.ed.descEn': 'Description (English)', 'inv.ed.descAr': 'Description (Arabic)', 'inv.ed.unit': 'Unit price', 'inv.ed.line': 'Line {n}', 'inv.ed.packs': 'Packs', 'inv.ed.pcsEq': '= {n} pcs',
      'inv.ed.addLine': 'Add line', 'inv.ed.removeLine': 'Remove line', 'inv.ed.newLineEn': 'Additional item', 'inv.ed.newLineAr': 'بند إضافي',
      'inv.ed.vatRate': 'VAT rate (%)', 'inv.ed.issuedAt': 'Issue date & time', 'inv.ed.buyerAddr': 'Buyer address', 'inv.ed.notesPh': 'e.g. Delivered in two cartons',
      'inv.ed.showSku': 'SKU column', 'inv.ed.showQr': 'ZATCA QR code', 'inv.ed.showBank': 'Bank details', 'inv.ed.showStamp': 'Stamp & signature', 'inv.ed.showTerms': 'Terms & footer',
      'inv.ed.save': 'Save changes', 'inv.ed.reset': 'Reset to original', 'inv.ed.resetQ': 'Discard the saved edits and show the invoice exactly as the order was placed?',
      'inv.ed.saved': 'Saved. Everyone now sees this version, including the customer.', 'inv.ed.resetDone': 'Invoice reset to the original order',
      'inv.ed.editedBy': 'Edited version saved by {who} · {when}', 'inv.ed.original': 'Showing the original order values', 'inv.ed.unsaved': 'Unsaved changes',
      'inv.ed.totalDue': 'Total due', 'inv.ed.noLines': 'Add at least one line', 'inv.ed.needNo': 'Invoice number is required'
    },
    ar: {
      'inv.taxInvoice': 'فاتورة ضريبية', 'inv.simplifiedTaxInvoice': 'فاتورة ضريبية مبسطة', 'inv.receipt': 'إيصال', 'inv.packing': 'قائمة التعبئة',
      'inv.type.zatca': 'فاتورة ضريبية', 'inv.type.simple': 'إيصال بسيط', 'inv.type.packing': 'قائمة التعبئة',
      'inv.seller': 'البائع', 'inv.buyer': 'المشتري', 'inv.invoiceNo': 'رقم الفاتورة', 'inv.orderNo': 'رقم الطلب', 'inv.receiptNo': 'رقم الإيصال',
      'inv.issueDate': 'تاريخ ووقت الإصدار', 'inv.hijri': 'التاريخ الهجري', 'inv.supplyDate': 'تاريخ التوريد', 'inv.date': 'التاريخ',
      'inv.name': 'الاسم', 'inv.company': 'المنشأة', 'inv.vatNo': 'الرقم الضريبي', 'inv.crNo': 'رقم السجل التجاري', 'inv.address': 'العنوان', 'inv.customer': 'العميل',
      'inv.no': 'م', 'inv.desc': 'الوصف', 'inv.sku': 'رمز المنتج', 'inv.qty': 'الكمية (قطعة)', 'inv.unitEx': 'سعر القطعة غير شامل الضريبة', 'inv.taxable': 'المبلغ الخاضع للضريبة',
      'inv.vatRate': 'نسبة الضريبة', 'inv.vatAmt': 'مبلغ الضريبة', 'inv.lineTotal': 'الإجمالي شامل الضريبة', 'inv.item': 'الصنف', 'inv.price': 'السعر', 'inv.total': 'الإجمالي',
      'inv.packs': 'العبوات', 'inv.pcs': 'القطع', 'inv.totalPacks': 'إجمالي العبوات', 'inv.perPc': 'سعر القطعة',
      'inv.totalEx': 'الإجمالي غير شامل الضريبة', 'inv.discount': 'الخصم', 'inv.delivery': 'التوصيل', 'inv.totalTaxable': 'إجمالي المبلغ الخاضع للضريبة',
      'inv.totalVat': 'إجمالي ضريبة القيمة المضافة {pct}٪', 'inv.totalDue': 'إجمالي المبلغ المستحق شامل الضريبة', 'inv.subtotal': 'المجموع الفرعي', 'inv.vatLine': 'ضريبة القيمة المضافة {pct}٪',
      'inv.totalPaid': 'إجمالي المدفوع', 'inv.amountDue': 'المبلغ المستحق', 'inv.sar': 'ر.س', 'inv.amountsIn': 'جميع المبالغ بالريال السعودي',
      'inv.payMethod': 'طريقة الدفع', 'inv.payStatus': 'حالة الدفع',
      'inv.bank': 'البيانات البنكية', 'inv.bankName': 'البنك', 'inv.iban': 'الآيبان', 'inv.accountName': 'اسم الحساب',
      'inv.stamp': 'ختم المنشأة', 'inv.signature': 'التوقيع المعتمد', 'inv.terms': 'الشروط', 'inv.notes': 'ملاحظات',
      'inv.qrHint': 'امسح الرمز بتطبيق هيئة الزكاة والضريبة والجمارك للتحقق من الفاتورة',
      'inv.notTax': 'هذا المستند ليس فاتورة ضريبية.', 'inv.thanks': 'شكراً لتعاملكم معنا.',
      'inv.pieces': 'إجمالي القطع', 'inv.lines': 'البنود', 'inv.check': 'تم', 'inv.deliveryMethod': 'طريقة التوصيل', 'inv.shipTo': 'الشحن إلى', 'inv.destCity': 'مدينة التسليم',
      'inv.packedBy': 'جهّزها', 'inv.checkedBy': 'راجعها', 'inv.tracking': 'رقم التتبع', 'inv.phone': 'الجوال',
      'inv.back': 'رجوع', 'inv.doc': 'المستند', 'inv.paper': 'الورق', 'inv.paper.a4': 'A4', 'inv.paper.80': 'إيصال حراري ٨٠ مم', 'inv.bilingual': 'عربي + إنجليزي',
      'inv.editBtn': 'تحرير الفاتورة', 'inv.order': 'الطلب {id}',
      'inv.nf.title': 'المستند غير موجود', 'inv.nf.text': 'لم نعثر على هذا الطلب. تحقق من الرابط وحاول مرة أخرى.',
      'inv.na.title': 'غير متاح', 'inv.na.text': 'هذا المستند غير متاح لحسابك.',
      'inv.ed.title': 'تحرير الفاتورة', 'inv.ed.sub': 'تظهر التعديلات فوراً على المستند، ويبقى الطلب الأصلي كما هو.',
      'inv.ed.doc': 'المستند', 'inv.ed.items': 'البنود', 'inv.ed.amounts': 'المبالغ', 'inv.ed.details': 'بيانات الفاتورة', 'inv.ed.buyer': 'المشتري', 'inv.ed.notes': 'ملاحظات تظهر في المستند', 'inv.ed.show': 'إظهار في المستند',
      'inv.ed.lang': 'لغة الإيصال', 'inv.ed.descEn': 'الوصف (إنجليزي)', 'inv.ed.descAr': 'الوصف (عربي)', 'inv.ed.unit': 'سعر الوحدة', 'inv.ed.line': 'البند {n}', 'inv.ed.packs': 'العبوات', 'inv.ed.pcsEq': '= {n} قطعة',
      'inv.ed.addLine': 'إضافة بند', 'inv.ed.removeLine': 'حذف البند', 'inv.ed.newLineEn': 'Additional item', 'inv.ed.newLineAr': 'بند إضافي',
      'inv.ed.vatRate': 'نسبة الضريبة (٪)', 'inv.ed.issuedAt': 'تاريخ ووقت الإصدار', 'inv.ed.buyerAddr': 'عنوان المشتري', 'inv.ed.notesPh': 'مثال: تم التسليم في كرتونين',
      'inv.ed.showSku': 'عمود رمز المنتج', 'inv.ed.showQr': 'رمز الاستجابة السريعة (هيئة الزكاة)', 'inv.ed.showBank': 'البيانات البنكية', 'inv.ed.showStamp': 'الختم والتوقيع', 'inv.ed.showTerms': 'الشروط والتذييل',
      'inv.ed.save': 'حفظ التعديلات', 'inv.ed.reset': 'استعادة الأصل', 'inv.ed.resetQ': 'هل تريد تجاهل التعديلات المحفوظة وعرض الفاتورة كما صدرت مع الطلب؟',
      'inv.ed.saved': 'تم الحفظ. هذه النسخة تظهر الآن للجميع بمن فيهم العميل.', 'inv.ed.resetDone': 'تمت استعادة الفاتورة الأصلية',
      'inv.ed.editedBy': 'نسخة معدّلة حفظها {who} · {when}', 'inv.ed.original': 'تُعرض القيم الأصلية للطلب', 'inv.ed.unsaved': 'تعديلات غير محفوظة',
      'inv.ed.totalDue': 'الإجمالي المستحق', 'inv.ed.noLines': 'أضف بنداً واحداً على الأقل', 'inv.ed.needNo': 'رقم الفاتورة مطلوب'
    }
  });

  var esc = UI.esc, round = Pricing.round;
  var app = document.getElementById('app');
  var params = {};
  location.search.replace(/^\?/, '').split('&').forEach(function (kv) { if (!kv) return; var p = kv.split('='); params[decodeURIComponent(p[0])] = decodeURIComponent((p[1] || '').replace(/\+/g, ' ')); });

  var user = Auth.require();
  if (!user) return;
  var order = params.order ? Orders.byId(params.order) : null;
  var co = DB.settings.company;

  /* ---------- access ---------- */
  var access = 'nf', canEdit = false, kind = 'invoice';
  if (order) {
    if (user.role === 'admin') { access = 'ok'; kind = params.doc === 'packing' ? 'packing' : 'invoice'; canEdit = params.edit === '1' && kind === 'invoice'; }
    else if (user.role === 'customer') { access = order.customerId === user.id ? 'ok' : 'nf'; }
    else if (user.role === 'vendor') { access = params.doc === 'packing' && user.vendorId && order.sellerId === user.vendorId ? 'ok' : 'na'; kind = 'packing'; }
    else access = 'na';
  }

  /* ---------- helpers ---------- */
  function inLang(lang, fn) { var prev = DB.lang; DB.lang = lang; try { return fn(); } finally { DB.lang = prev; } }
  function tl(lang, key, vars) { return inLang(lang, function () { return t(key, vars); }); }
  function num(v) { var n = parseFloat(v); return isFinite(n) ? n : 0; }
  function fmt(n) { return Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function pctStr(r) { return String(round(num(r))).replace(/\.0+$/, ''); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function dt(ts) { var d = new Date(ts); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function dOnly(ts) { var d = new Date(ts); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); }
  function hijri(ts, lang) { try { return new Date(ts).toLocaleDateString((lang === 'ar' ? 'ar-SA' : 'en') + '-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } }
  function iso(ts) { return new Date(ts).toISOString().replace(/\.\d{3}Z$/, 'Z'); }
  function localInput(ts) { var d = new Date(ts); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function cityName(id, lang) { var c = DB.cities.filter(function (x) { return x.id === id; })[0]; return c ? c[lang] || c.en : (id || ''); }
  function payName(id, lang) { var p = DB.settings.payments.filter(function (x) { return x.id === id; })[0]; return p ? p.name[lang] || p.name.en : (id || ''); }
  function deliveryName(id, lang) { var d = DB.settings.delivery.filter(function (x) { return x.id === id; })[0]; return d ? d.name[lang] || d.name.en : (id || ''); }
  function addressText(a) {
    if (!a) return '';
    return [[a.building, a.street].filter(Boolean).join(' '), a.district, [cityName(a.city, 'en'), a.postal].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  }
  /* bilingual label: English + Arabic, each in its own direction */
  function bi(key, vars, tag) { tag = tag || 'span'; return '<' + tag + ' class="bi"><span class="en" lang="en">' + esc(tl('en', key, vars)) + '</span><span class="ar" lang="ar" dir="rtl">' + esc(tl('ar', key, vars)) + '</span></' + tag + '>'; }
  function biText(en, ar) { return '<span class="bi"><span class="en" lang="en">' + esc(en) + '</span>' + (ar ? '<span class="ar" lang="ar" dir="rtl">' + esc(ar) + '</span>' : '') + '</span>'; }

  /* ---------- document state ---------- */
  function baseDoc(o) {
    var b = o.buyer || {};
    return {
      type: o.receiptType === 'zatca' ? 'zatca' : 'simple',
      lang: '',
      paper: 'a4',
      items: o.items.map(function (it) {
        return { en: it.name && it.name.en || '', ar: it.name && it.name.ar || '', sku: it.sku || '', pack: it.pack ? { qty: it.pack.qty, sizes: it.pack.sizes || '' } : null, packs: it.packs || 0, qty: it.qty, unit: it.unitPrice };
      }),
      discount: o.discount || 0, shipping: o.shipping || 0, vatRate: round((o.vatRate == null ? DB.settings.vatRate : o.vatRate) * 100),
      invoiceNo: o.invoiceNo || '', issuedAt: o.createdAt,
      buyer: { name: b.name || (o.address && o.address.name) || '', company: b.company || '', vat: b.vat || '', cr: b.cr || '', address: addressText(o.address) },
      notes: '', payStatus: o.payment && o.payment.status || 'paid',
      show: { sku: true, qr: true, bank: !!(o.payment && o.payment.method === 'bank' && o.payment.status === 'pending'), stamp: false, terms: true },
      lockedVat: o.vat /* the order's own VAT figure, used while no amount has been changed */
    };
  }
  function loadDoc() {
    var d = baseDoc(order), e = order.invoiceEdit;
    if (e) Object.keys(d).forEach(function (k) {
      if (!(k in e)) return;
      if (k === 'buyer' || k === 'show') d[k] = Object.assign(d[k], clone(e[k] || {}));
      else d[k] = clone(e[k]);
    });
    if (params.type === 'zatca' || params.type === 'simple') d.type = params.type;
    d.items = d.items.map(normItem);
    return d;
  }
  /* bring a line to the pack shape. A line saved by an older editor (colour/size, no pack) borrows the pack of the
     order line with the same SKU when its quantity is a whole number of packs; otherwise it stays a plain line. */
  function normItem(it) {
    var x = { en: it.en || '', ar: it.ar || '', sku: it.sku || '', pack: it.pack ? { qty: num(it.pack.qty) || 1, sizes: it.pack.sizes || '' } : null, packs: num(it.packs), qty: num(it.qty), unit: num(it.unit) };
    if (!x.pack && x.sku) {
      var src = order.items.filter(function (o) { return o.sku === x.sku && o.pack; })[0];
      if (src && src.pack.qty && x.qty % src.pack.qty === 0) x.pack = { qty: src.pack.qty, sizes: src.pack.sizes || '' };
    }
    if (x.pack) x.packs = x.qty / x.pack.qty;
    return x;
  }

  function calc(d) {
    var rate = num(d.vatRate) / 100;
    var lines = d.items.map(function (it) {
      var taxable = round(num(it.qty) * num(it.unit)), vat = round(taxable * rate);
      return { it: it, qty: num(it.qty), unit: num(it.unit), taxable: taxable, vat: vat, total: round(taxable + vat) };
    });
    var subtotal = round(lines.reduce(function (a, l) { return a + l.taxable; }, 0));
    var discount = round(num(d.discount)), shipping = round(num(d.shipping));
    var taxable = round(subtotal - discount + shipping);
    var vat = d.lockedVat != null ? round(d.lockedVat) : round(taxable * rate);
    return { lines: lines, subtotal: subtotal, discount: discount, shipping: shipping, taxable: taxable, vat: vat, total: round(taxable + vat), rate: pctStr(d.vatRate), units: lines.reduce(function (a, l) { return a + l.qty; }, 0) };
  }

  function qrPayload(d, c) {
    return QR.zatcaTLV({ seller: co.name.ar || co.name.en, vat: co.vat, time: iso(d.issuedAt), total: c.total.toFixed(2), vatTotal: c.vat.toFixed(2) });
  }

  function supplyDate(d) { var ev = order.timeline.filter(function (x) { return x.status === 'delivered'; }).pop(); return ev ? ev.at : d.issuedAt; }

  /* ================================================================== */
  /* renderers                                                           */
  /* ================================================================== */
  function brandBlock(lang) {
    var mark = '<span class="d-mark">' + (lang === 'ar' ? 'ج' : 'J') + '</span>';
    if (!lang) return '<div class="d-brand">' + mark + '<div><div class="d-co">' + esc(co.name.en) + '</div><div class="d-co ar" lang="ar" dir="rtl">' + esc(co.name.ar) + '</div></div></div>';
    return '<div class="d-brand">' + mark + '<div><div class="d-co">' + esc(co.name[lang]) + '</div><div class="d-co-sub">' + esc(co.email) + ' · <span dir="ltr">' + esc(co.phone) + '</span></div></div></div>';
  }
  function kv(key, valueHtml, cls) { return '<div class="kv ' + (cls || '') + '"><div class="k">' + bi(key) + '</div><div class="v">' + valueHtml + '</div></div>'; }
  function ltr(v) { return '<span dir="ltr" class="n">' + esc(v) + '</span>'; }
  /* "Pack of 12 · S-2, M-3, …" — lang '' gives English / Arabic side by side (tax invoice); sizes always LTR */
  function packDesc(it, lang) {
    if (!it.pack) return '';
    var n = it.pack.qty, sizes = it.pack.sizes ? ' · <span dir="ltr">' + esc(it.pack.sizes) + '</span>' : '';
    return (lang ? esc(tl(lang, 'packOf', { n: n })) : esc(tl('en', 'packOf', { n: n })) + ' / <span lang="ar" dir="rtl">' + esc(tl('ar', 'packOf', { n: n })) + '</span>') + sizes;
  }
  /* "4 packs" (bilingual when lang is '') */
  function packsTxt(it, lang) {
    if (!it.pack) return '';
    var n = UI.num(it.packs);
    return lang ? esc(tl(lang, 'packsN', { n: n })) : esc(tl('en', 'packsN', { n: n })) + ' · <span lang="ar" dir="rtl">' + esc(tl('ar', 'packsN', { n: n })) + '</span>';
  }
  /* quantity cell of a table: pieces, with the packs under it */
  function qtyCell(it, l, lang) { return '<div class="strong">' + esc(UI.num(l.qty)) + '</div>' + (it.pack ? '<div class="it-qp">' + packsTxt(it, lang) + '</div>' : ''); }

  /* ---------- ZATCA tax invoice, A4 ---------- */
  function taxA4(d, c) {
    var full = !!String(d.buyer.vat || '').trim();
    var titleKey = full ? 'inv.taxInvoice' : 'inv.simplifiedTaxInvoice';
    var b = d.buyer, sku = d.show.sku;
    var head = '<header class="d-head">' + brandBlock('') +
      '<div class="d-title"><h1>' + bi(titleKey) + '</h1><div class="d-no n" dir="ltr">' + esc(d.invoiceNo) + '</div></div></header>';

    var seller = '<section class="d-party"><h2>' + bi('inv.seller') + '</h2>' +
      kv('inv.name', '<div>' + esc(co.name.en) + '</div><div lang="ar" dir="rtl">' + esc(co.name.ar) + '</div>') +
      '<div class="kv-row">' + kv('inv.vatNo', ltr(co.vat)) + kv('inv.crNo', ltr(co.cr)) + '</div>' +
      kv('inv.address', '<div>' + esc(co.address.en) + '</div><div lang="ar" dir="rtl">' + esc(co.address.ar) + '</div>') + '</section>';
    var buyer = '<section class="d-party"><h2>' + bi('inv.buyer') + '</h2>' +
      kv('inv.name', '<div dir="auto">' + esc(b.name || '—') + '</div>' + (b.company ? '<div dir="auto" class="strong">' + esc(b.company) + '</div>' : '')) +
      ((b.vat || b.cr) ? '<div class="kv-row">' + (b.vat ? kv('inv.vatNo', ltr(b.vat)) : '') + (b.cr ? kv('inv.crNo', ltr(b.cr)) : '') + '</div>' : '') +
      (b.address ? kv('inv.address', '<div dir="auto" class="pre">' + esc(b.address) + '</div>') : '') + '</section>';

    var meta = '<section class="d-meta">' +
      kv('inv.invoiceNo', ltr(d.invoiceNo)) + kv('inv.orderNo', ltr(order.id)) +
      kv('inv.issueDate', ltr(dt(d.issuedAt))) + kv('inv.hijri', '<span lang="ar" dir="rtl">' + esc(hijri(d.issuedAt, 'ar')) + '</span>') +
      kv('inv.supplyDate', ltr(dOnly(supplyDate(d)))) + kv('inv.payMethod', biText(payName(order.payment.method, 'en'), payName(order.payment.method, 'ar'))) +
      kv('inv.payStatus', biText(tl('en', 'pay.' + d.payStatus), tl('ar', 'pay.' + d.payStatus))) + kv('inv.deliveryMethod', biText(deliveryName(order.deliveryMethod, 'en'), deliveryName(order.deliveryMethod, 'ar'))) +
      '</section>';

    var th = function (key, cls) { return '<th class="' + (cls || '') + '">' + bi(key) + '</th>'; };
    var rows = c.lines.map(function (l, i) {
      var it = l.it;
      return '<tr><td class="n c">' + (i + 1) + '</td>' +
        '<td class="desc"><div class="it-en">' + esc(it.en) + '</div>' + (it.ar ? '<div class="it-ar" lang="ar" dir="rtl">' + esc(it.ar) + '</div>' : '') + (it.pack ? '<div class="it-var">' + packDesc(it) + '</div>' : '') + '</td>' +
        (sku ? '<td class="sku" dir="ltr">' + esc(it.sku) + '</td>' : '') +
        '<td class="n">' + qtyCell(it, l, '') + '</td><td class="n">' + fmt(l.unit) + '</td><td class="n">' + fmt(l.taxable) + '</td>' +
        '<td class="n">' + esc(c.rate) + '%</td><td class="n">' + fmt(l.vat) + '</td><td class="n strong">' + fmt(l.total) + '</td></tr>';
    }).join('');
    var table = '<table class="d-items"><thead><tr>' + th('inv.no', 'c') + th('inv.desc') + (sku ? th('inv.sku') : '') + th('inv.qty', 'n') + th('inv.unitEx', 'n') + th('inv.taxable', 'n') + th('inv.vatRate', 'n') + th('inv.vatAmt', 'n') + th('inv.lineTotal', 'n') + '</tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="d-cur">' + bi('inv.amountsIn') + '</div>';

    function trow(key, vars, val, cls) { return '<div class="tr ' + (cls || '') + '"><span class="en" lang="en">' + esc(tl('en', key, vars)) + '</span><span class="n amt" dir="ltr">' + val + '</span><span class="ar" lang="ar" dir="rtl">' + esc(tl('ar', key, vars)) + '</span></div>'; }
    var totals = '<div class="d-totals">' +
      trow('inv.totalEx', null, fmt(c.subtotal)) +
      trow('inv.discount', null, (c.discount ? '−' : '') + fmt(c.discount)) +
      trow('inv.delivery', null, fmt(c.shipping)) +
      trow('inv.totalTaxable', null, fmt(c.taxable), 'sep') +
      trow('inv.totalVat', { pct: c.rate }, fmt(c.vat)) +
      trow('inv.totalDue', null, '<small>SAR</small> ' + fmt(c.total), 'grand') + '</div>';

    var qr = d.show.qr ? '<div class="d-qr">' + QR.svg(qrPayload(d, c), { margin: 2 }) + '<div class="d-qr-hint">' + bi('inv.qrHint') + '</div></div>' : '';
    var side = qr + notesBank(d, '');
    var bottom = '<section class="d-bottom"><div class="d-left">' + side + '</div>' + totals + '</section>';

    var sign = d.show.stamp ? '<section class="d-sign"><div class="box">' + bi('inv.stamp') + '</div><div class="box">' + bi('inv.signature') + '</div></section>' : '';
    return '<article class="doc doc-a4 doc-tax" dir="ltr" lang="en">' + head + '<div class="d-parties">' + seller + buyer + '</div>' + meta + table + bottom + sign + footer(d, '') + '</article>';
  }

  function notesBank(d, lang) {
    var out = '';
    if (String(d.notes || '').trim()) out += '<div class="d-note"><div class="k">' + (lang ? esc(tl(lang, 'inv.notes')) : bi('inv.notes')) + '</div><div class="pre" dir="auto">' + esc(d.notes) + '</div></div>';
    if (d.show.bank) {
      var L2 = function (key) { return lang ? esc(tl(lang, key)) : bi(key); };
      out += '<div class="d-bank"><div class="k">' + L2('inv.bank') + '</div><dl>' +
        '<dt>' + L2('inv.accountName') + '</dt><dd>' + (lang ? esc(co.name[lang]) : esc(co.name.en) + '<br><span lang="ar" dir="rtl">' + esc(co.name.ar) + '</span>') + '</dd>' +
        '<dt>' + L2('inv.bankName') + '</dt><dd>' + (lang ? esc(co.bank[lang]) : esc(co.bank.en) + ' · <span lang="ar" dir="rtl">' + esc(co.bank.ar) + '</span>') + '</dd>' +
        '<dt>' + L2('inv.iban') + '</dt><dd dir="ltr" class="n strong">' + esc(co.iban) + '</dd></dl></div>';
    }
    return out;
  }

  function footer(d, lang) {
    var s = DB.settings.invoice, terms = '';
    if (d.show.terms) {
      terms = lang ? '<p class="d-terms">' + esc(s.terms[lang]) + '</p><p class="d-thanks">' + esc(s.footer[lang]) + '</p>'
        : '<div class="d-terms bi2"><p lang="en">' + esc(s.terms.en) + '</p><p lang="ar" dir="rtl">' + esc(s.terms.ar) + '</p></div><div class="d-thanks bi2"><p lang="en">' + esc(s.footer.en) + '</p><p lang="ar" dir="rtl">' + esc(s.footer.ar) + '</p></div>';
    }
    return '<footer class="d-foot">' + terms + '<div class="d-contact"><span>' + esc(lang ? co.name[lang] : co.name.en) + '</span><span dir="ltr">' + esc(co.phone) + '</span><span dir="ltr">' + esc(co.email) + '</span>' +
      '<span dir="ltr">' + esc((lang ? tl(lang, 'inv.vatNo') : 'VAT') + ' ' + co.vat) + '</span></div></footer>';
  }

  /* ---------- ZATCA tax invoice, 80 mm roll ---------- */
  function taxRoll(d, c) {
    var full = !!String(d.buyer.vat || '').trim(), b = d.buyer;
    function row(key, valueHtml, vars) { return '<div class="r-row"><span class="r-k">' + bi(key, vars) + '</span><span class="r-v">' + valueHtml + '</span></div>'; }
    var items = c.lines.map(function (l) {
      var it = l.it;
      return '<div class="r-item"><div class="it-en">' + esc(it.en) + '</div>' + (it.ar ? '<div class="it-ar" lang="ar" dir="rtl">' + esc(it.ar) + '</div>' : '') +
        (it.pack ? '<div class="it-var">' + packDesc(it) + '</div>' : '') +
        ((it.pack || (d.show.sku && it.sku)) ? '<div class="it-var">' + [packsTxt(it), d.show.sku && it.sku ? '<span dir="ltr">' + esc(it.sku) + '</span>' : ''].filter(Boolean).join(' · ') + '</div>' : '') +
        '<div class="r-calc n" dir="ltr"><span>' + esc(UI.num(l.qty)) + ' pcs × ' + fmt(l.unit) + '</span><span>' + fmt(l.taxable) + '</span></div>' +
        '<div class="r-calc sub n" dir="ltr"><span>VAT ' + esc(c.rate) + '% ' + fmt(l.vat) + '</span><span class="strong">' + fmt(l.total) + '</span></div></div>';
    }).join('');
    return '<article class="doc doc-roll doc-tax" dir="ltr" lang="en">' +
      '<header class="r-head"><span class="d-mark">J</span><div class="d-co">' + esc(co.name.en) + '</div><div class="d-co" lang="ar" dir="rtl">' + esc(co.name.ar) + '</div>' +
        '<div class="r-small">' + esc(co.address.en) + '</div><div class="r-small" lang="ar" dir="rtl">' + esc(co.address.ar) + '</div>' +
        '<div class="r-small n">VAT ' + esc(co.vat) + ' · CR ' + esc(co.cr) + '</div>' +
        '<h1>' + bi(full ? 'inv.taxInvoice' : 'inv.simplifiedTaxInvoice', null, 'div') + '</h1></header>' +
      '<section class="r-sec">' + row('inv.invoiceNo', ltr(d.invoiceNo)) + row('inv.orderNo', ltr(order.id)) + row('inv.issueDate', ltr(dt(d.issuedAt))) +
        row('inv.hijri', '<span lang="ar" dir="rtl">' + esc(hijri(d.issuedAt, 'ar')) + '</span>') + row('inv.supplyDate', ltr(dOnly(supplyDate(d)))) + '</section>' +
      ((b.name || b.company || b.vat) ? '<section class="r-sec"><div class="r-h">' + bi('inv.buyer') + '</div>' +
        (b.name ? '<div dir="auto">' + esc(b.name) + '</div>' : '') + (b.company ? '<div dir="auto" class="strong">' + esc(b.company) + '</div>' : '') +
        (b.vat ? row('inv.vatNo', ltr(b.vat)) : '') + (b.cr ? row('inv.crNo', ltr(b.cr)) : '') + (b.address ? '<div class="r-small pre" dir="auto">' + esc(b.address) + '</div>' : '') + '</section>' : '') +
      '<section class="r-sec r-items"><div class="r-h r-cols"><span>' + bi('inv.desc') + '</span><span>' + bi('inv.lineTotal') + '</span></div>' + items + '</section>' +
      '<section class="r-sec">' + row('inv.totalEx', ltr(fmt(c.subtotal))) + row('inv.discount', ltr((c.discount ? '−' : '') + fmt(c.discount))) + row('inv.delivery', ltr(fmt(c.shipping))) +
        row('inv.totalTaxable', ltr(fmt(c.taxable))) + row('inv.totalVat', ltr(fmt(c.vat)), { pct: c.rate }) +
        '<div class="r-grand">' + row('inv.totalDue', '<span dir="ltr" class="n">SAR ' + fmt(c.total) + '</span>') + '</div></section>' +
      '<section class="r-sec">' + row('inv.payMethod', biText(payName(order.payment.method, 'en'), payName(order.payment.method, 'ar'))) + row('inv.payStatus', biText(tl('en', 'pay.' + d.payStatus), tl('ar', 'pay.' + d.payStatus))) + '</section>' +
      (d.show.qr ? '<div class="r-qr">' + QR.svg(qrPayload(d, c), { margin: 2 }) + '</div>' : '') +
      (notesBank(d, '') ? '<section class="r-sec">' + notesBank(d, '') + '</section>' : '') +
      (d.show.stamp ? '<section class="r-sec r-sign"><div>' + bi('inv.signature') + '</div><div class="line"></div></section>' : '') +
      (d.show.terms ? '<footer class="r-foot"><p>' + esc(DB.settings.invoice.terms.en) + '</p><p lang="ar" dir="rtl">' + esc(DB.settings.invoice.terms.ar) + '</p><p class="strong">' + esc(DB.settings.invoice.footer.en) + '</p><p class="strong" lang="ar" dir="rtl">' + esc(DB.settings.invoice.footer.ar) + '</p></footer>' : '') +
      '</article>';
  }

  /* ---------- simple receipt (single language) ---------- */
  function simpleDoc(d, c, lang, roll) {
    return inLang(lang, function () {
      var paid = d.payStatus === 'paid';
      var cur = function (n) { return '<span class="n" dir="ltr">' + esc(UI.money(n)) + '</span>'; };
      var cname = d.buyer.company ? d.buyer.company + (d.buyer.name ? ' — ' + d.buyer.name : '') : d.buyer.name;
      var meta = [
        [t('inv.receiptNo'), '<span dir="ltr" class="n">' + esc(d.invoiceNo) + '</span>'], [t('inv.orderNo'), '<span dir="ltr" class="n">' + esc(order.id) + '</span>'],
        [t('inv.date'), '<span dir="ltr" class="n">' + esc(dt(d.issuedAt)) + '</span>'], [t('inv.customer'), '<span dir="auto">' + esc(cname || '—') + '</span>'],
        [t('inv.payMethod'), esc(payName(order.payment.method, lang))], [t('inv.payStatus'), esc(t('pay.' + d.payStatus))]
      ];
      var lines = c.lines.map(function (l) {
        var it = l.it, name = esc(it[lang] || it.en || it.ar), v = packDesc(it, lang), sku = d.show.sku && it.sku ? '<span dir="ltr">' + esc(it.sku) + '</span>' : '';
        if (roll) {
          var rsub = [packsTxt(it, lang), sku].filter(Boolean).join(' · ');
          return '<div class="r-item"><div class="strong">' + name + '</div>' + (v ? '<div class="it-var">' + v + '</div>' : '') + (rsub ? '<div class="it-var">' + rsub + '</div>' : '') +
            '<div class="r-calc n" dir="ltr"><span>' + esc(UI.num(l.qty)) + ' ' + esc(t('pcs')) + ' × ' + fmt(l.unit) + '</span><span class="strong">' + fmt(l.taxable) + '</span></div></div>';
        }
        var sub = [v, sku].filter(Boolean).join(' · ');
        return '<tr><td><div class="strong">' + name + '</div>' + (sub ? '<div class="it-var">' + sub + '</div>' : '') + '</td><td class="n">' + qtyCell(it, l, lang) + '</td><td class="n">' + cur(l.unit) + '</td><td class="n strong">' + cur(l.taxable) + '</td></tr>';
      }).join('');
      var tot = '<div class="s-totals">' +
        '<div class="tr"><span>' + esc(t('inv.subtotal')) + '</span>' + cur(c.subtotal) + '</div>' +
        (c.discount ? '<div class="tr"><span>' + esc(t('inv.discount')) + '</span><span class="n" dir="ltr">−' + esc(UI.money(c.discount)) + '</span></div>' : '') +
        '<div class="tr"><span>' + esc(t('inv.delivery')) + '</span>' + (c.shipping ? cur(c.shipping) : '<span>' + esc(t('free')) + '</span>') + '</div>' +
        '<div class="tr"><span>' + esc(t('inv.vatLine', { pct: c.rate })) + '</span>' + cur(c.vat) + '</div>' +
        '<div class="tr grand"><span>' + esc(t(paid ? 'inv.totalPaid' : 'inv.amountDue')) + '</span>' + cur(c.total) + '</div></div>';
      var foot = (notesBank(d, lang) ? '<div class="s-extra">' + notesBank(d, lang) + '</div>' : '') +
        (d.show.stamp && !roll ? '<section class="d-sign one"><div class="box">' + esc(t('inv.signature')) + '</div></section>' : '') +
        '<p class="s-nottax">' + UI.icon('info', 'ico-sm') + esc(t('inv.notTax')) + '</p>';
      var dir = lang === 'ar' ? 'rtl' : 'ltr';
      if (roll) {
        return '<article class="doc doc-roll doc-simple" dir="' + dir + '" lang="' + lang + '"><header class="r-head"><span class="d-mark">' + (lang === 'ar' ? 'ج' : 'J') + '</span><div class="d-co">' + esc(L(DB.settings.brand)) + '</div><div class="r-small">' + esc(co.name[lang]) + '</div><h1>' + esc(t('inv.receipt')) + '</h1></header>' +
          '<section class="r-sec">' + meta.map(function (m) { return '<div class="r-row"><span class="r-k">' + esc(m[0]) + '</span><span class="r-v">' + m[1] + '</span></div>'; }).join('') + '</section>' +
          '<section class="r-sec r-items">' + lines + '</section><section class="r-sec">' + tot + '</section>' + foot +
          (d.show.terms ? '<footer class="r-foot"><p>' + esc(DB.settings.invoice.terms[lang]) + '</p><p class="strong">' + esc(DB.settings.invoice.footer[lang]) + '</p></footer>' : '') + '</article>';
      }
      return '<article class="doc doc-a4 doc-simple" dir="' + dir + '" lang="' + lang + '">' +
        '<header class="d-head">' + brandBlock(lang) + '<div class="d-title"><h1>' + esc(t('inv.receipt')) + '</h1><div class="d-no n" dir="ltr">' + esc(d.invoiceNo) + '</div></div></header>' +
        '<section class="s-meta">' + meta.map(function (m) { return '<div><div class="k">' + esc(m[0]) + '</div><div class="v">' + m[1] + '</div></div>'; }).join('') + '</section>' +
        '<table class="d-items s-items"><thead><tr><th>' + esc(t('inv.item')) + '</th><th class="n">' + esc(t('inv.qty')) + '</th><th class="n">' + esc(t('inv.perPc')) + '</th><th class="n">' + esc(t('inv.total')) + '</th></tr></thead><tbody>' + lines + '</tbody></table>' +
        '<section class="s-bottom"><div class="s-left">' + foot + '</div>' + tot + '</section>' + footer(d, lang) + '</article>';
    });
  }

  /* ---------- packing slip (no prices) ---------- */
  function packingDoc(lang) {
    return inLang(lang, function () {
      var vendor = user.role === 'vendor', a = order.address || {};
      var units = Orders.units(order), packs = Orders.packs(order), dir = lang === 'ar' ? 'rtl' : 'ltr';
      var ship = vendor
        ? '<div class="k">' + esc(t('inv.destCity')) + '</div><div class="p-city">' + esc(cityName(a.city, lang)) + '</div>'
        : '<div class="k">' + esc(t('inv.shipTo')) + '</div><div class="strong" dir="auto">' + esc(a.name || '') + '</div>' + (order.buyer && order.buyer.company ? '<div dir="auto">' + esc(order.buyer.company) + '</div>' : '') +
          '<div dir="auto">' + esc([[a.building, a.street].filter(Boolean).join(' '), a.district].filter(Boolean).join(lang === 'ar' ? '، ' : ', ')) + '</div>' +
          '<div>' + esc(cityName(a.city, lang)) + (a.postal ? ' <span dir="ltr">' + esc(a.postal) + '</span>' : '') + '</div>' + (a.phone ? '<div dir="ltr" class="n p-phone">' + esc(a.phone) + '</div>' : '');
      var rows = order.items.map(function (it, i) {
        return '<tr><td class="c"><span class="p-box"></span></td><td class="n c">' + (i + 1) + '</td><td class="p-th">' + UI.itemThumb(it) + '</td>' +
          '<td><div class="strong">' + esc(L(it.name)) + '</div>' + (it.pack ? '<div class="it-var">' + packDesc(it, lang) + '</div>' : '') + '</td><td class="sku" dir="ltr">' + esc(it.sku) + '</td>' +
          '<td class="n strong p-qty">' + esc(UI.num(it.packs || 0)) + '</td><td class="n p-pcs">' + esc(UI.num(it.qty)) + '</td></tr>';
      }).join('');
      return '<article class="doc doc-a4 doc-packing" dir="' + dir + '" lang="' + lang + '">' +
        '<header class="d-head">' + brandBlock(lang) + '<div class="d-title"><h1>' + esc(t('inv.packing')) + '</h1><div class="d-no n" dir="ltr">' + esc(order.id) + '</div></div></header>' +
        '<section class="p-top"><div class="p-ship">' + ship + '</div><div class="p-meta">' +
          '<div><div class="k">' + esc(t('inv.orderNo')) + '</div><div class="v n" dir="ltr">' + esc(order.id) + '</div></div>' +
          '<div><div class="k">' + esc(t('inv.date')) + '</div><div class="v n" dir="ltr">' + esc(dOnly(order.createdAt)) + '</div></div>' +
          '<div><div class="k">' + esc(t('inv.deliveryMethod')) + '</div><div class="v">' + esc(deliveryName(order.deliveryMethod, lang)) + '</div></div>' +
          (order.tracking ? '<div><div class="k">' + esc(t('inv.tracking')) + '</div><div class="v n" dir="ltr">' + esc(order.tracking) + '</div></div>' : '') +
        '</div></section>' +
        '<table class="d-items p-items"><thead><tr><th class="c">' + esc(t('inv.check')) + '</th><th class="c">' + esc(t('inv.no')) + '</th><th></th><th>' + esc(t('inv.item')) + '</th><th>' + esc(t('inv.sku')) + '</th><th class="n">' + esc(t('inv.packs')) + '</th><th class="n">' + esc(t('inv.pcs')) + '</th></tr></thead><tbody>' + rows + '</tbody>' +
        '<tfoot><tr><td colspan="5" class="strong">' + esc(t('inv.totalPacks')) + ' / ' + esc(t('inv.pieces')) + ' · ' + esc(t('inv.lines')) + ' ' + order.items.length + '</td><td class="n strong p-qty">' + esc(UI.num(packs)) + '</td><td class="n strong p-pcs">' + esc(UI.num(units)) + '</td></tr></tfoot></table>' +
        '<section class="p-sign"><div><div class="k">' + esc(t('inv.packedBy')) + '</div><div class="line"></div></div><div><div class="k">' + esc(t('inv.checkedBy')) + '</div><div class="line"></div></div><div><div class="k">' + esc(t('inv.date')) + '</div><div class="line"></div></div></section>' +
        '</article>';
    });
  }

  /* ================================================================== */
  /* page                                                                */
  /* ================================================================== */
  var S = null, dirty = false;

  function docLang() { return S && S.lang ? S.lang : I18n.lang; }
  function backHref() {
    var id = encodeURIComponent(order ? order.id : '');
    if (user.role === 'admin') return order ? 'admin.html#/orders/' + id : 'admin.html#/orders';
    if (user.role === 'vendor') return order ? 'vendor.html#/orders/' + id : 'vendor.html';
    return order && access === 'ok' ? 'account.html#/orders/' + id : 'account.html#/orders';
  }

  function stateScreen(kindKey) {
    document.title = t('inv.' + kindKey + '.title') + ' · ' + L(DB.settings.brand);
    app.innerHTML = '<div class="inv-msg"><div class="card card-pad center"><a class="brand" href="index.html">' + UI.brandHtml() + '</a>' +
      UI.empty(t('inv.' + kindKey + '.title'), t('inv.' + kindKey + '.text'), kindKey === 'nf' ? 'search' : 'shield') +
      '<div class="row" style="justify-content:center;gap:8px">' + UI.langToggle() + '<a class="btn" href="' + backHref() + '">' + UI.icon('arrowLeft', 'ico-sm') + esc(t('inv.back')) + '</a></div></div></div>';
  }

  function toolbar() {
    var opts = [];
    if (kind === 'packing' && user.role !== 'admin') opts = null;
    else { opts = ['zatca', 'simple']; if (user.role === 'admin' && !canEdit) opts.push('packing'); }
    var cur = kind === 'packing' ? 'packing' : S.type;
    var typeCtl = opts ? '<label class="tb-field"><span class="tb-lbl">' + esc(t('inv.doc')) + '</span><select class="select input-sm" data-tb="type">' + opts.map(function (o) { return '<option value="' + o + '"' + (o === cur ? ' selected' : '') + '>' + esc(t('inv.type.' + o)) + '</option>'; }).join('') + '</select></label>'
      : '<span class="badge">' + UI.icon('box') + esc(t('inv.type.packing')) + '</span>';
    var paper = kind === 'invoice' ? '<label class="tb-field"><span class="tb-lbl">' + esc(t('inv.paper')) + '</span><select class="select input-sm" data-tb="paper"><option value="a4"' + (S.paper === 'a4' ? ' selected' : '') + '>' + esc(t('inv.paper.a4')) + '</option><option value="80"' + (S.paper === '80' ? ' selected' : '') + '>' + esc(t('inv.paper.80')) + '</option></select></label>' : '';
    var langInfo = kind === 'invoice' && S.type === 'zatca' ? '<span class="badge badge-info tb-bi">' + UI.icon('globe') + esc(t('inv.bilingual')) + '</span>' : '';
    return '<header class="tb no-print"><a class="btn btn-ghost btn-sm" href="' + backHref() + '">' + UI.icon('arrowLeft', 'ico-sm') + '<span class="tb-hide">' + esc(t('inv.back')) + '</span></a>' +
      '<div class="tb-title"><span class="strong ltr">' + esc(order.id) + '</span></div>' +
      '<div class="tb-ctl">' + typeCtl + langInfo + paper + UI.langToggle() +
      (user.role === 'admin' && !canEdit && kind === 'invoice' ? '<a class="btn btn-sm" href="invoice.html?order=' + encodeURIComponent(order.id) + '&edit=1">' + UI.icon('edit', 'ico-sm') + esc(t('inv.editBtn')) + '</a>' : '') +
      '<button type="button" class="btn btn-primary btn-sm" data-print>' + UI.icon('printer', 'ico-sm') + esc(t('print')) + '</button></div></header>';
  }

  /* ---------- editor ---------- */
  function sw(key, label) { return '<label class="ed-sw"><span>' + esc(label) + '</span><span class="switch"><input type="checkbox" data-k="show.' + key + '"' + (S.show[key] ? ' checked' : '') + '><span></span></span></label>'; }
  function fld(label, inner, cls) { return '<div class="field ' + (cls || '') + '"><label>' + esc(label) + '</label>' + inner + '</div>'; }
  function inp(k, val, extra) { return '<input class="input input-sm" data-k="' + k + '" value="' + esc(val == null ? '' : val) + '" ' + (extra || '') + '>'; }

  function itemsEditor() {
    var c = calc(S);
    return S.items.map(function (it, i) {
      return '<div class="ed-item" data-row="' + i + '"><div class="ed-item-head"><span class="xs muted strong">' + esc(t('inv.ed.line', { n: i + 1 })) + '</span><span class="ed-line n" data-line="' + i + '">' + esc(UI.money(c.lines[i].taxable)) + '</span>' +
        '<button type="button" class="btn btn-ghost btn-icon btn-sm btn-danger" data-del="' + i + '" aria-label="' + esc(t('inv.ed.removeLine')) + '" title="' + esc(t('inv.ed.removeLine')) + '">' + UI.icon('trash', 'ico-sm') + '</button></div>' +
        '<input class="input input-sm" data-i="' + i + '" data-f="en" dir="ltr" lang="en" value="' + esc(it.en) + '" placeholder="' + esc(t('inv.ed.descEn')) + '" aria-label="' + esc(t('inv.ed.descEn')) + '">' +
        '<input class="input input-sm" data-i="' + i + '" data-f="ar" dir="rtl" lang="ar" value="' + esc(it.ar) + '" placeholder="' + esc(t('inv.ed.descAr')) + '" aria-label="' + esc(t('inv.ed.descAr')) + '">' +
        (it.pack ? '<div class="xs muted ed-pack">' + packDesc(it, I18n.lang) + '</div>' : '') +
        '<div class="ed-qp">' + (it.pack
          ? '<label><span class="xs muted">' + esc(t('inv.ed.packs')) + ' <span class="n" data-pcs="' + i + '">' + esc(t('inv.ed.pcsEq', { n: UI.num(it.qty) })) + '</span></span><input class="input input-sm n" type="number" min="0" step="1" inputmode="numeric" data-i="' + i + '" data-f="packs" value="' + esc(it.packs) + '"></label>'
          : '<label><span class="xs muted">' + esc(t('qty')) + '</span><input class="input input-sm n" type="number" min="0" step="1" inputmode="numeric" data-i="' + i + '" data-f="qty" value="' + esc(it.qty) + '"></label>') +
        '<label><span class="xs muted">' + esc(t('inv.ed.unit')) + ' · ' + esc(t('exVat')) + '</span><input class="input input-sm n" type="number" min="0" step="0.01" inputmode="decimal" data-i="' + i + '" data-f="unit" value="' + esc(it.unit) + '"></label></div></div>';
    }).join('') || '<p class="small muted">' + esc(t('inv.ed.noLines')) + '</p>';
  }

  function editor() {
    var e = order.invoiceEdit;
    var note = e ? '<div class="notice ok ed-note">' + UI.icon('check') + '<span>' + esc(t('inv.ed.editedBy', { who: e.editedBy || '—', when: UI.dateTime(e.editedAt) })) + '</span></div>' : '<div class="notice ed-note">' + UI.icon('info') + '<span>' + esc(t('inv.ed.original')) + '</span></div>';
    var seg = function (k, val, options) { return '<div class="ed-seg" role="radiogroup">' + options.map(function (o) { return '<label><input type="radio" name="seg_' + k + '" data-k="' + k + '" value="' + o[0] + '"' + (String(val) === o[0] ? ' checked' : '') + '><span>' + esc(o[1]) + '</span></label>'; }).join('') + '</div>'; };
    var pays = ['paid', 'pending', 'refunded'].map(function (s) { return '<option value="' + s + '"' + (S.payStatus === s ? ' selected' : '') + '>' + esc(t('pay.' + s)) + '</option>'; }).join('');
    return '<aside class="inv-editor no-print" aria-label="' + esc(t('inv.ed.title')) + '">' +
      '<div class="ed-head"><h2>' + esc(t('inv.ed.title')) + '</h2><p class="small muted">' + esc(t('inv.ed.sub')) + '</p>' + note + '</div>' +
      '<div class="ed-body">' +
        '<section class="ed-sec"><h3>' + esc(t('inv.ed.doc')) + '</h3>' +
          seg('type', S.type, [['zatca', t('inv.type.zatca')], ['simple', t('inv.type.simple')]]) +
          '<div class="ed-lang' + (S.type === 'simple' ? '' : ' hidden') + '">' + fld(t('inv.ed.lang'), seg('lang', docLang(), [['en', 'English'], ['ar', 'العربية']])) + '</div>' +
          fld(t('inv.paper'), seg('paper', S.paper, [['a4', t('inv.paper.a4')], ['80', t('inv.paper.80')]])) +
        '</section>' +
        '<section class="ed-sec"><h3>' + esc(t('inv.ed.items')) + '</h3><div class="ed-items" data-items>' + itemsEditor() + '</div>' +
          '<button type="button" class="btn btn-sm btn-block ed-add" data-add>' + UI.icon('plus', 'ico-sm') + esc(t('inv.ed.addLine')) + '</button></section>' +
        '<section class="ed-sec"><h3>' + esc(t('inv.ed.amounts')) + '</h3><div class="ed-grid3">' +
          fld(t('discount'), inp('discount', S.discount, 'type="number" min="0" step="0.01" inputmode="decimal"')) +
          fld(t('shipping'), inp('shipping', S.shipping, 'type="number" min="0" step="0.01" inputmode="decimal"')) +
          fld(t('inv.ed.vatRate'), inp('vatRate', S.vatRate, 'type="number" min="0" max="100" step="0.01" inputmode="decimal"')) + '</div></section>' +
        '<section class="ed-sec"><h3>' + esc(t('inv.ed.details')) + '</h3><div class="ed-grid2">' +
          fld(t('inv.invoiceNo'), inp('invoiceNo', S.invoiceNo, 'dir="ltr"')) +
          fld(t('inv.ed.issuedAt'), inp('issuedAt', localInput(S.issuedAt), 'type="datetime-local" dir="ltr"')) +
          fld(t('inv.payStatus'), '<select class="select input-sm" data-k="payStatus">' + pays + '</select>', 'ed-wide') + '</div></section>' +
        '<section class="ed-sec"><h3>' + esc(t('inv.ed.buyer')) + '</h3><div class="ed-grid2">' +
          fld(t('inv.name'), inp('buyer.name', S.buyer.name, 'dir="auto"')) + fld(t('inv.company'), inp('buyer.company', S.buyer.company, 'dir="auto"')) +
          fld(t('inv.vatNo'), inp('buyer.vat', S.buyer.vat, 'dir="ltr" inputmode="numeric" maxlength="15"')) + fld(t('inv.crNo'), inp('buyer.cr', S.buyer.cr, 'dir="ltr" inputmode="numeric" maxlength="10"')) +
          fld(t('inv.ed.buyerAddr'), '<textarea class="textarea" rows="2" data-k="buyer.address" dir="auto">' + esc(S.buyer.address) + '</textarea>', 'ed-wide') + '</div></section>' +
        '<section class="ed-sec"><h3>' + esc(t('inv.ed.notes')) + '</h3><textarea class="textarea" rows="2" data-k="notes" dir="auto" placeholder="' + esc(t('inv.ed.notesPh')) + '">' + esc(S.notes) + '</textarea></section>' +
        '<section class="ed-sec"><h3>' + esc(t('inv.ed.show')) + '</h3>' + sw('sku', t('inv.ed.showSku')) + sw('qr', t('inv.ed.showQr')) + sw('bank', t('inv.ed.showBank')) + sw('stamp', t('inv.ed.showStamp')) + sw('terms', t('inv.ed.showTerms')) + '</section>' +
      '</div>' +
      '<div class="ed-foot"><div class="ed-sum"><span class="small muted">' + esc(t('inv.ed.totalDue')) + '</span><span class="strong n" data-sum></span><span class="badge badge-warn ed-dirty' + (dirty ? '' : ' hidden') + '" data-dirty>' + esc(t('inv.ed.unsaved')) + '</span></div>' +
        '<div class="ed-btns"><button type="button" class="btn btn-sm btn-ghost" data-reset' + (order.invoiceEdit || dirty ? '' : ' disabled') + '>' + UI.icon('refresh', 'ico-sm') + esc(t('inv.ed.reset')) + '</button>' +
        '<button type="button" class="btn btn-sm" data-print>' + UI.icon('printer', 'ico-sm') + esc(t('print')) + '</button>' +
        '<button type="button" class="btn btn-sm btn-primary" data-save>' + UI.icon('check', 'ico-sm') + esc(t('inv.ed.save')) + '</button></div></div>' +
      '</aside>';
  }

  /* ---------- render ---------- */
  function renderDoc() {
    var host = app.querySelector('[data-paper]'); if (!host) return;
    var html, c = null;
    if (kind === 'packing') html = packingDoc(docLang());
    else {
      c = calc(S);
      var roll = S.paper === '80';
      html = S.type === 'zatca' ? (roll ? taxRoll(S, c) : taxA4(S, c)) : simpleDoc(S, c, docLang(), roll);
    }
    host.innerHTML = html;
    host.className = 'inv-paper' + (kind === 'invoice' && S.paper === '80' ? ' is-roll' : '');
    if (canEdit && c) {
      var sum = app.querySelector('[data-sum]'); if (sum) sum.textContent = UI.money(c.total);
      c.lines.forEach(function (l, i) { var el = app.querySelector('[data-line="' + i + '"]'); if (el) el.textContent = UI.money(l.taxable); });
      var dd = app.querySelector('[data-dirty]'); if (dd) dd.classList.toggle('hidden', !dirty);
      var rs = app.querySelector('[data-reset]'); if (rs) rs.disabled = !(order.invoiceEdit || dirty);
    }
    pageRule();
    fit();
  }

  function pageRule() {
    var el = document.getElementById('pageRule'), doc = app.querySelector('.doc');
    if (!el) return;
    if (kind === 'invoice' && S.paper === '80' && doc) {
      doc.style.zoom = '';
      var mm = Math.ceil(doc.offsetHeight * 25.4 / 96) + 2;
      el.textContent = '@page { size: 80mm ' + Math.max(mm, 100) + 'mm; margin: 0; }';
    } else el.textContent = '@page { size: A4; margin: 12mm; }';
  }

  function fit() {
    var doc = app.querySelector('.doc'), stage = app.querySelector('.inv-stage');
    if (!doc || !stage) return;
    doc.style.zoom = '';
    var avail = stage.clientWidth - 24, w = doc.offsetWidth;
    if (w > avail && avail > 0) doc.style.zoom = String(Math.max(0.3, avail / w).toFixed(3));
  }

  function renderAll() {
    I18n.apply();
    if (access !== 'ok') return stateScreen(access);
    document.title = (kind === 'packing' ? t('inv.type.packing') : t('inv.type.' + S.type)) + ' ' + order.id + ' · ' + L(DB.settings.brand);
    app.innerHTML = '<div class="inv' + (canEdit ? ' has-editor' : '') + '">' + toolbar() +
      '<div class="inv-body">' + (canEdit ? editor() : '') + '<main class="inv-stage"><div data-paper class="inv-paper"></div></main></div></div>';
    renderDoc();
  }

  /* ---------- events ---------- */
  function markDirty() { dirty = true; }
  function setKey(k, v) {
    var parts = k.split('.');
    if (parts.length === 2) S[parts[0]][parts[1]] = v; else S[k] = v;
    if (['discount', 'shipping', 'vatRate'].indexOf(k) > -1) S.lockedVat = null;
  }

  app.addEventListener('input', function (e) {
    var el = e.target;
    if (!canEdit || !S) return;
    if (el.dataset.i != null) {
      var it = S.items[+el.dataset.i]; if (!it) return;
      var f = el.dataset.f;
      var numeric = f === 'qty' || f === 'unit' || f === 'packs';
      it[f] = numeric ? (el.value === '' ? 0 : num(el.value)) : el.value;
      if (f === 'packs' && it.pack) { it.qty = it.packs * it.pack.qty; var pe = app.querySelector('[data-pcs="' + el.dataset.i + '"]'); if (pe) pe.textContent = t('inv.ed.pcsEq', { n: UI.num(it.qty) }); }
      if (numeric) S.lockedVat = null;
      markDirty(); renderDoc(); return;
    }
    var k = el.dataset.k; if (!k || el.type === 'radio' || el.type === 'checkbox') return;
    var v = el.value;
    if (k === 'issuedAt') { var ts = new Date(v).getTime(); if (!isFinite(ts)) return; v = ts; }
    else if (['discount', 'shipping', 'vatRate'].indexOf(k) > -1) v = v === '' ? 0 : num(v);
    setKey(k, v); markDirty(); renderDoc();
  });

  app.addEventListener('change', function (e) {
    var el = e.target;
    if (el.dataset.tb === 'type') {
      if (el.value === 'packing') kind = 'packing'; else { kind = 'invoice'; S.type = el.value; if (canEdit) markDirty(); }
      return renderAll();
    }
    if (el.dataset.tb === 'paper') { S.paper = el.value; if (canEdit) markDirty(); return renderAll(); }
    if (!canEdit || !S) return;
    var k = el.dataset.k; if (!k) return;
    if (el.type === 'checkbox') { setKey(k, el.checked); markDirty(); renderDoc(); return; }
    if (el.type === 'radio') {
      setKey(k, el.value); markDirty();
      if (k === 'type') { var lg = app.querySelector('.ed-lang'); if (lg) lg.classList.toggle('hidden', el.value !== 'simple'); syncToolbar(); }
      if (k === 'paper') syncToolbar();
      renderDoc();
    }
    if (el.tagName === 'SELECT') { setKey(k, el.value); markDirty(); renderDoc(); }
  });

  function syncToolbar() {
    var ts = app.querySelector('[data-tb="type"]'); if (ts) ts.value = S.type;
    var ps = app.querySelector('[data-tb="paper"]'); if (ps) ps.value = S.paper;
    var bi2 = app.querySelector('.tb-bi'); if (bi2) bi2.classList.toggle('hidden', S.type !== 'zatca');
    else if (S.type === 'zatca') { var holder = app.querySelector('.tb-ctl'); if (holder) { var sp = document.createElement('span'); sp.className = 'badge badge-info tb-bi'; sp.innerHTML = UI.icon('globe') + esc(t('inv.bilingual')); holder.insertBefore(sp, holder.children[1] || null); } }
  }

  app.addEventListener('click', function (e) {
    if (e.target.closest('[data-print]')) { pageRule(); window.print(); return; }
    if (!canEdit) return;
    var del = e.target.closest('[data-del]');
    if (del) { S.items.splice(+del.dataset.del, 1); S.lockedVat = null; markDirty(); redrawItems(); renderDoc(); return; }
    if (e.target.closest('[data-add]')) {
      S.items.push({ en: t('inv.ed.newLineEn'), ar: t('inv.ed.newLineAr'), sku: '', pack: null, packs: 0, qty: 1, unit: 0 });
      S.lockedVat = null; markDirty(); redrawItems(); renderDoc();
      var last = app.querySelector('[data-items] .ed-item:last-child [data-f="en"]'); if (last) { last.focus(); last.select(); }
      return;
    }
    if (e.target.closest('[data-save]')) return save();
    if (e.target.closest('[data-reset]')) return reset();
  });

  function redrawItems() { var box = app.querySelector('[data-items]'); if (box) box.innerHTML = itemsEditor(); }

  function save() {
    if (!S.items.length) { UI.toast(t('inv.ed.noLines'), 'error'); return; }
    if (!String(S.invoiceNo).trim()) { UI.toast(t('inv.ed.needNo'), 'error'); var f = app.querySelector('[data-k="invoiceNo"]'); if (f) f.focus(); return; }
    var o = Orders.byId(order.id); if (!o) return;
    o.invoiceEdit = {
      type: S.type, lang: S.lang || '', paper: S.paper,
      items: S.items.map(function (it) { return { en: String(it.en || ''), ar: String(it.ar || ''), sku: it.sku || '', pack: it.pack ? clone(it.pack) : null, packs: it.pack ? num(it.packs) : 0, qty: num(it.qty), unit: round(num(it.unit)) }; }),
      discount: round(num(S.discount)), shipping: round(num(S.shipping)), vatRate: num(S.vatRate),
      invoiceNo: String(S.invoiceNo).trim(), issuedAt: S.issuedAt,
      buyer: clone(S.buyer), notes: S.notes || '', payStatus: S.payStatus, show: clone(S.show),
      lockedVat: S.lockedVat == null ? null : S.lockedVat,
      editedAt: Date.now(), editedBy: user.name, editedById: user.id
    };
    order = o; DB.save(); dirty = false;
    UI.toast(t('inv.ed.saved'));
    renderAll();
  }

  function reset() {
    UI.confirm(t('inv.ed.resetQ'), { danger: true, ok: t('inv.ed.reset') }).then(function (ok) {
      if (!ok) return;
      var o = Orders.byId(order.id); if (!o) return;
      o.invoiceEdit = null; order = o; DB.save();
      var keepParam = params.type; params.type = ''; S = loadDoc(); params.type = keepParam;
      dirty = false; UI.toast(t('inv.ed.resetDone')); renderAll();
    });
  }

  document.addEventListener('langchange', renderAll);
  window.addEventListener('resize', function () { clearTimeout(fit._t); fit._t = setTimeout(fit, 80); });
  window.addEventListener('beforeprint', function () { var d = app.querySelector('.doc'); if (d) d.style.zoom = ''; pageRule(); });
  window.addEventListener('afterprint', fit);
  window.addEventListener('beforeunload', function (e) { if (dirty && canEdit) { e.preventDefault(); e.returnValue = ''; } });

  if (access === 'ok') S = loadDoc();
  renderAll();
})();
