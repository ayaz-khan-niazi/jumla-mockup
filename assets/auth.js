/* ==========================================================================
   Jumla — sign in / create account / vendor onboarding (login.html)
   URL params: ?tab=signin|register|vendor  ?next=<page>  ?role=admin|vendor|customer
   ========================================================================== */
(function () {
  'use strict';
  var esc = UI.esc;

  I18n.add({
    en: {
      'auth.title': 'Sign in', 'auth.backToStore': 'Back to store',
      'auth.tab.signin': 'Sign in', 'auth.tab.register': 'Create account', 'auth.tab.vendor': 'Become a vendor',
      'auth.signin.h': 'Welcome back', 'auth.signin.p': 'Sign in to order at wholesale prices and manage your account.',
      'auth.register.h': 'Create a buyer account', 'auth.register.p': 'Buy in bulk with quantity pricing, VAT invoices and delivery across the Kingdom.',
      'auth.vendor.h': 'Sell on Jumla', 'auth.vendor.p': 'Apply in a few minutes. Our team reviews every application before your products go live.',
      'auth.side.buyer.h': 'Wholesale clothing, simply ordered.',
      'auth.side.buyer.1': 'Quantity price tiers on every product', 'auth.side.buyer.2': 'ZATCA-compliant VAT invoices', 'auth.side.buyer.3': 'Delivery to every city in the Kingdom',
      'auth.side.vendor.h': 'Grow your wholesale business with Jumla.',
      'auth.side.vendor.1': 'Reach verified business buyers across Saudi Arabia', 'auth.side.vendor.2': 'Jumla handles payment, delivery and customer support', 'auth.side.vendor.3': 'Transparent commission and payouts for every order',
      'auth.forgot': 'Forgot your password? Contact {email}',
      'auth.demo.h': 'Demo accounts', 'auth.demo.p': 'One click to sign in with sample data.',
      'auth.demo.customer': 'Customer (buyer)', 'auth.demo.vendor': 'Vendor', 'auth.demo.pending': 'Vendor with pending application', 'auth.demo.admin': 'Super admin',
      'auth.role.admin': 'This area is for the Jumla team. Please sign in with an admin account.',
      'auth.role.vendor': 'The vendor portal needs a vendor account. Sign in, or apply to become a vendor.',
      'auth.role.customer': 'Please sign in with your buyer account to continue.',
      'auth.signedIn': 'You are signed in as {name}.', 'auth.goPortal': 'Continue',
      'auth.passwordConfirm': 'Confirm password', 'auth.passwordHint': 'At least 6 characters',
      'auth.business': 'Business details', 'auth.businessHint': 'Add these to receive VAT invoices in your company name.',
      'auth.companyName': 'Company name', 'auth.vat15': '15 digits', 'auth.cr10': '10 digits',
      'auth.haveAccount': 'Already have an account?', 'auth.noAccount': 'New to Jumla?',
      'auth.welcome': 'Welcome to Jumla, {name}',
      'auth.err.email': 'Enter a valid email address', 'auth.err.phone': 'Enter a Saudi mobile number, e.g. 05XXXXXXXX',
      'auth.err.password': 'Password must be at least 6 characters', 'auth.err.match': 'Passwords do not match',
      'auth.err.vat15': 'VAT number must be 15 digits', 'auth.err.vat': 'VAT number must be 15 digits, starting and ending with 3',
      'auth.err.cr': 'CR number must be 10 digits', 'auth.err.iban': 'IBAN must be SA followed by 22 digits',
      'auth.err.cats': 'Choose at least one category', 'auth.err.doc': 'Upload this document', 'auth.err.terms': 'Please accept the terms to continue',
      'auth.err.fix': 'Please correct the highlighted fields',
      'auth.step.company': 'Company', 'auth.step.legal': 'Legal & bank', 'auth.step.contact': 'Contact & account', 'auth.step.review': 'Review',
      'auth.stepOf': 'Step {n} of {total}',
      'auth.f.companyEn': 'Trade name (English)', 'auth.f.companyAr': 'Trade name (Arabic)', 'auth.f.address': 'Business address',
      'auth.f.addressPh': 'District, street, building', 'auth.f.cats': 'Product categories', 'auth.f.catsHint': 'Select everything you plan to sell.',
      'auth.f.bank': 'Bank', 'auth.f.bankPick': 'Select your bank', 'auth.f.ibanHint': 'Payouts are transferred to this account. It must be in the company name.',
      'auth.f.crDoc': 'CR certificate', 'auth.f.vatDoc': 'VAT registration certificate', 'auth.f.docHint': 'PDF, JPG or PNG',
      'auth.f.choose': 'Choose file', 'auth.f.replace': 'Replace',
      'auth.f.contactName': 'Contact person', 'auth.f.contactHint': 'The person Jumla will contact about orders and payouts.',
      'auth.f.loginHint': 'You will use this email and password to sign in to the vendor portal.',
      'auth.review.p': 'Check your details before submitting. You can go back to any step to edit.',
      'auth.review.docs': 'Documents',
      'auth.terms': 'I agree to the Jumla vendor agreement, including a commission of {pct}% on the goods value of each delivered order, deducted before payout. The rate may be adjusted by mutual agreement with the platform.',
      'auth.terms3': 'I will accept or reject every new order within {h} hours. Orders not answered in time are cancelled automatically and the buyer is refunded.',
      'auth.termsLink': 'Read the vendor agreement', 'auth.custTerms': 'I agree to the {terms}.',
      'auth.terms2': 'I understand that Jumla handles payment, delivery and customer support, and that buyer details are not shared with vendors.',
      'auth.submitApp': 'Submit application', 'auth.appSent': 'Application submitted',
      'auth.commissionNote': 'Standard commission: {pct}% of goods value per delivered order. No listing or monthly fees.'
    },
    ar: {
      'auth.title': 'تسجيل الدخول', 'auth.backToStore': 'العودة إلى المتجر',
      'auth.tab.signin': 'تسجيل الدخول', 'auth.tab.register': 'إنشاء حساب', 'auth.tab.vendor': 'انضم كمورد',
      'auth.signin.h': 'أهلاً بعودتك', 'auth.signin.p': 'سجّل دخولك للطلب بأسعار الجملة وإدارة حسابك.',
      'auth.register.h': 'إنشاء حساب مشترٍ', 'auth.register.p': 'اشترِ بالجملة بأسعار حسب الكمية، مع فواتير ضريبية وتوصيل لجميع مناطق المملكة.',
      'auth.vendor.h': 'بع على جملة', 'auth.vendor.p': 'قدّم طلبك خلال دقائق. يراجع فريقنا كل طلب قبل عرض منتجاتك للمشترين.',
      'auth.side.buyer.h': 'ملابس بالجملة، بطلب سهل وسريع.',
      'auth.side.buyer.1': 'أسعار متدرجة حسب الكمية لكل منتج', 'auth.side.buyer.2': 'فواتير ضريبية متوافقة مع هيئة الزكاة والضريبة والجمارك', 'auth.side.buyer.3': 'توصيل إلى جميع مدن المملكة',
      'auth.side.vendor.h': 'نمِّ تجارتك بالجملة مع جملة.',
      'auth.side.vendor.1': 'الوصول إلى مشترين تجاريين موثّقين في أنحاء المملكة', 'auth.side.vendor.2': 'جملة تتولى الدفع والتوصيل وخدمة العملاء', 'auth.side.vendor.3': 'عمولة ومستحقات واضحة لكل طلب',
      'auth.forgot': 'نسيت كلمة المرور؟ تواصل معنا على {email}',
      'auth.demo.h': 'حسابات تجريبية', 'auth.demo.p': 'سجّل الدخول بنقرة واحدة باستخدام بيانات تجريبية.',
      'auth.demo.customer': 'عميل (مشترٍ)', 'auth.demo.vendor': 'مورد', 'auth.demo.pending': 'مورد طلبه قيد المراجعة', 'auth.demo.admin': 'المدير العام',
      'auth.role.admin': 'هذه الصفحة مخصصة لفريق جملة. يرجى تسجيل الدخول بحساب إداري.',
      'auth.role.vendor': 'بوابة الموردين تتطلب حساب مورد. سجّل دخولك أو قدّم طلب الانضمام كمورد.',
      'auth.role.customer': 'يرجى تسجيل الدخول بحساب المشتري للمتابعة.',
      'auth.signedIn': 'أنت مسجّل الدخول باسم {name}.', 'auth.goPortal': 'متابعة',
      'auth.passwordConfirm': 'تأكيد كلمة المرور', 'auth.passwordHint': '٦ أحرف على الأقل',
      'auth.business': 'بيانات المنشأة', 'auth.businessHint': 'أضفها لاستلام الفواتير الضريبية باسم منشأتك.',
      'auth.companyName': 'اسم المنشأة', 'auth.vat15': '١٥ رقماً', 'auth.cr10': '١٠ أرقام',
      'auth.haveAccount': 'لديك حساب؟', 'auth.noAccount': 'جديد على جملة؟',
      'auth.welcome': 'أهلاً بك في جملة، {name}',
      'auth.err.email': 'أدخل بريداً إلكترونياً صحيحاً', 'auth.err.phone': 'أدخل رقم جوال سعودي، مثل 05XXXXXXXX',
      'auth.err.password': 'يجب ألا تقل كلمة المرور عن ٦ أحرف', 'auth.err.match': 'كلمتا المرور غير متطابقتين',
      'auth.err.vat15': 'يجب أن يتكون الرقم الضريبي من ١٥ رقماً', 'auth.err.vat': 'يجب أن يتكون الرقم الضريبي من ١٥ رقماً ويبدأ وينتهي بالرقم ٣',
      'auth.err.cr': 'يجب أن يتكون رقم السجل التجاري من ١٠ أرقام', 'auth.err.iban': 'يجب أن يبدأ الآيبان بـ SA ويليه ٢٢ رقماً',
      'auth.err.cats': 'اختر قسماً واحداً على الأقل', 'auth.err.doc': 'يرجى رفع هذا المستند', 'auth.err.terms': 'يرجى الموافقة على الشروط للمتابعة',
      'auth.err.fix': 'يرجى تصحيح الحقول المحددة',
      'auth.step.company': 'المنشأة', 'auth.step.legal': 'البيانات النظامية والبنكية', 'auth.step.contact': 'التواصل والحساب', 'auth.step.review': 'المراجعة',
      'auth.stepOf': 'الخطوة {n} من {total}',
      'auth.f.companyEn': 'الاسم التجاري (بالإنجليزية)', 'auth.f.companyAr': 'الاسم التجاري (بالعربية)', 'auth.f.address': 'عنوان المنشأة',
      'auth.f.addressPh': 'الحي، الشارع، رقم المبنى', 'auth.f.cats': 'أقسام المنتجات', 'auth.f.catsHint': 'اختر كل الأقسام التي تخطط للبيع فيها.',
      'auth.f.bank': 'البنك', 'auth.f.bankPick': 'اختر البنك', 'auth.f.ibanHint': 'تُحوَّل المستحقات إلى هذا الحساب، ويجب أن يكون باسم المنشأة.',
      'auth.f.crDoc': 'شهادة السجل التجاري', 'auth.f.vatDoc': 'شهادة التسجيل في ضريبة القيمة المضافة', 'auth.f.docHint': 'PDF أو JPG أو PNG',
      'auth.f.choose': 'اختر ملفاً', 'auth.f.replace': 'استبدال',
      'auth.f.contactName': 'الشخص المسؤول', 'auth.f.contactHint': 'الشخص الذي يتواصل معه فريق جملة بخصوص الطلبات والمستحقات.',
      'auth.f.loginHint': 'ستستخدم هذا البريد وكلمة المرور لتسجيل الدخول إلى بوابة الموردين.',
      'auth.review.p': 'راجع بياناتك قبل الإرسال. يمكنك الرجوع إلى أي خطوة لتعديلها.',
      'auth.review.docs': 'المستندات',
      'auth.terms': 'أوافق على اتفاقية الموردين في جملة، بما فيها عمولة بنسبة {pct}٪ من قيمة البضاعة لكل طلب مُسلَّم تُخصم قبل التحويل، ويمكن تعديل النسبة باتفاق الطرفين مع المنصة.',
      'auth.terms3': 'ألتزم بقبول كل طلب جديد أو رفضه خلال {h} ساعة، والطلبات التي لا يُرد عليها في الوقت المحدد تُلغى تلقائياً ويُسترد المبلغ للمشتري.',
      'auth.termsLink': 'اقرأ اتفاقية الموردين', 'auth.custTerms': 'أوافق على {terms}.',
      'auth.terms2': 'أدرك أن جملة تتولى الدفع والتوصيل وخدمة العملاء، وأن بيانات المشترين لا تُشارك مع الموردين.',
      'auth.submitApp': 'إرسال الطلب', 'auth.appSent': 'تم إرسال الطلب',
      'auth.commissionNote': 'العمولة القياسية: {pct}٪ من قيمة البضاعة لكل طلب مُسلَّم. بدون رسوم إدراج أو اشتراك شهري.'
    }
  });

  var BANKS = [
    ['Al Rajhi Bank', 'مصرف الراجحي'], ['Saudi National Bank', 'البنك الأهلي السعودي'], ['Riyad Bank', 'بنك الرياض'], ['SABB', 'البنك السعودي الأول'],
    ['Alinma Bank', 'مصرف الإنماء'], ['Banque Saudi Fransi', 'البنك السعودي الفرنسي'], ['Arab National Bank', 'البنك العربي الوطني'],
    ['Bank AlJazira', 'بنك الجزيرة'], ['Bank Albilad', 'بنك البلاد'], ['Saudi Investment Bank', 'البنك السعودي للاستثمار'], ['Gulf International Bank', 'بنك الخليج الدولي']
  ];
  function bankLabel(en) { var b = BANKS.filter(function (x) { return x[0] === en; })[0]; return b ? (I18n.rtl ? b[1] : b[0]) : en; }

  /* ---------- validation helpers ---------- */
  function latin(s) { return String(s == null ? '' : s).replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 0x0660; }).replace(/[۰-۹]/g, function (d) { return d.charCodeAt(0) - 0x06F0; }); }
  function digits(s) { return latin(s).replace(/[\s-]/g, ''); }
  var Valid = {
    email: function (s) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s).trim()); },
    phone: function (s) { return /^(\+966|00966|966|0)?5\d{8}$/.test(digits(s).replace(/[()]/g, '')); },
    cr: function (s) { return /^\d{10}$/.test(digits(s)); },
    vat15: function (s) { return /^\d{15}$/.test(digits(s)); },
    vat: function (s) { return /^3\d{13}3$/.test(digits(s)); },
    iban: function (s) { return /^SA\d{22}$/.test(digits(s).toUpperCase()); }
  };
  function fmtIban(s) { var c = digits(s).toUpperCase(); return c.replace(/(.{4})/g, '$1 ').trim(); }

  /* ---------- state ---------- */
  var params = new URLSearchParams(location.search);
  var roleParam = params.get('role') || '';
  var state = {
    tab: ['signin', 'register', 'vendor'].indexOf(params.get('tab')) > -1 ? params.get('tab') : 'signin',
    signin: {}, register: {}, vendor: { step: 1, categories: [], docs: [] },
    errs: { signin: {}, register: {}, vendor: {} }, formErr: { signin: '', register: '' }
  };
  var STEPS = ['company', 'legal', 'contact', 'review'];

  function safeNext() {
    var n = params.get('next'); if (!n) return '';
    if (/^[a-z][a-z0-9+.-]*:/i.test(n) || n.indexOf('//') === 0 || n.indexOf('\\') > -1 || n.indexOf('login.html') === 0) return '';
    return n;
  }
  function destination(user) {
    var n = safeNext();
    if (n && (!roleParam || roleParam === user.role)) return n;
    return Auth.PORTAL[user.role] || 'index.html';
  }

  /* ---------- small renderers ---------- */
  function errOf(form, name) { var e = state.errs[form][name]; return e ? t(e) : ''; }
  function field(form, name, label, o) {
    o = o || {};
    var id = 'f-' + form + '-' + name, err = errOf(form, name), val = state[form][name] != null ? state[form][name] : '';
    var input = o.type === 'select'
      ? '<select class="select' + (err ? ' invalid' : '') + '" id="' + id + '" name="' + name + '">' + o.options + '</select>'
      : '<input class="input' + (err ? ' invalid' : '') + (o.ltr ? ' ltr' : '') + '" id="' + id + '" name="' + name + '" type="' + (o.type || 'text') + '" value="' + esc(val) + '"' +
        (o.auto ? ' autocomplete="' + o.auto + '"' : '') + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.mode ? ' inputmode="' + o.mode + '"' : '') + (o.dir ? ' dir="' + o.dir + '"' : '') + '>';
    return '<div class="field' + (o.cls ? ' ' + o.cls : '') + '"><label for="' + id + '">' + esc(label) + (o.optional ? ' <span class="muted">(' + esc(t('optional')) + ')</span>' : '') + '</label>' + input +
      (err ? '<div class="err">' + esc(err) + '</div>' : (o.hint ? '<div class="hint">' + esc(o.hint) + '</div>' : '')) + '</div>';
  }
  function formError(form) { return state.formErr[form] ? '<div class="notice danger">' + UI.icon('alert') + '<span>' + esc(state.formErr[form]) + '</span></div>' : ''; }

  function sidePanel() {
    var vendor = state.tab === 'vendor', k = vendor ? 'vendor' : 'buyer';
    return '<aside class="auth-side">' +
      '<a class="brand auth-brand" href="index.html">' + UI.brandHtml(L(DB.settings.tagline)) + '</a>' +
      '<div class="auth-pitch"><h2>' + esc(t('auth.side.' + k + '.h')) + '</h2><ul>' +
      [1, 2, 3].map(function (i) { return '<li>' + UI.icon(vendor ? ['users', 'shield', 'wallet'][i - 1] : ['layers', 'receipt', 'truck'][i - 1]) + '<span>' + esc(t('auth.side.' + k + '.' + i)) + '</span></li>'; }).join('') +
      '</ul></div><p class="auth-legal">' + esc(t('foot.rights', { y: new Date().getFullYear() })) + '</p></aside>';
  }

  function tabs() {
    return '<div class="tabs auth-tabs" role="tablist">' + ['signin', 'register', 'vendor'].map(function (k) {
      return '<button type="button" role="tab" class="tab' + (state.tab === k ? ' active' : '') + '" aria-selected="' + (state.tab === k) + '" data-tab="' + k + '">' + esc(t('auth.tab.' + k)) + '</button>';
    }).join('') + '</div>';
  }

  function banners() {
    var u = Auth.user(), out = '';
    if (roleParam && t('auth.role.' + roleParam) !== 'auth.role.' + roleParam && (!u || u.role !== roleParam)) {
      out += '<div class="notice warn">' + UI.icon('info') + '<span>' + esc(t('auth.role.' + roleParam)) + '</span></div>';
    }
    if (u) {
      out += '<div class="notice auth-signed">' + '<span class="avatar">' + esc(UI.initials(u.name)) + '</span><span class="grow">' + esc(t('auth.signedIn', { name: u.name })) + '</span>' +
        '<a class="btn btn-sm btn-primary" href="' + esc(destination(u)) + '">' + esc(t('auth.goPortal')) + '</a><button type="button" class="btn btn-sm" data-logout>' + esc(t('signOut')) + '</button></div>';
    }
    return out ? '<div class="col auth-banners">' + out + '</div>' : '';
  }

  /* ---------- panels ---------- */
  function signinPanel() {
    var demos = [['buyer@jumla.sa', 'buyer123', 'auth.demo.customer', 'cart'], ['vendor@jumla.sa', 'vendor123', 'auth.demo.vendor', 'store'], ['pending@jumla.sa', 'vendor123', 'auth.demo.pending', 'clock'], ['admin@jumla.sa', 'admin123', 'auth.demo.admin', 'shield']];
    return '<div class="auth-head"><h1>' + esc(t('auth.signin.h')) + '</h1><p>' + esc(t('auth.signin.p')) + '</p></div>' +
      '<form class="col auth-form" data-form="signin" novalidate>' + formError('signin') +
      field('signin', 'email', t('email'), { type: 'email', auto: 'email', ltr: true, dir: 'ltr' }) +
      field('signin', 'password', t('password'), { type: 'password', auto: 'current-password' }) +
      '<button class="btn btn-primary btn-lg btn-block" type="submit">' + esc(t('signIn')) + '</button>' +
      '<p class="small muted center">' + esc(t('auth.forgot', { email: DB.settings.company.email })) + '</p></form>' +
      '<div class="auth-demo"><div class="row between"><div><h4>' + esc(t('auth.demo.h')) + '</h4><p class="xs muted">' + esc(t('auth.demo.p')) + '</p></div></div><div class="auth-demo-list">' +
      demos.map(function (d) {
        return '<button type="button" class="auth-demo-btn" data-demo="' + d[0] + '" data-pass="' + d[1] + '">' + UI.icon(d[3]) + '<span class="grow"><span class="strong">' + esc(t(d[2])) + '</span><span class="xs muted ltr">' + d[0] + ' · ' + d[1] + '</span></span>' + UI.icon('arrowRight', 'ico-sm') + '</button>';
      }).join('') + '</div></div>';
  }

  function registerPanel() {
    var s = state.register, openBiz = s.company || s.vat || s.cr || state.errs.register.vat || state.errs.register.cr;
    return '<div class="auth-head"><h1>' + esc(t('auth.register.h')) + '</h1><p>' + esc(t('auth.register.p')) + '</p></div>' +
      '<form class="col auth-form" data-form="register" novalidate>' + formError('register') +
      field('register', 'name', t('name'), { auto: 'name' }) +
      '<div class="grid g2 auth-g2">' + field('register', 'email', t('email'), { type: 'email', auto: 'email', ltr: true, dir: 'ltr' }) +
      field('register', 'phone', t('phone'), { type: 'tel', auto: 'tel', ph: '05XXXXXXXX', dir: 'ltr', mode: 'tel' }) + '</div>' +
      field('register', 'password', t('password'), { type: 'password', auto: 'new-password', hint: t('auth.passwordHint') }) +
      '<details class="auth-biz"' + (openBiz ? ' open' : '') + '><summary>' + UI.icon('building') + '<span class="grow">' + esc(t('auth.business')) + ' <span class="muted">(' + esc(t('optional')) + ')</span></span>' + UI.icon('chevronDown', 'ico-sm') + '</summary>' +
      '<div class="col"><p class="xs muted">' + esc(t('auth.businessHint')) + '</p>' + field('register', 'company', t('auth.companyName'), { auto: 'organization' }) +
      '<div class="grid g2 auth-g2">' + field('register', 'vat', t('vatNumber'), { ph: t('auth.vat15'), mode: 'numeric', dir: 'ltr' }) + field('register', 'cr', t('crNumber'), { ph: t('auth.cr10'), mode: 'numeric', dir: 'ltr' }) + '</div></div></details>' +
      '<label class="check auth-terms"><input type="checkbox" name="terms"' + (s.terms ? ' checked' : '') + '><span>' + esc(t('auth.custTerms', { terms: '#T#' })).replace('#T#', '<a href="index.html#/info/terms" target="_blank" rel="noopener">' + esc(t('terms')) + '</a>') + '</span></label>' +
      (errOf('register', 'terms') ? '<div class="err small">' + esc(errOf('register', 'terms')) + '</div>' : '') +
      '<button class="btn btn-primary btn-lg btn-block" type="submit">' + esc(t('signUp')) + '</button>' +
      '<p class="small muted center">' + esc(t('auth.haveAccount')) + ' <button type="button" class="linkbtn" data-tab="signin">' + esc(t('signIn')) + '</button></p></form>';
  }

  /* ---------- vendor onboarding ---------- */
  function stepsBar() {
    var n = state.vendor.step;
    return '<div class="auth-steps"><div class="row between xs muted"><span>' + esc(t('auth.stepOf', { n: n, total: STEPS.length })) + '</span><span class="strong" style="color:var(--ink)">' + esc(t('auth.step.' + STEPS[n - 1])) + '</span></div>' +
      '<div class="steps mt-1">' + STEPS.map(function (k, i) { return '<div class="step' + (i < n ? ' done' : '') + '"><div class="bar"></div><div class="lbl truncate">' + esc(t('auth.step.' + k)) + '</div></div>'; }).join('') + '</div></div>';
  }
  function docField(type, label) {
    var a = state.vendor, doc = a.docs.filter(function (d) { return d.type === type; })[0], err = errOf('vendor', 'doc_' + type);
    return '<div class="field"><span class="label">' + esc(label) + '</span><label class="auth-file' + (err ? ' invalid' : '') + (doc ? ' has' : '') + '">' +
      '<input type="file" accept=".pdf,.jpg,.jpeg,.png" data-doc="' + type + '">' + UI.icon(doc ? 'file' : 'upload') +
      '<span class="grow truncate">' + (doc ? '<span class="strong">' + esc(doc.name) + '</span>' : '<span class="muted">' + esc(t('auth.f.docHint')) + '</span>') + '</span>' +
      '<span class="btn btn-sm">' + esc(t(doc ? 'auth.f.replace' : 'auth.f.choose')) + '</span></label>' + (err ? '<div class="err">' + esc(err) + '</div>' : '') + '</div>';
  }
  function vendorStep() {
    var a = state.vendor, n = a.step, body = '';
    if (n === 1) {
      body = '<div class="grid g2 auth-g2">' + field('vendor', 'companyEn', t('auth.f.companyEn'), { auto: 'organization', dir: 'ltr' }) + field('vendor', 'companyAr', t('auth.f.companyAr'), { dir: 'rtl' }) + '</div>' +
        field('vendor', 'city', t('city'), { type: 'select', options: '<option value="">—</option>' + DB.cities.map(function (c) { return '<option value="' + c.id + '"' + (a.city === c.id ? ' selected' : '') + '>' + esc(L(c)) + '</option>'; }).join('') }) +
        field('vendor', 'address', t('auth.f.address'), { ph: t('auth.f.addressPh'), auto: 'street-address' }) +
        '<div class="field"><span class="label">' + esc(t('auth.f.cats')) + '</span><div class="auth-cats">' + DB.categories.map(function (c) {
          return '<label class="auth-cat"><input type="checkbox" name="categories" data-multi value="' + c.id + '"' + (a.categories.indexOf(c.id) > -1 ? ' checked' : '') + '><span>' + esc(L(c)) + '</span></label>';
        }).join('') + '</div>' + (errOf('vendor', 'categories') ? '<div class="err">' + esc(errOf('vendor', 'categories')) + '</div>' : '<div class="hint">' + esc(t('auth.f.catsHint')) + '</div>') + '</div>';
    } else if (n === 2) {
      body = '<div class="grid g2 auth-g2">' + field('vendor', 'cr', t('crNumber'), { ph: t('auth.cr10'), mode: 'numeric', dir: 'ltr' }) + field('vendor', 'vat', t('vatNumber'), { ph: '3XXXXXXXXXXXXX3', mode: 'numeric', dir: 'ltr' }) + '</div>' +
        field('vendor', 'bank', t('auth.f.bank'), { type: 'select', options: '<option value="">' + esc(t('auth.f.bankPick')) + '</option>' + BANKS.map(function (b) { return '<option value="' + esc(b[0]) + '"' + (a.bank === b[0] ? ' selected' : '') + '>' + esc(bankLabel(b[0])) + '</option>'; }).join('') }) +
        field('vendor', 'iban', t('iban'), { ph: 'SA00 0000 0000 0000 0000 0000', dir: 'ltr', hint: t('auth.f.ibanHint') }) +
        '<div class="grid g2 auth-g2">' + docField('cr', t('auth.f.crDoc')) + docField('vat', t('auth.f.vatDoc')) + '</div>';
    } else if (n === 3) {
      body = field('vendor', 'contactName', t('auth.f.contactName'), { auto: 'name', hint: t('auth.f.contactHint') }) +
        '<div class="grid g2 auth-g2">' + field('vendor', 'phone', t('phone'), { type: 'tel', auto: 'tel', ph: '05XXXXXXXX', dir: 'ltr', mode: 'tel' }) + field('vendor', 'email', t('email'), { type: 'email', auto: 'email', dir: 'ltr' }) + '</div>' +
        '<div class="grid g2 auth-g2">' + field('vendor', 'password', t('password'), { type: 'password', auto: 'new-password', hint: t('auth.passwordHint') }) + field('vendor', 'password2', t('auth.passwordConfirm'), { type: 'password', auto: 'new-password' }) + '</div>' +
        '<p class="xs muted">' + esc(t('auth.f.loginHint')) + '</p>';
    } else {
      var cats = a.categories.map(function (id) { var c = Catalog.cat(id); return c ? L(c) : id; }).join(I18n.rtl ? '، ' : ', ');
      var row = function (k, v, cls) { return '<div class="auth-dl-row"><dt>' + esc(k) + '</dt><dd>' + (cls ? '<span class="' + cls + '">' + esc(v || '—') + '</span>' : esc(v || '—')) + '</dd></div>'; };
      var sec = function (step, title, rows) { return '<div class="auth-review"><div class="row between"><h4>' + esc(title) + '</h4><button type="button" class="btn btn-ghost btn-sm" data-goto="' + step + '">' + UI.icon('edit', 'ico-sm') + esc(t('edit')) + '</button></div><dl>' + rows + '</dl></div>'; };
      body = '<p class="small muted">' + esc(t('auth.review.p')) + '</p>' +
        sec(1, t('auth.step.company'), row(t('auth.f.companyEn'), a.companyEn) + row(t('auth.f.companyAr'), a.companyAr) + row(t('city'), Catalog.city(a.city)) + row(t('auth.f.address'), a.address) + row(t('auth.f.cats'), cats)) +
        sec(2, t('auth.step.legal'), row(t('crNumber'), digits(a.cr), 'ltr') + row(t('vatNumber'), digits(a.vat), 'ltr') + row(t('auth.f.bank'), bankLabel(a.bank)) + row(t('iban'), fmtIban(a.iban || ''), 'ltr') +
          row(t('auth.review.docs'), a.docs.map(function (d) { return d.name; }).join(' · '))) +
        sec(3, t('auth.step.contact'), row(t('auth.f.contactName'), a.contactName) + row(t('phone'), a.phone, 'ltr') + row(t('email'), a.email, 'ltr')) +
        '<div class="notice">' + UI.icon('percent') + '<span>' + esc(t('auth.commissionNote', { pct: DB.settings.defaultCommission })) + '</span></div>' +
        '<label class="check auth-terms"><input type="checkbox" name="terms"' + (a.terms ? ' checked' : '') + '><span>' + esc(t('auth.terms', { pct: DB.settings.defaultCommission })) + ' ' + esc(t('auth.terms3', { h: DB.settings.acceptHours || 24 })) + ' ' + esc(t('auth.terms2')) +
          ' <a href="index.html#/info/vendor-terms" target="_blank" rel="noopener">' + esc(t('auth.termsLink')) + '</a></span></label>' +
        (errOf('vendor', 'terms') ? '<div class="err small">' + esc(errOf('vendor', 'terms')) + '</div>' : '');
    }
    return '<div class="auth-head"><h1>' + esc(t('auth.vendor.h')) + '</h1><p>' + esc(t('auth.vendor.p')) + '</p></div>' + stepsBar() +
      '<form class="col auth-form" data-form="vendor" novalidate>' + body +
      '<div class="row auth-nav">' + (n > 1 ? '<button type="button" class="btn btn-lg" data-back>' + UI.icon('arrowLeft', 'ico-sm') + esc(t('back')) + '</button>' : '<span></span>') +
      '<button type="submit" class="btn btn-primary btn-lg grow">' + esc(t(n < STEPS.length ? 'continue' : 'auth.submitApp')) + (n < STEPS.length ? UI.icon('arrowRight', 'ico-sm') : '') + '</button></div>' +
      (n === 1 ? '<p class="small muted center">' + esc(t('auth.haveAccount')) + ' <button type="button" class="linkbtn" data-tab="signin">' + esc(t('signIn')) + '</button></p>' : '') + '</form>';
  }

  /* ---------- render ---------- */
  var app = document.getElementById('app');
  function render() {
    document.title = L(DB.settings.brand) + ' · ' + t('auth.tab.' + state.tab);
    var panel = state.tab === 'signin' ? signinPanel() : state.tab === 'register' ? registerPanel() : vendorStep();
    app.innerHTML = '<div class="auth' + (state.tab === 'vendor' ? ' auth-wide' : '') + '">' + sidePanel() +
      '<main class="auth-main"><div class="auth-top"><a class="btn btn-ghost btn-sm" href="index.html">' + UI.icon('arrowLeft', 'ico-sm') + esc(t('auth.backToStore')) + '</a>' +
      '<a class="brand auth-brand-sm" href="index.html">' + UI.brandHtml() + '</a>' + UI.langToggle() + '</div>' +
      '<div class="auth-card">' + banners() + tabs() + '<div class="auth-panel">' + panel + '</div></div></main></div>';
  }

  /* collect the current form's values into state (so language switches and step changes keep them) */
  function collect() {
    var f = app.querySelector('form[data-form]'); if (!f) return;
    var data = UI.formData(f), s = state[f.dataset.form];
    Object.keys(data).forEach(function (k) { s[k] = data[k]; });
  }
  function setTab(k) {
    collect(); state.tab = k;
    params.set('tab', k); history.replaceState(null, '', location.pathname + '?' + params.toString());
    render(); window.scrollTo(0, 0);
  }

  /* ---------- validation ---------- */
  function check(form, rules) {
    var e = {};
    rules.forEach(function (r) { if (!e[r[0]] && !r[1]) e[r[0]] = r[2]; });
    state.errs[form] = e;
    return !Object.keys(e).length;
  }
  function req(v) { return String(v == null ? '' : v).trim() !== ''; }
  function emailTaken(email) { return DB.users.some(function (u) { return u.email.toLowerCase() === String(email).trim().toLowerCase(); }); }

  function validateStep(n) {
    var a = state.vendor;
    if (n === 1) return check('vendor', [['companyEn', req(a.companyEn), 'required'], ['companyAr', req(a.companyAr), 'required'], ['city', req(a.city), 'required'], ['address', req(a.address), 'required'], ['categories', a.categories.length > 0, 'auth.err.cats']]);
    if (n === 2) return check('vendor', [['cr', req(a.cr), 'required'], ['cr', Valid.cr(a.cr), 'auth.err.cr'], ['vat', req(a.vat), 'required'], ['vat', Valid.vat(a.vat), 'auth.err.vat'],
      ['bank', req(a.bank), 'required'], ['iban', req(a.iban), 'required'], ['iban', Valid.iban(a.iban), 'auth.err.iban'],
      ['doc_cr', a.docs.some(function (d) { return d.type === 'cr'; }), 'auth.err.doc'], ['doc_vat', a.docs.some(function (d) { return d.type === 'vat'; }), 'auth.err.doc']]);
    if (n === 3) return check('vendor', [['contactName', req(a.contactName), 'required'], ['phone', req(a.phone), 'required'], ['phone', Valid.phone(a.phone), 'auth.err.phone'],
      ['email', req(a.email), 'required'], ['email', Valid.email(a.email), 'auth.err.email'], ['email', !emailTaken(a.email), 'err.emailUsed'],
      ['password', String(a.password || '').length >= 6, 'auth.err.password'], ['password2', a.password2 === a.password, 'auth.err.match']]);
    return check('vendor', [['terms', !!a.terms, 'auth.err.terms']]);
  }
  function focusFirstError() {
    var el = app.querySelector('.invalid'); if (el) { if (el.focus) el.focus(); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  }

  /* ---------- actions ---------- */
  function doLogin(email, password, form) {
    var r = Auth.login(email, password);
    if (!r.ok) { state.formErr[form] = r.error; state.errs.signin = { email: ' ', password: ' ' }; render(); focusFirstError(); return; }
    location.href = destination(r.user);
  }

  app.addEventListener('submit', function (e) {
    var f = e.target.closest('form[data-form]'); if (!f) return;
    e.preventDefault(); collect();
    var form = f.dataset.form, s = state[form];
    if (form === 'signin') {
      state.formErr.signin = '';
      if (!check('signin', [['email', req(s.email), 'required'], ['email', Valid.email(s.email), 'auth.err.email'], ['password', req(s.password), 'required']])) { render(); focusFirstError(); return; }
      doLogin(s.email, s.password, 'signin');
    } else if (form === 'register') {
      state.formErr.register = '';
      var ok = check('register', [['name', req(s.name), 'required'], ['email', req(s.email), 'required'], ['email', Valid.email(s.email), 'auth.err.email'], ['email', !emailTaken(s.email), 'err.emailUsed'],
        ['phone', req(s.phone), 'required'], ['phone', Valid.phone(s.phone), 'auth.err.phone'], ['password', String(s.password || '').length >= 6, 'auth.err.password'],
        ['vat', !s.vat || Valid.vat15(s.vat), 'auth.err.vat15'], ['cr', !s.cr || Valid.cr(s.cr), 'auth.err.cr'], ['terms', !!s.terms, 'auth.err.terms']]);
      if (!ok) { render(); focusFirstError(); return; }
      var r = Auth.registerCustomer({ name: s.name, email: s.email, phone: s.phone, password: s.password, company: s.company, vat: digits(s.vat), cr: digits(s.cr) });
      if (!r.ok) { state.formErr.register = r.error; render(); return; }
      UI.toast(t('auth.welcome', { name: s.name }));
      var n = safeNext();
      location.href = n && (!roleParam || roleParam === 'customer') ? n : 'index.html';
    } else if (form === 'vendor') {
      var a = state.vendor;
      if (!validateStep(a.step)) { render(); focusFirstError(); return; }
      if (a.step < STEPS.length) { a.step++; state.errs.vendor = {}; render(); app.querySelector('.auth-card').scrollIntoView({ block: 'start' }); return; }
      var res = Auth.applyVendor({
        companyEn: a.companyEn, companyAr: a.companyAr, city: a.city, address: a.address, categories: a.categories.slice(),
        cr: digits(a.cr), vat: digits(a.vat), bank: a.bank, iban: fmtIban(a.iban), docs: a.docs.slice(),
        contactName: a.contactName, phone: a.phone, email: a.email, password: a.password
      });
      if (!res.ok) { a.step = 3; state.errs.vendor = { email: 'err.emailUsed' }; render(); focusFirstError(); return; }
      UI.toast(t('auth.appSent'));
      location.href = 'vendor.html';
    }
  });

  app.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-tab]'))) { setTab(b.dataset.tab); return; }
    if ((b = e.target.closest('[data-demo]'))) { doLogin(b.dataset.demo, b.dataset.pass, 'signin'); return; }
    if (e.target.closest('[data-logout]')) { Auth.logout(); render(); return; }
    if (e.target.closest('[data-back]')) { collect(); state.vendor.step = Math.max(1, state.vendor.step - 1); state.errs.vendor = {}; render(); return; }
    if ((b = e.target.closest('[data-goto]'))) { collect(); state.vendor.step = +b.dataset.goto; state.errs.vendor = {}; render(); return; }
  });

  app.addEventListener('change', function (e) {
    var inp = e.target.closest('[data-doc]'); if (!inp) return;
    collect();
    var a = state.vendor, type = inp.dataset.doc, file = inp.files && inp.files[0];
    a.docs = a.docs.filter(function (d) { return d.type !== type; });
    if (file) { a.docs.push({ type: type, name: file.name }); delete state.errs.vendor['doc_' + type]; }
    render();
  });

  /* clear a field's error as soon as the user edits it */
  app.addEventListener('input', function (e) {
    var el = e.target; if (!el.name || !el.classList.contains('invalid')) return;
    el.classList.remove('invalid');
    var err = el.closest('.field') && el.closest('.field').querySelector('.err'); if (err) err.remove();
  });

  document.addEventListener('langchange', function () { collect(); render(); });

  render();
  window.JumlaAuth = { Valid: Valid, state: state };
})();
