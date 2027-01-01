(function () {
  'use strict';

  function injectStyles() {
    if (document.getElementById('mediyodha-ux-patch-css')) return;
    var st = document.createElement('style');
    st.id = 'mediyodha-ux-patch-css';
    st.textContent = [
      '@media (max-width: 900px) {',
      '  body { overflow: auto !important; height: auto !important; }',
      '  .app, .workspace, .pos-layout { grid-template-columns: 1fr !important; height: auto !important; overflow: visible !important; }',
      '  .sidebar { position: sticky; top: 0; z-index: 40; border-right: none !important; border-bottom: 1px solid #e2e8f0; padding: 10px 12px !important; height: auto !important; }',
      '  .nav-list { display: flex !important; flex-direction: row !important; overflow-x: auto; gap: 6px; padding-bottom: 4px; -webkit-overflow-scrolling: touch; }',
      '  .nav-btn { white-space: nowrap; flex: 0 0 auto; padding: 8px 11px !important; font-size: 12px !important; }',
      '  .main, .pos-left, .pos-right, .dock, .cart-panel { height: auto !important; max-height: none !important; overflow: visible !important; }',
      '  .main { padding: 12px !important; }',
      '  .grid-2, .grid-3, .grid-4, .kpi-grid, .dock-grid-2 { grid-template-columns: 1fr !important; }',
      '  .topbar, .card-head, .search-row { flex-wrap: wrap !important; height: auto !important; gap: 6px !important; }',
      '  .search-input-wrap { min-width: 100%; }',
      '}',
      '.my-qa-bg { position:fixed;inset:0;background:rgba(15,23,42,.58);z-index:99999;display:none;align-items:center;justify-content:center;padding:16px; }',
      '.my-qa-bg.open { display:flex; }',
      '.my-qa-box { background:#fff;border-radius:14px;width:100%;max-width:460px;padding:18px;box-shadow:0 20px 50px rgba(15,23,42,.28);border:1px solid #e2e8f0;font-family:inherit; }',
      '.my-qa-box h3 { margin:0 0 12px;font-size:15px;color:#0f172a;display:flex;justify-content:space-between;align-items:center; }',
      '.my-qa-grid { display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px; }',
      '.my-qa-inp { width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;font-family:inherit;box-sizing:border-box; }',
      '.my-qa-lbl { display:block;font-size:11px;font-weight:700;color:#475569;margin-bottom:3px; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function showToast(msg) {
    if (typeof window.toast === 'function') { window.toast(msg); return; }
    var t = document.getElementById('toast');
    if (t) { t.textContent = msg; t.classList.add('show'); setTimeout(function () { t.classList.remove('show'); }, 2600); }
  }

  async function extractPdfText(file) {
    try {
      if (!window.pdfjsLib) {
        await new Promise(function (resolve, reject) {
          var sc = document.createElement('script');
          sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
          sc.onload = resolve; sc.onerror = reject;
          document.head.appendChild(sc);
        });
        if (window.pdfjsLib && window.pdfjsLib.GlobalWorkerOptions) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        }
      }
      var buf = await file.arrayBuffer();
      var pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
      var full = '';
      for (var p = 1; p <= Math.min(pdf.numPages, 8); p++) {
        var page = await pdf.getPage(p);
        var content = await page.getTextContent();
        var lastY = null, line = '';
        for (var i = 0; i < content.items.length; i++) {
          var item = content.items[i];
          var y = Math.round(item.transform[5]);
          if (lastY !== null && Math.abs(y - lastY) > 4) { full += line.trim() + '\n'; line = ''; }
          line += item.str + ' ';
          lastY = y;
        }
        if (line.trim()) full += line.trim() + '\n';
      }
      return full;
    } catch (e) { return ''; }
  }

  function parsePurchasePdfText(rawText) {
    var S = window.MediyodhaSuite;
    var lines = String(rawText || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var supplier = '', invoiceNo = '';
    for (var i = 0; i < Math.min(lines.length, 14); i++) {
      var l = lines[i];
      if (!supplier && /(pharma|medical|med|agency|distribut|enterpris|traders|health)/i.test(l) && l.length < 65) supplier = l;
      var invM = l.match(/(?:inv(?:oice)?|bill|pi)\s*(?:no|#|number)?\s*[:.-]?\s*([A-Z0-9\/-]{3,24})/i);
      if (!invoiceNo && invM) invoiceNo = invM[1];
    }
    var items = [];
    for (var j = 0; j < lines.length; j++) {
      var row = lines[j];
      if (/^(s\.?no|sr|particulars|product|item|description|total|sub\s*total|grand\s*total|cgst|sgst|igst|net\s*amt|gstin|phone|address)/i.test(row)) continue;
      var nums = row.match(/\b\d+(?:\.\d{1,2})?\b/g) || [];
      var nameM = row.match(/^(?:\d+\.?\s+)?([A-Za-z][A-Za-z0-9\s\-\.\/\+]{2,38})/);
      if (nameM && nums.length >= 2) {
        var name = nameM[1].trim().replace(/\s+/g, ' ');
        if (name.length < 3 || /^(date|invoice|page|gst|total|amount|round|bank|ifsc|terms)/i.test(name)) continue;
        var expM = row.match(/\b(0?[1-9]|1[0-2])[\/-](20)?(2[5-9]|3[0-5])\b/);
        var exp = expM ? ('20' + expM[3] + '-' + String(expM[1]).padStart(2, '0')) : '2028-06';
        var batchM = row.match(/\b([A-Z]{1,3}\d{2,6}[A-Z0-9]*)\b/);
        var vals = nums.map(Number).filter(function (n) { return n > 0 && n < 100000; });
        if (!vals.length) continue;
        var mrp = Math.max.apply(null, vals.filter(function (v) { return v <= 20000; })) || 100;
        var qty = vals.find(function (v) { return Number.isInteger(v) && v >= 1 && v <= 500 && v !== mrp; }) || 10;
        var pur = vals.find(function (v) { return v > 1 && v < mrp && v !== qty; }) || (S ? S.round2(mrp * 0.72) : Math.round(mrp * 72) / 100);
        items.push({ name: name, batch: batchM ? batchM[1] : 'B26', expiry: exp, qty: qty, purchaseRate: pur, b2bRate: S ? S.round2(mrp * 0.78) : mrp, mrp: mrp, gst: 12, rack: 'A-01' });
      }
    }
    return { supplier: supplier, invoiceNo: invoiceNo, items: items.slice(0, 60) };
  }

  function patchAdmin() {
    var navScan = document.getElementById('navScan');
    if (navScan) {
      var sp = navScan.querySelector('span');
      if (sp) sp.textContent = 'Purchase Bill & Stock';
    }
    var fileInp = document.getElementById('receiptFileInput');
    if (fileInp) fileInp.setAttribute('accept', 'image/*,.pdf,application/pdf');
    var fileSt = document.getElementById('receiptFileStatus');
    if (fileSt) fileSt.textContent = 'Supports Distributor Purchase PDFs (e.g. PI.pdf), Bill Photos & Medicine Strips · Or click + Add Manual Row';

    var stagedWrap = document.getElementById('stagedWrap');
    if (stagedWrap) {
      stagedWrap.addEventListener('input', function (e) {
        var el = e.target;
        if (!el || !el.getAttribute) return;
        var oc = el.getAttribute('onchange') || '';
        if (!oc || el.getAttribute('oninput')) return;
        var m = oc.match(/updStaged\((\d+)\s*,\s*'([^']+)'/);
        if (m && typeof window.updStaged === 'function') {
          window.updStaged(Number(m[1]), m[2], el.value);
        }
      });
    }

    var origRenderInv = window.renderInventory;
    if (typeof origRenderInv === 'function') {
      window.renderInventory = function () {
        origRenderInv.apply(this, arguments);
        var S = window.MediyodhaSuite;
        if (S) {
          var st = S.loadState();
          if (!st.medicines || !st.medicines.length) {
            var f = document.getElementById('addMedForm');
            if (f) f.style.display = 'block';
          }
        }
      };
    }

    var origPicked = window.onReceiptFilePicked;
    if (typeof origPicked === 'function') {
      window.onReceiptFilePicked = async function (input) {
        var files = Array.from((input && input.files) || []);
        var pdfs = files.filter(function (f) { return f.type === 'application/pdf' || /\.pdf$/i.test(f.name); });
        if (!pdfs.length) return origPicked.apply(this, arguments);

        var prog = document.getElementById('ocrProgress');
        if (prog) { prog.style.display = 'block'; prog.textContent = 'Reading Purchase Bill PDF (' + pdfs[0].name + ')…'; }
        var totalAdded = 0;
        var S = window.MediyodhaSuite;
        for (var i = 0; i < pdfs.length; i++) {
          var txt = await extractPdfText(pdfs[i]);
          var parsed = parsePurchasePdfText(txt);
          if (parsed.supplier && document.getElementById('prSupplier') && !document.getElementById('prSupplier').value.trim()) {
            document.getElementById('prSupplier').value = parsed.supplier;
          }
          if (parsed.invoiceNo && document.getElementById('prInvNo') && !document.getElementById('prInvNo').value.trim()) {
            document.getElementById('prInvNo').value = parsed.invoiceNo;
          }
          if (parsed.items && parsed.items.length && S) {
            parsed.items.forEach(function () {
              if (typeof window.addBlankStagedRow === 'function') {
                window.addBlankStagedRow();
              }
            });
            var rows = document.querySelectorAll('#stagedWrap tbody tr');
            var startIdx = Math.max(0, rows.length - parsed.items.length);
            parsed.items.forEach(function (it, idx) {
              var rIdx = startIdx + idx;
              if (typeof window.updStaged === 'function') {
                window.updStaged(rIdx, 'name', it.name);
                window.updStaged(rIdx, 'batch', it.batch);
                window.updStaged(rIdx, 'expiry', it.expiry);
                window.updStaged(rIdx, 'qty', it.qty);
                window.updStaged(rIdx, 'purchaseRate', it.purchaseRate);
                window.updStaged(rIdx, 'b2bRate', it.b2bRate);
                window.updStaged(rIdx, 'mrp', it.mrp);
                window.updStaged(rIdx, 'gst', it.gst);
              }
              var tr = rows[rIdx];
              if (tr) {
                var inps = tr.querySelectorAll('input');
                if (inps[0]) inps[0].value = it.name;
                if (inps[1]) inps[1].value = it.batch;
                if (inps[2]) inps[2].value = it.expiry;
                if (inps[3]) inps[3].value = it.qty;
                if (inps[4]) inps[4].value = it.purchaseRate;
                if (inps[5]) inps[5].value = it.b2bRate;
                if (inps[6]) inps[6].value = it.mrp;
                if (inps[7]) inps[7].value = it.gst;
              }
              totalAdded++;
            });
          }
        }
        if (totalAdded > 0) {
          if (prog) prog.textContent = '✓ Extracted ' + totalAdded + ' item(s) from Purchase PDF — verify & click Add to Inventory!';
          showToast('Extracted ' + totalAdded + ' items from PDF');
        } else {
          if (typeof window.addBlankStagedRow === 'function') window.addBlankStagedRow();
          if (prog) prog.textContent = 'PDF loaded — if scanned image PDF, add a Gemini key in Settings or enter rows below.';
        }
        if (input) input.value = '';
      };
    }
  }

  function patchBillingDesk(isAgency) {
    var S = window.MediyodhaSuite;
    if (!S) return;
    var accent = isAgency ? '#1d4ed8' : '#0f766e';
    var officeName = isAgency ? 'Agency' : 'Pharmacy';

    var scanBtn = document.querySelector('.scan-btn');
    var hasNativeStockBtn = !!document.querySelector('[onclick*="openQuickAddMed"]');
    if (scanBtn && !hasNativeStockBtn && !document.getElementById('myQaStockBtn')) {
      var b = document.createElement('button');
      b.id = 'myQaStockBtn';
      b.type = 'button';
      b.className = 'scan-btn';
      b.style.cssText = 'background:' + accent + ';color:#fff;border-color:' + accent + ';font-weight:700';
      b.textContent = '+ Stock / Item';
      b.onclick = function () { window.openQuickAddMed(''); };
      scanBtn.insertAdjacentElement('afterend', b);
    }

    var hasNativePartyBtn = !!document.querySelector('[onclick*="openQuickAddParty"]');
    if (isAgency && !hasNativePartyBtn && !document.getElementById('myQaPartyBtn')) {
      var pSel = document.getElementById('partySelect');
      if (pSel && pSel.previousElementSibling) {
        var pb = document.createElement('button');
        pb.id = 'myQaPartyBtn';
        pb.type = 'button';
        pb.style.cssText = 'margin-left:6px;padding:2px 8px;font-size:11px;font-weight:700;border-radius:6px;border:1px solid #1d4ed8;background:#eff6ff;color:#1d4ed8;cursor:pointer';
        pb.textContent = '+ Add Party';
        pb.onclick = function () { window.openQuickAddParty(); };
        var firstSpan = pSel.previousElementSibling.querySelector('span');
        if (firstSpan) firstSpan.appendChild(pb);
      }
    }

    if (!document.getElementById('myQaMedModal')) {
      var wrap = document.createElement('div');
      wrap.innerHTML =
        '<div class="my-qa-bg" id="myQaMedModal">' +
        '  <div class="my-qa-box">' +
        '    <h3><span>+ Quick Add Medicine / Stock</span><button type="button" id="myQaMedClose" style="border:none;background:none;font-size:18px;cursor:pointer">✕</button></h3>' +
        '    <div style="margin-bottom:8px"><label class="my-qa-lbl">Medicine Name *</label><input class="my-qa-inp" id="myQaName" placeholder="e.g. Dolo 650 / Pan 40"></div>' +
        '    <div class="my-qa-grid">' +
        '      <div><label class="my-qa-lbl">MRP ₹ *</label><input class="my-qa-inp" id="myQaMrp" type="number" step="0.05" placeholder="e.g. 34"></div>' +
        '      <div><label class="my-qa-lbl">' + (isAgency ? 'B2B / PTR Rate ₹' : 'Opening / Purchase Qty *') + '</label><input class="my-qa-inp" id="myQaSecond" type="number" step="0.05" placeholder="' + (isAgency ? 'Auto 75% MRP' : '20') + '" value="' + (isAgency ? '' : '20') + '"></div>' +
        (isAgency ? '<div><label class="my-qa-lbl">Opening / Purchase Qty *</label><input class="my-qa-inp" id="myQaQty" type="number" value="50" min="1"></div>' : '') +
        '      <div><label class="my-qa-lbl">Batch No</label><input class="my-qa-inp" id="myQaBatch" value="B26"></div>' +
        '      <div><label class="my-qa-lbl">Expiry (YYYY-MM)</label><input class="my-qa-inp" id="myQaExp" value="2028-06"></div>' +
        '      <div><label class="my-qa-lbl">GST %</label><select class="my-qa-inp" id="myQaGst"><option value="0">0%</option><option value="5">5%</option><option value="12" selected>12%</option><option value="18">18%</option></select></div>' +
        '    </div>' +
        '    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px">' +
        '      <button type="button" id="myQaSaveOnly" style="padding:9px 14px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;font-weight:700;cursor:pointer">Save to Stock Only</button>' +
        '      <button type="button" id="myQaSaveBill" style="padding:9px 14px;border-radius:8px;border:none;background:' + accent + ';color:#fff;font-weight:700;cursor:pointer">Save &amp; Add to Bill</button>' +
        '    </div>' +
        '  </div>' +
        '</div>' +
        (isAgency ? (
          '<div class="my-qa-bg" id="myQaPartyModal">' +
          '  <div class="my-qa-box">' +
          '    <h3><span>+ Add B2B Party / Medical Shop</span><button type="button" id="myQaPartyClose" style="border:none;background:none;font-size:18px;cursor:pointer">✕</button></h3>' +
          '    <div style="margin-bottom:8px"><label class="my-qa-lbl">Party / Medical Store Name *</label><input class="my-qa-inp" id="myQpName" placeholder="e.g. Sri Sai Medicals"></div>' +
          '    <div class="my-qa-grid">' +
          '      <div><label class="my-qa-lbl">Phone</label><input class="my-qa-inp" id="myQpPhone" placeholder="98480..."></div>' +
          '      <div><label class="my-qa-lbl">GSTIN</label><input class="my-qa-inp" id="myQpGstin" placeholder="37AAAAA0000A1Z5"></div>' +
          '      <div><label class="my-qa-lbl">Drug License No</label><input class="my-qa-inp" id="myQpDl" placeholder="AP/KKD/20B/..."></div>' +
          '      <div><label class="my-qa-lbl">City / State</label><input class="my-qa-inp" id="myQpCity" value="Kakinada, AP"></div>' +
          '    </div>' +
          '    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px">' +
          '      <button type="button" id="myQpSave" style="padding:9px 16px;border-radius:8px;border:none;background:#1d4ed8;color:#fff;font-weight:700;cursor:pointer">Save &amp; Select Party</button>' +
          '    </div>' +
          '  </div>' +
          '</div>'
        ) : '');
      document.body.appendChild(wrap);

      document.getElementById('myQaMedClose').onclick = function () { document.getElementById('myQaMedModal').classList.remove('open'); };
      document.getElementById('myQaMedModal').onclick = function (e) { if (e.target === this) this.classList.remove('open'); };
      document.getElementById('myQaSaveOnly').onclick = function () { saveQuickMed(false); };
      document.getElementById('myQaSaveBill').onclick = function () { saveQuickMed(true); };

      if (isAgency) {
        document.getElementById('myQaPartyClose').onclick = function () { document.getElementById('myQaPartyModal').classList.remove('open'); };
        document.getElementById('myQaPartyModal').onclick = function (e) { if (e.target === this) this.classList.remove('open'); };
        document.getElementById('myQpSave').onclick = function () {
          var name = document.getElementById('myQpName').value.trim();
          if (!name) { showToast('Enter Party Name'); return; }
          var st = S.loadState();
          var gstin = document.getElementById('myQpGstin').value.trim().toUpperCase();
          var p = {
            id: 'p' + Date.now(), name: name, phone: document.getElementById('myQpPhone').value.trim(),
            gstin: gstin, dlNo: document.getElementById('myQpDl').value.trim(),
            stateCode: gstin.slice(0, 2) || '37', city: document.getElementById('myQpCity').value.trim() || 'Kakinada, AP',
            creditLimit: 100000, balance: 0
          };
          st.parties.unshift(p);
          S.addAudit(st, 'Agency', 'Agency', 'Added B2B Party ' + name);
          S.saveState(st, 'quick-patch');
          document.getElementById('myQaPartyModal').classList.remove('open');
          showToast('Saved Party ' + name);
          setTimeout(function () {
            var sel = document.getElementById('partySelect');
            if (sel) { sel.value = p.id; if (typeof window.onPartyChange === 'function') window.onPartyChange(); }
          }, 120);
        };
      }
    }

    window.openQuickAddMed = function (prefill) {
      var dd = document.getElementById('searchDropdown');
      if (dd) dd.classList.remove('open');
      var si = document.getElementById('medSearchInput');
      var nm = prefill || (si ? si.value.trim() : '');
      document.getElementById('myQaName').value = nm;
      document.getElementById('myQaMrp').value = '';
      document.getElementById('myQaMedModal').classList.add('open');
      setTimeout(function () { (nm ? document.getElementById('myQaMrp') : document.getElementById('myQaName')).focus(); }, 60);
    };
    window.openQuickAddParty = function () {
      var m = document.getElementById('myQaPartyModal');
      if (m) { m.classList.add('open'); setTimeout(function () { document.getElementById('myQpName').focus(); }, 60); }
    };

    function saveQuickMed(addToBill) {
      var name = document.getElementById('myQaName').value.trim();
      var mrp = Number(document.getElementById('myQaMrp').value);
      if (!name || !mrp || mrp <= 0) { showToast('Enter Medicine Name & valid MRP ₹'); return; }
      var qty = isAgency ? Math.max(1, Number(document.getElementById('myQaQty').value) || 50) : Math.max(1, Number(document.getElementById('myQaSecond').value) || 20);
      var b2b = isAgency ? (Number(document.getElementById('myQaSecond').value) || S.round2(mrp * 0.75)) : S.round2(mrp * 0.78);
      var st = S.loadState();
      var bc = S.nextBarcode(st);
      var newMed = {
        id: 'm' + Date.now(), barcode: bc, name: name, salt: '-', mfr: 'MEDIYODHA',
        hsn: '30049099', batch: document.getElementById('myQaBatch').value.trim() || 'B26',
        expiry: document.getElementById('myQaExp').value.trim() || '2028-06', rack: 'A-01', pack: '10 Tabs',
        mrp: S.round2(mrp), b2bRate: S.round2(b2b), purchaseRate: S.round2(b2b * 0.88),
        gst: Number(document.getElementById('myQaGst').value) || 12, stock: qty, fav: false
      };
      st.medicines.unshift(newMed);
      S.addAudit(st, officeName, officeName, 'Quick added ' + name + ' (Qty ' + qty + ', ' + bc + ')');
      S.saveState(st, 'quick-patch');
      document.getElementById('myQaMedModal').classList.remove('open');
      showToast('Saved ' + name + ' to Live Stock (' + bc + ')');
      if (addToBill) {
        setTimeout(function () {
          if (typeof window.addMed === 'function') window.addMed(newMed.id);
        }, 120);
      }
    }

    var dd = document.getElementById('searchDropdown');
    var si = document.getElementById('medSearchInput');
    if (dd) {
      var obs = new MutationObserver(function () {
        var items = dd.querySelectorAll('.dd-item');
        items.forEach(function (el) {
          if (el.dataset.myPatched) return;
          el.dataset.myPatched = '1';
          var oc = el.getAttribute('onclick') || '';
          var md = el.getAttribute('onmousedown') || '';
          var m = md.match(/addMed\('([^']+)'\)/);
          if (m && oc.indexOf('addMed(') === -1) {
            el.setAttribute('onmousedown', 'event.preventDefault()');
            el.addEventListener('click', function () {
              if (typeof window.addMed === 'function') window.addMed(m[1]);
            });
          }
        });
        if (!items.length && /No (medicine found in )?stock/i.test(dd.textContent || '') && !dd.querySelector('#myDdQuickAdd')) {
          var q = si ? si.value.trim() : '';
          dd.innerHTML = '<div style="padding:12px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">' +
            '<span style="font-size:12.5px;color:#475569">Not in stock yet: <strong>' + S.escapeHtml(q) + '</strong></span>' +
            '<button id="myDdQuickAdd" type="button" style="background:' + accent + ';color:#fff;border:none;padding:7px 12px;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer">+ Quick Add &amp; Bill</button></div>';
          var btn = dd.querySelector('#myDdQuickAdd');
          if (btn) {
            btn.onmousedown = function (e) { e.preventDefault(); };
            btn.onclick = function () { window.openQuickAddMed(q); };
          }
        }
      });
      obs.observe(dd, { childList: true, subtree: true });
    }
  }

  function init() {
    injectStyles();
    var p = (window.location.pathname || '').toLowerCase();
    if (p.indexOf('admin') !== -1 || document.getElementById('paneScan')) patchAdmin();
    else if (p.indexOf('pharmacy') !== -1) patchBillingDesk(false);
    else if (p.indexOf('agency') !== -1) patchBillingDesk(true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else setTimeout(init, 60);
})();
