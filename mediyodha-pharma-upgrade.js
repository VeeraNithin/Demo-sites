/* MEDIYODHA™ Real Indian Pharmacy Upgrade v4.6.0 (PTR/PTS ₹ + Strips/Box + 10+2 Scheme + Trade Disc % + Net Cost/Strip)
 * Surgical add-on for Admin Panel Purchase Entry & Inventory — zero impact on other modules.
 */
(function () {
  'use strict';
  const S = window.MediyodhaSuite;
  if (!S) return;

  // Ensure defaultPrintFormat defaults to 'a4' even if Admin Panel loads without mediyodha-a4-invoice.js
  if (S.DEFAULT_STATE && S.DEFAULT_STATE.rules && !S._v46A4Patched) {
    S.DEFAULT_STATE.rules.defaultPrintFormat = 'a4';
  }

  let pharmaStaged = [];
  let lastAddedIds = [];
  let _rendering = false;

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2400);
  }

  function calcRow(it) {
    const unit = it.unit === 'box' ? 'box' : 'strip';
    const spb = Math.max(1, Math.round(Number(it.stripsPerBox) || 10));
    const mult = unit === 'box' ? spb : 1;
    const paidQty = Math.max(0, Number(it.qty) || 0);
    const freeQty = Math.max(0, Number(it.freeQty) || 0);
    const totalStrips = Math.round((paidQty + freeQty) * mult);
    const purRate = Math.max(0, Number(it.purchaseRate) || 0);
    const discPct = Math.max(0, Math.min(100, Number(it.discPct) || 0));
    const grossVal = paidQty * purRate;
    const discAmt = grossVal * (discPct / 100);
    const netVal = S.round2(grossVal - discAmt);
    const effCostPerStrip = totalStrips > 0 ? S.round2(netVal / totalStrips) : S.round2(purRate / mult);
    return { unit, spb, mult, paidQty, freeQty, totalStrips, purRate, discPct, grossVal: S.round2(grossVal), discAmt: S.round2(discAmt), netVal, effCostPerStrip };
  }

  function summaryHtml() {
    let totStrips = 0, totFree = 0, gross = 0, disc = 0, net = 0;
    pharmaStaged.forEach(it => {
      const c = calcRow(it);
      totStrips += c.totalStrips;
      totFree += Math.round(c.freeQty * c.mult);
      gross += c.grossVal;
      disc += c.discAmt;
      net += c.netVal;
    });
    return '<span>Stock Adding: <strong style="color:var(--brand)">' + totStrips + ' Strips</strong>' +
      (totFree > 0 ? ' <span style="color:#059669">(incl. ' + totFree + ' Free Scheme)</span>' : '') + '</span>' +
      '<span>Gross PTR/PTS: <strong>' + S.fmtINR(gross) + '</strong> · Trade Disc: <strong style="color:#059669">-' + S.fmtINR(disc) + '</strong> · Net Purchase: <strong style="color:var(--brand)">' + S.fmtINR(net) + '</strong></span>';
  }

  function renderPharmaStaged() {
    const wrap = document.getElementById('stagedWrap');
    if (!wrap) return;
    _rendering = true;
    try {
      if (!pharmaStaged.length) {
        wrap.innerHTML = '<div data-pharma-upgraded="1" style="padding:18px;text-align:center;color:var(--muted);font-size:12.5px">Upload a wholesale purchase bill photo above or click <strong>+ Add Manual Row</strong>. Supports <strong>Strips / Box</strong>, <strong>10+2 Free Scheme</strong>, <strong>PTR/PTS ₹</strong> &amp; <strong>Trade Disc %</strong>.</div>';
        return;
      }
      wrap.innerHTML = '<table class="tbl" data-pharma-upgraded="1"><thead><tr>' +
        '<th>Medicine Name</th><th>Batch</th><th>Expiry</th><th>Unit</th><th title="Strips per Box">Str/Box</th>' +
        '<th>Qty</th><th title="Free qty (2) or scheme (10+2)">Free / 10+2</th><th title="PTR / PTS Purchase rate per chosen unit">PTR/PTS ₹</th>' +
        '<th title="Trade Discount %">Trade Disc %</th><th>MRP/Str ₹</th><th>B2B/Str ₹</th><th>GST%</th><th>Net Cost/Strip</th><th></th>' +
        '</tr></thead><tbody>' +
        pharmaStaged.map((it, i) => {
          if (!it.unit) it.unit = 'strip';
          if (!it.stripsPerBox) it.stripsPerBox = 10;
          if (it.freeQty == null) it.freeQty = 0;
          if (it.discPct == null) it.discPct = 0;
          const c = calcRow(it);
          return '<tr>' +
            '<td><input class="cell-inp wide" value="' + S.escapeHtml(it.name) + '" placeholder="Medicine name" oninput="updStaged(' + i + ',\'name\',this.value)"></td>' +
            '<td><input class="cell-inp" style="width:74px" value="' + S.escapeHtml(it.batch) + '" oninput="updStaged(' + i + ',\'batch\',this.value)"></td>' +
            '<td><input class="cell-inp" style="width:76px" value="' + S.escapeHtml(it.expiry) + '" oninput="updStaged(' + i + ',\'expiry\',this.value)"></td>' +
            '<td><select class="cell-inp" style="width:68px;padding:3px 4px;font-weight:700" onchange="updStaged(' + i + ',\'unit\',this.value)"><option value="strip"' + (it.unit === 'strip' ? ' selected' : '') + '>Strip</option><option value="box"' + (it.unit === 'box' ? ' selected' : '') + '>Box</option></select></td>' +
            '<td><input class="cell-inp sm" style="width:48px" type="number" min="1" value="' + it.stripsPerBox + '" oninput="updStaged(' + i + ',\'stripsPerBox\',this.value)"></td>' +
            '<td><input class="cell-inp sm" style="width:52px" type="number" min="1" value="' + it.qty + '" oninput="updStaged(' + i + ',\'qty\',this.value)"></td>' +
            '<td><input class="cell-inp sm" style="width:66px" type="text" value="' + it.freeQty + '" placeholder="2 or 10+2" title="Enter free qty (2) or scheme (10+2)" onchange="updStaged(' + i + ',\'schemeText\',this.value)"></td>' +
            '<td><input class="cell-inp sm" style="width:64px" type="number" step="0.05" value="' + it.purchaseRate + '" oninput="updStaged(' + i + ',\'purchaseRate\',this.value)"></td>' +
            '<td><input class="cell-inp sm" style="width:52px" type="number" step="0.5" min="0" max="100" value="' + it.discPct + '" oninput="updStaged(' + i + ',\'discPct\',this.value)"></td>' +
            '<td><input class="cell-inp sm" style="width:62px" type="number" step="0.05" value="' + it.mrp + '" oninput="updStaged(' + i + ',\'mrp\',this.value)"></td>' +
            '<td><input class="cell-inp sm" style="width:62px" type="number" step="0.05" value="' + it.b2bRate + '" oninput="updStaged(' + i + ',\'b2bRate\',this.value)"></td>' +
            '<td><input class="cell-inp sm" style="width:46px" type="number" value="' + it.gst + '" oninput="updStaged(' + i + ',\'gst\',this.value)"></td>' +
            '<td id="stgTot_' + i + '" style="white-space:nowrap;font-size:11.5px"><strong style="color:var(--brand)">₹' + c.effCostPerStrip.toFixed(2) + '/str</strong><div style="font-size:10px;color:var(--muted)">+' + c.totalStrips + ' Strips</div></td>' +
            '<td><button class="btn danger" style="padding:3px 7px" onclick="remStaged(' + i + ')">×</button></td></tr>';
        }).join('') + '</tbody></table>' +
        '<div id="stagedSummaryBar" data-pharma-upgraded="1" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:9px 12px;background:#f0fdfa;border-top:1px solid var(--border);font-size:12px">' + summaryHtml() + '</div>';
    } finally {
      setTimeout(() => { _rendering = false; }, 0);
    }
  }

  function updateRowPreview(i) {
    const it = pharmaStaged[i];
    if (!it) return;
    const c = calcRow(it);
    const cell = document.getElementById('stgTot_' + i);
    if (cell) {
      cell.innerHTML = '<strong style="color:var(--brand)">₹' + c.effCostPerStrip.toFixed(2) + '/str</strong><div style="font-size:10px;color:var(--muted)">+' + c.totalStrips + ' Strips</div>';
    }
    const bar = document.getElementById('stagedSummaryBar');
    if (bar) bar.innerHTML = summaryHtml();
  }

  function attachStagedObserver() {
    const wrap = document.getElementById('stagedWrap');
    if (!wrap) return;
    const obs = new MutationObserver(() => {
      if (_rendering) return;
      if (wrap.querySelector('[data-pharma-upgraded="1"]')) return;
      const rows = wrap.querySelectorAll('tbody tr');
      if (!rows.length) {
        renderPharmaStaged();
        return;
      }
      const harvested = [];
      rows.forEach(tr => {
        const ins = tr.querySelectorAll('input');
        if (ins.length >= 9) {
          harvested.push({
            name: ins[0].value || '',
            batch: ins[1].value || 'B26',
            expiry: ins[2].value || '2028-06',
            unit: 'strip',
            stripsPerBox: 10,
            pack: '10 Tabs',
            qty: Math.max(1, Number(ins[3].value) || 1),
            freeQty: 0,
            discPct: 0,
            purchaseRate: Number(ins[4].value) || 0,
            b2bRate: Number(ins[5].value) || 0,
            mrp: Number(ins[6].value) || 0,
            gst: Number(ins[7].value) || 12,
            rack: ins[8].value || 'A-01'
          });
        }
      });
      if (harvested.length) {
        pharmaStaged = harvested;
      }
      renderPharmaStaged();
    });
    obs.observe(wrap, { childList: true });
    renderPharmaStaged();
  }

  window.addBlankStagedRow = function () {
    pharmaStaged.push({
      name: '', salt: '', pack: '10 Tabs', unit: 'strip', stripsPerBox: 10,
      batch: 'B26', expiry: '2028-06', qty: 10, freeQty: 2, discPct: 0,
      purchaseRate: 50, b2bRate: 65, mrp: 90, gst: 12, rack: 'A-01'
    });
    renderPharmaStaged();
  };

  window.updStaged = function (i, f, v) {
    const it = pharmaStaged[i];
    if (!it) return;
    if (f === 'schemeText') {
      const s = String(v || '').trim();
      const m = s.match(/^(\d+)\s*\+\s*(\d+)$/);
      if (m) {
        it.qty = Math.max(1, Number(m[1]));
        it.freeQty = Math.max(0, Number(m[2]));
        renderPharmaStaged();
        return;
      }
      it.freeQty = Math.max(0, Math.round(Number(s) || 0));
      updateRowPreview(i);
      return;
    }
    if (f === 'unit') {
      it.unit = v === 'box' ? 'box' : 'strip';
      renderPharmaStaged();
      return;
    }
    it[f] = ['qty', 'freeQty', 'stripsPerBox', 'discPct', 'purchaseRate', 'b2bRate', 'mrp', 'gst'].includes(f) ? Math.max(0, Number(v) || 0) : v;
    if (['qty', 'freeQty', 'stripsPerBox', 'discPct', 'purchaseRate'].includes(f)) updateRowPreview(i);
  };

  window.remStaged = function (i) {
    pharmaStaged.splice(i, 1);
    renderPharmaStaged();
  };

  window.commitPurchaseToInventory = function () {
    const valid = pharmaStaged.filter(x => (x.name || '').trim() && (Number(x.qty) > 0 || Number(x.freeQty) > 0));
    if (!valid.length) { showToast('Add at least one item row first'); return; }
    const st = S.loadState();
    lastAddedIds = [];
    let totalVal = 0;
    let totalStripsAll = 0;
    valid.forEach(it => {
      const c = calcRow(it);
      totalVal += c.netVal;
      totalStripsAll += c.totalStrips;
      const schemeTag = c.freeQty > 0 ? (c.paidQty + '+' + c.freeQty) : '';
      const ex = st.medicines.find(m => m.name.toLowerCase() === it.name.trim().toLowerCase());
      if (ex) {
        ex.stock = Number(ex.stock || 0) + c.totalStrips;
        ex.batch = it.batch; ex.expiry = it.expiry;
        ex.mrp = Number(it.mrp) || ex.mrp;
        ex.b2bRate = Number(it.b2bRate) || ex.b2bRate;
        ex.purchaseRate = c.effCostPerStrip;
        ex.stripsPerBox = c.spb;
        if (it.pack) ex.pack = it.pack;
        if (schemeTag) ex.lastScheme = schemeTag;
        ex.purchaseDiscPct = c.discPct;
        lastAddedIds.push(ex.id);
      } else {
        const newId = 'm' + Date.now() + Math.floor(Math.random() * 999);
        st.medicines.unshift({
          id: newId, barcode: S.nextBarcode(st), name: it.name.trim(), salt: it.salt || '-', mfr: 'Stockist',
          hsn: it.hsn || '30049099', batch: it.batch || 'B26', expiry: it.expiry || '2028-06', rack: it.rack || 'A-01',
          pack: it.pack || '10 Tabs', stripsPerBox: c.spb, lastScheme: schemeTag, purchaseDiscPct: c.discPct,
          mrp: Number(it.mrp) || 0, b2bRate: Number(it.b2bRate) || S.round2((Number(it.mrp) || 0) * 0.75),
          purchaseRate: c.effCostPerStrip || S.round2((Number(it.mrp) || 0) * 0.65),
          gst: Number(it.gst) || 12, stock: c.totalStrips, fav: false
        });
        lastAddedIds.push(newId);
      }
    });
    const supName = (document.getElementById('prSupplier') || {}).value ? document.getElementById('prSupplier').value.trim() : 'Wholesale Distributor';
    const invNo = (document.getElementById('prInvNo') || {}).value ? document.getElementById('prInvNo').value.trim() : ('PUR-' + Date.now().toString().slice(-4));
    const syncedMeds = lastAddedIds.map(id => st.medicines.find(m => m.id === id)).filter(Boolean).map(m => ({
      id: m.id, barcode: m.barcode || '', name: m.name || '', batch: m.batch || '',
      expiry: m.expiry || '', hsn: m.hsn || '30049099', gstPct: Number(m.gst != null ? m.gst : 12),
      stock: Number(m.stock || 0), qty: Number(m.stock || 0),
      purchaseRate: Number(m.purchaseRate || 0), mrp: Number(m.mrp || 0), supplier: supName
    }));
    const rec = {
      id: 'PR-' + Date.now().toString().slice(-5),
      supplier: supName, invoiceNo: invNo,
      date: new Date().toISOString(), itemCount: valid.length, totalStrips: totalStripsAll,
      totalValue: S.round2(totalVal), items: syncedMeds, driveStatus: 'Synced'
    };
    st.purchaseReceipts.unshift(rec);
    S.addAudit(st, 'Admin', 'Owner', 'Purchase Bill ' + rec.invoiceNo + ' (' + valid.length + ' SKUs · ' + totalStripsAll + ' Strips · ' + S.fmtINR(totalVal) + ')');
    S.saveState(st, 'quick-patch');
    S.syncToGoogleSheets(st, 'PURCHASE', rec);
    if (syncedMeds.length) S.syncToGoogleSheets(st, 'STOCK', syncedMeds);
    pharmaStaged = [];
    renderPharmaStaged();
    const ban = document.getElementById('postCommitBanner');
    if (ban) {
      ban.style.display = 'flex';
      const txt = document.getElementById('postCommitText');
      if (txt) txt.textContent = '✓ Added ' + valid.length + ' SKUs (' + totalStripsAll + ' Strips) to Live Inventory & ITR Purchase Register';
    }
    showToast('Stock (' + totalStripsAll + ' Strips) & Barcodes pushed live!');
  };

  window.printLastImportedBarcodes = function () {
    const st = S.loadState();
    const items = st.medicines.filter(m => lastAddedIds.includes(m.id));
    if (items.length && typeof window.openBarcodeModalForList === 'function') {
      window.openBarcodeModalForList(items);
    } else {
      showToast('Import a purchase bill first or print from Inventory & Barcodes');
    }
  };

  window.saveNewMedicine = function () {
    const name = (document.getElementById('nmName').value || '').trim();
    const mrp = Number(document.getElementById('nmMrp').value);
    const stkRaw = (document.getElementById('nmStk').value || '').trim();
    const baseQty = stkRaw === '' ? 10 : Math.max(0, Number(stkRaw) || 0);
    const freeQty = Math.max(0, Number((document.getElementById('nmFree') || {}).value) || 0);
    const spb = Math.max(1, Math.round(Number((document.getElementById('nmSpb') || {}).value) || 10));
    const unit = ((document.getElementById('nmUnit') || {}).value === 'box') ? 'box' : 'strip';
    const pack = String((document.getElementById('nmPack') || {}).value || '10 Tabs').trim() || '10 Tabs';
    const stock = Math.round((baseQty + freeQty) * (unit === 'box' ? spb : 1));
    if (!name || !mrp || mrp <= 0) { showToast('Enter Medicine Name & valid MRP/Strip ₹'); return; }
    const st = S.loadState();
    const bc = S.nextBarcode(st);
    const newMed = {
      id: 'm' + Date.now(), barcode: bc, name, salt: (document.getElementById('nmSalt').value || '').trim() || '-',
      mfr: 'MEDIYODHA', hsn: '30049099', batch: (document.getElementById('nmBatch').value || '').trim() || 'B26',
      expiry: (document.getElementById('nmExp').value || '').trim() || '2028-06', rack: 'A-01', pack: pack,
      stripsPerBox: spb, lastScheme: freeQty > 0 ? (baseQty + '+' + freeQty) : '',
      mrp, b2bRate: Number(document.getElementById('nmB2b').value) || S.round2(mrp * 0.75),
      purchaseRate: S.round2(mrp * 0.65), gst: 12, stock, fav: false
    };
    st.medicines.unshift(newMed);
    document.getElementById('nmName').value = '';
    if (document.getElementById('nmFree')) document.getElementById('nmFree').value = '0';
    document.getElementById('addMedForm').style.display = 'none';
    S.addAudit(st, 'Admin', 'Owner', 'Added ' + name + ' (' + bc + ' · ' + stock + ' Strips)');
    S.saveState(st, 'quick-patch');
    S.syncToGoogleSheets(st, 'STOCK', [{
      id: newMed.id, barcode: newMed.barcode, name: newMed.name, batch: newMed.batch,
      expiry: newMed.expiry, hsn: newMed.hsn, gstPct: Number(newMed.gst || 12),
      stock: Number(newMed.stock || 0), purchaseRate: Number(newMed.purchaseRate || 0),
      mrp: Number(newMed.mrp || 0), supplier: newMed.mfr || 'MEDIYODHA'
    }]);
    showToast('Added ' + name + ' (' + stock + ' Strips · ' + bc + ') & synced!');
  };

  window.updMedField = function (id, f, v) {
    const st = S.loadState();
    const m = st.medicines.find(x => x.id === id);
    if (!m) return;
    m[f] = ['mrp', 'b2bRate', 'stock', 'stripsPerBox'].includes(f) ? Math.max(f === 'stripsPerBox' ? 1 : 0, Number(v) || 0) : v;
    S.saveState(st, 'quick-patch');
    S.syncToGoogleSheets(st, 'STOCK', [{
      id: m.id, barcode: m.barcode || '', name: m.name || '', batch: m.batch || '',
      expiry: m.expiry || '', hsn: m.hsn || '30049099', gstPct: Number(m.gst != null ? m.gst : 12),
      stock: Number(m.stock || 0), purchaseRate: Number(m.purchaseRate || 0),
      mrp: Number(m.mrp || 0), supplier: m.mfr || 'MEDIYODHA'
    }]);
    showToast('Updated ' + m.name + ' & synced to Sheet');
  };

  window.renderInventory = function () {
    const st = S.loadState();
    const q = ((document.getElementById('invSearch') || {}).value || '').trim().toLowerCase();
    const list = st.medicines.filter(m => !q || m.name.toLowerCase().includes(q) || (m.barcode || '').toLowerCase().includes(q) || (m.salt || '').toLowerCase().includes(q));
    if (!st.medicines.length) {
      const f = document.getElementById('addMedForm');
      if (f) f.style.display = 'block';
    }
    const wrap = document.getElementById('invTableWrap');
    if (!wrap) return;
    wrap.innerHTML = '<table class="tbl"><thead><tr><th style="width:30px"><input type="checkbox" id="bcChkAll" onchange="toggleAllBarcodes(this.checked)" title="Select All"></th><th>Barcode</th><th>Medicine &amp; Pack</th><th>MRP/Str ₹</th><th>B2B/Str ₹</th><th>Str/Box</th><th>Stock (Strips)</th><th>Copies</th><th>Actions</th></tr></thead><tbody>' +
      list.map(m => {
        const spb = Math.max(1, Math.round(Number(m.stripsPerBox) || 10));
        const stk = Math.max(0, Number(m.stock) || 0);
        const boxes = Math.floor(stk / spb);
        const rem = Math.round((stk - boxes * spb) * 100) / 100;
        const boxNote = boxes > 0 ? (boxes + ' Box' + (rem ? ' + ' + rem + ' Str' : '')) : (stk + ' Str');
        return '<tr><td><input type="checkbox" class="bc-chk" data-id="' + m.id + '"></td>' +
          '<td class="num" style="font-weight:700;color:var(--brand)">' + S.escapeHtml(m.barcode) + '</td>' +
          '<td><strong>' + S.escapeHtml(m.name) + '</strong> <span style="font-size:10.5px;color:var(--brand);font-weight:700">(' + S.escapeHtml(m.pack || '10 Tabs') + ')</span><div style="font-size:11px;color:var(--muted)">' + S.escapeHtml(m.salt) + ' · B:' + S.escapeHtml(m.batch) + ' · E:' + S.escapeHtml(m.expiry) + (m.lastScheme ? ' · Sch: ' + S.escapeHtml(m.lastScheme) : '') + '</div></td>' +
          '<td><input class="cell-inp sm" type="number" step="0.05" value="' + m.mrp + '" onchange="updMedField(\'' + m.id + '\',\'mrp\',this.value)"></td>' +
          '<td><input class="cell-inp sm" type="number" step="0.05" value="' + m.b2bRate + '" onchange="updMedField(\'' + m.id + '\',\'b2bRate\',this.value)"></td>' +
          '<td><input class="cell-inp sm" style="width:52px" type="number" min="1" value="' + spb + '" onchange="updMedField(\'' + m.id + '\',\'stripsPerBox\',this.value)"></td>' +
          '<td><input class="cell-inp sm" style="width:68px" type="number" step="0.01" value="' + stk + '" onchange="updMedField(\'' + m.id + '\',\'stock\',this.value)"><div style="font-size:10px;color:var(--muted);margin-top:2px">' + boxNote + '</div></td>' +
          '<td><input class="cell-inp sm bc-cpy" data-id="' + m.id + '" type="number" min="1" max="500" value="' + Math.max(1, Math.min(500, Math.ceil(stk) || 1)) + '"></td>' +
          '<td style="white-space:nowrap"><button class="btn" style="padding:4px 9px;font-size:11.5px" onclick="printSingleBarcode(\'' + m.id + '\')">🏷️ Print</button> <button class="btn danger" style="padding:4px 8px;font-size:11.5px" title="Delete Medicine to Trash" onclick="adminSoftDelete(\'medicines\',\'' + m.id + '\')">🗑️</button></td></tr>';
      }).join('') +
      (!list.length ? '<tr><td colspan="9" style="text-align:center;padding:24px;color:var(--muted)">No medicines in stock yet. Fill the <strong>Add Medicine</strong> form above or open <strong>Purchase Bill &amp; Stock</strong> to upload a PDF/Photo bill.</td></tr>' : '') + '</tbody></table>' +
      S.renderInlineTrashHtml(st, 'medicines', null, 'adminRestoreTrash', 'adminPermDeleteTrash');
  };

  window._pharmaCalcRow = calcRow;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { attachStagedObserver(); window.renderInventory(); });
  } else {
    attachStagedObserver();
    window.renderInventory();
  }
})();
