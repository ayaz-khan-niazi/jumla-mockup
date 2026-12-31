/* ==========================================================================
   Jumla — super admin portal (admin.js)
   Loaded after core.js by admin.html. Plain script (no modules), works from file://.

   Sections
     1. Shared helpers (DOM, formatting, form controls, filter state)
     2. Dashboard
     3. Orders (list + detail)
     4. Products (list, form, quick edit, review)
     5. Vendors (list + detail)
     6. Customers
     7. Discounts (coupons + product discounts)
     8. Payouts (vendor settlements)
     9. Reports
    10. Settings
    10b. Returns, support tickets, notifications (+ top-bar bell)
    11. Translations (adm.* keys)
    12. Boot
   ========================================================================== */
(function () {
  'use strict';

  var DAY = 86400000;
  var esc = UI.esc, icon = UI.icon;

  /* ======================================================================
     1. SHARED HELPERS
     ====================================================================== */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function money(v) { return UI.money(v); }
  function sum(list, fn) { return Pricing.round(list.reduce(function (a, x) { return a + (Number(fn(x)) || 0); }, 0)); }
  function uid(p) { return p + '_' + Math.random().toString(36).slice(2, 9); }
  function lc(s) { return String(s == null ? '' : s).toLowerCase(); }
  function match(q, fields) { q = lc(q).trim(); return !q || fields.some(function (f) { return lc(f).indexOf(q) > -1; }); }

  /** Router re-uses the same #view element, so every screen renders into a fresh child (listeners die with it). */
  function mount(el, html) { var root = document.createElement('div'); root.className = 'adm'; root.innerHTML = html; el.appendChild(root); return root; }
  /** delegated listener */
  function on(root, type, sel, fn) { root.addEventListener(type, function (e) { var x = e.target.closest(sel); if (x && root.contains(x)) fn(x, e); }); }
  /** wire [data-act] buttons to a handler map, and table rows with data-href to navigation */
  function actions(root, map) {
    on(root, 'click', '[data-act]', function (b, e) { var fn = map[b.dataset.act]; if (fn) { e.preventDefault(); fn(b, e); } });
    on(root, 'click', 'tr[data-href]', function (tr, e) { if (e.target.closest('button, a, input, select, label')) return; location.hash = tr.dataset.href; });
  }
  /** persist + redraw current screen and sidebar badges */
  function commit(msg) { DB.save(); if (msg) UI.toast(msg); Router.refresh(); }

  function dayStart(ts) { var d = new Date(ts == null ? Date.now() : ts); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function toDateInput(ts) { if (!ts) return ''; var d = new Date(ts); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function fromDateInput(s, endOfDay) { if (!s) return null; var p = s.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2]); if (endOfDay) d.setHours(23, 59, 59, 999); return d.getTime(); }
  function keyDate(key) { var p = key.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).getTime(); }
  function pct(n) { return UI.num(n, n % 1 ? 1 : 0) + '%'; }

  /* ---- page building blocks ---- */
  function pageHead(sub, right, title) {
    return '<div class="page-head"><div>' + (title ? '<h2>' + title + '</h2>' : '') + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div><div class="row row-wrap">' + (right || '') + '</div></div>';
  }
  function backLink(hash, label) { return '<a class="adm-back" href="' + hash + '">' + icon('arrowLeft', 'ico-sm') + esc(label) + '</a>'; }
  function tabs(items, active) {
    return '<div class="tabs" role="tablist">' + items.map(function (i) {
      return '<button type="button" role="tab" class="tab ' + (i.id === active ? 'active' : '') + '" data-tab="' + esc(i.id) + '" aria-selected="' + (i.id === active) + '">' + esc(i.label) + (i.count != null ? '<span class="count">' + i.count + '</span>' : '') + '</button>';
    }).join('') + '</div>';
  }
  function seg(items, active, attr) {
    return '<div class="adm-seg" role="group">' + items.map(function (i) { return '<button type="button" ' + attr + '="' + esc(i[0]) + '" class="' + (i[0] === active ? 'active' : '') + '">' + esc(i[1]) + '</button>'; }).join('') + '</div>';
  }
  /** head: [[label, cls]]; rows: html strings */
  function table(head, rows, emptyHtml, foot) {
    if (!rows.length) return emptyHtml || UI.empty(t('adm.empty.filter'), t('adm.empty.filterText'), 'search');
    return '<div class="table-wrap"><table class="table"><thead><tr>' + head.map(function (h) { return '<th class="' + (h[1] || '') + '">' + esc(h[0]) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody>' + (foot || '') + '</table></div>';
  }
  function card(title, body, right, cls) {
    return '<section class="card ' + (cls || '') + '">' + (title ? '<div class="card-head"><h3>' + esc(title) + '</h3>' + (right ? '<div class="row">' + right + '</div>' : '') + '</div>' : '') + body + '</section>';
  }
  function kpi(label, value, sub, ic) {
    return '<div class="card stat"><div class="k">' + (ic ? icon(ic, 'ico-sm') : '') + esc(label) + '</div><div class="v">' + value + '</div>' + (sub ? '<div class="d">' + sub + '</div>' : '') + '</div>';
  }
  function kv(pairs, cls) {
    return '<dl class="adm-kv ' + (cls || '') + '">' + pairs.filter(Boolean).map(function (p) { return '<dt>' + esc(p[0]) + '</dt><dd>' + (p[1] == null || p[1] === '' ? '<span class="muted">—</span>' : p[1]) + '</dd>'; }).join('') + '</dl>';
  }
  function iconBtn(act, ic, title, extra) { return '<button type="button" class="btn btn-ghost btn-icon btn-sm" data-act="' + act + '" title="' + esc(title) + '" aria-label="' + esc(title) + '" ' + (extra || '') + '>' + icon(ic) + '</button>'; }
  function more(n, shown) { return n > shown ? '<div class="adm-more">' + esc(t('adm.showingOf', { n: shown, total: n })) + '</div>' : ''; }

  /* ---- form controls ---- */
  function fld(label, control, hint, cls) { return '<div class="field ' + (cls || '') + '"><label>' + esc(label) + '</label>' + control + (hint ? '<span class="hint">' + esc(hint) + '</span>' : '') + '</div>'; }
  /** English-content fields (name ends in "En", or "en") stay left-to-right inside the Arabic UI */
  function dirAttr(name, extra) { return (/En$|^en$/.test(name) && !/\bdir=/.test(extra || '')) ? ' dir="ltr"' : ''; }
  function inp(name, val, extra) { return '<input class="input" name="' + name + '" value="' + esc(val == null ? '' : val) + '"' + dirAttr(name, extra) + ' ' + (extra || '') + '>'; }
  function num(name, val, extra) { return inp(name, val, 'type="number" inputmode="decimal" ' + (extra || '')); }
  function txa(name, val, extra) { return '<textarea class="textarea" name="' + name + '"' + dirAttr(name, extra) + ' ' + (extra || '') + '>' + esc(val == null ? '' : val) + '</textarea>'; }
  function sel(name, opts, val, extra) {
    return '<select class="select" ' + (name ? 'name="' + name + '" ' : '') + (extra || '') + '>' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(val == null ? '' : val) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>';
  }
  function toggle(name, checked, label, extra) {
    return '<label class="adm-toggle"><span class="switch"><input type="checkbox" ' + (name ? 'name="' + name + '" ' : '') + (checked ? 'checked ' : '') + (extra || '') + '><span></span></span>' + (label ? '<span>' + esc(label) + '</span>' : '') + '</label>';
  }
  function searchBox(val, ph) { return '<label class="search">' + icon('search') + '<input class="input" type="search" data-f="q" value="' + esc(val) + '" placeholder="' + esc(ph) + '" aria-label="' + esc(t('search')) + '"></label>'; }
  /** bind [data-f] inputs/selects to a filter-state object; calls draw() on change */
  function bindFilters(root, st, draw) {
    function upd(x) { st[x.dataset.f] = x.value; draw(); }
    on(root, 'input', 'input[data-f]', upd);
    on(root, 'change', 'select[data-f]', upd);
  }
  function fail(msg) { UI.toast(msg, 'error'); return false; }

  /* ---- data lookups ---- */
  function vendorsSorted() { return DB.vendors.slice().sort(function (a, b) { return L(a.company).localeCompare(L(b.company)); }); }
  function sellerOpts(allLabel) {
    return [['', allLabel || t('adm.allSellers')], ['platform', L(DB.settings.brand) + ' — ' + t('adm.own')]].concat(vendorsSorted().map(function (v) { return [v.id, L(v.company)]; }));
  }
  function catOpts(allLabel) { return (allLabel ? [['', allLabel]] : []).concat(DB.categories.map(function (c) { return [c.id, L(c)]; })); }
  function catName(id) { var c = Catalog.cat(id); return c ? L(c) : (id || '—'); }
  function payName(id) { var m = DB.settings.payments.filter(function (p) { return p.id === id; })[0]; return m ? L(m.name) : (id || '—'); }
  function delName(id) { var m = DB.settings.delivery.filter(function (d) { return d.id === id; })[0]; return m ? L(m.name) : (id || '—'); }
  function buyerName(o) { return (o.buyer && o.buyer.name) || (Orders.customer(o) || {}).name || '—'; }
  function customers() { return DB.users.filter(function (u) { return u.role === 'customer'; }); }
  function userById(id) { return DB.users.filter(function (u) { return u.id === id; })[0] || null; }
  function sellerCell(id) {
    return '<span class="strong">' + esc(Catalog.sellerName(id)) + '</span><span class="sub"><span class="adm-tag ' + (id === 'platform' ? 'own">' + esc(t('adm.own')) : 'ven">' + esc(t('vendor'))) + '</span></span>';
  }
  function pendingProducts() { return DB.products.filter(function (p) { return p.status === 'pending'; }); }
  function pendingVendors() { return DB.vendors.filter(function (v) { return v.status === 'pending'; }); }
  function newOrders() { return DB.orders.filter(function (o) { return o.status === 'placed'; }); }
  function bankPending() { return DB.orders.filter(function (o) { return o.payment && o.payment.status === 'pending' && Orders.isValid(o); }); }
  function stockAlerts() { return DB.products.filter(function (p) { return p.sellerId === 'platform' && p.status === 'approved' && Catalog.stockState(p) !== 'in'; }); }
  /** vendor orders still waiting for the vendor to accept (late = past the window, reminder sent) */
  function waitingOrders() { return DB.orders.filter(function (o) { return !!Orders.acceptState(o); }); }
  function lateOrders() { return waitingOrders().filter(function (o) { return Orders.acceptState(o).late; }); }
  function openReturns() { return DB.orders.filter(function (o) { return o.returnReq && o.returnReq.status === 'requested'; }); }
  function cancelEntry(o) { return o.timeline.filter(function (x) { return x.status === 'cancelled'; })[0] || null; }

  /* ---- packs: quantities are stored in pieces, always a multiple of the pack size ---- */
  function packsText(n) { return t('packsN', { n: UI.num(n) }); }
  function pcsText(n) { return UI.num(n) + ' ' + t('pcs'); }
  /** "Pack of 12 · S-2, M-4 …" with the size list kept left-to-right inside Arabic text */
  function packHtml(x) {
    var k = x && x.pack; if (!k) return '';
    return esc(t('packOf', { n: UI.num(k.qty) })) + (k.sizes ? ' · <span dir="ltr">' + esc(k.sizes) + '</span>' : '');
  }
  function rrBadge(s) { return '<span class="badge ' + ({ requested: 'badge-warn', approved: 'badge-ok', rejected: 'badge-danger' }[s] || '') + '">' + esc(t('rr.' + s)) + '</span>'; }
  /** acceptance state under the status badge in order lists (waiting / late), or the reason of a cancelled vendor order */
  function acceptSub(o) {
    var a = Orders.acceptState(o);
    if (a) return '<span class="sub"><span class="badge ' + (a.late ? 'badge-danger' : 'badge-warn') + '">' + icon('clock', 'ico-sm') + esc(a.late ? t('adm.acc.lateShort') : t('adm.acc.waitShort')) + '</span></span>' +
      '<span class="sub">' + esc(a.late ? t('adm.acc.cancelIn', { left: UI.timeLeft(a.msLeft) }) : UI.timeLeft(a.msLeft)) + '</span>';
    var r = o.status === 'cancelled' && Orders.cancelReason(o);
    return r ? '<span class="sub adm-reason">' + esc(t('cancel.' + r)) + '</span>' : '';
  }

  /** filter state per screen (kept while navigating). Links like #/orders?status=placed reset + preset it. */
  var DEFAULTS = {
    dash: { period: '30' },
    orders: { tab: 'all', q: '', seller: '', pay: '' },
    products: { tab: 'all', q: '', seller: '', cat: '' },
    vendors: { tab: 'all', q: '' },
    customers: { q: '' },
    discounts: { tab: 'coupons' },
    returns: { tab: 'open' },
    support: { tab: 'open' },
    reports: { preset: '30', from: '', to: '', seller: '' }
  };
  var S = JSON.parse(JSON.stringify(DEFAULTS));
  function takeQuery(route, query, map) {
    var keys = Object.keys(map).filter(function (k) { return query[k] != null; });
    if (!keys.length) return;
    S[route] = JSON.parse(JSON.stringify(DEFAULTS[route]));
    keys.forEach(function (k) { S[route][map[k]] = query[k]; });
    try { history.replaceState(null, '', location.pathname + location.search + '#/' + route); } catch (e) { /* file:// in some browsers */ }
  }

  /* ======================================================================
     2. DASHBOARD
     ====================================================================== */
  function periodRange(p) {
    var now = Date.now(), start = dayStart();
    if (p === 'today') return { from: start, to: now };
    return { from: start - (Number(p) - 1) * DAY, to: now };
  }
  function delta(cur, prev) {
    if (!prev) return cur ? '<span class="muted">' + esc(t('adm.dash.noPrev')) + '</span>' : '';
    var d = (cur - prev) / prev * 100, cls = d >= 0 ? 'up' : 'down';
    return '<span class="adm-delta ' + cls + '">' + (d >= 0 ? '+' : '−') + UI.num(Math.abs(d), 0) + '%</span> ' + esc(t('adm.dash.vsPrev'));
  }

  function screenDashboard(el) {
    var st = S.dash, rg = periodRange(st.period), span = rg.to - rg.from;
    var R = Reports.build({ from: rg.from, to: rg.to });
    var P = Reports.build({ from: rg.from - span, to: rg.from - 1 });

    /* chart */
    var chart;
    if (st.period === 'today') {
      var hours = []; for (var h = 0; h < 24; h++) hours.push({ label: String(h).padStart(2, '0'), value: 0 });
      R.orders.forEach(function (o) { hours[new Date(o.createdAt).getHours()].value += o.total; });
      hours.forEach(function (x) { x.title = x.label + ':00 · ' + money(x.value); });
      chart = UI.chartBars(hours, { height: 200, maxLabels: 8 });
    } else {
      chart = UI.chartLine(Reports.series(R, rg.from, rg.to).map(function (d) { return { label: UI.dateShort(keyDate(d.date)), value: d.total }; }), { height: 200 });
    }

    /* needs attention */
    var attn = [
      [pendingVendors().length, 'adm.attn.vendors', 'store', '#/vendors?status=pending', 'warn'],
      [pendingProducts().length, 'adm.attn.products', 'tag', '#/products?status=pending', 'warn'],
      [lateOrders().length, 'adm.attn.late', 'alert', '#/orders?status=waiting', 'danger'],
      [waitingOrders().length - lateOrders().length, 'adm.attn.waiting', 'clock', '#/orders?status=waiting', 'warn'],
      [newOrders().length - waitingOrders().length, 'adm.attn.orders', 'box', '#/orders?status=placed', 'info'],
      [openReturns().length, 'adm.attn.returns', 'refresh', '#/returns', 'warn'],
      [Support.openCount(), 'adm.attn.tickets', 'phone', '#/support', 'info'],
      [bankPending().length, 'adm.attn.bank', 'wallet', '#/orders?pay=pending', 'info'],
      [stockAlerts().length, 'adm.attn.stock', 'alert', '#/products?status=stock&seller=platform', 'danger']
    ].filter(function (a) { return a[0] > 0; });
    var attnHtml = attn.length
      ? '<ul class="adm-attn">' + attn.map(function (a) { return '<li><a href="' + a[3] + '"><span class="ic ' + a[4] + '">' + icon(a[2]) + '</span><span>' + esc(t(a[1])) + '</span><span class="n">' + a[0] + '</span>' + icon('chevronRight', 'ico-sm') + '</a></li>'; }).join('') + '</ul>'
      : '<div class="adm-ok">' + icon('check') + esc(t('adm.attn.none')) + '</div>';

    /* latest notifications (opening the Notifications screen marks them read) */
    var ntfs = Notify.list('admin').slice().sort(function (a, b) { return b.at - a.at; }).slice(0, 5);
    var ntfHtml = ntfs.length ? ntfList(ntfs) : '<div class="adm-ok">' + icon('bell') + esc(t('ntf.empty')) + '</div>';

    /* recent orders */
    var recent = DB.orders.slice().sort(function (a, b) { return b.createdAt - a.createdAt; }).slice(0, 6);
    var recentHtml = table([[t('order')], [t('customer')], [t('adm.seller')], [t('total'), 'end'], [t('status')]], recent.map(function (o) {
      return '<tr class="click" data-href="#/orders/' + esc(o.id) + '"><td><span class="strong">' + esc(o.id) + '</span><span class="sub">' + esc(UI.dateTime(o.createdAt)) + '</span></td><td>' + esc(buyerName(o)) + '</td><td>' + esc(Catalog.sellerName(o.sellerId)) + '</td><td class="end num nowrap">' + money(o.total) + '</td><td>' + UI.statusBadge(o.status) + '</td></tr>';
    }), UI.empty(t('adm.orders.empty'), '', 'box'));

    /* top products */
    var top = R.top.slice(0, 5);
    var topHtml = top.length ? table([[t('product')], [t('adm.units'), 'end'], [t('adm.sales'), 'end']], top.map(function (x) {
      var p = Catalog.byId(x.productId);
      return '<tr><td><div class="adm-prod">' + (p ? UI.thumb(p) : '<span class="thumb">' + Art.shape(x.art || 'tshirt', '#0e6b4e') + '</span>') + '<div><div class="strong">' + esc(p ? L(p.name) : x.name) + '</div><span class="sub">' + esc(Catalog.sellerName(x.sellerId)) + '</span></div></div></td><td class="end num">' + UI.num(x.units) + '</td><td class="end num nowrap">' + money(x.total) + '</td></tr>';
    })) : UI.empty(t('adm.noSales'), '', 'chart');

    /* own vs vendor split */
    var tot = R.platformGoods + R.vendorGoods, a = tot ? R.platformGoods / tot * 100 : 50;
    var splitHtml = '<div class="card-pad"><div class="adm-split"><i class="a" style="width:' + a + '%"></i><i class="b" style="width:' + (100 - a) + '%"></i></div>' +
      '<div class="adm-legend"><div><div class="k">' + esc(t('adm.dash.ownSales')) + '</div><div class="v">' + money(R.platformGoods) + '</div><div class="small muted">' + pct(Math.round(a)) + '</div></div>' +
      '<div><div class="k b">' + esc(t('adm.dash.vendorSales')) + '</div><div class="v">' + money(R.vendorGoods) + '</div><div class="small muted">' + pct(Math.round(100 - a)) + ' · ' + esc(t('adm.dash.commissionEarned')) + ' ' + money(R.commission) + '</div></div></div>' +
      '<p class="xs muted mt-2">' + esc(t('adm.dash.goodsNote')) + '</p></div>';

    var root = mount(el,
      pageHead(t('adm.dash.sub'), seg([['today', t('today')], ['7', t('last7')], ['30', t('last30')], ['90', t('last90')]], st.period, 'data-period')) +
      '<div class="adm-kpis">' +
        kpi(t('adm.kpi.sales'), money(R.total), delta(R.total, P.total), 'wallet') +
        kpi(t('orders'), UI.num(R.count), delta(R.count, P.count), 'box') +
        kpi(t('adm.kpi.units'), UI.num(R.units), delta(R.units, P.units), 'layers') +
        kpi(t('adm.kpi.revenue'), money(R.platformRevenue), esc(t('adm.kpi.revenueHint')), 'chart') +
        kpi(t('adm.kpi.aov'), money(R.aov), delta(R.aov, P.aov), 'receipt') +
      '</div>' +
      '<div class="adm-detail"><div>' +
        card(t('adm.dash.salesChart'), '<div class="card-pad">' + chart + '</div>', '<span class="small muted">' + esc(t('adm.inclVat')) + '</span>') +
        card(t('adm.dash.recent'), recentHtml, '<a class="btn btn-sm btn-ghost" href="#/orders">' + esc(t('adm.viewAll')) + icon('chevronRight', 'ico-sm') + '</a>') +
      '</div><div>' +
        card(t('adm.dash.attention'), attnHtml) +
        card(t('ntf.title'), ntfHtml, '<a class="btn btn-sm btn-ghost" href="#/notifications">' + esc(t('adm.viewAll')) + icon('chevronRight', 'ico-sm') + '</a>') +
        card(t('adm.dash.split'), splitHtml) +
      '</div></div>' +
      card(t('adm.dash.top'), topHtml, '<a class="btn btn-sm btn-ghost" href="#/reports">' + esc(t('reports')) + icon('chevronRight', 'ico-sm') + '</a>'));

    on(root, 'click', '[data-period]', function (b) { st.period = b.dataset.period; Router.refresh(); });
    actions(root, {});
  }

  /* ======================================================================
     3. ORDERS
     ====================================================================== */
  function orderRow(o) {
    var units = Orders.units(o);
    return '<tr class="click" data-href="#/orders/' + esc(o.id) + '">' +
      '<td class="nowrap"><span class="strong">' + esc(o.id) + '</span><span class="sub ltr">' + esc(o.invoiceNo || '') + '</span></td>' +
      '<td class="nowrap">' + esc(UI.date(o.createdAt)) + '<span class="sub">' + esc(new Date(o.createdAt).toLocaleTimeString(I18n.rtl ? 'ar-SA-u-nu-latn' : 'en-GB', { hour: '2-digit', minute: '2-digit' })) + '</span></td>' +
      '<td>' + esc(buyerName(o)) + (o.buyer && o.buyer.company ? '<span class="sub">' + esc(o.buyer.company) + '</span>' : '') + '</td>' +
      '<td class="adm-sellercol">' + sellerCell(o.sellerId) + '</td>' +
      '<td class="nowrap">' + esc(packsText(Orders.packs(o))) + '<span class="sub">' + esc(pcsText(units)) + ' · ' + esc(t('adm.nItems', { n: o.items.length })) + '</span></td>' +
      '<td class="end num nowrap strong">' + money(o.total) + '</td>' +
      '<td>' + UI.payBadge(o.payment.status) + '<span class="sub">' + esc(payName(o.payment.method)) + '</span></td>' +
      '<td>' + UI.statusBadge(o.status) + acceptSub(o) + (o.returnReq ? '<span class="sub">' + rrBadge(o.returnReq.status) + '</span>' : '') + '</td></tr>';
  }
  var ORDER_HEAD = function () { return [[t('order')], [t('date')], [t('customer')], [t('adm.seller')], [t('adm.items')], [t('total'), 'end'], [t('adm.payment')], [t('status')]]; };

  function orderCSV(list, name) {
    var rows = [['Order', 'Invoice', 'Date', 'Customer', 'Company', 'Buyer VAT', 'City', 'Seller', 'Items', 'Packs', 'Pieces', 'Item details', 'Subtotal', 'Discount', 'Coupon', 'Delivery', 'VAT', 'Total', 'Payment method', 'Payment status', 'Status', 'Vendor acceptance', 'Cancel reason', 'Return request', 'Receipt type', 'Delivery method', 'Tracking']];
    list.forEach(function (o) {
      var details = o.items.map(function (it) { var k = it.pack || {}; return it.sku + ' x ' + (it.packs || 0) + ' packs (pack of ' + (k.qty || 1) + (k.sizes ? ': ' + k.sizes : '') + ') = ' + it.qty + ' pcs'; }).join(' | ');
      var a = Orders.acceptState(o), ce = cancelEntry(o);
      rows.push([o.id, o.invoiceNo, toDateInput(o.createdAt), buyerName(o), o.buyer && o.buyer.company, o.buyer && o.buyer.vat, Catalog.city(o.address && o.address.city), Catalog.sellerName(o.sellerId), o.items.length, Orders.packs(o), Orders.units(o), details, o.subtotal, o.discount, o.coupon, o.shipping, o.vat, o.total, payName(o.payment.method), o.payment.status, o.status,
        a ? (a.late ? 'late - reminder sent' : 'waiting') : '', o.status === 'cancelled' ? [Orders.cancelReason(o), ce && ce.note].filter(Boolean).join(': ') : '', o.returnReq ? o.returnReq.status : '', o.receiptType, delName(o.deliveryMethod), o.tracking]);
    });
    UI.downloadCSV(name, rows);
  }

  function screenOrders(el, args, query) {
    if (args[0]) return orderDetail(el, args[0]);
    takeQuery('orders', query, { status: 'tab', pay: 'pay', seller: 'seller', q: 'q' });
    var st = S.orders;
    var root = mount(el,
      pageHead(t('adm.orders.sub'), '<button type="button" class="btn" data-act="export">' + icon('download') + esc(t('export')) + '</button>') +
      '<div class="card"><div data-tabs></div><div class="toolbar">' + searchBox(st.q, t('adm.orders.searchPh')) +
      sel('', sellerOpts(), st.seller, 'data-f="seller" aria-label="' + esc(t('adm.seller')) + '"') +
      sel('', [['', t('adm.allPayments')], ['paid', t('pay.paid')], ['pending', t('pay.pending')], ['refunded', t('pay.refunded')]], st.pay, 'data-f="pay" aria-label="' + esc(t('adm.payment')) + '"') +
      '</div><div data-list></div></div>');

    function base() {
      return DB.orders.filter(function (o) {
        if (st.seller && o.sellerId !== st.seller) return false;
        if (st.pay && o.payment.status !== st.pay) return false;
        var c = Orders.customer(o) || {};
        return match(st.q, [o.id, o.invoiceNo, buyerName(o), o.buyer && o.buyer.company, c.email, c.phone, o.tracking]);
      }).sort(function (a, b) { return b.createdAt - a.createdAt; });
    }
    var current = [];
    function draw() {
      var list = base(), counts = { all: list.length };
      Orders.STATUSES.forEach(function (s) { counts[s] = list.filter(function (o) { return o.status === s; }).length; });
      var waiting = list.filter(function (o) { return !!Orders.acceptState(o); }).sort(function (a, b) {
        var x = Orders.acceptState(a), y = Orders.acceptState(b); return (y.late - x.late) || (x.msLeft - y.msLeft);
      });
      $('[data-tabs]', root).innerHTML = tabs([{ id: 'all', label: t('all'), count: counts.all }, { id: 'waiting', label: t('adm.acc.tab'), count: waiting.length }].concat(Orders.STATUSES.map(function (s) { return { id: s, label: t('st.' + s), count: counts[s] }; })), st.tab);
      current = st.tab === 'all' ? list : st.tab === 'waiting' ? waiting : list.filter(function (o) { return o.status === st.tab; });
      $('[data-list]', root).innerHTML = table(ORDER_HEAD(), current.map(orderRow), DB.orders.length ? null : UI.empty(t('adm.orders.empty'), '', 'box'));
    }
    bindFilters(root, st, draw);
    on(root, 'click', '[data-tab]', function (b) { st.tab = b.dataset.tab; draw(); });
    actions(root, { 'export': function () { orderCSV(current, 'jumla-orders-' + toDateInput(Date.now()) + '.csv'); } });
    draw();
  }

  function addressHtml(a) {
    if (!a || !a.city) return '<span class="muted">—</span>';
    return [esc(a.name), a.phone ? '<span class="ltr">' + esc(a.phone) + '</span>' : '', esc([a.building, a.street].filter(Boolean).join(' ')), esc(a.district), esc([Catalog.city(a.city), a.postal].filter(Boolean).join(' '))].filter(Boolean).join('<br>');
  }

  function orderDetail(el, id) {
    var o = Orders.byId(id);
    if (!o) { mount(el, backLink('#/orders', t('orders')) + UI.empty(t('adm.notFound'), '', 'box')); return; }
    var cust = Orders.customer(o) || {}, isVendor = o.sellerId !== 'platform', e = Orders.earnings(o), v = Catalog.vendorById(o.sellerId);
    var vatPct = Math.round((o.vatRate || DB.settings.vatRate) * 100);

    var itemsHtml = table([[t('product')], [t('packs'), 'end'], [t('adm.pieces'), 'end'], [t('adm.pricePiece'), 'end'], [t('total'), 'end']], o.items.map(function (it) {
      var pq = (it.pack && it.pack.qty) || 1;
      return '<tr><td><div class="adm-prod">' + UI.itemThumb(it) + '<div><div class="strong">' + esc(L(it.name)) + '</div><span class="sub ltr">' + esc(it.sku) + '</span><span class="sub">' + packHtml(it) + '</span></div></div></td>' +
        '<td class="end num strong">' + UI.num(it.packs || Math.round(it.qty / pq)) + '</td><td class="end num">' + UI.num(it.qty) + '</td>' +
        '<td class="end num nowrap">' + money(it.unitPrice) + '<span class="sub">' + money(Pricing.round(it.unitPrice * pq)) + ' ' + esc(t('perPack')) + '</span></td><td class="end num nowrap strong">' + money(it.lineTotal) + '</td></tr>';
    }));
    var totalsHtml = '<div class="card-pad adm-sum">' +
      '<div><span class="muted">' + esc(t('subtotal')) + '</span><span class="num">' + money(o.subtotal) + '</span></div>' +
      (o.discount ? '<div><span class="muted">' + esc(t('discount')) + (o.coupon ? ' <span class="badge ltr">' + esc(o.coupon) + '</span>' : '') + '</span><span class="num">− ' + money(o.discount) + '</span></div>' : '') +
      '<div><span class="muted">' + esc(t('shipping')) + '</span><span class="num">' + (o.shipping ? money(o.shipping) : esc(t('free'))) + '</span></div>' +
      '<div><span class="muted">' + esc(t('vat', { pct: vatPct })) + '</span><span class="num">' + money(o.vat) + '</span></div>' +
      '<div class="grand"><span>' + esc(t('grandTotal')) + '</span><span class="num">' + money(o.total) + '</span></div>' +
      '<div class="small muted">' + icon('receipt', 'ico-sm') + ' ' + esc(t('rc.' + o.receiptType)) + (o.invoiceEdit ? ' · ' + esc(t('adm.order.invoiceEdited')) : '') + '</div></div>';

    var tl = o.timeline.slice();
    if (o.reminderAt) tl.push({ status: '_reminder', at: o.reminderAt, by: 'system' });
    tl.sort(function (a, b) { return a.at - b.at; });
    var timelineHtml = '<div class="card-pad"><ul class="timeline">' + tl.map(function (x, i) {
      return '<li class="done ' + (i === tl.length - 1 ? 'current' : '') + '"><div class="t">' + esc(x.status === '_reminder' ? t('adm.acc.reminderSent') : t('st.' + x.status)) + '</div><div class="s">' + esc(UI.dateTime(x.at)) + ' · ' + esc(t('by.' + (x.by || 'system'))) + '</div>' +
        (x.reason ? '<div class="small mt-1 strong">' + esc(t('cancel.' + x.reason)) + '</div>' : '') +
        (x.note ? '<div class="small mt-1">' + (x.reason === 'rejected' ? esc(t('adm.acc.vendorReason')) + ' ' : '') + esc(x.note) + '</div>' : '') + '</li>';
    }).join('') + '</ul></div>';

    /* vendor acceptance: waiting / late (reminder sent) / why it was cancelled */
    var acc = Orders.acceptState(o), accHtml = '', ce = cancelEntry(o), cr = o.status === 'cancelled' ? Orders.cancelReason(o) : '';
    if (acc) {
      accHtml = '<div class="notice ' + (acc.late ? 'danger' : 'warn') + ' adm-acc">' + icon('clock') + '<div class="grow">' +
        '<strong>' + esc(acc.late ? t('adm.acc.lateTitle') : t('adm.acc.waitTitle', { name: Catalog.sellerName(o.sellerId) })) + '</strong>' +
        '<div>' + esc(acc.late ? t('adm.acc.lateText', { date: UI.dateTime(o.reminderAt || acc.deadline), at: UI.dateTime(acc.cancelAt), left: UI.timeLeft(acc.msLeft) }) : t('adm.acc.waitText', { date: UI.dateTime(acc.deadline), left: UI.timeLeft(acc.msLeft), grace: DB.settings.acceptGraceHours })) + '</div>' +
        '<div class="small mt-1">' + esc(t('adm.acc.adminCan')) + '</div>' +
        '<div class="adm-demo mt-2"><button type="button" class="btn btn-sm" data-act="ff" title="' + esc(t('adm.acc.demoHint')) + '">' + icon('bolt', 'ico-sm') + esc(t('adm.acc.demo')) + '</button><span class="xs">' + esc(t('adm.acc.demoHint')) + '</span></div>' +
        '</div></div>';
    } else if (cr) {
      accHtml = '<div class="notice danger">' + icon('alert') + '<div class="grow"><strong>' + esc(t('cancel.' + cr)) + '</strong>' + (ce ? ' · ' + esc(UI.dateTime(ce.at)) : '') +
        (ce && ce.note ? '<div class="mt-1">' + esc(t('adm.acc.vendorReason')) + ' ' + esc(ce.note) + '</div>' : '') +
        '<div class="small mt-1">' + esc(t('adm.acc.refundNote')) + '</div></div></div>';
    }
    var retHtml = o.returnReq ? returnHtml(o) : '';

    var next = Orders.next(o, 'admin');
    var statusHtml = '<div class="card-pad col">' +
      '<div class="row between"><span class="muted small">' + esc(t('adm.order.current')) + '</span>' + UI.statusBadge(o.status) + '</div>' +
      (next.length ? '<div class="col" style="gap:8px">' + next.map(function (s) {
        var danger = s === 'cancelled' || s === 'returned';
        return '<button type="button" class="btn ' + (danger ? 'btn-danger' : 'btn-primary') + ' btn-block" data-act="status" data-to="' + s + '">' + icon(danger ? 'x' : 'check') + esc(t('adm.to.' + s)) + '</button>';
      }).join('') + '</div>' : '<p class="small muted">' + esc(t('adm.order.final')) + '</p>') + '</div>';

    var custHtml = '<div class="card-pad">' + kv([
      [t('name'), esc(buyerName(o))],
      [t('company'), esc(o.buyer && o.buyer.company)],
      [t('vatNumber'), o.buyer && o.buyer.vat ? '<span class="ltr">' + esc(o.buyer.vat) + '</span>' : ''],
      [t('crNumber'), o.buyer && o.buyer.cr ? '<span class="ltr">' + esc(o.buyer.cr) + '</span>' : ''],
      [t('email'), cust.email ? '<a class="ltr" href="mailto:' + esc(cust.email) + '">' + esc(cust.email) + '</a>' : ''],
      [t('phone'), cust.phone ? '<span class="ltr">' + esc(cust.phone) + '</span>' : '']
    ]) + (cust.id ? '<a class="btn btn-sm mt-2" href="#/customers?open=' + esc(cust.id) + '">' + icon('user', 'ico-sm') + esc(t('adm.order.viewCustomer')) + '</a>' : '') + '</div>';

    var delHtml = '<div class="card-pad">' + kv([
      [t('adm.method'), esc(delName(o.deliveryMethod))],
      [t('address'), addressHtml(o.address)]
    ]) + '<div class="field mt-2"><label>' + esc(t('adm.tracking')) + '</label><div class="row"><input class="input ltr" data-tracking value="' + esc(o.tracking || '') + '" placeholder="SMSA…"><button type="button" class="btn" data-act="tracking">' + esc(t('save')) + '</button></div></div>' +
      (o.notes ? '<div class="adm-sec">' + esc(t('adm.order.notes')) + '</div><div class="adm-quote">' + esc(o.notes) + '</div>' : '') + '</div>';

    var sellerHtml = '<div class="card-pad">' + kv([
      [t('adm.seller'), esc(Catalog.sellerName(o.sellerId)) + (v ? ' <a class="small" style="color:var(--brand)" href="#/vendors/' + esc(v.id) + '">' + esc(t('view')) + '</a>' : '')],
      [t('adm.type'), esc(isVendor ? t('adm.vendorOrder') : t('adm.ownOrder'))]
    ].concat(isVendor ? [
      [t('adm.goods'), money(e.goods)],
      [t('adm.commission') + ' (' + pct(o.commissionRate || 0) + ')', money(e.commission)],
      [t('adm.vendorNet'), '<span class="strong">' + money(e.net) + '</span>'],
      [t('adm.payout'), '<span class="badge ' + (o.payoutStatus === 'paid' ? 'badge-ok' : 'badge-warn') + '">' + esc(t('po.' + (o.payoutStatus || 'na'))) + '</span>']
    ] : [])) + '</div>';

    var payHtml = '<div class="card-pad">' + kv([
      [t('adm.method'), esc(payName(o.payment.method))],
      [t('status'), UI.payBadge(o.payment.status)]
    ]) + (o.payment.status === 'pending' && Orders.isValid(o) ? '<button type="button" class="btn btn-primary btn-block mt-2" data-act="paid">' + icon('check') + esc(t('adm.order.markPaid')) + '</button>' : '') + '</div>';

    var docs = '<a class="btn" target="_blank" rel="noopener" href="invoice.html?order=' + encodeURIComponent(o.id) + '">' + icon('receipt') + esc(t('adm.doc.invoice')) + '</a>' +
      '<a class="btn btn-dark" target="_blank" rel="noopener" href="invoice.html?order=' + encodeURIComponent(o.id) + '&edit=1">' + icon('edit') + esc(t('adm.doc.edit')) + '</a>' +
      '<a class="btn" target="_blank" rel="noopener" href="invoice.html?order=' + encodeURIComponent(o.id) + '&doc=packing">' + icon('file') + esc(t('adm.doc.packing')) + '</a>';

    var root = mount(el,
      '<div>' + backLink('#/orders', t('orders')) +
      pageHead(UI.dateTime(o.createdAt) + ' · ' + t('adm.invoiceNo') + ' ' + (o.invoiceNo || '—'), docs, esc(t('order')) + ' ' + esc(o.id) + ' ' + UI.statusBadge(o.status) + ' ' + UI.payBadge(o.payment.status)) + '</div>' +
      accHtml +
      '<div class="adm-detail"><div>' +
        card(t('adm.items') + ' · ' + packsText(Orders.packs(o)) + ' · ' + pcsText(Orders.units(o)), itemsHtml + totalsHtml) +
        (retHtml ? card(t('adm.ret.request'), retHtml, rrBadge(o.returnReq.status)) : '') +
        card(t('adm.timeline'), timelineHtml) +
      '</div><div>' +
        card(t('adm.order.status'), statusHtml) +
        card(t('customer'), custHtml) +
        card(t('delivery'), delHtml) +
        card(t('adm.payment'), payHtml) +
        card(t('adm.seller'), sellerHtml) +
      '</div></div>');

    actions(root, Object.assign({}, returnActs, {
      ff: function () {
        Orders.fastForward(o.id);
        commit(o.status === 'cancelled' ? t('adm.acc.ffCancelled') : t('adm.acc.ffReminder'));
      },
      status: function (b) { changeStatus(o, b.dataset.to); },
      paid: function () {
        UI.confirm(t('adm.order.markPaidQ', { total: money(o.total) })).then(function (ok) {
          if (!ok) return;
          Orders.setPayment(o.id, 'paid');
          o.timeline.push({ status: o.status, at: Date.now(), by: 'admin', note: t('adm.order.paymentNote') });
          commit(t('adm.order.paidDone'));
        });
      },
      tracking: function () { o.tracking = $('[data-tracking]', root).value.trim(); commit(t('saved')); }
    }));
  }

  /* ---- return requests (shown on the order page and on the Returns screen) ---- */
  function returnHtml(o) {
    var r = o.returnReq;
    return '<div class="card-pad">' + kv([
      [t('adm.ret.reason'), '<span class="strong">' + esc(t('rreason.' + r.reason)) + '</span>'],
      [t('adm.ret.note'), r.note ? '<div class="adm-quote">' + esc(r.note) + '</div>' : ''],
      [t('adm.ret.requested'), esc(UI.dateTime(r.at))],
      r.decidedAt ? [t('adm.ret.decided'), esc(UI.dateTime(r.decidedAt))] : null,
      r.reply ? [t('adm.ret.reply'), '<div class="adm-quote">' + esc(r.reply) + '</div>'] : null
    ]) + (r.status === 'requested' ? '<p class="small muted mt-2">' + esc(t('adm.ret.approveNote')) + '</p><div class="row row-wrap mt-1" style="gap:8px">' +
      '<button type="button" class="btn btn-danger" data-act="ret-no" data-id="' + esc(o.id) + '">' + icon('x') + esc(t('adm.ret.decline')) + '</button>' +
      '<button type="button" class="btn btn-primary" data-act="ret-yes" data-id="' + esc(o.id) + '">' + icon('check') + esc(t('adm.ret.approve')) + '</button></div>' : '') + '</div>';
  }
  function decideReturn(id, approve) {
    UI.promptText(t(approve ? 'adm.ret.approveTitle' : 'adm.ret.declineTitle', { id: id }), { label: t('adm.ret.replyLabel'), placeholder: t(approve ? 'adm.ret.replyPhYes' : 'adm.ret.replyPhNo'), danger: !approve, ok: t(approve ? 'adm.ret.approve' : 'adm.ret.decline') }).then(function (reply) {
      if (reply == null) return;
      Orders.decideReturn(id, approve, reply);
      commit(t(approve ? 'adm.ret.approved' : 'adm.ret.declined', { id: id }));
    });
  }
  var returnActs = {
    'ret-yes': function (b) { decideReturn(b.dataset.id, true); },
    'ret-no': function (b) { decideReturn(b.dataset.id, false); }
  };

  function changeStatus(o, to) {
    var label = t('adm.to.' + to);
    /* confirming a vendor order that waits for acceptance = accepting it on the vendor's behalf */
    if (to === 'confirmed' && o.status === 'placed') { Orders.accept(o.id); commit(t('adm.order.updated', { status: t('st.confirmed') })); return; }
    if (to === 'cancelled' || to === 'returned') {
      UI.promptText(label, { label: t('adm.reasonFor'), required: true, danger: true, ok: label }).then(function (reason) {
        if (reason == null) return;
        Orders.setStatus(o.id, to, { note: reason, by: 'admin' });
        commit(t('adm.order.updated', { status: t('st.' + to) }));
      });
      return;
    }
    if (to === 'shipped') {
      UI.modal({
        title: label, size: 'sm',
        body: fld(t('adm.tracking'), '<input class="input ltr" data-v value="' + esc(o.tracking || '') + '" placeholder="SMSA…">', t('adm.order.trackingHint')),
        actions: [{ label: t('cancel'), kind: 'ghost' }, { label: label, kind: 'primary', onClick: function (close, m) {
          var tr = $('[data-v]', m).value.trim(); close();
          Orders.setStatus(o.id, 'shipped', { tracking: tr, by: 'admin' });
          commit(t('adm.order.updated', { status: t('st.shipped') }));
        } }]
      });
      return;
    }
    Orders.setStatus(o.id, to, { by: 'admin' });
    commit(t('adm.order.updated', { status: t('st.' + to) }));
  }

  /* ======================================================================
     4. PRODUCTS
     ====================================================================== */
  var PROD_TABS = ['all', 'live', 'pending', 'rejected', 'hidden', 'stock'];
  function prodTab(p, tab) {
    switch (tab) {
      case 'live': return Catalog.isLive(p);
      case 'pending': return p.status === 'pending';
      case 'rejected': return p.status === 'rejected';
      case 'hidden': return p.status === 'approved' && !p.active;
      case 'stock': return p.status === 'approved' && Catalog.stockState(p) !== 'in';
      default: return true;
    }
  }
  function discountCell(p) {
    var d = Catalog.discountPct(p);
    if (!d) return p.discount && p.discount.pct ? '<span class="badge">' + esc(t('adm.expired')) + '</span>' : '<span class="muted">—</span>';
    return '<span class="badge badge-gold">−' + pct(d) + '</span>' + (p.discount.until ? '<span class="sub">' + esc(t('adm.until', { date: UI.dateShort(p.discount.until) })) + '</span>' : '');
  }
  function prodStatusCell(p) {
    var b = UI.productStatusBadge(p);
    if (p.status === 'approved' && p.active && !Catalog.isLive(p)) b += '<span class="sub">' + esc(t('adm.prod.sellerInactive')) + '</span>';
    if (p.status === 'rejected' && p.rejectReason) b += '<span class="sub truncate" style="max-width:180px" title="' + esc(p.rejectReason) + '">' + esc(p.rejectReason) + '</span>';
    return b;
  }
  function prodActions(p) {
    if (p.status === 'pending' || p.status === 'rejected') {
      return '<div class="adm-acts"><button type="button" class="btn btn-sm ' + (p.status === 'pending' ? 'btn-primary' : '') + '" data-act="review" data-id="' + esc(p.id) + '">' + esc(t('adm.prod.review')) + '</button>' +
        iconBtn('edit', 'edit', t('edit'), 'data-id="' + esc(p.id) + '"') + iconBtn('del', 'trash', t('delete'), 'data-id="' + esc(p.id) + '"') + '</div>';
    }
    return '<div class="adm-acts">' + iconBtn('quick', 'bolt', t('adm.prod.quick'), 'data-id="' + esc(p.id) + '"') + iconBtn('edit', 'edit', t('edit'), 'data-id="' + esc(p.id) + '"') +
      iconBtn('vis', p.active ? 'eyeOff' : 'eye', p.active ? t('adm.prod.hide') : t('adm.prod.show'), 'data-id="' + esc(p.id) + '"') +
      iconBtn('del', 'trash', t('delete'), 'data-id="' + esc(p.id) + '"') + '</div>';
  }
  function productRow(p) {
    return '<tr><td><div class="adm-prod">' + UI.thumb(p) + '<div><div class="strong">' + esc(L(p.name)) + (p.featured ? ' ' + icon('star', 'ico-sm') : '') + '</div><span class="sub">' + esc(catName(p.cat)) + ' · ' + packHtml(p) + '</span></div></div></td>' +
      '<td class="ltr nowrap">' + esc(p.sku) + '</td><td class="adm-sellercol">' + sellerCell(p.sellerId) + '</td>' +
      '<td class="end num nowrap">' + money(Pricing.from(p)) + '<span class="sub">' + esc(t('adm.prod.tiersN', { n: (p.tiers || []).length })) + '</span></td>' +
      '<td class="end num nowrap">' + esc(packsText(Catalog.minPacks(p))) + '<span class="sub">' + esc(pcsText(p.moq)) + '</span></td>' +
      '<td class="end num nowrap">' + esc(packsText(Catalog.stockPacks(p))) + '<span class="sub">' + esc(pcsText(p.stock)) + '</span>' + (Catalog.stockState(p) !== 'in' ? '<span class="sub">' + UI.stockBadge(p) + '</span>' : '') + '</td>' +
      '<td>' + discountCell(p) + '</td><td>' + prodStatusCell(p) + '</td><td>' + prodActions(p) + '</td></tr>';
  }
  var PROD_HEAD = function () { return [[t('product')], [t('sku')], [t('adm.seller')], [t('adm.priceFrom'), 'end'], [t('moq'), 'end'], [t('stock'), 'end'], [t('discount')], [t('status')], ['', 'end']]; };

  /** shared product action handlers (used by products + vendor detail screens) */
  var productActs = {
    review: function (b) { reviewProduct(Catalog.byId(b.dataset.id)); },
    edit: function (b) { productForm(Catalog.byId(b.dataset.id)); },
    quick: function (b) { quickEdit(Catalog.byId(b.dataset.id)); },
    vis: function (b) { var p = Catalog.byId(b.dataset.id); p.active = !p.active; p.updatedAt = Date.now(); commit(p.active ? t('adm.prod.shown') : t('adm.prod.hidden')); },
    del: function (b) {
      var p = Catalog.byId(b.dataset.id);
      UI.confirm(t('adm.prod.deleteQ', { name: L(p.name) }), { danger: true, ok: t('delete') }).then(function (ok) {
        if (!ok) return;
        DB.products = DB.products.filter(function (x) { return x.id !== p.id; });
        DB.cart = DB.cart.filter(function (l) { return l.productId !== p.id; });
        commit(t('adm.prod.deleted'));
      });
    }
  };
  function approveProduct(p) { p.status = 'approved'; p.rejectReason = ''; p.active = true; p.approvedAt = Date.now(); commit(t('adm.prod.approved', { name: L(p.name) })); }
  function rejectProduct(p, after) {
    UI.promptText(t('adm.prod.rejectTitle'), { label: t('adm.prod.rejectLabel'), required: true, danger: true, ok: t('reject'), value: p.rejectReason || '' }).then(function (reason) {
      if (reason == null) return;
      p.status = 'rejected'; p.rejectReason = reason; p.updatedAt = Date.now();
      if (after) after();
      commit(t('adm.prod.rejected'));
    });
  }

  function screenProducts(el, args, query) {
    takeQuery('products', query, { status: 'tab', seller: 'seller', cat: 'cat', q: 'q' });
    var st = S.products;
    var root = mount(el,
      pageHead(t('adm.prod.sub'), '<button type="button" class="btn btn-primary" data-act="add">' + icon('plus') + esc(t('adm.prod.add')) + '</button>') +
      '<div class="card"><div data-tabs></div><div class="toolbar">' + searchBox(st.q, t('adm.prod.searchPh')) +
      sel('', sellerOpts(), st.seller, 'data-f="seller" aria-label="' + esc(t('adm.seller')) + '"') +
      sel('', catOpts(t('adm.allCategories')), st.cat, 'data-f="cat" aria-label="' + esc(t('category')) + '"') +
      '</div><div data-list></div></div>');
    function draw() {
      var list = DB.products.filter(function (p) {
        if (st.seller && p.sellerId !== st.seller) return false;
        if (st.cat && p.cat !== st.cat) return false;
        return match(st.q, [p.name.en, p.name.ar, p.sku]);
      }).sort(function (a, b) { return (b.status === 'pending') - (a.status === 'pending') || (b.updatedAt || 0) - (a.updatedAt || 0); });
      var labels = { all: t('all'), live: t('ps.approved'), pending: t('ps.pending'), rejected: t('ps.rejected'), hidden: t('ps.hidden'), stock: t('adm.prod.stockTab') };
      $('[data-tabs]', root).innerHTML = tabs(PROD_TABS.map(function (k) { return { id: k, label: labels[k], count: list.filter(function (p) { return prodTab(p, k); }).length }; }), st.tab);
      var shown = list.filter(function (p) { return prodTab(p, st.tab); });
      $('[data-list]', root).innerHTML = table(PROD_HEAD(), shown.map(productRow));
    }
    bindFilters(root, st, draw);
    on(root, 'click', '[data-tab]', function (b) { st.tab = b.dataset.tab; draw(); });
    actions(root, Object.assign({ add: function () { productForm(null); } }, productActs));
    draw();
  }

  /* ---- quick edit: base price (other tiers scale), stock, discount ---- */
  function quickEdit(p) {
    var d = p.discount || {};
    UI.modal({
      title: t('adm.prod.quick') + ' · ' + L(p.name), size: 'sm',
      body: '<div class="adm-form" data-form>' +
        fld(t('adm.prod.basePrice') + ' (' + t('perPiece') + ')', num('price', p.price, 'min="0.01" step="0.01" required'), t('adm.prod.scaleHint')) +
        fld(t('adm.prod.stockPacks'), num('stock', Catalog.stockPacks(p), 'min="0" step="1" required'), t('packOf', { n: Catalog.packQty(p) }) + ' · ' + pcsText(p.stock)) +
        '<div class="grid g2">' + fld(t('adm.discountPct'), num('pct', d.pct || '', 'min="0" max="90" step="1" placeholder="0"')) + fld(t('adm.endsOn'), '<input class="input" type="date" name="until" value="' + toDateInput(d.until) + '">') + '</div></div>',
      actions: [{ label: t('cancel'), kind: 'ghost' }, { label: t('save'), kind: 'primary', onClick: function (close, m) {
        var f = $('[data-form]', m); if (!UI.validate(f)) return;
        var v = UI.formData(f);
        if (!(v.price > 0)) return fail(t('adm.err.price'));
        if (v.pct !== '' && (v.pct < 0 || v.pct > 90)) return fail(t('adm.err.pct'));
        var ratio = v.price / p.price;
        p.tiers = (p.tiers && p.tiers.length ? p.tiers : [{ min: p.moq, price: p.price }]).map(function (x, i) { return { min: x.min, price: i === 0 ? Pricing.round(v.price) : Pricing.round(x.price * ratio) }; });
        p.price = p.tiers[0].price;
        p.stock = Math.max(0, Math.round(v.stock)) * Catalog.packQty(p);
        p.discount = v.pct > 0 ? { pct: v.pct, until: fromDateInput(v.until, true) } : null;
        p.updatedAt = Date.now();
        close(); commit(t('saved'));
      } }]
    });
  }

  /* ---- full product form (create platform product / edit any product) ----
     Goods are sold by the pack: the form takes pieces per pack + the sizes in it, and takes minimum order,
     tier quantities and stock in PACKS. They are saved in pieces (multiples of the pack size); prices stay per piece. */
  /** "Auto-translate" bar under a bilingual pair of fields (en, ar = input names) */
  function trBar(en, ar) {
    return '<div class="adm-tr" data-tr="' + en + ',' + ar + '">' +
      '<button type="button" class="btn btn-ghost btn-sm" data-tr-to="ar">' + icon('globe', 'ico-sm') + esc(t('autoTranslate')) + ': ' + esc(t('adm.tr.toAr')) + '</button>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-tr-to="en">' + icon('globe', 'ico-sm') + esc(t('autoTranslate')) + ': ' + esc(t('adm.tr.toEn')) + '</button>' +
      '<span class="adm-tr-hint hidden" data-tr-hint>' + icon('info', 'ico-sm') + esc(t('adm.tr.draft')) + '</span></div>';
  }
  function productForm(p) {
    var isNew = !p;
    p = p || { name: { en: '', ar: '' }, desc: { en: '', ar: '' }, fabric: { en: '', ar: '' }, cat: DB.categories[0] && DB.categories[0].id, sku: '', art: 'tshirt', colors: [], pack: { qty: 12, sizes: 'S-3, M-3, L-3, XL-3' }, moq: 12, stock: 0, tiers: [{ min: 12, price: '' }], discount: null, featured: false, active: true, sellerId: 'platform' };
    var image = p.image || '';
    var pq = Catalog.packQty(p);
    var picked = (p.colors || []).map(function (c) { return c.id; });
    /* tiers shown in packs */
    var tiers = (p.tiers && p.tiers.length ? p.tiers : [{ min: p.moq, price: p.price }]).slice().sort(function (a, b) { return a.min - b.min; })
      .map(function (x) { return { min: Math.max(1, Math.round(x.min / pq)), price: x.price }; });
    function tierRow(x) {
      return '<div class="adm-tier" data-tier><input class="input" type="number" min="1" step="1" data-tmin value="' + esc(x.min) + '" aria-label="' + esc(t('adm.prod.fromPacks')) + '"><input class="input" type="number" min="0.01" step="0.01" data-tprice value="' + esc(x.price) + '" aria-label="' + esc(t('adm.pricePiece')) + '">' + iconBtn('tier-del', 'x', t('remove')) + '<span class="adm-tier-pack" data-tpack></span></div>';
    }
    var colorsHtml = Object.keys(DB.COLORS).map(function (k) {
      var c = DB.COLORS[k];
      return '<label class="adm-color"><input type="checkbox" name="colors" data-multi value="' + k + '"' + (picked.indexOf(k) > -1 ? ' checked' : '') + '><span class="adm-swatch" style="background:' + c.hex + '"></span>' + esc(L(c)) + '</label>';
    }).join('');
    var d = p.discount || {};
    var body = '<div class="adm-form" data-form>' +
      (isNew ? '<div class="notice">' + icon('info') + '<span>' + esc(t('adm.prod.newNote')) + '</span></div>' : (p.sellerId !== 'platform' ? '<div class="notice">' + icon('store') + '<span>' + esc(t('adm.prod.vendorEditNote', { seller: Catalog.sellerName(p.sellerId) })) + '</span></div>' : '')) +
      '<div class="adm-sec">' + esc(t('adm.prod.basics')) + '</div>' +
      '<div class="grid g2">' + fld(t('adm.nameEn'), inp('nameEn', p.name.en, 'required')) + fld(t('adm.nameAr'), inp('nameAr', p.name.ar, 'required dir="rtl"')) + '</div>' + trBar('nameEn', 'nameAr') +
      '<div class="grid g2">' + fld(t('category'), sel('cat', catOpts(), p.cat)) + fld(t('sku'), inp('sku', p.sku, 'required dir="ltr"')) + '</div>' +
      '<div class="grid g2">' + fld(t('adm.descEn'), txa('descEn', p.desc && p.desc.en)) + fld(t('adm.descAr'), txa('descAr', p.desc && p.desc.ar, 'dir="rtl"')) + '</div>' + trBar('descEn', 'descAr') +
      '<div class="grid g2">' + fld(t('adm.fabricEn'), inp('fabricEn', p.fabric && p.fabric.en)) + fld(t('adm.fabricAr'), inp('fabricAr', p.fabric && p.fabric.ar, 'dir="rtl"')) + '</div>' + trBar('fabricEn', 'fabricAr') +
      '<div class="adm-sec">' + esc(t('adm.prod.packSec')) + '</div>' +
      '<div class="grid g2">' + fld(t('pcsPerPack'), num('packQty', pq, 'min="1" step="1" required'), t('adm.prod.packQtyHint')) +
        fld(t('packSizes'), inp('packSizes', p.pack && p.pack.sizes, 'required dir="ltr" placeholder="S-2, M-4, L-4, XL-2"'), t('adm.prod.packSizesHint')) + '</div>' +
      fld(t('adm.colorsInPack'), '<div class="adm-colors">' + colorsHtml + '</div>', t('adm.prod.colorsHint')) +
      '<div class="adm-sec">' + esc(t('adm.prod.look')) + '</div>' +
      '<div class="adm-media"><div class="adm-preview" data-preview></div><div class="col">' +
        fld(t('adm.prod.art'), sel('art', Object.keys(Art.SHAPES).map(function (k) { return [k, t('adm.art.' + k)]; }), p.art)) +
        '<div class="row row-wrap"><span class="btn btn-sm adm-file">' + icon('upload', 'ico-sm') + esc(t('adm.prod.upload')) + '<input type="file" accept="image/*" data-img></span><button type="button" class="btn btn-sm btn-ghost" data-img-del>' + esc(t('adm.prod.removeImage')) + '</button></div>' +
        '<span class="hint small muted">' + esc(t('adm.prod.imageHint')) + '</span></div></div>' +
      '<div class="adm-sec">' + esc(t('adm.prod.pricing')) + '</div>' +
      fld(t('adm.prod.tiers'), '<div class="adm-tiers"><div class="adm-tier-head"><span>' + esc(t('adm.prod.fromPacks')) + '</span><span>' + esc(t('adm.pricePiece')) + ' (' + esc(t('exVat')) + ')</span><span></span></div><div class="adm-tiers" data-tiers>' + tiers.map(tierRow).join('') + '</div><button type="button" class="btn btn-sm" style="align-self:flex-start" data-tier-add>' + icon('plus', 'ico-sm') + esc(t('adm.prod.addTier')) + '</button></div>', t('adm.prod.tiersHint')) +
      '<div class="grid g3">' + fld(t('adm.prod.stockPacks'), num('stock', Catalog.stockPacks(p), 'min="0" step="1" required'), '', 'adm-stockfld') + fld(t('adm.discountPct'), num('pct', d.pct || '', 'min="0" max="90" step="1" placeholder="0"')) + fld(t('adm.endsOn'), '<input class="input" type="date" name="until" value="' + toDateInput(d.until) + '">') + '</div>' +
      '<div class="row row-wrap" style="gap:24px">' + toggle('featured', p.featured, t('adm.prod.featured')) + toggle('active', p.active !== false, t('adm.prod.visible')) + '</div>' +
      '</div>';

    UI.modal({
      title: isNew ? t('adm.prod.add') : t('adm.prod.edit'), size: 'lg', body: body,
      onOpen: function (m) {
        var prev = $('[data-preview]', m);
        function preview() {
          var first = $$('[name="colors"]:checked', m)[0], hex = first ? DB.COLORS[first.value].hex : '#0e6b4e';
          prev.innerHTML = image ? '<img src="' + esc(image) + '" alt="">' : Art.shape($('[name="art"]', m).value, hex);
          $('[data-img-del]', m).classList.toggle('hidden', !image);
        }
        /* live "= SAR x per pack · from n pcs" under each tier, and the stock in pieces */
        function packInfo() {
          var q = Math.round(Number($('[name="packQty"]', m).value)) || 0;
          $$('[data-tier]', m).forEach(function (r) {
            var packs = Number($('[data-tmin]', r).value) || 0, pr = Number($('[data-tprice]', r).value) || 0;
            $('[data-tpack]', r).textContent = q && pr ? t('adm.prod.packPrice', { price: money(Pricing.round(pr * q)), pcs: UI.num(packs * q) }) : '';
          });
          var st = Number($('[name="stock"]', m).value) || 0, hint = $('.adm-stockfld .hint', m) || $('.adm-stockfld', m).appendChild(document.createElement('span'));
          hint.className = 'hint'; hint.textContent = q ? pcsText(st * q) : '';
        }
        preview(); packInfo();
        m.addEventListener('input', function (e) { if (e.target.matches('[data-tmin], [data-tprice], [name="packQty"], [name="stock"]')) packInfo(); if (e.target.classList.contains('adm-draft')) e.target.classList.remove('adm-draft'); });
        m.addEventListener('change', function (e) {
          if (e.target.matches('[name="art"], [name="colors"]')) preview();
          if (e.target.matches('[data-img]') && e.target.files[0]) {
            UI.readImage(e.target.files[0]).then(function (url) { image = url; preview(); }, function () { fail(t('adm.err.image')); });
          }
        });
        m.addEventListener('click', function (e) {
          var trb = e.target.closest('[data-tr-to]');
          if (trb) {
            var bar = trb.closest('[data-tr]'), names = bar.dataset.tr.split(','), to = trb.dataset.trTo;
            var src = $('[name="' + (to === 'ar' ? names[0] : names[1]) + '"]', m), dst = $('[name="' + (to === 'ar' ? names[1] : names[0]) + '"]', m);
            if (!src.value.trim()) { fail(t(to === 'ar' ? 'adm.tr.emptyEn' : 'adm.tr.emptyAr')); return; }
            dst.value = I18n.translate(src.value.trim(), to); dst.classList.add('adm-draft');
            $('[data-tr-hint]', bar).classList.remove('hidden');
            return;
          }
          if (e.target.closest('[data-img-del]')) { image = ''; preview(); }
          if (e.target.closest('[data-tier-add]')) {
            var rows = $$('[data-tier]', m), last = rows[rows.length - 1];
            var lastMin = last ? Number($('[data-tmin]', last).value) || 0 : 0, lastPrice = last ? Number($('[data-tprice]', last).value) || 0 : 0;
            $('[data-tiers]', m).insertAdjacentHTML('beforeend', tierRow({ min: lastMin ? lastMin * 5 : '', price: lastPrice ? Pricing.round(lastPrice * 0.93) : '' }));
            packInfo();
          }
          var del = e.target.closest('[data-act="tier-del"]');
          if (del) { if ($$('[data-tier]', m).length > 1) del.closest('[data-tier]').remove(); else fail(t('adm.err.oneTier')); }
        });
      },
      actions: [{ label: t('cancel'), kind: 'ghost' }, { label: t('save'), kind: 'primary', onClick: function (close, m) {
        var f = $('[data-form]', m); if (!UI.validate(f)) return;
        var v = UI.formData(f);
        var sku = v.sku.toUpperCase();
        if (DB.products.some(function (x) { return x.sku.toUpperCase() === sku && x.id !== p.id; })) return fail(t('adm.err.sku'));
        var q = Math.round(Number(v.packQty));
        if (!(q >= 1) || q !== Number(v.packQty)) return fail(t('adm.err.packQty'));
        if (!v.packSizes) return fail(t('adm.err.packSizes'));
        var colors = v.colors || [];
        if (!colors.length) return fail(t('adm.err.colors'));
        var tl = $$('[data-tier]', m).map(function (r) { return { packs: Number($('[data-tmin]', r).value), price: Pricing.round(Number($('[data-tprice]', r).value)) }; });
        if (tl.some(function (x) { return !(x.packs >= 1) || x.packs !== Math.round(x.packs) || !(x.price > 0); })) return fail(t('adm.err.tiers'));
        tl = tl.map(function (x) { return { min: x.packs * q, price: x.price }; }).sort(function (a, b) { return a.min - b.min; });
        if (tl.some(function (x, i) { return i && x.min === tl[i - 1].min; })) return fail(t('adm.err.tierDup'));
        if (v.pct !== '' && (v.pct < 0 || v.pct > 90)) return fail(t('adm.err.pct'));
        if (v.stock === '' || v.stock < 0) return fail(t('adm.err.stock'));

        var now = Date.now();
        var data = {
          name: { en: v.nameEn, ar: v.nameAr }, desc: { en: v.descEn, ar: v.descAr }, fabric: { en: v.fabricEn, ar: v.fabricAr },
          cat: v.cat, sku: sku, art: v.art, image: image || undefined,
          colors: colors.map(function (k) { var c = DB.COLORS[k]; return { id: k, en: c.en, ar: c.ar, hex: c.hex }; }),
          pack: { qty: q, sizes: v.packSizes }, tiers: tl, price: tl[0].price, moq: tl[0].min, stock: Math.round(v.stock) * q,
          discount: v.pct > 0 ? { pct: v.pct, until: fromDateInput(v.until, true) } : null,
          featured: !!v.featured, active: !!v.active, updatedAt: now
        };
        if (isNew) {
          DB.products.unshift(Object.assign({ id: uid('p'), sellerId: 'platform', status: 'approved', rejectReason: '', sold: 0, createdAt: now, approvedAt: now }, data));
        } else {
          Object.assign(p, data); if (!image) delete p.image; delete p.sizes;
        }
        close(); commit(isNew ? t('adm.prod.created') : t('saved'));
      } }]
    });
  }

  /* ---- review modal for vendor submissions ---- */
  function reviewProduct(p) {
    if (!p) return;
    var v = Catalog.vendorById(p.sellerId), vendorOk = p.sellerId === 'platform' || (v && v.status === 'approved');
    var pq = Catalog.packQty(p);
    var tiersHtml = '<div class="table-wrap"><table class="table"><thead><tr><th>' + esc(t('adm.prod.fromPacks')) + '</th><th class="end">' + esc(t('adm.pricePiece')) + '</th><th class="end">' + esc(t('adm.pricePack')) + '</th></tr></thead><tbody>' +
      Pricing.tiers(p).map(function (x) {
        var range = UI.num(Math.round(x.min / pq)) + (x.max ? '–' + UI.num(Math.floor(x.max / pq)) : '+');
        return '<tr><td class="num">' + esc(t('packsN', { n: range })) + '<span class="sub">' + esc(pcsText(x.min)) + (x.max ? '–' + UI.num(x.max) : '+') + '</span></td>' +
          '<td class="end num nowrap">' + money(x.list) + (x.unit !== x.list ? ' <span class="small muted">→ ' + money(x.unit) + '</span>' : '') + '</td>' +
          '<td class="end num nowrap">' + money(Pricing.round(x.unit * pq)) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    var body =
      (!vendorOk ? '<div class="notice warn mb-2">' + icon('alert') + '<span>' + esc(t('adm.prod.vendorNotApproved')) + '</span></div>' : '') +
      (p.status === 'rejected' && p.rejectReason ? '<div class="notice danger mb-2">' + icon('x') + '<span>' + esc(t('adm.prod.prevReject')) + ' ' + esc(p.rejectReason) + '</span></div>' : '') +
      '<div class="adm-review"><div class="art">' + Art.product(p) + '</div><div class="col">' +
        '<div><h3>' + esc(p.name.en) + '</h3><div class="muted" dir="rtl" style="text-align:start">' + esc(p.name.ar) + '</div></div>' +
        kv([
          [t('adm.seller'), esc(Catalog.sellerName(p.sellerId)) + (v ? ' ' + UI.vendorStatusBadge(v.status) : '')],
          [t('category'), esc(catName(p.cat))], [t('sku'), '<span class="ltr">' + esc(p.sku) + '</span>'],
          [t('adm.submitted'), esc(UI.dateTime(p.updatedAt || p.createdAt))],
          [t('pack'), packHtml(p)],
          [t('stock'), esc(packsText(Catalog.stockPacks(p))) + ' <span class="muted small">(' + esc(pcsText(p.stock)) + ')</span>'], [t('moq'), esc(packsText(Catalog.minPacks(p))) + ' <span class="muted small">(' + esc(pcsText(p.moq)) + ')</span>'],
          [t('discount'), Catalog.discountPct(p) ? pct(Catalog.discountPct(p)) + (p.discount.until ? ' · ' + esc(t('adm.until', { date: UI.date(p.discount.until) })) : '') : '']
        ]) + '</div></div>' +
      '<div class="adm-sec">' + esc(t('adm.prod.details')) + '</div>' +
      kv([
        [t('adm.fabricEn'), esc(p.fabric && p.fabric.en)], [t('adm.fabricAr'), '<span dir="rtl">' + esc(p.fabric && p.fabric.ar) + '</span>'],
        [t('adm.descEn'), p.desc && p.desc.en ? '<div class="adm-quote">' + esc(p.desc.en) + '</div>' : ''],
        [t('adm.descAr'), p.desc && p.desc.ar ? '<div class="adm-quote" dir="rtl">' + esc(p.desc.ar) + '</div>' : ''],
        [t('pcsPerPack'), UI.num(pq)],
        [t('packSizes'), p.pack && p.pack.sizes ? '<span dir="ltr">' + esc(p.pack.sizes) + '</span>' : ''],
        [t('adm.colorsInPack'), '<div class="adm-chips">' + (p.colors || []).map(function (c) { return '<span class="badge"><span class="adm-swatch" style="background:' + esc(c.hex) + '"></span>' + esc(L(c)) + '</span>'; }).join('') + '</div>']
      ], 'wide') +
      '<div class="adm-sec">' + esc(t('adm.prod.tiers')) + '</div>' + tiersHtml;
    var acts = [{ label: t('close'), kind: 'ghost' }, { label: t('edit'), onClick: function (close) { close(); productForm(p); } }];
    if (p.status !== 'rejected') acts.push({ label: t('reject'), kind: 'danger', onClick: function (close) { close(); rejectProduct(p); } });
    if (p.status !== 'approved') acts.push({ label: t('approve'), kind: 'primary', onClick: function (close) { close(); approveProduct(p); } });
    UI.modal({ title: t('adm.prod.reviewTitle'), size: 'lg', body: body, actions: acts });
  }

  /* ======================================================================
     5. VENDORS
     ====================================================================== */
  var VENDOR_TABS = ['all', 'pending', 'approved', 'suspended', 'rejected'];
  function vendorStats(v) {
    var R = Reports.build({ sellerId: v.id });
    var prods = DB.products.filter(function (p) { return p.sellerId === v.id; });
    return { R: R, products: prods, live: prods.filter(Catalog.isLive).length, pending: prods.filter(function (p) { return p.status === 'pending'; }).length };
  }
  function screenVendors(el, args, query) {
    if (args[0]) return vendorDetail(el, args[0]);
    takeQuery('vendors', query, { status: 'tab', q: 'q' });
    var st = S.vendors;
    var root = mount(el,
      pageHead(t('adm.ven.sub'), '') +
      '<div class="card"><div data-tabs></div><div class="toolbar">' + searchBox(st.q, t('adm.ven.searchPh')) + '</div><div data-list></div></div>');
    function draw() {
      var list = DB.vendors.filter(function (v) { return match(st.q, [v.company.en, v.company.ar, v.code, v.contactName, v.email, v.cr, v.vat]); })
        .sort(function (a, b) { return (b.status === 'pending') - (a.status === 'pending') || b.appliedAt - a.appliedAt; });
      $('[data-tabs]', root).innerHTML = tabs(VENDOR_TABS.map(function (k) { return { id: k, label: k === 'all' ? t('all') : t('vs.' + k), count: k === 'all' ? list.length : list.filter(function (v) { return v.status === k; }).length }; }), st.tab);
      var shown = st.tab === 'all' ? list : list.filter(function (v) { return v.status === st.tab; });
      $('[data-list]', root).innerHTML = table([[t('company')], [t('adm.code')], [t('city')], [t('categories')], [t('products'), 'end'], [t('adm.sales'), 'end'], [t('adm.commission'), 'end'], [t('status')]], shown.map(function (v) {
        var s = vendorStats(v);
        return '<tr class="click" data-href="#/vendors/' + esc(v.id) + '"><td><span class="strong">' + esc(L(v.company)) + '</span><span class="sub">' + esc(v.contactName) + '</span></td>' +
          '<td class="ltr nowrap">' + esc(v.code) + '</td><td>' + esc(Catalog.city(v.city)) + '</td>' +
          '<td><span class="truncate" style="display:block;max-width:200px">' + esc((v.categories || []).map(catName).join(I18n.rtl ? '، ' : ', ')) + '</span></td>' +
          '<td class="end num">' + s.live + ' / ' + s.products.length + (s.pending ? '<span class="sub">' + esc(t('adm.ven.nPending', { n: s.pending })) + '</span>' : '') + '</td>' +
          '<td class="end num nowrap">' + money(s.R.goods) + '</td><td class="end num">' + pct(v.commission) + '</td>' +
          '<td>' + UI.vendorStatusBadge(v.status) + '<span class="sub">' + esc(UI.date(v.appliedAt)) + '</span></td></tr>';
      }), DB.vendors.length ? null : UI.empty(t('adm.ven.empty'), '', 'store'));
    }
    bindFilters(root, st, draw);
    on(root, 'click', '[data-tab]', function (b) { st.tab = b.dataset.tab; draw(); });
    actions(root, {});
    draw();
  }

  /** approve an application (or a rejected vendor): the admin confirms or changes the commission in the same step */
  function approveVendor(v) {
    var agreed = v.commission != null ? v.commission : DB.settings.defaultCommission;
    UI.modal({
      title: t('adm.ven.approveTitle', { name: L(v.company) }), size: 'sm',
      body: '<div class="adm-form" data-form><p class="small">' + esc(t('adm.ven.confirm.approved', { name: L(v.company) })) + '</p>' +
        fld(t('adm.ven.rateForVendor'), num('rate', agreed, 'min="0" max="100" step="0.5" required'), t('adm.ven.approveRateHint', { agreed: pct(agreed), def: pct(DB.settings.defaultCommission) })) + '</div>',
      actions: [{ label: t('cancel'), kind: 'ghost' }, { label: t('approve'), kind: 'primary', onClick: function (close, m) {
        var r = UI.formData($('[data-form]', m)).rate;
        if (r === '' || r < 0 || r > 100) return fail(t('adm.err.pct100'));
        v.commission = r; v.status = 'approved'; v.decidedAt = Date.now(); v.note = '';
        var u = userById(v.userId); if (u) u.active = true;
        close(); commit(t('adm.ven.done.approvedRate', { name: L(v.company), pct: pct(r) }));
      } }]
    });
  }

  function vendorDecision(v, status, reasonTitle) {
    function apply(note) {
      v.status = status; v.decidedAt = Date.now(); v.note = note || '';
      var u = userById(v.userId); if (u && status === 'approved') u.active = true;
      commit(t('adm.ven.done.' + status, { name: L(v.company) }));
    }
    if (reasonTitle) {
      UI.promptText(reasonTitle, { label: t('adm.ven.reasonLabel'), required: true, danger: true, ok: reasonTitle }).then(function (r) { if (r != null) apply(r); });
    } else {
      UI.confirm(t('adm.ven.confirm.' + status, { name: L(v.company) })).then(function (ok) { if (ok) apply(''); });
    }
  }

  function vendorDetail(el, id) {
    var v = Catalog.vendorById(id);
    if (!v) { mount(el, backLink('#/vendors', t('vendors')) + UI.empty(t('adm.notFound'), '', 'store')); return; }
    var s = vendorStats(v), R = s.R, u = userById(v.userId) || {};
    var payable = sum(DB.orders.filter(function (o) { return o.sellerId === v.id && o.status === 'delivered' && o.payoutStatus !== 'paid'; }), function (o) { return Orders.earnings(o).net; });

    var btns = [];
    if (v.status === 'pending') btns.push('<button type="button" class="btn btn-danger" data-act="reject">' + icon('x') + esc(t('reject')) + '</button>', '<button type="button" class="btn btn-primary" data-act="approve">' + icon('check') + esc(t('approve')) + '</button>');
    if (v.status === 'approved') btns.push('<button type="button" class="btn btn-danger" data-act="suspend">' + icon('x') + esc(t('suspend')) + '</button>');
    if (v.status === 'suspended') btns.push('<button type="button" class="btn btn-primary" data-act="reactivate">' + icon('refresh') + esc(t('reactivate')) + '</button>');
    if (v.status === 'rejected') btns.push('<button type="button" class="btn btn-primary" data-act="approve">' + icon('check') + esc(t('approve')) + '</button>');

    var noteBox = '';
    if (v.status === 'pending') noteBox = '<div class="notice warn">' + icon('clock') + '<span>' + esc(t('adm.ven.pendingNote', { date: UI.dateTime(v.appliedAt) })) + '</span></div>';
    else if (v.note && (v.status === 'rejected' || v.status === 'suspended')) noteBox = '<div class="notice danger">' + icon('alert') + '<span><strong>' + esc(t('vs.' + v.status)) + (v.decidedAt ? ' · ' + esc(UI.date(v.decidedAt)) : '') + ':</strong> ' + esc(v.note) + '</span></div>';
    if (v.status === 'suspended') noteBox += '<div class="notice">' + icon('info') + '<span>' + esc(t('adm.ven.suspendedHint')) + '</span></div>';

    var docs = (v.docs || []).map(function (d) { return typeof d === 'string' ? d : (d && (d.name || d.file)) || ''; }).filter(Boolean);
    var appHtml = '<div class="card-pad">' +
      '<div class="adm-sec">' + esc(t('adm.ven.companySec')) + '</div>' +
      kv([
        [t('adm.ven.companyEn'), esc(v.company.en)], [t('adm.ven.companyAr'), '<span dir="rtl">' + esc(v.company.ar) + '</span>'],
        [t('crNumber'), '<span class="ltr">' + esc(v.cr) + '</span>'], [t('vatNumber'), '<span class="ltr">' + esc(v.vat) + '</span>'],
        [t('categories'), '<div class="adm-chips">' + (v.categories || []).map(function (c) { return '<span class="badge">' + esc(catName(c)) + '</span>'; }).join('') + '</div>'],
        [t('adm.ven.docs'), docs.length ? docs.map(function (d) { return '<div class="row" style="gap:6px">' + icon('file', 'ico-sm') + esc(d) + '</div>'; }).join('') : '']
      ], 'wide') +
      '<div class="adm-sec">' + esc(t('adm.ven.contactSec')) + '</div>' +
      kv([
        [t('adm.ven.contact'), esc(v.contactName)], [t('phone'), '<span class="ltr">' + esc(v.phone) + '</span>'],
        [t('email'), '<a class="ltr" href="mailto:' + esc(v.email) + '">' + esc(v.email) + '</a>'],
        [t('city'), esc(Catalog.city(v.city))], [t('address'), esc(v.address)]
      ], 'wide') +
      '<div class="adm-sec">' + esc(t('adm.ven.bankSec')) + '</div>' +
      kv([[t('adm.bank'), esc(L(v.bank))], [t('iban'), '<span class="ltr">' + esc(v.iban) + '</span>']], 'wide') +
      '<div class="adm-sec">' + esc(t('adm.ven.timeline')) + '</div>' +
      kv([[t('adm.ven.applied'), esc(UI.dateTime(v.appliedAt))], [t('adm.ven.terms'), v.agreedAt ? esc(t('adm.ven.termsOn', { date: UI.date(v.agreedAt) })) : ''], [t('adm.ven.decided'), v.decidedAt ? esc(UI.dateTime(v.decidedAt)) : ''], [t('adm.ven.login'), u.email ? '<span class="ltr">' + esc(u.email) + '</span>' : '']], 'wide') +
      '</div>';

    var prods = s.products.slice().sort(function (a, b) { return (b.status === 'pending') - (a.status === 'pending'); });
    var prodHtml = table([[t('product')], [t('sku')], [t('adm.priceFrom'), 'end'], [t('stock'), 'end'], [t('status')], ['', 'end']], prods.map(function (p) {
      return '<tr><td><div class="adm-prod">' + UI.thumb(p) + '<div><div class="strong">' + esc(L(p.name)) + '</div><span class="sub">' + esc(catName(p.cat)) + '</span></div></div></td><td class="ltr">' + esc(p.sku) + '</td><td class="end num nowrap">' + money(Pricing.from(p)) + '</td><td class="end num nowrap">' + esc(packsText(Catalog.stockPacks(p))) + '<span class="sub">' + esc(pcsText(p.stock)) + '</span></td><td>' + prodStatusCell(p) + '</td><td>' + prodActions(p) + '</td></tr>';
    }), UI.empty(t('adm.ven.noProducts'), '', 'tag'));

    var recent = DB.orders.filter(function (o) { return o.sellerId === v.id; }).sort(function (a, b) { return b.createdAt - a.createdAt; });
    var ordersHtml = table(ORDER_HEAD(), recent.slice(0, 8).map(orderRow), UI.empty(t('adm.orders.empty'), '', 'box')) + more(recent.length, 8);

    var root = mount(el,
      '<div>' + backLink('#/vendors', t('vendors')) + pageHead(v.code + ' · ' + Catalog.city(v.city), btns.join(''), esc(L(v.company)) + ' ' + UI.vendorStatusBadge(v.status)) + '</div>' +
      noteBox +
      '<div class="adm-kpis sm">' +
        kpi(t('adm.ven.salesAll'), money(R.goods), esc(t('adm.goodsNet')), 'wallet') +
        kpi(t('orders'), UI.num(R.count), esc(t('adm.ven.cancelledN', { n: R.cancelled + R.returned })), 'box') +
        kpi(t('adm.commission'), money(R.commission), '<button type="button" class="btn btn-sm btn-ghost" style="margin-inline-start:-10px" data-act="commission">' + icon('edit', 'ico-sm') + esc(t('adm.ven.rate', { pct: pct(v.commission) })) + '</button>', 'percent') +
        kpi(t('adm.ven.payable'), money(payable), '<a style="color:var(--brand)" href="#/payouts/' + esc(v.id) + '">' + esc(t('adm.ven.statement')) + '</a>', 'card') +
        kpi(t('products'), s.live + ' / ' + s.products.length, esc(t('adm.ven.liveOfTotal')), 'tag') +
      '</div>' +
      '<div class="adm-detail"><div>' +
        card(t('products'), prodHtml, '<a class="btn btn-sm btn-ghost" href="#/products?seller=' + esc(v.id) + '">' + esc(t('adm.viewAll')) + icon('chevronRight', 'ico-sm') + '</a>') +
        card(t('adm.ven.orders'), ordersHtml, recent.length ? '<a class="btn btn-sm btn-ghost" href="#/orders?seller=' + esc(v.id) + '">' + esc(t('adm.viewAll')) + icon('chevronRight', 'ico-sm') + '</a>' : '') +
      '</div><div>' + card(t('adm.ven.application'), appHtml) + '</div></div>');

    actions(root, Object.assign({}, productActs, {
      approve: function () { approveVendor(v); },
      reactivate: function () { vendorDecision(v, 'approved'); },
      reject: function () { vendorDecision(v, 'rejected', t('adm.ven.rejectTitle')); },
      suspend: function () { vendorDecision(v, 'suspended', t('adm.ven.suspendTitle')); },
      commission: function () {
        UI.modal({
          title: t('adm.ven.editCommission'), size: 'sm',
          body: '<div data-form>' + fld(t('adm.ven.rateForVendor'), num('rate', v.commission, 'min="0" max="100" step="0.5" required'), t('adm.ven.commissionHint')) + '<p class="small muted mt-2">' + esc(t('adm.ven.defaultIs', { pct: pct(DB.settings.defaultCommission) })) + '</p></div>',
          actions: [{ label: t('cancel'), kind: 'ghost' }, { label: t('save'), kind: 'primary', onClick: function (close, m) {
            var r = UI.formData($('[data-form]', m)).rate;
            if (r === '' || r < 0 || r > 100) return fail(t('adm.err.pct100'));
            v.commission = r; close(); commit(t('adm.ven.rateSaved', { pct: pct(r) }));
          } }]
        });
      }
    }));
  }

  /* ======================================================================
     6. CUSTOMERS
     ====================================================================== */
  function custStats(u) {
    var os = Orders.forCustomer(u.id), valid = os.filter(Orders.isValid);
    return { orders: os, count: os.length, spent: sum(valid, function (o) { return o.total; }), last: os.reduce(function (a, o) { return Math.max(a, o.createdAt); }, 0) };
  }
  function screenCustomers(el, args, query) {
    var openId = query.open;
    if (openId) { try { history.replaceState(null, '', location.pathname + location.search + '#/customers'); } catch (e) { /* ignore */ } }
    var st = S.customers;
    var root = mount(el,
      pageHead(t('adm.cust.sub'), '<button type="button" class="btn" data-act="export">' + icon('download') + esc(t('export')) + '</button>') +
      '<div class="card"><div class="toolbar">' + searchBox(st.q, t('adm.cust.searchPh')) + '</div><div data-list></div></div>');
    var current = [];
    function draw() {
      current = customers().filter(function (u) { return match(st.q, [u.name, u.company, u.email, u.phone, u.vat]); }).sort(function (a, b) { return b.createdAt - a.createdAt; });
      $('[data-list]', root).innerHTML = table([[t('name')], [t('company')], [t('vatNumber')], [t('city')], [t('orders'), 'end'], [t('adm.cust.spent'), 'end'], [t('adm.cust.joined')], [t('status')]], current.map(function (u) {
        var s = custStats(u), a = (u.addresses || [])[0];
        return '<tr class="click" data-act="open" data-id="' + esc(u.id) + '"><td><span class="strong">' + esc(u.name) + '</span><span class="sub ltr">' + esc(u.email) + '</span></td><td>' + (esc(u.company) || '<span class="muted">—</span>') + '</td>' +
          '<td class="ltr">' + (esc(u.vat) || '<span class="muted">—</span>') + '</td><td>' + esc(a ? Catalog.city(a.city) : '—') + '</td><td class="end num">' + s.count + '</td><td class="end num nowrap">' + money(s.spent) + '</td>' +
          '<td class="nowrap">' + esc(UI.date(u.createdAt)) + '</td><td>' + (u.active ? '<span class="badge badge-ok">' + esc(t('adm.active')) + '</span>' : '<span class="badge badge-danger">' + esc(t('adm.disabled')) + '</span>') + '</td></tr>';
      }), customers().length ? null : UI.empty(t('adm.cust.empty'), '', 'users'));
    }
    bindFilters(root, st, draw);
    actions(root, {
      open: function (b) { customerModal(userById(b.dataset.id)); },
      'export': function () {
        UI.downloadCSV('jumla-customers.csv', [['Name', 'Email', 'Phone', 'Company', 'VAT', 'CR', 'City', 'Orders', 'Total spent', 'Joined', 'Active']].concat(current.map(function (u) {
          var s = custStats(u), a = (u.addresses || [])[0];
          return [u.name, u.email, u.phone, u.company, u.vat, u.cr, a ? Catalog.city(a.city) : '', s.count, s.spent, toDateInput(u.createdAt), u.active ? 'yes' : 'no'];
        })));
      }
    });
    draw();
    if (openId && userById(openId)) customerModal(userById(openId));
  }
  function customerModal(u) {
    if (!u) return;
    var s = custStats(u);
    var os = s.orders.slice().sort(function (a, b) { return b.createdAt - a.createdAt; });
    var body =
      '<div class="adm-kpis sm mb-2">' + kpi(t('orders'), UI.num(s.count)) + kpi(t('adm.cust.spent'), money(s.spent)) + kpi(t('adm.cust.last'), s.last ? esc(UI.date(s.last)) : '—') + '</div>' +
      '<div class="adm-cols"><div>' + kv([
        [t('email'), '<span class="ltr">' + esc(u.email) + '</span>'], [t('phone'), '<span class="ltr">' + esc(u.phone) + '</span>'],
        [t('company'), esc(u.company)], [t('vatNumber'), u.vat ? '<span class="ltr">' + esc(u.vat) + '</span>' : ''], [t('crNumber'), u.cr ? '<span class="ltr">' + esc(u.cr) + '</span>' : ''],
        [t('adm.cust.joined'), esc(UI.date(u.createdAt))],
        [t('status'), u.active ? '<span class="badge badge-ok">' + esc(t('adm.active')) + '</span>' : '<span class="badge badge-danger">' + esc(t('adm.disabled')) + '</span>']
      ]) + '</div><div>' +
      '<div class="adm-sec">' + esc(t('adm.cust.addresses')) + '</div>' +
      ((u.addresses || []).length ? u.addresses.map(function (a) { return '<div class="adm-quote mb-1"><strong>' + esc(a.label || '') + '</strong><br>' + addressHtml(a) + '</div>'; }).join('') : '<p class="muted small">' + esc(t('none')) + '</p>') +
      '</div></div>' +
      '<div class="adm-sec">' + esc(t('orders')) + '</div>' +
      table([[t('order')], [t('date')], [t('adm.seller')], [t('total'), 'end'], [t('status')]], os.map(function (o) {
        return '<tr><td><a class="strong" style="color:var(--brand)" href="#/orders/' + esc(o.id) + '">' + esc(o.id) + '</a></td><td class="nowrap">' + esc(UI.date(o.createdAt)) + '</td><td>' + esc(Catalog.sellerName(o.sellerId)) + '</td><td class="end num nowrap">' + money(o.total) + '</td><td>' + UI.statusBadge(o.status) + '</td></tr>';
      }), '<p class="muted small">' + esc(t('adm.cust.noOrders')) + '</p>');
    var m = UI.modal({
      title: u.name, size: 'lg', body: body,
      actions: [{ label: t('close'), kind: 'ghost' }, {
        label: u.active ? t('adm.cust.disable') : t('adm.cust.enable'), kind: u.active ? 'danger' : 'primary',
        onClick: function (close) {
          if (!u.active) { u.active = true; close(); commit(t('adm.cust.enabled')); return; }
          UI.confirm(t('adm.cust.disableQ', { name: u.name }), { danger: true, ok: t('adm.cust.disable') }).then(function (ok) { if (ok) { u.active = false; close(); commit(t('adm.cust.disabled')); } });
        }
      }]
    });
    m.el.addEventListener('click', function (e) { if (e.target.closest('a[href^="#/"]')) m.close(); });
  }

  /* ======================================================================
     7. DISCOUNTS
     ====================================================================== */
  function couponState(c) {
    if (!c.active) return 'inactive';
    if (c.expires && c.expires < Date.now()) return 'expired';
    if (c.limit && c.used >= c.limit) return 'used';
    return 'active';
  }
  function screenDiscounts(el) {
    var st = S.discounts;
    var body;
    if (st.tab === 'coupons') {
      var rows = DB.coupons.slice().sort(function (a, b) { return (couponState(a) === 'active' ? 0 : 1) - (couponState(b) === 'active' ? 0 : 1); }).map(function (c) {
        var s = couponState(c), cls = { active: 'badge-ok', inactive: '', expired: 'badge-danger', used: 'badge-warn' }[s];
        return '<tr><td><span class="strong ltr">' + esc(c.code) + '</span></td><td class="num nowrap">' + (c.type === 'pct' ? pct(c.value) : money(c.value)) + '</td>' +
          '<td class="end num nowrap">' + (c.minSubtotal ? money(c.minSubtotal) : '<span class="muted">—</span>') + '</td>' +
          '<td class="end num">' + UI.num(c.used || 0) + ' / ' + (c.limit ? UI.num(c.limit) : '∞') + '</td>' +
          '<td class="nowrap">' + (c.expires ? esc(UI.date(c.expires)) : '<span class="muted">' + esc(t('adm.disc.noExpiry')) + '</span>') + '</td>' +
          '<td><span class="badge ' + cls + '">' + esc(t('adm.cp.' + s)) + '</span></td>' +
          '<td>' + toggle('', c.active, '', 'data-cp-active="' + esc(c.id) + '" aria-label="' + esc(t('adm.active')) + '"') + '</td>' +
          '<td><div class="adm-acts">' + iconBtn('cp-edit', 'edit', t('edit'), 'data-id="' + esc(c.id) + '"') + iconBtn('cp-del', 'trash', t('delete'), 'data-id="' + esc(c.id) + '"') + '</div></td></tr>';
      });
      body = card(t('adm.disc.coupons'), table([[t('adm.disc.code')], [t('adm.disc.value')], [t('adm.disc.min'), 'end'], [t('adm.disc.used'), 'end'], [t('adm.disc.expires')], [t('status')], [t('adm.active')], ['', 'end']], rows, UI.empty(t('adm.disc.noCoupons'), t('adm.disc.noCouponsText'), 'percent')),
        '<button type="button" class="btn btn-primary btn-sm" data-act="cp-new">' + icon('plus', 'ico-sm') + esc(t('adm.disc.newCoupon')) + '</button>');
    } else {
      var disc = DB.products.filter(function (p) { return Catalog.discountPct(p) > 0; }).sort(function (a, b) { return (a.discount.until || Infinity) - (b.discount.until || Infinity); });
      var drows = disc.map(function (p) {
        return '<tr><td><div class="adm-prod">' + UI.thumb(p) + '<div><div class="strong">' + esc(L(p.name)) + '</div><span class="sub ltr">' + esc(p.sku) + '</span></div></div></td><td>' + sellerCell(p.sellerId) + '</td>' +
          '<td class="end num nowrap">' + money(p.price) + '</td><td class="end"><span class="badge badge-gold">−' + pct(p.discount.pct) + '</span></td><td class="end num nowrap strong">' + money(Pricing.unit(p, p.moq).unit) + '</td>' +
          '<td class="nowrap">' + (p.discount.until ? esc(UI.date(p.discount.until)) : '<span class="muted">' + esc(t('adm.disc.noExpiry')) + '</span>') + '</td>' +
          '<td><div class="adm-acts">' + iconBtn('pd-edit', 'edit', t('edit'), 'data-id="' + esc(p.id) + '"') + iconBtn('pd-del', 'trash', t('remove'), 'data-id="' + esc(p.id) + '"') + '</div></td></tr>';
      });
      var bulk = '<div class="card-pad"><div class="grid g4 adm-form" data-bulk style="align-items:end">' +
        fld(t('adm.disc.applyTo'), sel('scope', [['cat', t('category')], ['seller', t('adm.seller')]], 'cat', 'data-scope')) +
        '<div data-target>' + fld(t('adm.disc.target'), sel('target', catOpts())) + '</div>' +
        fld(t('adm.discountPct'), num('pct', '', 'min="0" max="90" step="1" placeholder="10" required')) +
        fld(t('adm.endsOn'), '<input class="input" type="date" name="until" value="' + toDateInput(Date.now() + 14 * DAY) + '">') +
        '</div><div class="row between mt-2 row-wrap"><span class="small muted">' + esc(t('adm.disc.bulkHint')) + '</span><button type="button" class="btn btn-primary" data-act="bulk">' + icon('percent') + esc(t('apply')) + '</button></div></div>';
      body = card(t('adm.disc.active'), table([[t('product')], [t('adm.seller')], [t('adm.prod.basePrice'), 'end'], [t('discount'), 'end'], [t('adm.disc.newPrice'), 'end'], [t('adm.endsOn')], ['', 'end']], drows, UI.empty(t('adm.disc.noProd'), t('adm.disc.noProdText'), 'percent')),
        '<button type="button" class="btn btn-primary btn-sm" data-act="pd-new">' + icon('plus', 'ico-sm') + esc(t('adm.disc.addProd')) + '</button>') +
        card(t('adm.disc.bulk'), bulk);
    }
    var root = mount(el, pageHead(t('adm.disc.sub'), '') + tabs([{ id: 'coupons', label: t('adm.disc.coupons'), count: DB.coupons.filter(function (c) { return couponState(c) === 'active'; }).length }, { id: 'products', label: t('adm.disc.products'), count: DB.products.filter(function (p) { return Catalog.discountPct(p) > 0; }).length }], st.tab) + body);

    on(root, 'click', '[data-tab]', function (b) { st.tab = b.dataset.tab; Router.refresh(); });
    on(root, 'change', '[data-cp-active]', function (x) { var c = DB.coupons.filter(function (k) { return k.id === x.dataset.cpActive; })[0]; c.active = x.checked; commit(t('saved')); });
    on(root, 'change', '[data-scope]', function (x) {
      $('[data-target]', root).innerHTML = fld(t('adm.disc.target'), sel('target', x.value === 'cat' ? catOpts() : sellerOpts().slice(1)));
    });
    actions(root, {
      'cp-new': function () { couponForm(null); },
      'cp-edit': function (b) { couponForm(DB.coupons.filter(function (c) { return c.id === b.dataset.id; })[0]); },
      'cp-del': function (b) {
        var c = DB.coupons.filter(function (k) { return k.id === b.dataset.id; })[0];
        UI.confirm(t('adm.disc.deleteQ', { code: c.code }), { danger: true, ok: t('delete') }).then(function (ok) { if (ok) { DB.coupons = DB.coupons.filter(function (k) { return k !== c; }); commit(t('adm.disc.deleted')); } });
      },
      'pd-new': function () { productDiscountForm(null); },
      'pd-edit': function (b) { productDiscountForm(Catalog.byId(b.dataset.id)); },
      'pd-del': function (b) { var p = Catalog.byId(b.dataset.id); p.discount = null; p.updatedAt = Date.now(); commit(t('adm.disc.removed')); },
      bulk: function () {
        var f = $('[data-bulk]', root), v = UI.formData(f);
        if (v.pct === '' || v.pct < 0 || v.pct > 90) return fail(t('adm.err.pct'));
        var list = DB.products.filter(function (p) { return v.scope === 'cat' ? p.cat === v.target : p.sellerId === v.target; });
        if (!list.length) return fail(t('adm.disc.noneInScope'));
        var targetName = v.scope === 'cat' ? catName(v.target) : Catalog.sellerName(v.target);
        var msg = v.pct > 0 ? t('adm.disc.bulkQ', { pct: pct(v.pct), n: list.length, target: targetName }) : t('adm.disc.bulkClearQ', { n: list.length, target: targetName });
        UI.confirm(msg).then(function (ok) {
          if (!ok) return;
          var until = fromDateInput(v.until, true);
          list.forEach(function (p) { p.discount = v.pct > 0 ? { pct: v.pct, until: until } : null; p.updatedAt = Date.now(); });
          commit(t('adm.disc.bulkDone', { n: list.length }));
        });
      }
    });
  }

  function couponForm(c) {
    var isNew = !c;
    c = c || { code: '', type: 'pct', value: 10, minSubtotal: 0, limit: 0, used: 0, expires: Date.now() + 30 * DAY, active: true };
    UI.modal({
      title: isNew ? t('adm.disc.newCoupon') : t('adm.disc.editCoupon'),
      body: '<div class="adm-form" data-form>' +
        fld(t('adm.disc.code'), inp('code', c.code, 'required dir="ltr" style="text-transform:uppercase" maxlength="24" placeholder="SUMMER10"')) +
        '<div class="grid g2">' + fld(t('adm.disc.type'), sel('type', [['pct', t('adm.disc.pct')], ['fixed', t('adm.disc.fixed')]], c.type)) + fld(t('adm.disc.value'), num('value', c.value, 'min="0.01" step="0.01" required')) + '</div>' +
        '<div class="grid g2">' + fld(t('adm.disc.min'), num('minSubtotal', c.minSubtotal || '', 'min="0" step="1" placeholder="0"'), t('exVat')) + fld(t('adm.disc.limit'), num('limit', c.limit || '', 'min="0" step="1" placeholder="∞"'), t('adm.disc.limitHint')) + '</div>' +
        fld(t('adm.disc.expires'), '<input class="input" type="date" name="expires" value="' + toDateInput(c.expires) + '">', t('adm.disc.expiresHint')) +
        toggle('active', c.active, t('adm.active')) +
        (!isNew ? '<p class="small muted">' + esc(t('adm.disc.usedN', { n: c.used || 0 })) + '</p>' : '') + '</div>',
      actions: [{ label: t('cancel'), kind: 'ghost' }, { label: t('save'), kind: 'primary', onClick: function (close, m) {
        var f = $('[data-form]', m); if (!UI.validate(f)) return;
        var v = UI.formData(f), code = v.code.toUpperCase().replace(/\s+/g, '');
        if (!/^[A-Z0-9_-]{3,24}$/.test(code)) return fail(t('adm.err.code'));
        if (DB.coupons.some(function (k) { return k.code.toUpperCase() === code && k !== c; })) return fail(t('adm.err.codeUsed'));
        if (!(v.value > 0) || (v.type === 'pct' && v.value > 90)) return fail(t('adm.err.value'));
        var data = { code: code, type: v.type, value: v.value, minSubtotal: v.minSubtotal || 0, limit: Math.round(v.limit || 0), expires: fromDateInput(v.expires, true), active: !!v.active };
        if (isNew) DB.coupons.unshift(Object.assign({ id: uid('cp'), used: 0 }, data)); else Object.assign(c, data);
        close(); commit(t('adm.disc.saved', { code: code }));
      } }]
    });
  }

  function productDiscountForm(p) {
    var d = p && p.discount || {};
    var opts = DB.products.filter(function (x) { return x.status === 'approved'; }).sort(function (a, b) { return L(a.name).localeCompare(L(b.name)); }).map(function (x) { return [x.id, L(x.name) + ' · ' + x.sku + ' · ' + Catalog.sellerName(x.sellerId)]; });
    UI.modal({
      title: p ? t('adm.disc.editProd') : t('adm.disc.addProd'), size: 'sm',
      body: '<div class="adm-form" data-form>' + fld(t('product'), sel('id', opts, p ? p.id : '', p ? 'disabled' : '')) +
        '<div class="grid g2">' + fld(t('adm.discountPct'), num('pct', d.pct || '', 'min="1" max="90" step="1" required')) + fld(t('adm.endsOn'), '<input class="input" type="date" name="until" value="' + toDateInput(d.until || Date.now() + 14 * DAY) + '">') + '</div></div>',
      actions: [{ label: t('cancel'), kind: 'ghost' }, { label: t('save'), kind: 'primary', onClick: function (close, m) {
        var f = $('[data-form]', m); if (!UI.validate(f)) return;
        var v = UI.formData(f), target = p || Catalog.byId(v.id);
        if (!target) return fail(t('required'));
        if (!(v.pct >= 1 && v.pct <= 90)) return fail(t('adm.err.pct'));
        target.discount = { pct: v.pct, until: fromDateInput(v.until, true) }; target.updatedAt = Date.now();
        close(); commit(t('saved'));
      } }]
    });
  }

  /* ======================================================================
     8. PAYOUTS (vendor settlements — only delivered orders are payable)
     ====================================================================== */
  function payoutData(v) {
    var delivered = DB.orders.filter(function (o) { return o.sellerId === v.id && o.status === 'delivered'; }).sort(function (a, b) { return b.createdAt - a.createdAt; });
    var r = { v: v, orders: delivered, goods: 0, commission: 0, net: 0, paid: 0, pending: 0, pendingOrders: [] };
    delivered.forEach(function (o) {
      var e = Orders.earnings(o); r.goods += e.goods; r.commission += e.commission; r.net += e.net;
      if (o.payoutStatus === 'paid') r.paid += e.net; else { r.pending += e.net; r.pendingOrders.push(o); }
    });
    ['goods', 'commission', 'net', 'paid', 'pending'].forEach(function (k) { r[k] = Pricing.round(r[k]); });
    r.inProgress = DB.orders.filter(function (o) { return o.sellerId === v.id && ['placed', 'confirmed', 'packed', 'shipped'].indexOf(o.status) > -1; }).length;
    return r;
  }
  function markPaid(r) {
    UI.confirm(t('adm.pay.markQ', { n: r.pendingOrders.length, amount: money(r.pending), name: L(r.v.company) }), { ok: t('adm.pay.mark') }).then(function (ok) {
      if (!ok) return;
      var now = Date.now(), ref = 'PO-' + toDateInput(now).replace(/-/g, '') + '-' + r.v.code.replace(/\D/g, '');
      r.pendingOrders.forEach(function (o) { o.payoutStatus = 'paid'; o.paidOutAt = now; o.payoutRef = ref; });
      commit(t('adm.pay.done', { amount: money(r.pending) }));
    });
  }
  function screenPayouts(el, args) {
    if (args[0]) return payoutStatement(el, args[0]);
    var rows = vendorsSorted().map(payoutData).filter(function (r) { return r.orders.length || r.v.status === 'approved'; });
    var totPending = sum(rows, function (r) { return r.pending; }), totPaid = sum(rows, function (r) { return r.paid; }), totComm = sum(rows, function (r) { return r.commission; });
    var root = mount(el,
      pageHead(t('adm.pay.sub'), '<button type="button" class="btn" data-act="export">' + icon('download') + esc(t('export')) + '</button>') +
      '<div class="adm-kpis">' + kpi(t('adm.pay.pendingTotal'), money(totPending), esc(t('adm.pay.pendingHint')), 'clock') + kpi(t('adm.pay.paidTotal'), money(totPaid), '', 'check') + kpi(t('adm.pay.commissionTotal'), money(totComm), esc(t('adm.pay.deliveredOnly')), 'percent') + '</div>' +
      card(t('adm.pay.byVendor'), table([[t('vendor')], [t('adm.pay.delivered'), 'end'], [t('adm.goods'), 'end'], [t('adm.commission'), 'end'], [t('adm.pay.net'), 'end'], [t('po.paid'), 'end'], [t('po.pending'), 'end'], ['', 'end']], rows.map(function (r) {
        return '<tr class="click" data-href="#/payouts/' + esc(r.v.id) + '"><td><span class="strong">' + esc(L(r.v.company)) + '</span><span class="sub">' + esc(r.v.code) + ' · ' + pct(r.v.commission) + (r.inProgress ? ' · ' + esc(t('adm.pay.inProgressN', { n: r.inProgress })) : '') + '</span></td>' +
          '<td class="end num">' + r.orders.length + '</td><td class="end num nowrap">' + money(r.goods) + '</td><td class="end num nowrap">' + money(r.commission) + '</td><td class="end num nowrap">' + money(r.net) + '</td>' +
          '<td class="end num nowrap">' + money(r.paid) + '</td><td class="end num nowrap strong">' + money(r.pending) + '</td>' +
          '<td><div class="adm-acts">' + (r.pending > 0 ? '<button type="button" class="btn btn-sm btn-primary" data-act="mark" data-id="' + esc(r.v.id) + '">' + esc(t('adm.pay.mark')) + '</button>' : '') + '<a class="btn btn-sm" href="#/payouts/' + esc(r.v.id) + '">' + esc(t('adm.pay.statement')) + '</a></div></td></tr>';
      }), UI.empty(t('adm.pay.empty'), '', 'wallet'))));
    actions(root, {
      mark: function (b) { markPaid(payoutData(Catalog.vendorById(b.dataset.id))); },
      'export': function () {
        UI.downloadCSV('jumla-payouts-' + toDateInput(Date.now()) + '.csv', [['Vendor', 'Code', 'Bank', 'IBAN', 'Commission %', 'Delivered orders', 'Goods', 'Commission', 'Net', 'Paid', 'Pending']].concat(rows.map(function (r) {
          return [L(r.v.company), r.v.code, L(r.v.bank), r.v.iban, r.v.commission, r.orders.length, r.goods, r.commission, r.net, r.paid, r.pending];
        })));
      }
    });
  }
  function payoutStatement(el, id) {
    var v = Catalog.vendorById(id);
    if (!v) { mount(el, backLink('#/payouts', t('payouts')) + UI.empty(t('adm.notFound'), '', 'wallet')); return; }
    var r = payoutData(v);
    var rows = r.orders.map(function (o) {
      var e = Orders.earnings(o), paid = o.payoutStatus === 'paid';
      return '<tr class="click" data-href="#/orders/' + esc(o.id) + '"><td class="strong">' + esc(o.id) + '</td><td class="nowrap">' + esc(UI.date(o.createdAt)) + '</td><td class="end num nowrap">' + money(e.goods) + '</td><td class="end num">' + pct(o.commissionRate || 0) + '</td><td class="end num nowrap">' + money(e.commission) + '</td><td class="end num nowrap strong">' + money(e.net) + '</td>' +
        '<td><span class="badge ' + (paid ? 'badge-ok' : 'badge-warn') + '">' + esc(t('po.' + (paid ? 'paid' : 'pending'))) + '</span>' + (paid && o.paidOutAt ? '<span class="sub">' + esc(UI.date(o.paidOutAt)) + (o.payoutRef ? ' · <span class="ltr">' + esc(o.payoutRef) + '</span>' : '') + '</span>' : '') + '</td></tr>';
    });
    var foot = r.orders.length ? '<tfoot><tr class="adm-total"><td colspan="2">' + esc(t('total')) + '</td><td class="end num nowrap">' + money(r.goods) + '</td><td></td><td class="end num nowrap">' + money(r.commission) + '</td><td class="end num nowrap">' + money(r.net) + '</td><td></td></tr></tfoot>' : '';
    var root = mount(el,
      '<div>' + backLink('#/payouts', t('payouts')) + pageHead(v.code + ' · ' + L(v.bank) + ' · ' + v.iban,
        '<button type="button" class="btn" data-act="export">' + icon('download') + esc(t('export')) + '</button>' + (r.pending > 0 ? '<button type="button" class="btn btn-primary" data-act="mark">' + icon('check') + esc(t('adm.pay.markAmount', { amount: money(r.pending) })) + '</button>' : ''),
        esc(t('adm.pay.statementOf', { name: L(v.company) }))) + '</div>' +
      '<div class="adm-kpis sm">' + kpi(t('adm.goods'), money(r.goods), esc(t('adm.pay.deliveredN', { n: r.orders.length }))) + kpi(t('adm.commission'), money(r.commission)) + kpi(t('adm.pay.net'), money(r.net)) + kpi(t('po.paid'), money(r.paid)) + kpi(t('po.pending'), money(r.pending), r.inProgress ? esc(t('adm.pay.inProgressN', { n: r.inProgress })) : '') + '</div>' +
      card(t('adm.pay.deliveredOrders'), table([[t('order')], [t('date')], [t('adm.goods'), 'end'], [t('adm.rate'), 'end'], [t('adm.commission'), 'end'], [t('adm.pay.net'), 'end'], [t('adm.payout')]], rows, UI.empty(t('adm.pay.noDelivered'), t('adm.pay.noDeliveredText'), 'wallet'), foot)));
    actions(root, {
      mark: function () { markPaid(r); },
      'export': function () {
        UI.downloadCSV('statement-' + v.code + '-' + toDateInput(Date.now()) + '.csv', [['Order', 'Date', 'Goods', 'Commission %', 'Commission', 'Net payable', 'Payout status', 'Paid on', 'Reference']].concat(r.orders.map(function (o) {
          var e = Orders.earnings(o); return [o.id, toDateInput(o.createdAt), e.goods, o.commissionRate || 0, e.commission, e.net, o.payoutStatus, o.paidOutAt ? toDateInput(o.paidOutAt) : '', o.payoutRef || ''];
        })));
      }
    });
  }

  /* ======================================================================
     9. REPORTS
     ====================================================================== */
  function reportRange(st) {
    var now = Date.now(), d = new Date();
    switch (st.preset) {
      case '7': case '30': case '90': return { from: dayStart() - (Number(st.preset) - 1) * DAY, to: now };
      case 'month': return { from: new Date(d.getFullYear(), d.getMonth(), 1).getTime(), to: now };
      case 'year': return { from: new Date(d.getFullYear(), 0, 1).getTime(), to: now };
      default: return { from: fromDateInput(st.from) || dayStart() - 29 * DAY, to: fromDateInput(st.to, true) || now };
    }
  }
  function screenReports(el) {
    var st = S.reports, rg = reportRange(st);
    if (rg.from > rg.to) { var tmp = rg.from; rg.from = rg.to; rg.to = tmp; }
    var R = Reports.build({ from: rg.from, to: rg.to, sellerId: st.seller || undefined });
    var series = Reports.series(R, rg.from, Math.min(rg.to, Date.now()));
    var pts = series.map(function (d) { return { label: UI.dateShort(keyDate(d.date)), value: d.total, title: UI.date(keyDate(d.date)) + ' · ' + money(d.total) + ' · ' + t('adm.nOrders', { n: d.orders }) }; });
    var daily = pts.length <= 45 ? UI.chartBars(pts, { height: 200, maxLabels: 10 }) : UI.chartLine(pts, { height: 200 });
    var taxable = Pricing.round(R.goods + R.shipping);
    var zatca = R.orders.filter(function (o) { return o.receiptType === 'zatca'; }).length;
    var vatPct = Math.round(DB.settings.vatRate * 100);

    var hb = function (list, key) { return list.length ? '<div class="card-pad">' + UI.chartHBars(list.slice(0, 8).map(function (x) { return { label: x.name, value: x[key], display: UI.moneyShort(x[key]) }; })) + '</div>' : UI.empty(t('adm.noSales'), '', 'chart'); };

    var topRows = R.top.slice(0, 10).map(function (x, i) {
      var p = Catalog.byId(x.productId);
      return '<tr><td class="num muted">' + (i + 1) + '</td><td><div class="adm-prod">' + (p ? UI.thumb(p) : '<span class="thumb">' + Art.shape(x.art || 'tshirt', '#0e6b4e') + '</span>') + '<div><div class="strong">' + esc(p ? L(p.name) : x.name) + '</div><span class="sub ltr">' + esc(x.sku) + '</span></div></div></td><td>' + esc(Catalog.sellerName(x.sellerId)) + '</td><td class="end num">' + UI.num(x.units) + '</td><td class="end num nowrap strong">' + money(x.total) + '</td></tr>';
    });

    var root = mount(el,
      pageHead(t('adm.rep.sub', { from: UI.date(rg.from), to: UI.date(rg.to) }), '') +
      '<div class="card"><div class="toolbar">' +
        seg([['7', t('last7')], ['30', t('last30')], ['90', t('last90')], ['month', t('thisMonth')], ['year', t('adm.rep.thisYear')], ['custom', t('adm.rep.custom')]], st.preset, 'data-preset') +
        (st.preset === 'custom' ? '<span class="adm-range"><input class="input" type="date" data-r="from" value="' + toDateInput(rg.from) + '" aria-label="' + esc(t('adm.rep.from')) + '"><span class="muted">–</span><input class="input" type="date" data-r="to" value="' + toDateInput(rg.to) + '" aria-label="' + esc(t('adm.rep.to')) + '"></span>' : '') +
        '<span class="grow"></span>' + sel('', sellerOpts(), st.seller, 'data-r="seller" aria-label="' + esc(t('adm.seller')) + '"') +
      '</div></div>' +
      '<div class="adm-kpis sm">' +
        kpi(t('adm.rep.sales'), money(R.total), esc(t('adm.inclVat')), 'wallet') +
        kpi(t('adm.goods'), money(R.goods), esc(t('adm.goodsNet')), 'box') +
        kpi(t('adm.rep.discounts'), money(R.discount), '', 'percent') +
        kpi(t('adm.rep.delivery'), money(R.shipping), '', 'truck') +
        kpi(t('adm.rep.vat'), money(R.vat), '', 'receipt') +
        kpi(t('adm.rep.commission'), money(R.commission), '', 'chart') +
        kpi(t('adm.rep.payables'), money(R.vendorNet), '', 'card') +
        kpi(t('orders'), UI.num(R.count), '', 'box') +
        kpi(t('adm.kpi.units'), UI.num(R.units), '', 'layers') +
        kpi(t('adm.kpi.aov'), money(R.aov), '', 'receipt') +
        kpi(t('st.cancelled'), UI.num(R.cancelled), '', 'x') +
        kpi(t('st.returned'), UI.num(R.returned), '', 'refresh') +
      '</div>' +
      card(t('adm.rep.daily'), '<div class="card-pad">' + (R.count ? daily : UI.empty(t('adm.noSales'), '', 'chart')) + '</div>', '<span class="small muted">' + esc(t('adm.inclVat')) + '</span>') +
      '<div class="adm-cols-3">' +
        card(t('adm.rep.byCategory'), hb(R.byCategory, 'total'), '<span class="small muted">' + esc(t('exVat')) + '</span>') +
        card(t('adm.rep.bySeller'), hb(R.bySeller, 'goods'), '<button type="button" class="btn btn-sm btn-ghost" data-act="csv-sellers">' + icon('download', 'ico-sm') + 'CSV</button>') +
        card(t('adm.rep.byCity'), hb(R.byCity, 'total'), '<span class="small muted">' + esc(t('adm.inclVat')) + '</span>') +
      '</div>' +
      '<div class="adm-detail"><div>' +
        card(t('adm.rep.top'), table([['#'], [t('product')], [t('adm.seller')], [t('adm.units'), 'end'], [t('adm.sales'), 'end']], topRows, UI.empty(t('adm.noSales'), '', 'chart')), '<button type="button" class="btn btn-sm btn-ghost" data-act="csv-top">' + icon('download', 'ico-sm') + 'CSV</button>') +
      '</div><div>' +
        card(t('adm.rep.vatSummary'), '<div class="card-pad adm-sum">' +
          '<div><span class="muted">' + esc(t('adm.rep.taxable')) + '</span><span class="num">' + money(taxable) + '</span></div>' +
          '<div><span class="muted">' + esc(t('vat', { pct: vatPct })) + '</span><span class="num">' + money(R.vat) + '</span></div>' +
          '<div class="grand"><span>' + esc(t('grandTotal')) + '</span><span class="num">' + money(R.total) + '</span></div>' +
          '<div class="small"><span class="muted">' + esc(t('adm.rep.taxInvoices')) + '</span><span class="num">' + zatca + '</span></div>' +
          '<div class="small"><span class="muted">' + esc(t('adm.rep.simpleReceipts')) + '</span><span class="num">' + (R.count - zatca) + '</span></div>' +
          '<p class="xs muted">' + esc(t('adm.rep.vatNote')) + '</p></div>') +
        card(t('adm.rep.exports'), '<div class="card-pad col" style="gap:8px">' +
          '<button type="button" class="btn btn-block" data-act="csv-orders">' + icon('download') + esc(t('adm.rep.csvOrders')) + '</button>' +
          '<button type="button" class="btn btn-block" data-act="csv-top">' + icon('download') + esc(t('adm.rep.csvTop')) + '</button>' +
          '<button type="button" class="btn btn-block" data-act="csv-sellers">' + icon('download') + esc(t('adm.rep.csvSellers')) + '</button></div>') +
      '</div></div>');

    var stamp = toDateInput(rg.from) + '_' + toDateInput(rg.to);
    on(root, 'click', '[data-preset]', function (b) {
      if (b.dataset.preset === 'custom' && st.preset !== 'custom') { st.from = toDateInput(rg.from); st.to = toDateInput(rg.to); }
      st.preset = b.dataset.preset; Router.refresh();
    });
    on(root, 'change', '[data-r]', function (x) { st[x.dataset.r] = x.value; Router.refresh(); });
    actions(root, {
      'csv-orders': function () { orderCSV(R.all.slice().sort(function (a, b) { return a.createdAt - b.createdAt; }), 'jumla-orders-' + stamp + '.csv'); },
      'csv-top': function () { UI.downloadCSV('jumla-top-products-' + stamp + '.csv', [['Product', 'SKU', 'Seller', 'Units', 'Sales (excl. VAT)']].concat(R.top.map(function (x) { return [x.name, x.sku, Catalog.sellerName(x.sellerId), x.units, x.total]; }))); },
      'csv-sellers': function () { UI.downloadCSV('jumla-sales-by-seller-' + stamp + '.csv', [['Seller', 'Orders', 'Units', 'Goods (excl. VAT)', 'Commission', 'Vendor net']].concat(R.bySeller.map(function (x) { return [x.name, x.orders, x.units, x.goods, x.id === 'platform' ? '' : x.commission, x.id === 'platform' ? '' : x.net]; }))); }
    });
  }

  /* ======================================================================
     10. SETTINGS
     ====================================================================== */
  function saveBar(sec) { return '<div class="adm-savebar"><button type="button" class="btn btn-primary" data-act="save" data-sec="' + sec + '">' + esc(t('save')) + '</button></div>'; }
  function screenSettings(el) {
    var s = DB.settings, co = s.company, inv = s.invoice;
    var counts = {}; DB.products.forEach(function (p) { counts[p.cat] = (counts[p.cat] || 0) + 1; });

    var companyHtml = '<div class="card-pad adm-form" data-sec="company">' +
      '<div class="grid g2">' + fld(t('adm.set.legalEn'), inp('nameEn', co.name.en, 'required')) + fld(t('adm.set.legalAr'), inp('nameAr', co.name.ar, 'required dir="rtl"')) + '</div>' +
      '<div class="grid g2">' + fld(t('vatNumber'), inp('vat', co.vat, 'required dir="ltr" inputmode="numeric" maxlength="15"'), t('adm.set.vatHint')) + fld(t('crNumber'), inp('cr', co.cr, 'required dir="ltr" inputmode="numeric"')) + '</div>' +
      '<div class="grid g2">' + fld(t('adm.set.addressEn'), txa('addressEn', co.address.en, 'rows="2"')) + fld(t('adm.set.addressAr'), txa('addressAr', co.address.ar, 'rows="2" dir="rtl"')) + '</div>' +
      '<div class="grid g2">' + fld(t('phone'), inp('phone', co.phone, 'dir="ltr"')) + fld(t('email'), inp('email', co.email, 'type="email" dir="ltr"')) + '</div>' +
      '<div class="grid g3">' + fld(t('adm.set.bankEn'), inp('bankEn', co.bank && co.bank.en)) + fld(t('adm.set.bankAr'), inp('bankAr', co.bank && co.bank.ar, 'dir="rtl"')) + fld(t('iban'), inp('iban', co.iban, 'dir="ltr"')) + '</div>' +
      '</div>' + saveBar('company');

    var taxHtml = '<div class="card-pad adm-form" data-sec="tax">' +
      '<div class="grid g2">' + fld(t('adm.set.vatRate'), num('vatRate', Math.round(s.vatRate * 10000) / 100, 'min="0" max="100" step="0.01" required'), t('adm.set.vatRateHint')) + fld(t('adm.set.commission'), num('defaultCommission', s.defaultCommission, 'min="0" max="100" step="0.5" required'), t('adm.set.commissionHint')) + '</div>' +
      toggle('approvalOnEdit', s.approvalOnEdit, t('adm.set.approvalOnEdit')) + '<p class="small muted">' + esc(t('adm.set.approvalOnEditHint')) + '</p>' +
      '</div>' + saveBar('tax');

    var payHtml = '<div class="adm-rows">' + s.payments.map(function (p) {
      var hint = p.soon ? t('adm.set.soonHint') : p.id === 'bank' ? t('adm.set.bankPayHint') : '';
      return '<div class="adm-rowi">' + icon(p.id === 'bank' ? 'building' : p.id === 'applepay' || p.id === 'stcpay' ? 'phone' : p.soon ? 'clock' : 'card') + '<span class="grow">' + esc(L(p.name)) + (p.soon ? ' <span class="badge badge-gold">' + esc(t('comingSoon')) + '</span>' : '') + (hint ? '<span class="sub small muted" style="display:block">' + esc(hint) + '</span>' : '') + '</span>' + toggle('', p.active, '', 'data-pay="' + esc(p.id) + '" aria-label="' + esc(L(p.name)) + '"') + '</div>';
    }).join('') + '</div>';

    var sup = s.support || { hours: {} };
    var ordersHtml = '<div class="card-pad adm-form" data-sec="orders">' +
      '<div class="grid g2">' + fld(t('adm.set.acceptHours'), num('acceptHours', s.acceptHours, 'min="1" max="168" step="1" required'), t('adm.set.acceptHoursHint')) +
        fld(t('adm.set.graceHours'), num('acceptGraceHours', s.acceptGraceHours, 'min="0" max="72" step="1" required'), t('adm.set.graceHoursHint')) + '</div>' +
      fld(t('adm.set.returnDays'), num('returnDays', s.returnDays, 'min="0" max="60" step="1" required style="max-width:160px"'), t('adm.set.returnDaysHint')) +
      '</div>' + saveBar('orders');
    var supportHtml = '<div class="card-pad adm-form" data-sec="support">' +
      '<div class="grid g2">' + fld(t('adm.set.whatsapp'), inp('whatsapp', sup.whatsapp, 'required dir="ltr" placeholder="+966 5…"')) + fld(t('phone'), inp('phone', sup.phone, 'dir="ltr"')) + '</div>' +
      fld(t('email'), inp('email', sup.email, 'type="email" dir="ltr"')) +
      '<div class="grid g2">' + fld(t('adm.set.hoursEn'), inp('hoursEn', sup.hours && sup.hours.en)) + fld(t('adm.set.hoursAr'), inp('hoursAr', sup.hours && sup.hours.ar, 'dir="rtl"')) + '</div>' +
      '</div>' + saveBar('support');

    var delRows = s.delivery.map(function (d) {
      return '<tr><td><span class="strong">' + esc(L(d.name)) + '</span><span class="sub">' + esc(L(d.eta)) + '</span></td><td class="end num nowrap">' + (d.fee ? money(d.fee) : esc(t('free'))) + '</td><td class="end num nowrap">' + (d.freeOver ? money(d.freeOver) : '<span class="muted">—</span>') + '</td>' +
        '<td>' + toggle('', d.active, '', 'data-del-active="' + esc(d.id) + '" aria-label="' + esc(t('adm.active')) + '"') + '</td><td><div class="adm-acts">' + iconBtn('del-edit', 'edit', t('edit'), 'data-id="' + esc(d.id) + '"') + iconBtn('del-del', 'trash', t('delete'), 'data-id="' + esc(d.id) + '"') + '</div></td></tr>';
    });

    var invHtml = '<div class="card-pad adm-form" data-sec="invoice">' +
      fld(t('adm.set.prefix'), inp('prefix', inv.prefix, 'required dir="ltr" maxlength="8" style="max-width:160px"'), t('adm.set.prefixHint')) +
      '<div class="grid g2">' + fld(t('adm.set.footerEn'), txa('footerEn', inv.footer.en, 'rows="2"')) + fld(t('adm.set.footerAr'), txa('footerAr', inv.footer.ar, 'rows="2" dir="rtl"')) + '</div>' +
      '<div class="grid g2">' + fld(t('adm.set.termsEn'), txa('termsEn', inv.terms.en, 'rows="3"')) + fld(t('adm.set.termsAr'), txa('termsAr', inv.terms.ar, 'rows="3" dir="rtl"')) + '</div>' +
      '</div>' + saveBar('invoice');

    var catRows = DB.categories.map(function (c) {
      var n = counts[c.id] || 0;
      return '<tr><td><div class="adm-prod"><span class="thumb">' + Art.shape(c.art || 'tshirt', '#0e6b4e') + '</span><div><div class="strong">' + esc(c.en) + '</div><span class="sub" dir="rtl" style="text-align:start">' + esc(c.ar) + '</span></div></div></td><td class="end num">' + n + '</td>' +
        '<td><div class="adm-acts">' + iconBtn('cat-edit', 'edit', t('edit'), 'data-id="' + esc(c.id) + '"') + iconBtn('cat-del', 'trash', n ? t('adm.set.catInUse') : t('delete'), 'data-id="' + esc(c.id) + '"' + (n ? ' disabled' : '')) + '</div></td></tr>';
    });

    var root = mount(el,
      pageHead(t('adm.set.sub'), '') +
      card(t('adm.set.company'), companyHtml, '<span class="small muted">' + esc(t('adm.set.companyHint')) + '</span>') +
      '<div class="adm-cols">' + card(t('adm.set.tax'), taxHtml) + card(t('adm.set.payments'), payHtml) + '</div>' +
      '<div class="adm-cols">' + card(t('adm.set.orders'), ordersHtml) + card(t('adm.set.support'), supportHtml, '<span class="small muted">' + esc(t('adm.set.supportHint')) + '</span>') + '</div>' +
      card(t('adm.set.delivery'), table([[t('adm.method')], [t('adm.set.fee'), 'end'], [t('adm.set.freeOver'), 'end'], [t('adm.active')], ['', 'end']], delRows, UI.empty(t('adm.set.noDelivery'), '', 'truck')), '<button type="button" class="btn btn-sm btn-primary" data-act="del-new">' + icon('plus', 'ico-sm') + esc(t('adm.set.addMethod')) + '</button>') +
      '<div class="adm-cols">' + card(t('adm.set.invoice'), invHtml) +
        card(t('categories'), table([[t('name')], [t('products'), 'end'], ['', 'end']], catRows), '<button type="button" class="btn btn-sm btn-primary" data-act="cat-new">' + icon('plus', 'ico-sm') + esc(t('adm.set.addCat')) + '</button>') + '</div>');

    on(root, 'change', '[data-pay]', function (x) {
      var p = s.payments.filter(function (k) { return k.id === x.dataset.pay; })[0];
      /* "coming soon" methods (Tamara) are never usable, so they do not count towards the one-active-method rule */
      if (!x.checked && !p.soon && s.payments.filter(function (k) { return k.active && !k.soon; }).length <= 1) { x.checked = true; return fail(t('adm.err.onePayment')); }
      p.active = x.checked; commit(t('saved'));
    });
    on(root, 'change', '[data-del-active]', function (x) {
      var d = s.delivery.filter(function (k) { return k.id === x.dataset.delActive; })[0];
      if (!x.checked && s.delivery.filter(function (k) { return k.active; }).length <= 1) { x.checked = true; return fail(t('adm.err.oneDelivery')); }
      d.active = x.checked; commit(t('saved'));
    });
    actions(root, {
      save: function (b) {
        var sec = b.dataset.sec, f = $('[data-sec="' + sec + '"]', root);
        if (!UI.validate(f)) return;
        var v = UI.formData(f);
        if (sec === 'company') {
          if (!/^3\d{13}3$/.test(v.vat)) return fail(t('adm.err.vat'));
          Object.assign(co, { name: { en: v.nameEn, ar: v.nameAr }, vat: v.vat, cr: v.cr, address: { en: v.addressEn, ar: v.addressAr }, phone: v.phone, email: v.email, bank: { en: v.bankEn, ar: v.bankAr || v.bankEn }, iban: v.iban });
        } else if (sec === 'tax') {
          if (v.vatRate < 0 || v.vatRate > 100 || v.defaultCommission < 0 || v.defaultCommission > 100) return fail(t('adm.err.pct100'));
          s.vatRate = Math.round(v.vatRate * 100) / 10000; s.defaultCommission = v.defaultCommission; s.approvalOnEdit = !!v.approvalOnEdit;
        } else if (sec === 'invoice') {
          inv.prefix = v.prefix.toUpperCase(); inv.footer = { en: v.footerEn, ar: v.footerAr }; inv.terms = { en: v.termsEn, ar: v.termsAr };
        } else if (sec === 'orders') {
          if (!(v.acceptHours >= 1) || v.acceptGraceHours < 0 || v.returnDays < 0) return fail(t('adm.err.hours'));
          s.acceptHours = Math.round(v.acceptHours); s.acceptGraceHours = Math.round(v.acceptGraceHours); s.returnDays = Math.round(v.returnDays);
          Orders.sweep();
        } else if (sec === 'support') {
          s.support = { whatsapp: v.whatsapp, phone: v.phone, email: v.email, hours: { en: v.hoursEn, ar: v.hoursAr || v.hoursEn } };
        }
        commit(t('saved'));
      },
      'del-new': function () { deliveryForm(null); },
      'del-edit': function (b) { deliveryForm(s.delivery.filter(function (d) { return d.id === b.dataset.id; })[0]); },
      'del-del': function (b) {
        var d = s.delivery.filter(function (k) { return k.id === b.dataset.id; })[0];
        if (s.delivery.length <= 1) return fail(t('adm.err.oneDelivery'));
        UI.confirm(t('adm.set.deleteMethodQ', { name: L(d.name) }), { danger: true, ok: t('delete') }).then(function (ok) { if (ok) { s.delivery = s.delivery.filter(function (k) { return k !== d; }); commit(t('saved')); } });
      },
      'cat-new': function () { categoryForm(null); },
      'cat-edit': function (b) { categoryForm(Catalog.cat(b.dataset.id)); },
      'cat-del': function (b) {
        var c = Catalog.cat(b.dataset.id);
        if (DB.products.some(function (p) { return p.cat === c.id; })) return fail(t('adm.set.catInUse'));
        UI.confirm(t('adm.set.deleteCatQ', { name: L(c) }), { danger: true, ok: t('delete') }).then(function (ok) { if (ok) { DB.categories = DB.categories.filter(function (k) { return k !== c; }); commit(t('saved')); } });
      }
    });
  }

  function deliveryForm(d) {
    var isNew = !d;
    d = d || { name: { en: '', ar: '' }, eta: { en: '', ar: '' }, fee: 0, freeOver: 0, active: true };
    UI.modal({
      title: isNew ? t('adm.set.addMethod') : t('adm.set.editMethod'),
      body: '<div class="adm-form" data-form>' +
        '<div class="grid g2">' + fld(t('adm.nameEn'), inp('nameEn', d.name.en, 'required')) + fld(t('adm.nameAr'), inp('nameAr', d.name.ar, 'required dir="rtl"')) + '</div>' +
        '<div class="grid g2">' + fld(t('adm.set.etaEn'), inp('etaEn', d.eta.en, 'placeholder="2–4 business days"')) + fld(t('adm.set.etaAr'), inp('etaAr', d.eta.ar, 'dir="rtl"')) + '</div>' +
        '<div class="grid g2">' + fld(t('adm.set.fee') + ' (' + t('exVat') + ')', num('fee', d.fee, 'min="0" step="0.01" required')) + fld(t('adm.set.freeOver'), num('freeOver', d.freeOver || '', 'min="0" step="1" placeholder="0"'), t('adm.set.freeOverHint')) + '</div>' +
        toggle('active', d.active, t('adm.active')) + '</div>',
      actions: [{ label: t('cancel'), kind: 'ghost' }, { label: t('save'), kind: 'primary', onClick: function (close, m) {
        var f = $('[data-form]', m); if (!UI.validate(f)) return;
        var v = UI.formData(f);
        if (v.fee < 0 || v.freeOver < 0) return fail(t('adm.err.price'));
        var data = { name: { en: v.nameEn, ar: v.nameAr }, eta: { en: v.etaEn, ar: v.etaAr || v.etaEn }, fee: Pricing.round(v.fee), freeOver: Number(v.freeOver) || 0, active: !!v.active };
        if (isNew) DB.settings.delivery.push(Object.assign({ id: uid('dm') }, data)); else Object.assign(d, data);
        close(); commit(t('saved'));
      } }]
    });
  }

  function categoryForm(c) {
    var isNew = !c;
    c = c || { en: '', ar: '', art: 'tshirt' };
    UI.modal({
      title: isNew ? t('adm.set.addCat') : t('adm.set.editCat'), size: 'sm',
      body: '<div class="adm-form" data-form>' + fld(t('adm.nameEn'), inp('en', c.en, 'required')) + fld(t('adm.nameAr'), inp('ar', c.ar, 'required dir="rtl"')) +
        fld(t('adm.set.catArt'), sel('art', Object.keys(Art.SHAPES).map(function (k) { return [k, t('adm.art.' + k)]; }), c.art)) + '</div>',
      actions: [{ label: t('cancel'), kind: 'ghost' }, { label: t('save'), kind: 'primary', onClick: function (close, m) {
        var f = $('[data-form]', m); if (!UI.validate(f)) return;
        var v = UI.formData(f);
        if (DB.categories.some(function (k) { return k !== c && (lc(k.en) === lc(v.en) || k.ar === v.ar); })) return fail(t('adm.err.catDup'));
        if (isNew) {
          var base = lc(v.en).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'cat', id = base, i = 2;
          while (Catalog.cat(id)) id = base + '-' + (i++);
          DB.categories.push({ id: id, en: v.en, ar: v.ar, art: v.art });
        } else Object.assign(c, { en: v.en, ar: v.ar, art: v.art });
        close(); commit(t('saved'));
      } }]
    });
  }

  /* ======================================================================
     10b. RETURNS, SUPPORT, NOTIFICATIONS
     ====================================================================== */
  function screenReturns(el) {
    var st = S.returns;
    var all = DB.orders.filter(function (o) { return !!o.returnReq; }).sort(function (a, b) {
      return ((b.returnReq.status === 'requested') - (a.returnReq.status === 'requested')) || (b.returnReq.at - a.returnReq.at);
    });
    var open = all.filter(function (o) { return o.returnReq.status === 'requested'; });
    var shown = st.tab === 'open' ? open : all;
    var rows = shown.map(function (o) {
      var r = o.returnReq;
      return '<tr><td class="nowrap"><a class="strong" style="color:var(--brand)" href="#/orders/' + esc(o.id) + '">' + esc(o.id) + '</a><span class="sub">' + esc(UI.date(o.createdAt)) + ' · ' + money(o.total) + '</span></td>' +
        '<td>' + esc(buyerName(o)) + (o.buyer && o.buyer.company ? '<span class="sub">' + esc(o.buyer.company) + '</span>' : '') + '</td>' +
        '<td class="adm-sellercol">' + sellerCell(o.sellerId) + '</td>' +
        '<td><span class="strong">' + esc(t('rreason.' + r.reason)) + '</span>' + (r.note ? '<span class="sub adm-note">' + esc(r.note) + '</span>' : '') + '</td>' +
        '<td class="nowrap">' + esc(UI.dateTime(r.at)) + '</td>' +
        '<td>' + rrBadge(r.status) + (r.reply ? '<span class="sub adm-note">' + esc(r.reply) + '</span>' : '') + '</td>' +
        '<td>' + (r.status === 'requested' ? '<div class="adm-acts"><button type="button" class="btn btn-sm btn-danger" data-act="ret-no" data-id="' + esc(o.id) + '">' + esc(t('adm.ret.decline')) + '</button><button type="button" class="btn btn-sm btn-primary" data-act="ret-yes" data-id="' + esc(o.id) + '">' + esc(t('adm.ret.approve')) + '</button></div>' : '') + '</td></tr>';
    });
    var root = mount(el,
      pageHead(t('adm.ret.sub', { days: DB.settings.returnDays }), '<a class="btn" href="index.html#/info/returns" target="_blank" rel="noopener">' + icon('external') + esc(t('returnPolicy')) + '</a>') +
      '<div class="card">' + tabs([{ id: 'open', label: t('adm.ret.open'), count: open.length }, { id: 'all', label: t('all'), count: all.length }], st.tab) +
      table([[t('order')], [t('customer')], [t('adm.seller')], [t('adm.ret.reason')], [t('adm.ret.requested')], [t('status')], ['', 'end']], rows,
        UI.empty(st.tab === 'open' ? t('adm.ret.noneOpen') : t('adm.ret.none'), t('adm.ret.noneText'), 'refresh')) + '</div>');
    on(root, 'click', '[data-tab]', function (b) { st.tab = b.dataset.tab; Router.refresh(); });
    actions(root, returnActs);
  }

  var ROLE_KEY = { customer: 'adm.role.customer', vendor: 'adm.role.vendor', guest: 'adm.role.guest' };
  function screenSupport(el) {
    var st = S.support;
    var all = Support.list().sort(function (a, b) { return ((b.status === 'open') - (a.status === 'open')) || (b.at - a.at); });
    var open = all.filter(function (x) { return x.status === 'open'; });
    var shown = st.tab === 'open' ? open : all;
    var items = shown.map(function (tk) {
      var o = tk.orderId && Orders.byId(tk.orderId), vendorName = tk.role === 'vendor' ? (function () { var u = userById(tk.userId), v = u && Catalog.vendorById(u.vendorId); return v ? L(v.company) : ''; })() : '';
      return '<li class="adm-ticket ' + (tk.status === 'open' ? 'open' : '') + '">' +
        '<div class="row between row-wrap" style="gap:8px"><div class="strong">' + esc(tk.subject || '—') + '</div><div class="row" style="gap:6px"><span class="badge ltr">' + esc(tk.id) + '</span><span class="badge ' + (tk.status === 'open' ? 'badge-warn' : 'badge-ok') + '">' + esc(t('tk.' + tk.status)) + '</span></div></div>' +
        '<div class="small muted mt-1">' + icon('user', 'ico-sm') + ' ' + esc(tk.name || '—') + ' · ' + esc(t(ROLE_KEY[tk.role] || 'adm.role.guest')) + (vendorName ? ' (' + esc(vendorName) + ')' : '') +
          (tk.contact ? ' · <span class="ltr">' + esc(tk.contact) + '</span>' : '') + ' · ' + esc(UI.dateTime(tk.at)) +
          (tk.orderId ? ' · ' + (o ? '<a style="color:var(--brand)" href="#/orders/' + esc(tk.orderId) + '">' + esc(t('order')) + ' ' + esc(tk.orderId) + '</a>' : esc(t('order')) + ' ' + esc(tk.orderId)) : '') + '</div>' +
        '<div class="adm-quote mt-2">' + esc(tk.message) + '</div>' +
        (tk.reply ? '<div class="adm-reply mt-2"><div class="xs muted">' + esc(t('adm.sup.yourReply')) + (tk.repliedAt ? ' · ' + esc(UI.dateTime(tk.repliedAt)) : '') + '</div>' + esc(tk.reply) + '</div>' : '') +
        '<div class="row row-wrap mt-2" style="gap:8px">' +
          '<button type="button" class="btn btn-sm btn-primary" data-act="reply" data-id="' + esc(tk.id) + '">' + icon('edit', 'ico-sm') + esc(tk.reply ? t('adm.sup.replyAgain') : t('adm.sup.reply')) + '</button>' +
          (tk.status === 'open' ? '<button type="button" class="btn btn-sm" data-act="close-tk" data-id="' + esc(tk.id) + '">' + icon('check', 'ico-sm') + esc(t('adm.sup.close')) + '</button>' : '') +
          (tk.contact && tk.contact.indexOf('@') < 0 ? '<a class="btn btn-sm btn-ghost" target="_blank" rel="noopener" href="https://wa.me/' + esc(String(tk.contact).replace(/[^0-9]/g, '')) + '">' + icon('phone', 'ico-sm') + 'WhatsApp</a>' : '') +
        '</div></li>';
    });
    var root = mount(el,
      pageHead(t('adm.sup.sub'), '') +
      '<div class="card">' + tabs([{ id: 'open', label: t('adm.sup.open'), count: open.length }, { id: 'all', label: t('all'), count: all.length }], st.tab) +
      (items.length ? '<ul class="adm-tickets">' + items.join('') + '</ul>' : UI.empty(st.tab === 'open' ? t('adm.sup.noneOpen') : t('adm.sup.none'), '', 'phone')) + '</div>');
    on(root, 'click', '[data-tab]', function (b) { st.tab = b.dataset.tab; Router.refresh(); });
    actions(root, {
      reply: function (b) {
        var tk = Support.byId(b.dataset.id);
        UI.modal({
          title: t('adm.sup.replyTo', { id: tk.id }),
          body: '<div class="adm-form" data-form><div class="adm-quote">' + esc(tk.message) + '</div>' +
            fld(t('adm.sup.replyLabel'), txa('reply', tk.reply, 'rows="4" required')) + toggle('close', true, t('adm.sup.closeToo')) +
            '<p class="small muted">' + esc(t('adm.sup.replyHint')) + '</p></div>',
          actions: [{ label: t('cancel'), kind: 'ghost' }, { label: t('adm.sup.send'), kind: 'primary', onClick: function (close, m) {
            var f = $('[data-form]', m); if (!UI.validate(f)) return;
            var v = UI.formData(f); if (!v.reply) return fail(t('required'));
            Support.reply(tk.id, v.reply, !!v.close); close(); commit(t(v.close ? 'adm.sup.sentClosed' : 'adm.sup.sent'));
          } }]
        });
      },
      'close-tk': function (b) { Support.reply(b.dataset.id, '', true); commit(t('adm.sup.closed')); }
    });
  }

  /** where a notification leads: its order, or the screen for its type */
  function ntfHref(n) {
    if (/^ticket\./.test(n.type)) return '#/support';
    if (n.type === 'vendor.new') return '#/vendors?status=pending';
    if (n.orderId) return '#/orders/' + encodeURIComponent(n.orderId);
    if (/^return\./.test(n.type)) return '#/returns';
    return '';
  }
  function ntfIcon(n) { return /^ticket/.test(n.type) ? 'phone' : /^return/.test(n.type) ? 'refresh' : n.type === 'vendor.new' ? 'store' : /late|expired|rejected/.test(n.type) ? 'alert' : 'box'; }
  function ntfList(list) {
    return '<ul class="adm-ntf">' + list.map(function (n) {
      var href = ntfHref(n);
      return '<li class="' + (n.read ? '' : 'unread') + '"><' + (href ? 'a href="' + href + '"' : 'div') + ' class="adm-ntf-i"><span class="ic ' + (/late|expired|rejected/.test(n.type) ? 'danger' : '') + '">' + icon(ntfIcon(n), 'ico-sm') + '</span>' +
        '<span class="grow"><span class="txt">' + esc(Notify.text(n)) + '</span><span class="xs muted">' + esc(UI.dateTime(n.at)) + '</span></span>' + (href ? icon('chevronRight', 'ico-sm') : '') + '</' + (href ? 'a' : 'div') + '></li>';
    }).join('') + '</ul>';
  }
  function screenNotifications(el) {
    var list = Notify.list('admin').slice().sort(function (a, b) { return b.at - a.at; });
    mount(el, pageHead(t('ntf.channels'), '') +
      card(t('ntf.title'), list.length ? ntfList(list) : UI.empty(t('ntf.empty'), '', 'bell')));
    /* viewed = read (the list above still shows which ones were new) */
    if (Notify.unread('admin')) Notify.markRead('admin');
  }
  /** bell with the unread count in the top bar (core draws the bar on every route change, so it is re-added after each screen) */
  function topBell() {
    var top = document.getElementById('dashTop'); if (!top || top.querySelector('.adm-bell')) return;
    var n = Notify.unread('admin'), a = document.createElement('a');
    a.className = 'btn btn-ghost btn-icon adm-bell'; a.href = '#/notifications';
    a.title = t('ntf.title'); a.setAttribute('aria-label', t('ntf.title') + (n ? ' (' + n + ')' : ''));
    a.innerHTML = icon('bell') + (n ? '<span class="adm-bell-n">' + (n > 99 ? '99+' : n) + '</span>' : '');
    var lang = top.querySelector('.lang'); top.insertBefore(a, lang || null);
  }

  /* ======================================================================
     11. TRANSLATIONS (adm.* — core keys are reused where they exist)
     ====================================================================== */
  I18n.add({
    en: {
      'adm.sec.sales': 'Sales', 'adm.sec.catalog': 'Catalog', 'adm.sec.growth': 'Marketing', 'adm.sec.finance': 'Finance', 'adm.sec.system': 'System',
      'adm.active': 'Active', 'adm.disabled': 'Disabled', 'adm.expired': 'Expired',
      'adm.allSellers': 'All sellers', 'adm.allCategories': 'All categories', 'adm.allPayments': 'All payments',
      'adm.own': 'Own stock', 'adm.seller': 'Seller', 'adm.code': 'Code', 'adm.bank': 'Bank', 'adm.colors': 'Colours',
      'adm.commission': 'Commission', 'adm.rate': 'Rate', 'adm.goods': 'Goods value', 'adm.goodsNet': 'excl. VAT, after discounts', 'adm.inclVat': 'incl. VAT',
      'adm.items': 'Items', 'adm.nItems': '{n} items', 'adm.nOrders': '{n} orders', 'adm.units': 'Units', 'adm.sales': 'Sales',
      'adm.method': 'Method', 'adm.payment': 'Payment', 'adm.payout': 'Payout', 'adm.tracking': 'Tracking number', 'adm.type': 'Type',
      'adm.priceFrom': 'Price from', 'adm.discountPct': 'Discount %', 'adm.endsOn': 'Ends on', 'adm.until': 'until {date}',
      'adm.nameEn': 'Name (English)', 'adm.nameAr': 'Name (Arabic)', 'adm.descEn': 'Description (English)', 'adm.descAr': 'Description (Arabic)', 'adm.fabricEn': 'Fabric (English)', 'adm.fabricAr': 'Fabric (Arabic)',
      'adm.vendorNet': 'Vendor earnings', 'adm.vendorOrder': 'Partner vendor order', 'adm.ownOrder': 'Jumla own-stock order', 'adm.invoiceNo': 'Invoice',
      'adm.submitted': 'Submitted', 'adm.timeline': 'Order history', 'adm.reasonFor': 'Reason (visible in the order history)',
      'adm.viewAll': 'View all', 'adm.noSales': 'No sales in this period', 'adm.notFound': 'Not found',
      'adm.empty.filter': 'No matching results', 'adm.empty.filterText': 'Try a different search or filter.', 'adm.showingOf': 'Showing {n} of {total}',

      'adm.dash.sub': 'Your marketplace at a glance.', 'adm.dash.vsPrev': 'vs previous period', 'adm.dash.noPrev': 'No data for the previous period',
      'adm.kpi.sales': 'Total sales', 'adm.kpi.units': 'Units sold', 'adm.kpi.revenue': 'Platform revenue', 'adm.kpi.revenueHint': 'Own goods + vendor commission', 'adm.kpi.aov': 'Average order value',
      'adm.dash.salesChart': 'Sales', 'adm.dash.recent': 'Recent orders', 'adm.dash.attention': 'Needs attention', 'adm.dash.split': 'Own vs. vendor sales', 'adm.dash.top': 'Top products',
      'adm.dash.ownSales': 'Jumla own stock', 'adm.dash.vendorSales': 'Partner vendors', 'adm.dash.commissionEarned': 'commission', 'adm.dash.goodsNote': 'Goods value excluding VAT and delivery, after discounts.',
      'adm.attn.vendors': 'Vendor applications to review', 'adm.attn.products': 'Products awaiting approval', 'adm.attn.orders': 'New own-stock orders to confirm', 'adm.attn.bank': 'Bank transfers awaiting confirmation', 'adm.attn.stock': 'Own products low or out of stock', 'adm.attn.none': 'All caught up. Nothing needs your attention.',

      'adm.orders.sub': 'Track, fulfil and invoice every order on the platform.', 'adm.orders.searchPh': 'Order no., customer or company', 'adm.orders.empty': 'No orders yet',
      'adm.order.current': 'Current status', 'adm.order.final': 'This order is closed. No further status changes are possible.', 'adm.order.status': 'Order status',
      'adm.order.viewCustomer': 'Customer profile', 'adm.order.notes': 'Customer notes', 'adm.order.markPaid': 'Confirm payment received', 'adm.order.markPaidQ': 'Confirm that the bank transfer of {total} has been received?',
      'adm.order.paymentNote': 'Bank transfer confirmed', 'adm.order.paidDone': 'Payment marked as received', 'adm.order.updated': 'Order updated: {status}',
      'adm.order.trackingHint': 'Leave empty to generate a tracking number automatically.', 'adm.order.invoiceEdited': 'invoice edited',
      'adm.to.confirmed': 'Confirm order', 'adm.to.packed': 'Mark as packed', 'adm.to.shipped': 'Mark as shipped', 'adm.to.delivered': 'Mark as delivered', 'adm.to.cancelled': 'Cancel order', 'adm.to.returned': 'Mark as returned',
      'adm.doc.invoice': 'View invoice / receipt', 'adm.doc.edit': 'Edit & print invoice', 'adm.doc.packing': 'Packing slip',

      'adm.prod.sub': 'Manage your own catalog and approve vendor listings before they go live.', 'adm.prod.searchPh': 'Product name or SKU', 'adm.prod.add': 'Add product', 'adm.prod.edit': 'Edit product',
      'adm.prod.stockTab': 'Low / out of stock', 'adm.prod.review': 'Review', 'adm.prod.reviewTitle': 'Review product submission', 'adm.prod.quick': 'Quick edit',
      'adm.prod.hide': 'Hide from store', 'adm.prod.show': 'Show in store', 'adm.prod.shown': 'Product is visible in the store', 'adm.prod.hidden': 'Product hidden from the store',
      'adm.prod.deleteQ': 'Delete "{name}"? Past orders keep their copy of the product.', 'adm.prod.deleted': 'Product deleted', 'adm.prod.created': 'Product added and live in the store',
      'adm.prod.approved': '"{name}" approved', 'adm.prod.rejected': 'Product rejected. The vendor can see the reason.', 'adm.prod.rejectTitle': 'Reject product', 'adm.prod.rejectLabel': 'Reason for the vendor',
      'adm.prod.sellerInactive': 'Seller not active', 'adm.prod.tiersN': '{n} price tiers', 'adm.prod.basePrice': 'Base price',
      'adm.prod.scaleHint': 'Higher quantity tiers are adjusted by the same ratio.', 'adm.prod.newNote': 'This product is sold by Jumla from its own stock and goes live immediately.',
      'adm.prod.vendorEditNote': 'Vendor product supplied by {seller}. Your changes apply immediately without re-approval.',
      'adm.prod.basics': 'Basic details', 'adm.prod.look': 'Image', 'adm.prod.pricing': 'Pricing & stock', 'adm.prod.details': 'Product details',
      'adm.prod.art': 'Illustration style', 'adm.prod.upload': 'Upload photo', 'adm.prod.removeImage': 'Remove photo', 'adm.prod.imageHint': 'Optional. Without a photo the illustration is shown in the first selected colour.',
      'adm.prod.tiers': 'Quantity price tiers', 'adm.prod.tiersHint': 'Quantities are in packs, prices per piece. The first tier sets the minimum order and the base price.',
      'adm.prod.fromQty': 'From quantity', 'adm.prod.unitPrice': 'Unit price', 'adm.prod.addTier': 'Add tier', 'adm.prod.featured': 'Featured on the home page', 'adm.prod.visible': 'Visible in the store',
      'adm.prod.vendorNotApproved': 'This vendor is not approved yet. The product will only appear once the vendor account is approved.', 'adm.prod.prevReject': 'Previously rejected:',
      'adm.art.tshirt': 'T-shirt / shirt', 'adm.art.thobe': 'Thobe', 'adm.art.abaya': 'Abaya', 'adm.art.hoodie': 'Hoodie / jacket', 'adm.art.pants': 'Trousers', 'adm.art.dress': 'Dress', 'adm.art.shoe': 'Footwear', 'adm.art.bag': 'Bag', 'adm.art.cap': 'Cap', 'adm.art.scarf': 'Shemagh / ghutra',

      'adm.ven.sub': 'Review applications and manage partner vendors.', 'adm.ven.searchPh': 'Company, code, contact, CR or VAT', 'adm.ven.empty': 'No vendors yet', 'adm.ven.nPending': '{n} pending',
      'adm.ven.pendingNote': 'Application received {date}. Check the CR, VAT number and bank details before approving.', 'adm.ven.suspendedHint': 'While suspended, all of this vendor\u2019s products are hidden from the store.',
      'adm.ven.application': 'Application', 'adm.ven.companySec': 'Company', 'adm.ven.contactSec': 'Contact', 'adm.ven.bankSec': 'Bank details', 'adm.ven.timeline': 'Account',
      'adm.ven.companyEn': 'Company (English)', 'adm.ven.companyAr': 'Company (Arabic)', 'adm.ven.docs': 'Documents', 'adm.ven.contact': 'Contact person',
      'adm.ven.applied': 'Applied', 'adm.ven.decided': 'Decision date', 'adm.ven.login': 'Login email',
      'adm.ven.salesAll': 'Sales (all time)', 'adm.ven.cancelledN': '{n} cancelled or returned', 'adm.ven.rate': 'Rate {pct}', 'adm.ven.payable': 'Payable now', 'adm.ven.statement': 'View statement', 'adm.ven.liveOfTotal': 'live / total',
      'adm.ven.orders': 'Recent orders', 'adm.ven.noProducts': 'No products submitted yet',
      'adm.ven.rejectTitle': 'Reject application', 'adm.ven.suspendTitle': 'Suspend vendor', 'adm.ven.reasonLabel': 'Reason (shared with the vendor)',
      'adm.ven.confirm.approved': 'Approve {name}? Their approved products will become visible in the store.',
      'adm.ven.done.approved': '{name} approved', 'adm.ven.done.rejected': 'Application rejected', 'adm.ven.done.suspended': '{name} suspended. Their products are now hidden.',
      'adm.ven.editCommission': 'Commission rate', 'adm.ven.commissionHint': 'Applies to new orders. Existing orders keep the rate they were placed with.',

      'adm.cust.sub': 'Business buyers registered on the platform.', 'adm.cust.searchPh': 'Name, company, email, phone or VAT', 'adm.cust.empty': 'No customers yet',
      'adm.cust.spent': 'Total spent', 'adm.cust.joined': 'Joined', 'adm.cust.last': 'Last order', 'adm.cust.addresses': 'Addresses', 'adm.cust.noOrders': 'No orders yet.',
      'adm.cust.disable': 'Disable account', 'adm.cust.enable': 'Enable account', 'adm.cust.disableQ': 'Disable {name}? They will not be able to sign in or place orders.', 'adm.cust.disabled': 'Account disabled', 'adm.cust.enabled': 'Account enabled',

      'adm.disc.sub': 'Coupon codes for checkout and time-limited product discounts.', 'adm.disc.coupons': 'Coupon codes', 'adm.disc.products': 'Product discounts',
      'adm.disc.code': 'Code', 'adm.disc.value': 'Value', 'adm.disc.min': 'Minimum subtotal', 'adm.disc.used': 'Used', 'adm.disc.expires': 'Expiry date', 'adm.disc.noExpiry': 'No end date',
      'adm.disc.type': 'Type', 'adm.disc.pct': 'Percentage (%)', 'adm.disc.fixed': 'Fixed amount (SAR)', 'adm.disc.limit': 'Usage limit', 'adm.disc.limitHint': 'Leave empty for unlimited use.', 'adm.disc.expiresHint': 'Valid until the end of this day. Leave empty for no end date.',
      'adm.disc.newCoupon': 'New coupon', 'adm.disc.editCoupon': 'Edit coupon', 'adm.disc.usedN': 'Used {n} times so far.', 'adm.disc.saved': 'Coupon {code} saved',
      'adm.disc.deleteQ': 'Delete coupon {code}?', 'adm.disc.deleted': 'Coupon deleted', 'adm.disc.noCoupons': 'No coupons yet', 'adm.disc.noCouponsText': 'Create a code to reward buyers at checkout.',
      'adm.cp.active': 'Active', 'adm.cp.inactive': 'Inactive', 'adm.cp.expired': 'Expired', 'adm.cp.used': 'Limit reached',
      'adm.disc.active': 'Products with an active discount', 'adm.disc.addProd': 'Add product discount', 'adm.disc.editProd': 'Edit product discount', 'adm.disc.newPrice': 'Discounted price', 'adm.disc.removed': 'Discount removed',
      'adm.disc.noProd': 'No active product discounts', 'adm.disc.noProdText': 'Discount a single product or a whole category below.',
      'adm.disc.bulk': 'Bulk discount', 'adm.disc.applyTo': 'Apply to', 'adm.disc.target': 'Which one', 'adm.disc.bulkHint': 'Replaces existing discounts on the matching products. Enter 0 to remove them.',
      'adm.disc.bulkQ': 'Apply {pct} off to {n} products in "{target}"?', 'adm.disc.bulkClearQ': 'Remove discounts from {n} products in "{target}"?', 'adm.disc.bulkDone': '{n} products updated', 'adm.disc.noneInScope': 'No products match this selection',

      'adm.pay.sub': 'Vendor settlements. Only delivered orders become payable.', 'adm.pay.pendingTotal': 'Pending payouts', 'adm.pay.pendingHint': 'Delivered, not yet transferred', 'adm.pay.paidTotal': 'Paid out',
      'adm.pay.commissionTotal': 'Commission earned', 'adm.pay.deliveredOnly': 'On delivered orders', 'adm.pay.byVendor': 'Balances by vendor', 'adm.pay.delivered': 'Delivered orders', 'adm.pay.net': 'Net payable',
      'adm.pay.mark': 'Mark as paid', 'adm.pay.markAmount': 'Mark {amount} as paid', 'adm.pay.statement': 'Statement', 'adm.pay.statementOf': 'Statement · {name}',
      'adm.pay.markQ': 'Mark {n} delivered orders ({amount}) as paid to {name}? Make sure the bank transfer has been sent.', 'adm.pay.done': 'Payout of {amount} recorded',
      'adm.pay.inProgressN': '{n} in progress', 'adm.pay.deliveredN': '{n} delivered orders', 'adm.pay.deliveredOrders': 'Delivered orders', 'adm.pay.empty': 'No vendor balances yet',
      'adm.pay.noDelivered': 'No delivered orders yet', 'adm.pay.noDeliveredText': 'Orders become payable once they are delivered.',

      'adm.rep.sub': 'Sales performance from {from} to {to}. Cancelled and returned orders are excluded.', 'adm.rep.thisYear': 'This year', 'adm.rep.custom': 'Custom', 'adm.rep.from': 'From', 'adm.rep.to': 'To',
      'adm.rep.sales': 'Sales incl. VAT', 'adm.rep.discounts': 'Discounts given', 'adm.rep.delivery': 'Delivery fees', 'adm.rep.vat': 'VAT collected', 'adm.rep.commission': 'Commission earned', 'adm.rep.payables': 'Vendor payables',
      'adm.rep.daily': 'Daily sales', 'adm.rep.byCategory': 'Sales by category', 'adm.rep.bySeller': 'Sales by seller', 'adm.rep.byCity': 'Sales by city', 'adm.rep.top': 'Top products',
      'adm.rep.vatSummary': 'VAT summary', 'adm.rep.taxable': 'Taxable amount (standard rate)', 'adm.rep.taxInvoices': 'Tax invoices issued', 'adm.rep.simpleReceipts': 'Simple receipts issued',
      'adm.rep.vatNote': 'Taxable amount = goods after discounts + delivery fees. Use these totals for your VAT return.', 'adm.rep.exports': 'Exports',
      'adm.rep.csvOrders': 'Orders in this period', 'adm.rep.csvTop': 'Top products', 'adm.rep.csvSellers': 'Sales by seller',

      'adm.set.sub': 'Company details, tax, delivery, payments and catalog structure.', 'adm.set.company': 'Company legal details', 'adm.set.companyHint': 'Printed on every invoice',
      'adm.set.legalEn': 'Legal name (English)', 'adm.set.legalAr': 'Legal name (Arabic)', 'adm.set.vatHint': '15 digits, starts and ends with 3.', 'adm.set.addressEn': 'Address (English)', 'adm.set.addressAr': 'Address (Arabic)',
      'adm.set.bankEn': 'Bank (English)', 'adm.set.bankAr': 'Bank (Arabic)',
      'adm.set.tax': 'Tax & commission', 'adm.set.vatRate': 'VAT rate (%)', 'adm.set.vatRateHint': 'Applied to new orders.', 'adm.set.commission': 'Default vendor commission (%)', 'adm.set.commissionHint': 'Suggested for new vendors. You can set each vendor\u2019s own rate when approving them or later on the vendor page.',
      'adm.set.approvalOnEdit': 'Vendor edits require re-approval', 'adm.set.approvalOnEditHint': 'When on, a live vendor product goes back to “Pending approval” whenever the vendor changes it.',
      'adm.set.payments': 'Payment methods', 'adm.set.bankPayHint': 'Orders stay “Awaiting payment” until you confirm the transfer.',
      'adm.set.delivery': 'Delivery methods', 'adm.set.fee': 'Fee', 'adm.set.freeOver': 'Free over', 'adm.set.freeOverHint': 'Order subtotal for free delivery. Leave empty to always charge.', 'adm.set.etaEn': 'Delivery time (English)', 'adm.set.etaAr': 'Delivery time (Arabic)',
      'adm.set.addMethod': 'Add method', 'adm.set.editMethod': 'Edit delivery method', 'adm.set.deleteMethodQ': 'Delete "{name}"? Consider switching it off instead.', 'adm.set.noDelivery': 'No delivery methods',
      'adm.set.invoice': 'Invoice', 'adm.set.prefix': 'Invoice number prefix', 'adm.set.prefixHint': 'Used for new invoices, e.g. INV-2026-00001', 'adm.set.footerEn': 'Footer (English)', 'adm.set.footerAr': 'Footer (Arabic)', 'adm.set.termsEn': 'Terms (English)', 'adm.set.termsAr': 'Terms (Arabic)',
      'adm.set.addCat': 'Add category', 'adm.set.editCat': 'Edit category', 'adm.set.catArt': 'Icon', 'adm.set.catInUse': 'Has products — cannot be deleted', 'adm.set.deleteCatQ': 'Delete category "{name}"?',

      'adm.err.price': 'Enter a valid amount', 'adm.err.pct': 'Discount must be between 0 and 90%', 'adm.err.pct100': 'Enter a percentage between 0 and 100', 'adm.err.sku': 'This SKU is already used by another product',
      'adm.err.colors': 'Select at least one colour in the pack', 'adm.err.tiers': 'Each price tier needs a quantity and a price', 'adm.err.tierDup': 'Two tiers have the same quantity',
      'adm.err.oneTier': 'At least one price tier is required', 'adm.err.stock': 'Enter the stock quantity', 'adm.err.image': 'Could not read this image', 'adm.err.code': 'Use 3–24 letters or numbers, without spaces',
      'adm.err.codeUsed': 'This code already exists', 'adm.err.value': 'Enter a valid value (percentage up to 90%)', 'adm.err.vat': 'The VAT number must be 15 digits starting and ending with 3',
      'adm.err.onePayment': 'At least one payment method must stay active', 'adm.err.oneDelivery': 'At least one delivery method must stay active', 'adm.err.catDup': 'A category with this name already exists',
      'adm.pieces': 'Pieces', 'adm.pricePiece': 'Price per piece', 'adm.pricePack': 'Price per pack', 'adm.colorsInPack': 'Colours in the pack', 'adm.nav.returns': 'Returns',
      'adm.acc.tab': 'Waiting for vendor', 'adm.acc.waitShort': 'Waiting for vendor', 'adm.acc.lateShort': 'Late · reminder sent', 'adm.acc.cancelIn': 'Auto-cancel · {left}',
      'adm.acc.waitTitle': 'Waiting for {name} to accept this order',
      'adm.acc.waitText': 'The vendor must accept or reject by {date} ({left}). After that a reminder is sent, and the order is cancelled and refunded automatically {grace} h later if there is still no answer.',
      'adm.acc.lateTitle': 'Not accepted in time — reminder sent to the vendor',
      'adm.acc.lateText': 'Reminder sent {date}. If the vendor still does not respond, the order is cancelled and refunded automatically at {at} ({left}).',
      'adm.acc.adminCan': 'You can confirm the order on the vendor\u2019s behalf or cancel it yourself (Order status).',
      'adm.acc.demo': 'Demo: skip ahead in time', 'adm.acc.demoHint': 'Demo only — jumps this order to its next step: first the reminder, then the automatic cancellation.',
      'adm.acc.ffReminder': 'Demo: the acceptance time has passed — reminder sent', 'adm.acc.ffCancelled': 'Demo: no answer — the order was cancelled automatically',
      'adm.acc.reminderSent': 'Reminder sent to the vendor', 'adm.acc.vendorReason': 'Vendor\u2019s reason:', 'adm.acc.refundNote': 'Stock was put back and any payment refunded. The buyer only sees that the order could not be fulfilled.',
      'adm.ret.request': 'Return request', 'adm.ret.reason': 'Reason', 'adm.ret.note': 'Buyer\u2019s note', 'adm.ret.requested': 'Requested', 'adm.ret.decided': 'Decided', 'adm.ret.reply': 'Reply to buyer',
      'adm.ret.approveNote': 'Approving marks the order as returned, puts the stock back and refunds the payment.',
      'adm.ret.approve': 'Approve return', 'adm.ret.decline': 'Decline', 'adm.ret.approveTitle': 'Approve return · {id}', 'adm.ret.declineTitle': 'Decline return · {id}',
      'adm.ret.replyLabel': 'Message to the buyer (optional)', 'adm.ret.replyPhYes': 'e.g. Our courier will collect the goods within 2 days.', 'adm.ret.replyPhNo': 'e.g. The goods were used — returns must be unused and in their packs.',
      'adm.ret.approved': 'Return for {id} approved — order marked as returned', 'adm.ret.declined': 'Return for {id} declined',
      'adm.ret.sub': 'Buyers can request a return within {days} days of delivery. You decide.', 'adm.ret.open': 'Open requests',
      'adm.ret.noneOpen': 'No open return requests', 'adm.ret.none': 'No return requests yet', 'adm.ret.noneText': 'Requests appear here when a buyer asks to return a delivered order.',
      'adm.prod.stockPacks': 'Stock (packs)', 'adm.prod.fromPacks': 'From (packs)', 'adm.prod.packSec': 'Pack (sold as packed)',
      'adm.prod.packQtyHint': 'Buyers order whole packs only, e.g. 6 or 12.', 'adm.prod.packSizesHint': 'Free text, e.g. S-2, M-4, L-4, XL-2', 'adm.prod.colorsHint': 'Information only — buyers do not choose a colour. The first one colours the illustration.',
      'adm.prod.packPrice': '= {price} per pack · {pcs} pcs',
      'adm.tr.toAr': 'English → Arabic', 'adm.tr.toEn': 'Arabic → English', 'adm.tr.draft': 'Draft — please review', 'adm.tr.emptyEn': 'Type the English text first', 'adm.tr.emptyAr': 'Type the Arabic text first',
      'adm.err.packQty': 'Enter the number of pieces per pack (whole number, 1 or more)', 'adm.err.packSizes': 'Enter the sizes in the pack', 'adm.err.hours': 'Enter valid numbers of hours and days',
      'adm.ven.approveTitle': 'Approve {name}', 'adm.ven.rateForVendor': 'Commission for this vendor (%)', 'adm.ven.approveRateHint': 'The vendor accepted {agreed} at sign-up (default {def}). Change it if you agreed a different rate. Applies to new orders only.',
      'adm.ven.done.approvedRate': '{name} approved · commission {pct}', 'adm.ven.terms': 'Vendor terms', 'adm.ven.termsOn': 'Accepted on {date}', 'adm.ven.defaultIs': 'The default for new vendors is {pct} (Settings).', 'adm.ven.rateSaved': 'Commission set to {pct} — applies to new orders',
      'adm.set.soonHint': 'Shown at checkout as “Coming soon”. Cannot be selected yet and does not count as an active method.',
      'adm.set.orders': 'Vendor acceptance & returns', 'adm.set.acceptHours': 'Time for the vendor to accept (hours)', 'adm.set.acceptHoursHint': 'A reminder is sent when this time has passed.',
      'adm.set.graceHours': 'Extra time after the reminder (hours)', 'adm.set.graceHoursHint': 'Then the order is cancelled and refunded automatically.',
      'adm.set.returnDays': 'Return window (days after delivery)', 'adm.set.returnDaysHint': 'Buyers can request a return within this time.',
      'adm.set.support': 'Support contact', 'adm.set.supportHint': 'Shown to buyers and vendors on the help page', 'adm.set.whatsapp': 'WhatsApp number', 'adm.set.hoursEn': 'Opening hours (English)', 'adm.set.hoursAr': 'Opening hours (Arabic)',
      'adm.attn.late': 'Vendor orders late — reminder sent', 'adm.attn.waiting': 'Vendor orders waiting for acceptance', 'adm.attn.returns': 'Return requests to decide', 'adm.attn.tickets': 'Open support requests',
      'adm.role.customer': 'Buyer', 'adm.role.vendor': 'Vendor', 'adm.role.guest': 'Visitor',
      'adm.sup.sub': 'Help requests from buyers and vendors. All support is handled by the platform.', 'adm.sup.open': 'Open', 'adm.sup.noneOpen': 'No open support requests', 'adm.sup.none': 'No support requests yet',
      'adm.sup.yourReply': 'Our reply', 'adm.sup.reply': 'Reply', 'adm.sup.replyAgain': 'Edit reply', 'adm.sup.close': 'Close', 'adm.sup.replyTo': 'Reply to {id}', 'adm.sup.replyLabel': 'Your reply',
      'adm.sup.closeToo': 'Close the request after replying', 'adm.sup.replyHint': 'The sender sees the reply in their account and gets a notification.', 'adm.sup.send': 'Send reply',
      'adm.sup.sent': 'Reply sent', 'adm.sup.sentClosed': 'Reply sent and request closed', 'adm.sup.closed': 'Request closed'
    },
    ar: {
      'adm.sec.sales': 'المبيعات', 'adm.sec.catalog': 'الكتالوج', 'adm.sec.growth': 'التسويق', 'adm.sec.finance': 'المالية', 'adm.sec.system': 'النظام',
      'adm.active': 'مفعّل', 'adm.disabled': 'معطّل', 'adm.expired': 'منتهي',
      'adm.allSellers': 'جميع البائعين', 'adm.allCategories': 'جميع الأقسام', 'adm.allPayments': 'جميع حالات الدفع',
      'adm.own': 'مخزون جملة', 'adm.seller': 'البائع', 'adm.code': 'الرمز', 'adm.bank': 'البنك', 'adm.colors': 'الألوان',
      'adm.commission': 'العمولة', 'adm.rate': 'النسبة', 'adm.goods': 'قيمة البضاعة', 'adm.goodsNet': 'غير شامل الضريبة وبعد الخصم', 'adm.inclVat': 'شامل الضريبة',
      'adm.items': 'الأصناف', 'adm.nItems': '{n} أصناف', 'adm.nOrders': '{n} طلبات', 'adm.units': 'القطع', 'adm.sales': 'المبيعات',
      'adm.method': 'الطريقة', 'adm.payment': 'الدفع', 'adm.payout': 'التحويل للمورد', 'adm.tracking': 'رقم التتبع', 'adm.type': 'النوع',
      'adm.priceFrom': 'السعر ابتداءً من', 'adm.discountPct': 'نسبة الخصم ٪', 'adm.endsOn': 'ينتهي في', 'adm.until': 'حتى {date}',
      'adm.nameEn': 'الاسم (بالإنجليزية)', 'adm.nameAr': 'الاسم (بالعربية)', 'adm.descEn': 'الوصف (بالإنجليزية)', 'adm.descAr': 'الوصف (بالعربية)', 'adm.fabricEn': 'الخامة (بالإنجليزية)', 'adm.fabricAr': 'الخامة (بالعربية)',
      'adm.vendorNet': 'مستحقات المورد', 'adm.vendorOrder': 'طلب لمورد شريك', 'adm.ownOrder': 'طلب من مخزون جملة', 'adm.invoiceNo': 'الفاتورة',
      'adm.submitted': 'تاريخ الإرسال', 'adm.timeline': 'سجل الطلب', 'adm.reasonFor': 'السبب (يظهر في سجل الطلب)',
      'adm.viewAll': 'عرض الكل', 'adm.noSales': 'لا توجد مبيعات في هذه الفترة', 'adm.notFound': 'غير موجود',
      'adm.empty.filter': 'لا توجد نتائج مطابقة', 'adm.empty.filterText': 'جرّب بحثاً أو تصفية مختلفة.', 'adm.showingOf': 'عرض {n} من {total}',

      'adm.dash.sub': 'نظرة سريعة على أداء السوق.', 'adm.dash.vsPrev': 'مقارنة بالفترة السابقة', 'adm.dash.noPrev': 'لا توجد بيانات للفترة السابقة',
      'adm.kpi.sales': 'إجمالي المبيعات', 'adm.kpi.units': 'القطع المباعة', 'adm.kpi.revenue': 'إيرادات المنصة', 'adm.kpi.revenueHint': 'مبيعات جملة المباشرة + عمولة الموردين', 'adm.kpi.aov': 'متوسط قيمة الطلب',
      'adm.dash.salesChart': 'المبيعات', 'adm.dash.recent': 'أحدث الطلبات', 'adm.dash.attention': 'بحاجة إلى إجراء', 'adm.dash.split': 'مبيعات جملة مقابل الموردين', 'adm.dash.top': 'المنتجات الأكثر مبيعاً',
      'adm.dash.ownSales': 'مخزون جملة', 'adm.dash.vendorSales': 'الموردون الشركاء', 'adm.dash.commissionEarned': 'العمولة', 'adm.dash.goodsNote': 'قيمة البضاعة غير شاملة الضريبة والتوصيل، بعد الخصم.',
      'adm.attn.vendors': 'طلبات انضمام موردين للمراجعة', 'adm.attn.products': 'منتجات بانتظار الموافقة', 'adm.attn.orders': 'طلبات جديدة من مخزون جملة بانتظار التأكيد', 'adm.attn.bank': 'تحويلات بنكية بانتظار التأكيد', 'adm.attn.stock': 'منتجات جملة منخفضة أو نافدة', 'adm.attn.none': 'لا توجد مهام معلّقة حالياً.',

      'adm.orders.sub': 'تابع جميع الطلبات وجهّزها وأصدر فواتيرها.', 'adm.orders.searchPh': 'رقم الطلب أو العميل أو المنشأة', 'adm.orders.empty': 'لا توجد طلبات بعد',
      'adm.order.current': 'الحالة الحالية', 'adm.order.final': 'هذا الطلب مغلق ولا يمكن تغيير حالته.', 'adm.order.status': 'حالة الطلب',
      'adm.order.viewCustomer': 'ملف العميل', 'adm.order.notes': 'ملاحظات العميل', 'adm.order.markPaid': 'تأكيد استلام الدفعة', 'adm.order.markPaidQ': 'هل تؤكد استلام التحويل البنكي بمبلغ {total}؟',
      'adm.order.paymentNote': 'تم تأكيد التحويل البنكي', 'adm.order.paidDone': 'تم تأكيد استلام الدفعة', 'adm.order.updated': 'تم تحديث الطلب: {status}',
      'adm.order.trackingHint': 'اتركه فارغاً لإنشاء رقم تتبع تلقائياً.', 'adm.order.invoiceEdited': 'تم تعديل الفاتورة',
      'adm.to.confirmed': 'تأكيد الطلب', 'adm.to.packed': 'تم التجهيز', 'adm.to.shipped': 'تم الشحن', 'adm.to.delivered': 'تم التوصيل', 'adm.to.cancelled': 'إلغاء الطلب', 'adm.to.returned': 'تسجيل كمرتجع',
      'adm.doc.invoice': 'عرض الفاتورة / الإيصال', 'adm.doc.edit': 'تعديل الفاتورة وطباعتها', 'adm.doc.packing': 'قائمة التعبئة',

      'adm.prod.sub': 'أدِر منتجات جملة ووافق على منتجات الموردين قبل عرضها.', 'adm.prod.searchPh': 'اسم المنتج أو الرمز', 'adm.prod.add': 'إضافة منتج', 'adm.prod.edit': 'تعديل المنتج',
      'adm.prod.stockTab': 'منخفض / نافد', 'adm.prod.review': 'مراجعة', 'adm.prod.reviewTitle': 'مراجعة المنتج المقدَّم', 'adm.prod.quick': 'تعديل سريع',
      'adm.prod.hide': 'إخفاء من المتجر', 'adm.prod.show': 'إظهار في المتجر', 'adm.prod.shown': 'المنتج معروض في المتجر', 'adm.prod.hidden': 'تم إخفاء المنتج من المتجر',
      'adm.prod.deleteQ': 'حذف «{name}»؟ تحتفظ الطلبات السابقة بنسختها من المنتج.', 'adm.prod.deleted': 'تم حذف المنتج', 'adm.prod.created': 'تمت إضافة المنتج وهو معروض الآن في المتجر',
      'adm.prod.approved': 'تمت الموافقة على «{name}»', 'adm.prod.rejected': 'تم رفض المنتج ويمكن للمورد الاطلاع على السبب.', 'adm.prod.rejectTitle': 'رفض المنتج', 'adm.prod.rejectLabel': 'سبب الرفض للمورد',
      'adm.prod.sellerInactive': 'البائع غير نشط', 'adm.prod.tiersN': '{n} شرائح سعرية', 'adm.prod.basePrice': 'السعر الأساسي',
      'adm.prod.scaleHint': 'تُعدَّل أسعار شرائح الكميات الأكبر بالنسبة نفسها.', 'adm.prod.newNote': 'يُباع هذا المنتج من مخزون جملة مباشرة ويُعرض فور حفظه.',
      'adm.prod.vendorEditNote': 'منتج مقدَّم من {seller}. تُطبَّق تعديلاتك فوراً دون الحاجة لموافقة جديدة.',
      'adm.prod.basics': 'البيانات الأساسية', 'adm.prod.look': 'الصورة', 'adm.prod.pricing': 'التسعير والمخزون', 'adm.prod.details': 'تفاصيل المنتج',
      'adm.prod.art': 'نمط الرسم التوضيحي', 'adm.prod.upload': 'رفع صورة', 'adm.prod.removeImage': 'إزالة الصورة', 'adm.prod.imageHint': 'اختياري. عند عدم وجود صورة يظهر رسم توضيحي باللون الأول المختار.',
      'adm.prod.tiers': 'شرائح الأسعار حسب الكمية', 'adm.prod.tiersHint': 'الكميات بالعبوات والأسعار للقطعة. الشريحة الأولى تحدد الحد الأدنى للطلب والسعر الأساسي.',
      'adm.prod.fromQty': 'من كمية', 'adm.prod.unitPrice': 'سعر الوحدة', 'adm.prod.addTier': 'إضافة شريحة', 'adm.prod.featured': 'مميز في الصفحة الرئيسية', 'adm.prod.visible': 'معروض في المتجر',
      'adm.prod.vendorNotApproved': 'لم تتم الموافقة على هذا المورد بعد. لن يظهر المنتج إلا بعد اعتماد حساب المورد.', 'adm.prod.prevReject': 'سبب الرفض السابق:',
      'adm.art.tshirt': 'تيشيرت / قميص', 'adm.art.thobe': 'ثوب', 'adm.art.abaya': 'عباءة', 'adm.art.hoodie': 'هودي / جاكيت', 'adm.art.pants': 'بنطال', 'adm.art.dress': 'فستان', 'adm.art.shoe': 'حذاء', 'adm.art.bag': 'حقيبة', 'adm.art.cap': 'قبعة', 'adm.art.scarf': 'شماغ / غترة',

      'adm.ven.sub': 'راجع طلبات الانضمام وأدِر الموردين الشركاء.', 'adm.ven.searchPh': 'المنشأة أو الرمز أو المسؤول أو السجل أو الرقم الضريبي', 'adm.ven.empty': 'لا يوجد موردون بعد', 'adm.ven.nPending': '{n} بانتظار الموافقة',
      'adm.ven.pendingNote': 'استُلم الطلب في {date}. تحقق من السجل التجاري والرقم الضريبي والبيانات البنكية قبل الموافقة.', 'adm.ven.suspendedHint': 'أثناء الإيقاف تُخفى جميع منتجات هذا المورد من المتجر.',
      'adm.ven.application': 'طلب الانضمام', 'adm.ven.companySec': 'المنشأة', 'adm.ven.contactSec': 'التواصل', 'adm.ven.bankSec': 'البيانات البنكية', 'adm.ven.timeline': 'الحساب',
      'adm.ven.companyEn': 'اسم المنشأة (بالإنجليزية)', 'adm.ven.companyAr': 'اسم المنشأة (بالعربية)', 'adm.ven.docs': 'المستندات', 'adm.ven.contact': 'الشخص المسؤول',
      'adm.ven.applied': 'تاريخ التقديم', 'adm.ven.decided': 'تاريخ القرار', 'adm.ven.login': 'بريد الدخول',
      'adm.ven.salesAll': 'المبيعات (منذ البداية)', 'adm.ven.cancelledN': '{n} ملغي أو مرتجع', 'adm.ven.rate': 'النسبة {pct}', 'adm.ven.payable': 'المستحق حالياً', 'adm.ven.statement': 'عرض كشف الحساب', 'adm.ven.liveOfTotal': 'معروض / الإجمالي',
      'adm.ven.orders': 'أحدث الطلبات', 'adm.ven.noProducts': 'لم يقدّم المورد منتجات بعد',
      'adm.ven.rejectTitle': 'رفض الطلب', 'adm.ven.suspendTitle': 'إيقاف المورد', 'adm.ven.reasonLabel': 'السبب (يُرسل إلى المورد)',
      'adm.ven.confirm.approved': 'الموافقة على {name}؟ ستظهر منتجاته المعتمدة في المتجر.',
      'adm.ven.done.approved': 'تم اعتماد {name}', 'adm.ven.done.rejected': 'تم رفض الطلب', 'adm.ven.done.suspended': 'تم إيقاف {name} وإخفاء منتجاته.',
      'adm.ven.editCommission': 'نسبة العمولة', 'adm.ven.commissionHint': 'تُطبَّق على الطلبات الجديدة، وتحتفظ الطلبات الحالية بنسبتها الأصلية.',

      'adm.cust.sub': 'المشترون من المنشآت المسجلون في المنصة.', 'adm.cust.searchPh': 'الاسم أو المنشأة أو البريد أو الجوال أو الرقم الضريبي', 'adm.cust.empty': 'لا يوجد عملاء بعد',
      'adm.cust.spent': 'إجمالي المشتريات', 'adm.cust.joined': 'تاريخ التسجيل', 'adm.cust.last': 'آخر طلب', 'adm.cust.addresses': 'العناوين', 'adm.cust.noOrders': 'لا توجد طلبات بعد.',
      'adm.cust.disable': 'تعطيل الحساب', 'adm.cust.enable': 'تفعيل الحساب', 'adm.cust.disableQ': 'تعطيل حساب {name}؟ لن يتمكن من تسجيل الدخول أو إنشاء طلبات.', 'adm.cust.disabled': 'تم تعطيل الحساب', 'adm.cust.enabled': 'تم تفعيل الحساب',

      'adm.disc.sub': 'رموز خصم لإتمام الطلب وخصومات مؤقتة على المنتجات.', 'adm.disc.coupons': 'رموز الخصم', 'adm.disc.products': 'خصومات المنتجات',
      'adm.disc.code': 'الرمز', 'adm.disc.value': 'القيمة', 'adm.disc.min': 'الحد الأدنى للمجموع', 'adm.disc.used': 'مرات الاستخدام', 'adm.disc.expires': 'تاريخ الانتهاء', 'adm.disc.noExpiry': 'بدون تاريخ انتهاء',
      'adm.disc.type': 'النوع', 'adm.disc.pct': 'نسبة مئوية (٪)', 'adm.disc.fixed': 'مبلغ ثابت (ر.س)', 'adm.disc.limit': 'حد الاستخدام', 'adm.disc.limitHint': 'اتركه فارغاً للاستخدام غير المحدود.', 'adm.disc.expiresHint': 'صالح حتى نهاية هذا اليوم. اتركه فارغاً بدون انتهاء.',
      'adm.disc.newCoupon': 'رمز خصم جديد', 'adm.disc.editCoupon': 'تعديل رمز الخصم', 'adm.disc.usedN': 'استُخدم {n} مرة حتى الآن.', 'adm.disc.saved': 'تم حفظ الرمز {code}',
      'adm.disc.deleteQ': 'حذف رمز الخصم {code}؟', 'adm.disc.deleted': 'تم حذف رمز الخصم', 'adm.disc.noCoupons': 'لا توجد رموز خصم بعد', 'adm.disc.noCouponsText': 'أنشئ رمزاً لمكافأة المشترين عند إتمام الطلب.',
      'adm.cp.active': 'فعّال', 'adm.cp.inactive': 'غير مفعّل', 'adm.cp.expired': 'منتهي', 'adm.cp.used': 'استُنفد الحد',
      'adm.disc.active': 'منتجات عليها خصم فعّال', 'adm.disc.addProd': 'إضافة خصم على منتج', 'adm.disc.editProd': 'تعديل خصم المنتج', 'adm.disc.newPrice': 'السعر بعد الخصم', 'adm.disc.removed': 'تمت إزالة الخصم',
      'adm.disc.noProd': 'لا توجد خصومات فعّالة على المنتجات', 'adm.disc.noProdText': 'أضف خصماً على منتج واحد أو على قسم كامل من الأسفل.',
      'adm.disc.bulk': 'خصم جماعي', 'adm.disc.applyTo': 'تطبيق على', 'adm.disc.target': 'الاختيار', 'adm.disc.bulkHint': 'يستبدل الخصومات الحالية على المنتجات المطابقة. أدخل ٠ لإزالتها.',
      'adm.disc.bulkQ': 'تطبيق خصم {pct} على {n} منتج في «{target}»؟', 'adm.disc.bulkClearQ': 'إزالة الخصومات من {n} منتج في «{target}»؟', 'adm.disc.bulkDone': 'تم تحديث {n} منتج', 'adm.disc.noneInScope': 'لا توجد منتجات مطابقة لهذا الاختيار',

      'adm.pay.sub': 'تسويات الموردين. تصبح الطلبات مستحقة الدفع بعد توصيلها فقط.', 'adm.pay.pendingTotal': 'مستحقات معلّقة', 'adm.pay.pendingHint': 'طلبات موصّلة لم تُحوَّل بعد', 'adm.pay.paidTotal': 'تم تحويله',
      'adm.pay.commissionTotal': 'العمولة المكتسبة', 'adm.pay.deliveredOnly': 'على الطلبات الموصّلة', 'adm.pay.byVendor': 'الأرصدة حسب المورد', 'adm.pay.delivered': 'طلبات موصّلة', 'adm.pay.net': 'صافي المستحق',
      'adm.pay.mark': 'تسجيل كمدفوع', 'adm.pay.markAmount': 'تسجيل {amount} كمدفوع', 'adm.pay.statement': 'كشف الحساب', 'adm.pay.statementOf': 'كشف حساب · {name}',
      'adm.pay.markQ': 'تسجيل {n} طلبات موصّلة ({amount}) كمدفوعة إلى {name}؟ تأكد من إرسال التحويل البنكي.', 'adm.pay.done': 'تم تسجيل تحويل بمبلغ {amount}',
      'adm.pay.inProgressN': '{n} قيد التنفيذ', 'adm.pay.deliveredN': '{n} طلبات موصّلة', 'adm.pay.deliveredOrders': 'الطلبات الموصّلة', 'adm.pay.empty': 'لا توجد أرصدة للموردين بعد',
      'adm.pay.noDelivered': 'لا توجد طلبات موصّلة بعد', 'adm.pay.noDeliveredText': 'تصبح الطلبات مستحقة الدفع بعد توصيلها.',

      'adm.rep.sub': 'أداء المبيعات من {from} إلى {to}. لا تشمل الطلبات الملغاة والمرتجعة.', 'adm.rep.thisYear': 'هذا العام', 'adm.rep.custom': 'فترة مخصصة', 'adm.rep.from': 'من', 'adm.rep.to': 'إلى',
      'adm.rep.sales': 'المبيعات شاملة الضريبة', 'adm.rep.discounts': 'الخصومات الممنوحة', 'adm.rep.delivery': 'رسوم التوصيل', 'adm.rep.vat': 'الضريبة المحصّلة', 'adm.rep.commission': 'العمولة المكتسبة', 'adm.rep.payables': 'مستحقات الموردين',
      'adm.rep.daily': 'المبيعات اليومية', 'adm.rep.byCategory': 'المبيعات حسب القسم', 'adm.rep.bySeller': 'المبيعات حسب البائع', 'adm.rep.byCity': 'المبيعات حسب المدينة', 'adm.rep.top': 'المنتجات الأكثر مبيعاً',
      'adm.rep.vatSummary': 'ملخص ضريبة القيمة المضافة', 'adm.rep.taxable': 'المبلغ الخاضع للضريبة (النسبة الأساسية)', 'adm.rep.taxInvoices': 'الفواتير الضريبية الصادرة', 'adm.rep.simpleReceipts': 'الإيصالات البسيطة الصادرة',
      'adm.rep.vatNote': 'المبلغ الخاضع للضريبة = قيمة البضاعة بعد الخصم + رسوم التوصيل. استخدم هذه المبالغ في إقرارك الضريبي.', 'adm.rep.exports': 'التصدير',
      'adm.rep.csvOrders': 'طلبات هذه الفترة', 'adm.rep.csvTop': 'المنتجات الأكثر مبيعاً', 'adm.rep.csvSellers': 'المبيعات حسب البائع',

      'adm.set.sub': 'بيانات المنشأة والضريبة والتوصيل والدفع وتنظيم الأقسام.', 'adm.set.company': 'البيانات النظامية للمنشأة', 'adm.set.companyHint': 'تظهر في جميع الفواتير',
      'adm.set.legalEn': 'الاسم النظامي (بالإنجليزية)', 'adm.set.legalAr': 'الاسم النظامي (بالعربية)', 'adm.set.vatHint': '١٥ رقماً، يبدأ وينتهي بالرقم ٣.', 'adm.set.addressEn': 'العنوان (بالإنجليزية)', 'adm.set.addressAr': 'العنوان (بالعربية)',
      'adm.set.bankEn': 'البنك (بالإنجليزية)', 'adm.set.bankAr': 'البنك (بالعربية)',
      'adm.set.tax': 'الضريبة والعمولة', 'adm.set.vatRate': 'نسبة ضريبة القيمة المضافة (٪)', 'adm.set.vatRateHint': 'تُطبَّق على الطلبات الجديدة.', 'adm.set.commission': 'عمولة الموردين الافتراضية (٪)', 'adm.set.commissionHint': 'النسبة المقترحة للموردين الجدد. يمكنك تحديد نسبة كل مورد عند اعتماده أو لاحقاً من صفحة المورد.',
      'adm.set.approvalOnEdit': 'تعديلات الموردين تتطلب موافقة جديدة', 'adm.set.approvalOnEditHint': 'عند التفعيل، يعود منتج المورد المعروض إلى «بانتظار الموافقة» كلما عدّله المورد.',
      'adm.set.payments': 'طرق الدفع', 'adm.set.bankPayHint': 'تبقى الطلبات «بانتظار الدفع» حتى تؤكد استلام التحويل.',
      'adm.set.delivery': 'طرق التوصيل', 'adm.set.fee': 'الرسوم', 'adm.set.freeOver': 'مجاني للطلبات فوق', 'adm.set.freeOverHint': 'قيمة الطلب للتوصيل المجاني. اتركه فارغاً لاحتساب الرسوم دائماً.', 'adm.set.etaEn': 'مدة التوصيل (بالإنجليزية)', 'adm.set.etaAr': 'مدة التوصيل (بالعربية)',
      'adm.set.addMethod': 'إضافة طريقة', 'adm.set.editMethod': 'تعديل طريقة التوصيل', 'adm.set.deleteMethodQ': 'حذف «{name}»؟ يمكنك إيقافها بدلاً من حذفها.', 'adm.set.noDelivery': 'لا توجد طرق توصيل',
      'adm.set.invoice': 'الفاتورة', 'adm.set.prefix': 'بادئة رقم الفاتورة', 'adm.set.prefixHint': 'تُستخدم للفواتير الجديدة، مثل INV-2026-00001', 'adm.set.footerEn': 'التذييل (بالإنجليزية)', 'adm.set.footerAr': 'التذييل (بالعربية)', 'adm.set.termsEn': 'الشروط (بالإنجليزية)', 'adm.set.termsAr': 'الشروط (بالعربية)',
      'adm.set.addCat': 'إضافة قسم', 'adm.set.editCat': 'تعديل القسم', 'adm.set.catArt': 'الأيقونة', 'adm.set.catInUse': 'يحتوي على منتجات ولا يمكن حذفه', 'adm.set.deleteCatQ': 'حذف القسم «{name}»؟',

      'adm.err.price': 'أدخل مبلغاً صحيحاً', 'adm.err.pct': 'يجب أن تكون نسبة الخصم بين ٠ و٩٠٪', 'adm.err.pct100': 'أدخل نسبة بين ٠ و١٠٠', 'adm.err.sku': 'هذا الرمز مستخدم لمنتج آخر',
      'adm.err.colors': 'اختر لوناً واحداً على الأقل من ألوان العبوة', 'adm.err.tiers': 'كل شريحة سعرية تحتاج إلى كمية وسعر', 'adm.err.tierDup': 'توجد شريحتان بالكمية نفسها',
      'adm.err.oneTier': 'يلزم وجود شريحة سعرية واحدة على الأقل', 'adm.err.stock': 'أدخل كمية المخزون', 'adm.err.image': 'تعذّرت قراءة هذه الصورة', 'adm.err.code': 'استخدم من ٣ إلى ٢٤ حرفاً أو رقماً دون مسافات',
      'adm.err.codeUsed': 'هذا الرمز موجود مسبقاً', 'adm.err.value': 'أدخل قيمة صحيحة (النسبة حتى ٩٠٪)', 'adm.err.vat': 'يجب أن يتكون الرقم الضريبي من ١٥ رقماً يبدأ وينتهي بالرقم ٣',
      'adm.err.onePayment': 'يجب أن تبقى طريقة دفع واحدة على الأقل مفعّلة', 'adm.err.oneDelivery': 'يجب أن تبقى طريقة توصيل واحدة على الأقل مفعّلة', 'adm.err.catDup': 'يوجد قسم بهذا الاسم مسبقاً',
      'adm.pieces': 'القطع', 'adm.pricePiece': 'سعر القطعة', 'adm.pricePack': 'سعر العبوة', 'adm.colorsInPack': 'الألوان في العبوة', 'adm.nav.returns': 'المرتجعات',
      'adm.acc.tab': 'بانتظار المورد', 'adm.acc.waitShort': 'بانتظار قبول المورد', 'adm.acc.lateShort': 'متأخر · أُرسل تذكير', 'adm.acc.cancelIn': 'إلغاء تلقائي · {left}',
      'adm.acc.waitTitle': 'بانتظار قبول {name} لهذا الطلب',
      'adm.acc.waitText': 'يجب على المورد القبول أو الرفض قبل {date} ({left}). بعدها يُرسل تذكير، وإذا لم يرد يُلغى الطلب ويُسترد المبلغ تلقائياً بعد {grace} ساعة.',
      'adm.acc.lateTitle': 'لم يُقبل الطلب في الوقت المحدد — أُرسل تذكير للمورد',
      'adm.acc.lateText': 'أُرسل التذكير في {date}. إذا لم يرد المورد يُلغى الطلب ويُسترد المبلغ تلقائياً في {at} ({left}).',
      'adm.acc.adminCan': 'يمكنك تأكيد الطلب نيابةً عن المورد أو إلغاؤه بنفسك (حالة الطلب).',
      'adm.acc.demo': 'عرض تجريبي: تقديم الوقت', 'adm.acc.demoHint': 'للعرض التجريبي فقط — ينقل الطلب إلى خطوته التالية: التذكير أولاً، ثم الإلغاء التلقائي.',
      'adm.acc.ffReminder': 'عرض تجريبي: انتهت مهلة القبول — أُرسل تذكير', 'adm.acc.ffCancelled': 'عرض تجريبي: لم يرد المورد — أُلغي الطلب تلقائياً',
      'adm.acc.reminderSent': 'أُرسل تذكير للمورد', 'adm.acc.vendorReason': 'سبب المورد:', 'adm.acc.refundNote': 'أُعيدت الكميات للمخزون واستُرد أي مبلغ مدفوع. يرى المشتري فقط أنه تعذّر تنفيذ الطلب.',
      'adm.ret.request': 'طلب الإرجاع', 'adm.ret.reason': 'السبب', 'adm.ret.note': 'ملاحظة المشتري', 'adm.ret.requested': 'تاريخ الطلب', 'adm.ret.decided': 'تاريخ القرار', 'adm.ret.reply': 'الرد على المشتري',
      'adm.ret.approveNote': 'الموافقة تسجّل الطلب كمرتجع وتعيد الكميات للمخزون وتسترد المبلغ.',
      'adm.ret.approve': 'الموافقة على الإرجاع', 'adm.ret.decline': 'رفض', 'adm.ret.approveTitle': 'الموافقة على الإرجاع · {id}', 'adm.ret.declineTitle': 'رفض الإرجاع · {id}',
      'adm.ret.replyLabel': 'رسالة للمشتري (اختياري)', 'adm.ret.replyPhYes': 'مثال: سيستلم مندوبنا البضاعة خلال يومين.', 'adm.ret.replyPhNo': 'مثال: البضاعة مستخدمة — يجب أن تكون المرتجعات غير مستخدمة وفي عبواتها.',
      'adm.ret.approved': 'تمت الموافقة على إرجاع {id} وتسجيله كمرتجع', 'adm.ret.declined': 'تم رفض إرجاع {id}',
      'adm.ret.sub': 'يمكن للمشتري طلب الإرجاع خلال {days} أيام من التوصيل، والقرار لك.', 'adm.ret.open': 'طلبات مفتوحة',
      'adm.ret.noneOpen': 'لا توجد طلبات إرجاع مفتوحة', 'adm.ret.none': 'لا توجد طلبات إرجاع بعد', 'adm.ret.noneText': 'تظهر الطلبات هنا عندما يطلب المشتري إرجاع طلب تم توصيله.',
      'adm.prod.stockPacks': 'المخزون (عبوات)', 'adm.prod.fromPacks': 'من (عبوات)', 'adm.prod.packSec': 'العبوة (تُباع كما هي)',
      'adm.prod.packQtyHint': 'يطلب المشتري عبوات كاملة فقط، مثل ٦ أو ١٢ قطعة.', 'adm.prod.packSizesHint': 'نص حر، مثل: S-2, M-4, L-4, XL-2', 'adm.prod.colorsHint': 'للمعلومية فقط — لا يختار المشتري لوناً. اللون الأول يلوّن الرسم التوضيحي.',
      'adm.prod.packPrice': '= {price} للعبوة · {pcs} قطعة',
      'adm.tr.toAr': 'من الإنجليزية إلى العربية', 'adm.tr.toEn': 'من العربية إلى الإنجليزية', 'adm.tr.draft': 'مسودة — يرجى المراجعة', 'adm.tr.emptyEn': 'اكتب النص الإنجليزي أولاً', 'adm.tr.emptyAr': 'اكتب النص العربي أولاً',
      'adm.err.packQty': 'أدخل عدد القطع في العبوة (رقم صحيح ١ أو أكثر)', 'adm.err.packSizes': 'أدخل المقاسات الموجودة في العبوة', 'adm.err.hours': 'أدخل أعداداً صحيحة للساعات والأيام',
      'adm.ven.approveTitle': 'اعتماد {name}', 'adm.ven.rateForVendor': 'عمولة هذا المورد (٪)', 'adm.ven.approveRateHint': 'وافق المورد على {agreed} عند التسجيل (الافتراضي {def}). غيّرها إذا اتفقتما على نسبة أخرى. تُطبَّق على الطلبات الجديدة فقط.',
      'adm.ven.done.approvedRate': 'تم اعتماد {name} · العمولة {pct}', 'adm.ven.terms': 'شروط الموردين', 'adm.ven.termsOn': 'تمت الموافقة في {date}', 'adm.ven.defaultIs': 'النسبة الافتراضية للموردين الجدد {pct} (الإعدادات).', 'adm.ven.rateSaved': 'تم تحديد العمولة {pct} — تُطبَّق على الطلبات الجديدة',
      'adm.set.soonHint': 'تظهر عند إتمام الطلب بعبارة «قريباً». لا يمكن اختيارها بعد ولا تُحتسب طريقة دفع مفعّلة.',
      'adm.set.orders': 'قبول الموردين والمرتجعات', 'adm.set.acceptHours': 'مهلة قبول المورد للطلب (ساعات)', 'adm.set.acceptHoursHint': 'يُرسل تذكير بعد انتهاء هذه المهلة.',
      'adm.set.graceHours': 'مهلة إضافية بعد التذكير (ساعات)', 'adm.set.graceHoursHint': 'بعدها يُلغى الطلب ويُسترد المبلغ تلقائياً.',
      'adm.set.returnDays': 'مدة الإرجاع (أيام بعد التوصيل)', 'adm.set.returnDaysHint': 'يمكن للمشتري طلب الإرجاع خلال هذه المدة.',
      'adm.set.support': 'بيانات التواصل مع الدعم', 'adm.set.supportHint': 'تظهر للمشترين والموردين في صفحة المساعدة', 'adm.set.whatsapp': 'رقم واتساب', 'adm.set.hoursEn': 'أوقات العمل (بالإنجليزية)', 'adm.set.hoursAr': 'أوقات العمل (بالعربية)',
      'adm.attn.late': 'طلبات موردين متأخرة — أُرسل تذكير', 'adm.attn.waiting': 'طلبات بانتظار قبول المورد', 'adm.attn.returns': 'طلبات إرجاع بانتظار القرار', 'adm.attn.tickets': 'طلبات دعم مفتوحة',
      'adm.role.customer': 'مشترٍ', 'adm.role.vendor': 'مورد', 'adm.role.guest': 'زائر',
      'adm.sup.sub': 'طلبات المساعدة من المشترين والموردين. جميع طلبات الدعم تتولاها المنصة.', 'adm.sup.open': 'مفتوحة', 'adm.sup.noneOpen': 'لا توجد طلبات دعم مفتوحة', 'adm.sup.none': 'لا توجد طلبات دعم بعد',
      'adm.sup.yourReply': 'ردّنا', 'adm.sup.reply': 'رد', 'adm.sup.replyAgain': 'تعديل الرد', 'adm.sup.close': 'إغلاق', 'adm.sup.replyTo': 'الرد على {id}', 'adm.sup.replyLabel': 'ردّك',
      'adm.sup.closeToo': 'إغلاق الطلب بعد الرد', 'adm.sup.replyHint': 'يرى المرسل الرد في حسابه ويصله إشعار.', 'adm.sup.send': 'إرسال الرد',
      'adm.sup.sent': 'تم إرسال الرد', 'adm.sup.sentClosed': 'تم إرسال الرد وإغلاق الطلب', 'adm.sup.closed': 'تم إغلاق الطلب'
    }
  });

  /* ======================================================================
     12. BOOT
     ====================================================================== */
  UI.dash({
    role: 'admin',
    portal: function () { return t('portal.admin'); },
    home: 'dashboard',
    nav: function () {
      var n = function (x) { return x ? String(x) : ''; };
      return [
        { id: 'dashboard', icon: 'grid', label: t('dashboard') },
        { id: 'orders', icon: 'box', label: t('orders'), badge: n(newOrders().length), sep: t('adm.sec.sales') },
        { id: 'returns', icon: 'refresh', label: t('adm.nav.returns'), badge: n(openReturns().length) },
        { id: 'support', icon: 'phone', label: t('support'), badge: n(Support.openCount()) },
        { id: 'customers', icon: 'users', label: t('customers') },
        { id: 'products', icon: 'tag', label: t('products'), badge: n(pendingProducts().length), sep: t('adm.sec.catalog') },
        { id: 'vendors', icon: 'store', label: t('vendors'), badge: n(pendingVendors().length) },
        { id: 'discounts', icon: 'percent', label: t('discounts'), sep: t('adm.sec.growth') },
        { id: 'payouts', icon: 'wallet', label: t('payouts'), sep: t('adm.sec.finance') },
        { id: 'reports', icon: 'chart', label: t('reports') },
        { id: 'settings', icon: 'settings', label: t('settings'), sep: t('adm.sec.system') }
      ];
    },
    titles: function () { return { notifications: t('ntf.title') }; },
    routes: withBell({
      dashboard: screenDashboard, orders: screenOrders, customers: screenCustomers, products: screenProducts, vendors: screenVendors,
      discounts: screenDiscounts, payouts: screenPayouts, reports: screenReports, settings: screenSettings,
      returns: screenReturns, support: screenSupport, notifications: screenNotifications
    })
  });
  /** every screen also (re)adds the notification bell to the top bar */
  function withBell(routes) {
    Object.keys(routes).forEach(function (k) { var fn = routes[k]; routes[k] = function (el, args, query) { try { return fn(el, args, query); } finally { topBell(); } }; });
    return routes;
  }
})();
