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

  /* ============================================================
   * KEYBOARD-FIRST NAVIGATION ENGINE (Tally / Marg Style)
   * Enter -> Next Field | Shift+Enter -> Prev | Arrows -> Control
   * F1 Search | F2 +Stock | F4 +Party/Customer | F9/Ctrl+Enter Save
   * ============================================================ */
  function initKeyboardEngine() {
    if (window.__myhKbInit) return;
    window.__myhKbInit = true;

    if (!document.getElementById('myh-kb-css')) {
      var ks = document.createElement('style');
      ks.id = 'myh-kb-css';
      ks.textContent = [
        '.dd-item.myh-kb-active, #myDdQuickAdd.myh-kb-active { background:#e0f2fe !important; outline:2px solid #0ea5e9 !important; color:#0f172a !important; }',
        '.card.myh-kb-card { transform:translateY(-3px); border-color:#0ea5e9 !important; box-shadow:0 0 0 3px rgba(14,165,233,0.32) !important; outline:none; }',
        'input:focus, select:focus, textarea:focus, button:focus-visible { outline:2px solid #0ea5e9 !important; outline-offset:1px; }',
        '#myh-kb-bar { position:fixed; left:12px; bottom:10px; z-index:9980; background:rgba(15,23,42,0.88); color:#e2e8f0; border:1px solid rgba(148,163,184,0.28); border-radius:999px; padding:4px 11px; font:600 10.5px/1.3 system-ui,sans-serif; display:flex; align-items:center; gap:8px; backdrop-filter:blur(6px); box-shadow:0 4px 14px rgba(0,0,0,0.22); }',
        '#myh-kb-bar kbd { background:rgba(255,255,255,0.14); color:#fff; padding:1px 5px; border-radius:4px; font-family:inherit; font-size:10px; }',
        '@media (max-width:900px), print { #myh-kb-bar { display:none !important; } }'
      ].join('\n');
      document.head.appendChild(ks);
    }

    var pathLower = (window.location.pathname || '').toLowerCase();
    var isSuite = pathLower.indexOf('suite') !== -1 || !!document.querySelector('.grid .card');
    var isAdmin = pathLower.indexOf('admin') !== -1 || !!document.getElementById('paneScan');
    var isAgency = pathLower.indexOf('agency') !== -1;
    var isPharmacy = pathLower.indexOf('pharmacy') !== -1;

    if (!document.getElementById('myh-kb-bar')) {
      var bar = document.createElement('div');
      bar.id = 'myh-kb-bar';
      bar.innerHTML = isSuite
        ? '<span><kbd>←</kbd><kbd>→</kbd> Select Office</span><span><kbd>Enter</kbd> Open</span>'
        : '<span><kbd>Enter</kbd> Next</span><span><kbd>↑↓←→</kbd> Move</span>' +
          ((isPharmacy || isAgency) ? '<span><kbd>F1</kbd> Search</span><span><kbd>F2</kbd> +Stock</span>' : '') +
          (isAgency ? '<span><kbd>F4</kbd> +Party</span>' : '') +
          '<span><kbd>Ctrl+Enter</kbd> Save</span><span><kbd>Esc</kbd> Back</span>';
      document.body.appendChild(bar);
    }

    function isVisible(el) {
      if (!el || el.disabled || el.type === 'hidden') return false;
      if (el.offsetParent === null && getComputedStyle(el).position !== 'fixed') return false;
      var r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    }

    function getActiveScope() {
      var modals = document.querySelectorAll('.qa-modal-bg.open, .my-qa-bg.open, .modal-bg.open, .modal.open');
      if (modals.length) return modals[modals.length - 1];
      return document.body;
    }

    function getFocusableFields(scope) {
      var sel = 'input:not([type="hidden"]):not([type="file"]):not([disabled]), select:not([disabled]), textarea:not([disabled])';
      var list = Array.prototype.slice.call((scope || document.body).querySelectorAll(sel));
      return list.filter(function (el) {
        if (!isVisible(el)) return false;
        if (el.closest && el.closest('#myh-kb-bar')) return false;
        return true;
      });
    }

    function focusField(el) {
      if (!el) return;
      el.focus();
      if (el.tagName === 'INPUT' && typeof el.select === 'function') {
        try { el.select(); } catch (_) {}
      }
      if (typeof el.scrollIntoView === 'function') {
        try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (_) {}
      }
    }

    function moveLinear(current, delta) {
      var scope = getActiveScope();
      var fields = getFocusableFields(scope);
      if (!fields.length) return false;
      var idx = fields.indexOf(current);
      if (idx === -1) {
        focusField(fields[delta > 0 ? 0 : fields.length - 1]);
        return true;
      }
      var nextIdx = idx + delta;
      if (nextIdx >= 0 && nextIdx < fields.length) {
        focusField(fields[nextIdx]);
        return true;
      }
      if (delta > 0 && scope !== document.body) {
        var btns = Array.prototype.slice.call(scope.querySelectorAll('button')).filter(isVisible);
        var primary = btns.reverse().find(function (b) { return /save|add|confirm|submit|bill/i.test(b.textContent || ''); });
        if (primary) { primary.focus(); primary.click(); return true; }
      }
      if (delta > 0 && isAdmin && current.closest && current.closest('#stagedWrap')) {
        if (typeof window.addBlankStagedRow === 'function') {
          window.addBlankStagedRow();
          setTimeout(function () {
            var rows = document.querySelectorAll('#stagedWrap tbody tr');
            var last = rows[rows.length - 1];
            if (last) {
              var firstInp = last.querySelector('input, select');
              if (firstInp) focusField(firstInp);
            }
          }, 40);
          return true;
        }
      }
      return false;
    }

    function moveTableVertical(current, rowDelta) {
      var td = current.closest && current.closest('td');
      var tr = td && td.closest('tr');
      var tbody = tr && tr.parentElement;
      if (!td || !tr || !tbody) return false;
      var colIdx = Array.prototype.indexOf.call(tr.children, td);
      var rows = Array.prototype.slice.call(tbody.children).filter(function (r) { return r.tagName === 'TR'; });
      var rIdx = rows.indexOf(tr);
      var targetRow = rows[rIdx + rowDelta];
      if (!targetRow) return false;
      var targetCell = targetRow.children[colIdx];
      var targetInp = targetCell && targetCell.querySelector('input:not([disabled]), select:not([disabled])');
      if (targetInp && isVisible(targetInp)) {
        focusField(targetInp);
        return true;
      }
      return false;
    }

    function atCaretEdge(el, dir) {
      if (!el || el.tagName !== 'INPUT') return true;
      var t = (el.type || 'text').toLowerCase();
      if (t === 'number' || t === 'date' || t === 'checkbox' || t === 'radio') return true;
      try {
        var s = el.selectionStart, e = el.selectionEnd, len = (el.value || '').length;
        if (s === null || e === null) return true;
        if (s !== e) return false;
        return dir > 0 ? e >= len : s <= 0;
      } catch (_) { return true; }
    }

    if (isSuite) {
      var cards = Array.prototype.slice.call(document.querySelectorAll('.grid .card'));
      var cardIdx = 0;
      function highlightCard(i) {
        if (!cards.length) return;
        cardIdx = (i + cards.length) % cards.length;
        cards.forEach(function (c, idx) { c.classList.toggle('myh-kb-card', idx === cardIdx); });
        cards[cardIdx].focus();
      }
      if (cards.length) {
        cards.forEach(function (c, idx) {
          c.setAttribute('tabindex', '0');
          c.addEventListener('focus', function () {
            cardIdx = idx;
            cards.forEach(function (x, j) { x.classList.toggle('myh-kb-card', j === idx); });
          });
        });
        document.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); highlightCard(cardIdx + 1); }
          else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); highlightCard(cardIdx - 1); }
          else if (e.key === 'Enter' && document.activeElement && document.activeElement.classList.contains('card')) {
            e.preventDefault();
            document.activeElement.click();
          }
        });
      }
      return;
    }

    var ddActiveIdx = -1;
    function getDropdownItems() {
      var dd = document.getElementById('searchDropdown');
      if (!dd || !dd.classList.contains('open')) return [];
      var items = Array.prototype.slice.call(dd.querySelectorAll('.dd-item'));
      if (!items.length) {
        var qa = dd.querySelector('#myDdQuickAdd, button');
        if (qa && isVisible(qa)) items = [qa];
      }
      return items;
    }
    function setDropdownActive(idx) {
      var items = getDropdownItems();
      if (!items.length) { ddActiveIdx = -1; return; }
      ddActiveIdx = (idx + items.length) % items.length;
      items.forEach(function (el, i) { el.classList.toggle('myh-kb-active', i === ddActiveIdx); });
      if (items[ddActiveIdx].scrollIntoView) {
        try { items[ddActiveIdx].scrollIntoView({ block: 'nearest' }); } catch (_) {}
      }
    }
    var searchEl = document.getElementById('medSearchInput');
    if (searchEl) {
      searchEl.addEventListener('input', function () { ddActiveIdx = -1; });
    }

    document.addEventListener('keydown', function (e) {
      var active = document.activeElement;
      var key = e.key;

      if (key === 'F2' && typeof window.openQuickAddMed === 'function') {
        e.preventDefault(); window.openQuickAddMed(''); return;
      }
      if (key === 'F4') {
        if (isAgency && typeof window.openQuickAddParty === 'function') {
          e.preventDefault(); window.openQuickAddParty(); return;
        }
        var cust = document.getElementById('custName') || document.getElementById('pName');
        if (cust && isVisible(cust)) { e.preventDefault(); focusField(cust); return; }
      }
      if (e.ctrlKey && key === 'Enter') {
        e.preventDefault();
        var scope = getActiveScope();
        if (scope !== document.body) {
          var btns = Array.prototype.slice.call(scope.querySelectorAll('button')).filter(isVisible);
          var pBtn = btns.reverse().find(function (b) { return /save|add|bill|confirm/i.test(b.textContent || ''); });
          if (pBtn) { pBtn.click(); return; }
        }
        if (typeof window.finalizeBill === 'function') { window.finalizeBill(true); return; }
        if (typeof window.commitPurchaseToInventory === 'function' && document.getElementById('paneScan') && isVisible(document.getElementById('paneScan'))) {
          window.commitPurchaseToInventory(); return;
        }
        if (typeof window.saveClinicVisit === 'function') { window.saveClinicVisit('bill'); return; }
      }
      if (e.altKey && isAdmin && /^[1-9]$/.test(key)) {
        var navs = Array.prototype.slice.call(document.querySelectorAll('.nav-btn')).filter(isVisible);
        var targetNav = navs[Number(key) - 1];
        if (targetNav) { e.preventDefault(); targetNav.click(); return; }
      }
      if (key === 'Escape') {
        var modals = document.querySelectorAll('.qa-modal-bg.open, .my-qa-bg.open');
        if (modals.length) {
          e.preventDefault();
          modals[modals.length - 1].classList.remove('open');
          var si = document.getElementById('medSearchInput');
          if (si && isVisible(si)) focusField(si);
          return;
        }
        var dd = document.getElementById('searchDropdown');
        if (dd && dd.classList.contains('open')) {
          dd.classList.remove('open');
          ddActiveIdx = -1;
          return;
        }
      }

      if (active && active.id === 'medSearchInput') {
        var ddItems = getDropdownItems();
        if (ddItems.length) {
          if (key === 'ArrowDown') { e.preventDefault(); setDropdownActive(ddActiveIdx + 1); return; }
          if (key === 'ArrowUp') { e.preventDefault(); setDropdownActive(ddActiveIdx <= 0 ? ddItems.length - 1 : ddActiveIdx - 1); return; }
          if (key === 'Enter') {
            e.preventDefault();
            var pick = ddItems[ddActiveIdx >= 0 ? ddActiveIdx : 0];
            ddActiveIdx = -1;
            if (pick) {
              pick.click();
              if (pick.classList.contains('dd-item')) {
                setTimeout(function () {
                  var cartInps = document.querySelectorAll('#cartBody input[type="number"]');
                  if (cartInps.length) focusField(cartInps[0]);
                }, 60);
              }
            }
            return;
          }
        }
      }

      if (!active) return;
      var tag = active.tagName;
      var isField = (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA');

      if (key === 'Enter' && isField && tag !== 'TEXTAREA') {
        e.preventDefault();
        moveLinear(active, e.shiftKey ? -1 : 1);
        return;
      }

      if (isField) {
        if (key === 'ArrowDown') {
          if (tag === 'SELECT') return;
          if (moveTableVertical(active, 1)) { e.preventDefault(); return; }
          if (tag !== 'TEXTAREA') { e.preventDefault(); moveLinear(active, 1); return; }
        }
        if (key === 'ArrowUp') {
          if (tag === 'SELECT') return;
          if (moveTableVertical(active, -1)) { e.preventDefault(); return; }
          if (tag !== 'TEXTAREA') { e.preventDefault(); moveLinear(active, -1); return; }
        }
        if (key === 'ArrowRight' && tag !== 'SELECT' && tag !== 'TEXTAREA') {
          if (atCaretEdge(active, 1)) { e.preventDefault(); moveLinear(active, 1); return; }
        }
        if (key === 'ArrowLeft' && tag !== 'SELECT' && tag !== 'TEXTAREA') {
          if (atCaretEdge(active, -1)) { e.preventDefault(); moveLinear(active, -1); return; }
        }
      }
    });
  }

  function init() {
    injectStyles();
    initKeyboardEngine();
    var p = (window.location.pathname || '').toLowerCase();
    if (p.indexOf('admin') !== -1 || document.getElementById('paneScan')) patchAdmin();
    else if (p.indexOf('pharmacy') !== -1) patchBillingDesk(false);
    else if (p.indexOf('agency') !== -1) patchBillingDesk(true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else setTimeout(init, 60);
})();
