/* MEDIYODHA™ v4.6.0 Real Indian Pharmacy A4 Tax Invoice Engine
 * - Sets defaultPrintFormat: "a4" (preserves 80mm Thermal 1-click toggle)
 * - Soham/Marg laser-printer B&W bordered A4 Tax Invoice for Pharmacy bills
 * - Exact 13 columns: Sr. | Description of Goods | Packing | HSN | Batch No. | Exp.Dt | Qty | Free | M.R.P. | Rate | Disc% | GST% | Amount
 * - NO P.T.S column on sale bill
 * - Bottom: GST Slab Summary Table, Amount in Words (Rs. : ... Only), Rounding, D.L. No., Authorised Signatory
 * - Zero impact on Clinic, Agency B2B, ITR/GST, CRM, Trash, Auth, Barcodes, Settings, License, Cloud Sync, AI Vision OCR
 */
(function (global) {
  'use strict';

  var S = global.MediyodhaSuite;
  if (!S || S._v46A4Patched) return;
  S._v46A4Patched = true;

  // 1. Default Print Format -> "a4" (non-destructive; keeps 80mm Thermal toggle)
  if (S.DEFAULT_STATE && S.DEFAULT_STATE.rules) {
    S.DEFAULT_STATE.rules.defaultPrintFormat = 'a4';
  }
  var origLoadState = S.loadState;
  if (typeof origLoadState === 'function') {
    S.loadState = function () {
      var st = origLoadState.apply(this, arguments);
      if (st && st.rules && (!st.rules.defaultPrintFormat || (!st.rules._printFmtUserSet && st.rules.defaultPrintFormat === 'thermal'))) {
        st.rules.defaultPrintFormat = 'a4';
      }
      return st;
    };
  }

  // 2. Indian Number-to-Words Converter -> "Rs. : ... Only"
  function numberToIndianWords(amount) {
    var num = Math.abs(Number(amount) || 0);
    var rupees = Math.floor(num);
    var paise = Math.round((num - rupees) * 100);
    if (paise === 100) { rupees += 1; paise = 0; }

    var ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
      'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    var tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    function twoDigit(n) {
      if (n < 20) return ones[n];
      return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
    }
    function threeDigit(n) {
      var h = Math.floor(n / 100), r = n % 100;
      return (h ? ones[h] + ' Hundred' + (r ? ' ' : '') : '') + (r ? twoDigit(r) : '');
    }
    function convertInt(n) {
      if (n === 0) return 'Zero';
      var parts = [];
      var crore = Math.floor(n / 10000000); n %= 10000000;
      var lakh = Math.floor(n / 100000); n %= 100000;
      var thousand = Math.floor(n / 1000); n %= 1000;
      if (crore) parts.push(convertInt(crore) + ' Crore');
      if (lakh) parts.push(twoDigit(lakh) + ' Lakh');
      if (thousand) parts.push(twoDigit(thousand) + ' Thousand');
      if (n) parts.push(threeDigit(n));
      return parts.join(' ').trim();
    }

    var words = convertInt(rupees);
    if (paise > 0) {
      words += ' and ' + twoDigit(paise) + ' Paise';
    }
    return 'Rs. : ' + words + ' Only';
  }

  function esc(v) {
    return typeof S.escapeHtml === 'function'
      ? S.escapeHtml(v)
      : String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmtDateShort(iso) {
    try {
      var d = new Date(iso);
      var dd = String(d.getDate()).padStart(2, '0');
      var mm = String(d.getMonth() + 1).padStart(2, '0');
      var yyyy = d.getFullYear();
      var time = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
      return dd + '-' + mm + '-' + yyyy + ' ' + time;
    } catch (e) {
      return String(iso || '-');
    }
  }

  function fmtExp(exp) {
    var s = String(exp || '-').trim();
    var m = s.match(/^(\d{4})-(\d{2})/);
    if (m) return m[2] + '/' + m[1].slice(2);
    return s;
  }

  function buildSohamMargA4Html(state, bill) {
    var s = (state && state.store) || {};
    var meds = (state && state.medicines) || [];
    var items = Array.isArray(bill.items) ? bill.items : [];
    var isInter = bill.taxMode === 'inter' || Number(bill.igst) > 0;

    // GST Slab accumulator
    var slabMap = {};
    var totalQty = 0;
    var totalFree = 0;
    var sumGross = 0;
    var sumDisc = 0;
    var sumTaxable = 0;
    var sumTax = 0;

    var rowsHtml = items.map(function (it, idx) {
      var med = meds.find(function (m) { return m.id === it.medId; }) || {};
      var qty = Math.max(0, Number(it.qty) || 0);
      var freeQty = Math.max(0, Number(it.freeQty) || 0);
      var rate = Math.max(0, Number(it.rate) || 0);
      var mrp = Math.max(0, Number(it.mrp != null ? it.mrp : (it.stripMrp != null ? it.stripMrp : (med.mrp != null ? med.mrp : rate))) || 0);
      var discPct = Math.max(0, Math.min(100, Number(it.discPct) || 0));
      var gstPct = Math.max(0, Number(it.gst != null ? it.gst : (med.gst != null ? med.gst : 12)) || 0);

      var unit = it.unit || 'strip';
      var basePack = it.pack || med.pack || '10 Tabs';
      var packDisplay = basePack;
      if (unit === 'tab') packDisplay = '1 Tab (' + basePack + ')';
      else if (unit === 'box') packDisplay = (Number(it.stripsPerBox || med.stripsPerBox || 10)) + ' Str/Box';

      var gross = qty * rate;
      var discAmt = gross * (discPct / 100);
      var netAmt = gross - discAmt;
      var taxable = netAmt / (1 + gstPct / 100);
      var taxAmt = netAmt - taxable;

      totalQty += qty;
      totalFree += freeQty;
      sumGross += gross;
      sumDisc += discAmt;
      sumTaxable += taxable;
      sumTax += taxAmt;

      var slabKey = String(gstPct);
      if (!slabMap[slabKey]) slabMap[slabKey] = { rate: gstPct, taxable: 0, tax: 0 };
      slabMap[slabKey].taxable += taxable;
      slabMap[slabKey].tax += taxAmt;

      return '<tr>' +
        '<td class="c">' + (idx + 1) + '</td>' +
        '<td class="l"><strong>' + esc(it.name || '-') + '</strong></td>' +
        '<td class="c">' + esc(packDisplay) + '</td>' +
        '<td class="c mono">' + esc(it.hsn || med.hsn || '30049099') + '</td>' +
        '<td class="c mono">' + esc(it.batch || med.batch || '-') + '</td>' +
        '<td class="c mono">' + esc(fmtExp(it.expiry || med.expiry)) + '</td>' +
        '<td class="r mono"><strong>' + qty + '</strong>' + (unit === 'tab' ? 'T' : unit === 'box' ? 'B' : '') + '</td>' +
        '<td class="r mono">' + (freeQty > 0 ? freeQty : '-') + '</td>' +
        '<td class="r mono">' + mrp.toFixed(2) + '</td>' +
        '<td class="r mono">' + rate.toFixed(2) + '</td>' +
        '<td class="r mono">' + discPct.toFixed(1) + '</td>' +
        '<td class="r mono">' + gstPct.toFixed(0) + '%</td>' +
        '<td class="r mono"><strong>' + netAmt.toFixed(2) + '</strong></td>' +
        '</tr>';
    }).join('');

    // Pad blank lines so laser A4 invoice has clean Soham/Marg structured body height
    var minRows = 8;
    for (var pad = items.length; pad < minRows; pad++) {
      rowsHtml += '<tr class="blank-row">' +
        '<td>&nbsp;</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td>' +
        '</tr>';
    }

    var slabRates = Object.keys(slabMap).map(Number).sort(function (a, b) { return a - b; });
    if (!slabRates.length) slabRates = [0];
    var gstSlabRows = slabRates.map(function (r) {
      var sl = slabMap[String(r)] || { rate: r, taxable: 0, tax: 0 };
      var halfRate = (r / 2).toFixed(1).replace(/\.0$/, '');
      var halfTax = sl.tax / 2;
      if (isInter) {
        return '<tr>' +
          '<td class="c mono">' + r + '%</td>' +
          '<td class="r mono">' + sl.taxable.toFixed(2) + '</td>' +
          '<td class="c mono">-</td><td class="r mono">0.00</td>' +
          '<td class="c mono">' + r + '%</td><td class="r mono">' + sl.tax.toFixed(2) + '</td>' +
          '<td class="r mono"><strong>' + sl.tax.toFixed(2) + '</strong></td>' +
          '</tr>';
      }
      return '<tr>' +
        '<td class="c mono">' + r + '%</td>' +
        '<td class="r mono">' + sl.taxable.toFixed(2) + '</td>' +
        '<td class="c mono">' + halfRate + '%</td><td class="r mono">' + halfTax.toFixed(2) + '</td>' +
        '<td class="c mono">' + halfRate + '%</td><td class="r mono">' + halfTax.toFixed(2) + '</td>' +
        '<td class="r mono"><strong>' + sl.tax.toFixed(2) + '</strong></td>' +
        '</tr>';
    }).join('');

    var finalSub = Number(bill.subtotal != null ? bill.subtotal : sumGross);
    var finalDisc = Number(bill.discountTotal != null ? bill.discountTotal : sumDisc);
    var finalTaxable = Number(bill.taxableTotal != null ? bill.taxableTotal : sumTaxable);
    var finalCgst = Number(bill.cgst != null ? bill.cgst : (isInter ? 0 : sumTax / 2));
    var finalSgst = Number(bill.sgst != null ? bill.sgst : (isInter ? 0 : sumTax / 2));
    var finalIgst = Number(bill.igst != null ? bill.igst : (isInter ? sumTax : 0));
    var finalRound = Number(bill.roundOff != null ? bill.roundOff : 0);
    var finalGrand = Number(bill.grandTotal != null ? bill.grandTotal : (finalSub - finalDisc + finalRound));
    var totalTaxFinal = isInter ? finalIgst : (finalCgst + finalSgst);

    var storeTitle = s.legalName || s.brandName || 'MEDIYODHA PHARMACY';
    var storeSub = (s.brandName && s.legalName && s.brandName !== s.legalName) ? (' (' + s.brandName + ')') : '';
    var ngiFoot = s.ngiBranding || 'Software by NGI · ngiai.me';

    return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">' +
      '<title>Tax Invoice - ' + esc(bill.id) + '</title>' +
      '<style>' +
      '@page{size:A4 portrait;margin:8mm;}' +
      '*{box-sizing:border-box;margin:0;padding:0;}' +
      'body{font-family:Arial,Helvetica,sans-serif;color:#000;background:#fff;font-size:11px;line-height:1.3;-webkit-print-color-adjust:exact;print-color-adjust:exact;}' +
      '.inv-wrap{width:100%;max-width:194mm;margin:0 auto;border:1.5px solid #000;}' +
      '.top-strip{display:flex;justify-content:space-between;align-items:center;padding:3px 8px;border-bottom:1px solid #000;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;}' +
      '.hdr{display:grid;grid-template-columns:1.45fr 1fr;border-bottom:1.5px solid #000;}' +
      '.hdr-left{padding:7px 9px;border-right:1px solid #000;}' +
      '.hdr-right{padding:7px 9px;font-size:10.5px;}' +
      '.store-name{font-size:16px;font-weight:800;letter-spacing:0.02em;text-transform:uppercase;}' +
      '.store-line{font-size:10.5px;margin-top:2px;}' +
      '.meta-grid{display:grid;grid-template-columns:1.45fr 1fr;border-bottom:1.5px solid #000;}' +
      '.meta-box{padding:6px 9px;font-size:10.5px;}' +
      '.meta-box:first-child{border-right:1px solid #000;}' +
      '.kv{display:flex;justify-content:space-between;gap:8px;margin-bottom:2px;}' +
      '.kv span:first-child{font-weight:700;}' +
      'table.items{width:100%;border-collapse:collapse;font-size:10px;}' +
      'table.items th{border-bottom:1.5px solid #000;border-right:1px solid #000;padding:5px 4px;font-weight:800;text-align:center;background:#fff;text-transform:none;white-space:nowrap;}' +
      'table.items th:last-child,table.items td:last-child{border-right:none;}' +
      'table.items td{border-right:1px solid #000;border-bottom:0.5px solid #bbb;padding:4px 4px;vertical-align:top;}' +
      'table.items tr.blank-row td{height:18px;border-bottom:none;}' +
      'table.items tr.tot-row td{border-top:1.5px solid #000;border-bottom:1.5px solid #000;font-weight:800;padding:4px 4px;}' +
      '.c{text-align:center;}.l{text-align:left;}.r{text-align:right;}' +
      '.mono{font-family:"Courier New",Consolas,monospace;font-variant-numeric:tabular-nums;}' +
      '.words-bar{padding:5px 9px;border-bottom:1px solid #000;font-size:11px;font-weight:700;display:flex;justify-content:space-between;align-items:center;}' +
      '.bottom-grid{display:grid;grid-template-columns:1.35fr 1fr;border-bottom:1.5px solid #000;}' +
      '.gst-panel{padding:6px 8px;border-right:1px solid #000;}' +
      '.gst-title{font-size:10px;font-weight:800;text-transform:uppercase;margin-bottom:4px;}' +
      'table.gst-tbl{width:100%;border-collapse:collapse;font-size:9.5px;}' +
      'table.gst-tbl th,table.gst-tbl td{border:1px solid #000;padding:3px 4px;}' +
      'table.gst-tbl th{font-weight:800;text-align:center;}' +
      '.totals-panel{padding:6px 9px;display:flex;flex-direction:column;justify-content:space-between;}' +
      '.t-row{display:flex;justify-content:space-between;padding:2px 0;font-size:10.5px;}' +
      '.t-row.grand{border-top:1.5px solid #000;border-bottom:1.5px solid #000;margin-top:4px;padding:5px 0;font-size:14px;font-weight:800;}' +
      '.sign-grid{display:grid;grid-template-columns:1.35fr 1fr;}' +
      '.terms-box{padding:6px 9px;border-right:1px solid #000;font-size:9.5px;}' +
      '.sign-box{padding:6px 9px;display:flex;flex-direction:column;justify-content:space-between;min-height:68px;text-align:right;font-size:10.5px;}' +
      '.ngi-foot{text-align:center;font-size:8.5px;padding:4px 0 0;color:#333;}' +
      '@media print{body{margin:0;}.inv-wrap{max-width:none;}}' +
      '</style></head><body>' +
      '<div class="inv-wrap">' +
        '<div class="top-strip">' +
          '<span>GST TAX INVOICE (RETAIL PHARMACY)</span>' +
          '<span>ORIGINAL FOR RECIPIENT</span>' +
        '</div>' +
        '<div class="hdr">' +
          '<div class="hdr-left">' +
            '<div class="store-name">' + esc(storeTitle) + '<span style="font-size:11px;font-weight:700">' + esc(storeSub) + '</span></div>' +
            '<div class="store-line">' + esc(s.address || '') + '</div>' +
            '<div class="store-line"><strong>Ph:</strong> ' + esc(s.phone || '-') + (s.email ? (' | <strong>Email:</strong> ' + esc(s.email)) : '') + '</div>' +
            '<div class="store-line"><strong>D.L. No.:</strong> ' + esc(s.dlNo || '-') + '</div>' +
          '</div>' +
          '<div class="hdr-right">' +
            '<div class="kv"><span>Invoice No.:</span><span class="mono"><strong>' + esc(bill.id) + '</strong></span></div>' +
            '<div class="kv"><span>Date &amp; Time:</span><span class="mono">' + esc(fmtDateShort(bill.date)) + '</span></div>' +
            '<div class="kv"><span>GSTIN:</span><span class="mono"><strong>' + esc(s.gstin || '-') + '</strong></span></div>' +
            '<div class="kv"><span>Payment Mode:</span><span><strong>' + esc(bill.paymentMode || 'Cash') + '</strong> (' + esc(bill.status || 'PAID') + ')</span></div>' +
            '<div class="kv"><span>Counter / Staff:</span><span>' + esc(bill.cashier || 'Counter') + '</span></div>' +
          '</div>' +
        '</div>' +
        '<div class="meta-grid">' +
          '<div class="meta-box">' +
            '<div><strong>Patient / Buyer:</strong> ' + esc(bill.customerName || 'Walk-in Customer') + '</div>' +
            '<div><strong>Mobile:</strong> ' + esc(bill.customerPhone || '-') + '</div>' +
          '</div>' +
          '<div class="meta-box">' +
            '<div><strong>Prescribed By (Doctor):</strong> ' + esc(bill.doctorName || '-') + '</div>' +
            (bill.offerName ? ('<div><strong>Offer Applied:</strong> ' + esc(bill.offerName) + '</div>') : ('<div><strong>State Code:</strong> ' + esc(s.stateCode || '37') + '</div>')) +
          '</div>' +
        '</div>' +
        '<table class="items">' +
          '<thead><tr>' +
            '<th style="width:26px">Sr.</th>' +
            '<th>Description of Goods</th>' +
            '<th style="width:66px">Packing</th>' +
            '<th style="width:56px">HSN</th>' +
            '<th style="width:56px">Batch No.</th>' +
            '<th style="width:44px">Exp.Dt</th>' +
            '<th style="width:36px">Qty</th>' +
            '<th style="width:34px">Free</th>' +
            '<th style="width:50px">M.R.P.</th>' +
            '<th style="width:50px">Rate</th>' +
            '<th style="width:38px">Disc%</th>' +
            '<th style="width:38px">GST%</th>' +
            '<th style="width:60px">Amount</th>' +
          '</tr></thead>' +
          '<tbody>' +
            rowsHtml +
            '<tr class="tot-row">' +
              '<td colspan="6" class="r">TOTAL (' + items.length + ' Items)</td>' +
              '<td class="r mono">' + totalQty + '</td>' +
              '<td class="r mono">' + (totalFree > 0 ? totalFree : '-') + '</td>' +
              '<td colspan="4" class="r">Sub Total (Incl. GST)</td>' +
              '<td class="r mono">' + (finalSub - finalDisc).toFixed(2) + '</td>' +
            '</tr>' +
          '</tbody>' +
        '</table>' +
        '<div class="words-bar">' +
          '<span>' + esc(numberToIndianWords(finalGrand)) + '</span>' +
          '<span style="font-size:9.5px;font-weight:600">E. &amp; O.E.</span>' +
        '</div>' +
        '<div class="bottom-grid">' +
          '<div class="gst-panel">' +
            '<div class="gst-title">GST Slab Summary</div>' +
            '<table class="gst-tbl">' +
              '<thead><tr>' +
                '<th>GST%</th><th>Taxable</th><th>CGST%</th><th>CGST</th><th>' + (isInter ? 'IGST%' : 'SGST%') + '</th><th>' + (isInter ? 'IGST' : 'SGST') + '</th><th>Total Tax</th>' +
              '</tr></thead>' +
              '<tbody>' +
                gstSlabRows +
                '<tr style="font-weight:800">' +
                  '<td class="c">Total</td>' +
                  '<td class="r mono">' + finalTaxable.toFixed(2) + '</td>' +
                  '<td class="c">-</td>' +
                  '<td class="r mono">' + finalCgst.toFixed(2) + '</td>' +
                  '<td class="c">-</td>' +
                  '<td class="r mono">' + (isInter ? finalIgst : finalSgst).toFixed(2) + '</td>' +
                  '<td class="r mono">' + totalTaxFinal.toFixed(2) + '</td>' +
                '</tr>' +
              '</tbody>' +
            '</table>' +
          '</div>' +
          '<div class="totals-panel">' +
            '<div>' +
              '<div class="t-row"><span>Gross Amount (MRP)</span><span class="mono">' + finalSub.toFixed(2) + '</span></div>' +
              '<div class="t-row"><span>Discount</span><span class="mono">-' + finalDisc.toFixed(2) + '</span></div>' +
              '<div class="t-row"><span>Taxable Value</span><span class="mono">' + finalTaxable.toFixed(2) + '</span></div>' +
              (isInter
                ? '<div class="t-row"><span>IGST</span><span class="mono">' + finalIgst.toFixed(2) + '</span></div>'
                : '<div class="t-row"><span>CGST + SGST</span><span class="mono">' + finalCgst.toFixed(2) + ' + ' + finalSgst.toFixed(2) + '</span></div>') +
              '<div class="t-row"><span>Rounding</span><span class="mono">' + (finalRound >= 0 ? '+' : '') + finalRound.toFixed(2) + '</span></div>' +
            '</div>' +
            '<div class="t-row grand"><span>NET PAYABLE</span><span class="mono">Rs. ' + finalGrand.toFixed(2) + '</span></div>' +
          '</div>' +
        '</div>' +
        '<div class="sign-grid">' +
          '<div class="terms-box">' +
            '<div><strong>D.L. No.:</strong> ' + esc(s.dlNo || '-') + ' | <strong>GSTIN:</strong> ' + esc(s.gstin || '-') + '</div>' +
            '<div style="margin-top:3px"><strong>Terms &amp; Conditions:</strong> ' + esc(s.invoiceFooter || 'Medicines once sold will not be taken back without original invoice.') + '</div>' +
            '<div style="margin-top:2px">All disputes subject to local jurisdiction only.</div>' +
          '</div>' +
          '<div class="sign-box">' +
            '<div><strong>For ' + esc(storeTitle) + '</strong></div>' +
            '<div style="margin-top:26px;border-top:1px solid #000;display:inline-block;padding-top:2px;font-weight:700">Authorised Signatory</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="ngi-foot">' + esc(ngiFoot) + '</div>' +
      '</body></html>';
  }

  // 3. Wrap buildPrintHtml: Pharmacy A4 -> Soham/Marg B&W Tax Invoice; Thermal & Agency B2B -> untouched original
  var origBuildPrintHtml = S.buildPrintHtml;
  S.numberToIndianWords = numberToIndianWords;
  S.buildSohamMargA4Html = buildSohamMargA4Html;
  S.buildPrintHtml = function (state, bill, format) {
    var effectiveFmt = format || (state && state.rules && state.rules.defaultPrintFormat) || 'a4';
    var isPharmacy = !bill || (bill.type !== 'b2b' && bill.office !== 'agency');
    if (effectiveFmt !== 'thermal' && isPharmacy) {
      return buildSohamMargA4Html(state, bill || { id: 'INV', items: [] });
    }
    if (typeof origBuildPrintHtml === 'function') {
      return origBuildPrintHtml.call(this, state, bill, effectiveFmt);
    }
    return buildSohamMargA4Html(state, bill || { id: 'INV', items: [] });
  };
})(typeof window !== 'undefined' ? window : globalThis);
