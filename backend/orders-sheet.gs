// Ellie & Pip — order log. Paste into Extensions → Apps Script of your "Ellie & Pip Orders" sheet.
// Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone → copy the URL.
const TOKEN = 'CHANGE-ME-TO-A-LONG-RANDOM-WORD';   // same value as SHEET_TOKEN in Cloudflare
const COLS = ['Date','Ref','Status','Product','Options','Qty','Coupon','Total ₹','Pay','Name','Phone','Email','Address','City','State','Pincode','Payment ID','Qikink order ID','Shipped'];

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (d.token !== TOKEN) return out({ ok: false });
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (d.action === 'next') {   // hand out the next order number (first one is 13)
      const props = PropertiesService.getScriptProperties();
      const n = Number(props.getProperty('seq') || 12) + 1;
      props.setProperty('seq', String(n));
      return out({ ok: true, n: n });
    }
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sh.getLastRow() === 0) { sh.appendRow(COLS); sh.setFrozenRows(1); sh.getRange(1,1,1,COLS.length).setFontWeight('bold'); }
    // skip duplicates (payment confirmed by both the browser and the webhook)
    if (d.payment_id) {
      const ids = sh.getRange(1, 17, sh.getLastRow(), 1).getValues().flat();
      if (ids.indexOf(d.payment_id) > -1) return out({ ok: true, dup: true });
    }
    sh.appendRow([new Date(), d.ref, d.status, d.product, d.options, d.qty, d.coupon, d.total, d.method === 'cod' ? 'COD' : 'Online',
      d.name, "'" + d.phone, d.email, d.addr + (d.area ? ', ' + d.area : ''), d.city, d.state, "'" + d.pin, d.payment_id || '', '', false]);
    sh.getRange(sh.getLastRow(), COLS.length).insertCheckboxes();
    const addr = [d.name, d.addr + (d.area ? ', ' + d.area : ''), d.city + ', ' + d.state + ' ' + d.pin, 'Phone: ' + d.phone].join('\n');
    MailApp.sendEmail(Session.getEffectiveUser().getEmail(),
      '🐘 New order ' + d.ref + ' · ' + d.status + ' · ₹' + d.total,
      d.product + '\n' + d.options + '\nQty: ' + d.qty + (d.coupon ? '\nCoupon: ' + d.coupon : '') + '\nTotal: ₹' + d.total + ' (' + d.status + ')\n\nShip to:\n' + addr +
      (d.email ? '\nEmail: ' + d.email : '') + '\n\nOpen the sheet: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl());
    if (d.email && d.status !== 'Awaiting payment') {
      MailApp.sendEmail(d.email, 'Your Ellie & Pip order ' + d.ref,
        'Hi ' + d.name + ',\n\nThank you for your order! 🐘💛\n\nOrder number: ' + d.ref + '\n' + d.product + ' (' + d.options + ') × ' + d.qty +
        '\nTotal: ₹' + d.total + (d.method === 'cod' ? ' (pay on delivery)' : ' (paid)') +
        '\n\nShipping to:\n' + addr + '\n\nYour order is printed fresh and dispatched in 3–5 working days. We\'ll send the tracking link on WhatsApp.' +
        '\nQuestions? Reply to this email or WhatsApp +91 88921 81354.\n\nLittle things, big love,\nEllie & Pip\nhttps://ellieandpip.co.in',
        { name: 'Ellie & Pip', replyTo: 'support@ellieandpip.co.in' });
    }
    return out({ ok: true });
  } finally { lock.releaseLock(); }
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
