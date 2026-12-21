/**
 * Soaring Scholars — website form receiver.
 *
 * Paste this whole file into Extensions > Apps Script in your Google Sheet.
 * Every form on soaringscholars.org adds one row to the "Submissions" tab:
 *   Date | Form | ...every field the form sent...
 * New columns are added automatically the first time a field appears.
 *
 * Full setup steps: google-apps-script/SETUP.md
 */

// Name of the tab that collects submissions (created automatically).
const SHEET_NAME = 'Submissions';

// Get an email for each new submission. Set to '' to turn emails off.
const NOTIFY_EMAIL = 'janelle@soaringscholars.org';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000); // two people submitting at once won't overwrite each other
  try {
    const p = (e && e.parameters) || {};
    const get = (k) => (p[k] ? p[k].join(', ') : '');

    // Spam trap: real people never fill in the hidden "_gotcha" box.
    if (get('_gotcha')) return reply({ result: 'success' });

    const formName = get('form') || 'Unknown form';

    // Newsletter signups must include an email address.
    if (/newsletter/i.test(formName) && !get('email')) {
      return reply({ result: 'error', error: 'Email is required.' });
    }

    // Field names in the same order as the form (the website sends that list).
    let fields = [];
    try { fields = JSON.parse(get('_order') || '[]'); } catch (err) {}
    Object.keys(p).forEach((k) => {
      if (k !== 'form' && k.charAt(0) !== '_' && fields.indexOf(k) === -1) fields.push(k);
    });

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);

    let headers = sheet.getLastColumn() > 0
      ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]
      : [];
    if (headers.length === 0) {
      headers = ['Date', 'Form'];
      sheet.getRange(1, 1, 1, 2).setValues([headers]).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
    const newCols = fields.filter((f) => headers.indexOf(f) === -1);
    if (newCols.length) {
      sheet.getRange(1, headers.length + 1, 1, newCols.length)
        .setValues([newCols]).setFontWeight('bold');
      headers = headers.concat(newCols);
    }

    const row = headers.map((h, i) => {
      if (i === 0) return new Date();
      if (i === 1) return formName;
      return safe(get(h));
    });
    sheet.appendRow(row);

    if (NOTIFY_EMAIL) {
      const email = get('email');
      const body = fields.map((f) => f + ': ' + get(f)).join('\n\n');
      const msg = {
        to: NOTIFY_EMAIL,
        subject: 'New website submission: ' + formName,
        body: body + '\n\nAll submissions: ' + ss.getUrl(),
      };
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) msg.replyTo = email;
      MailApp.sendEmail(msg);
    }

    return reply({ result: 'success' });
  } catch (err) {
    return reply({ result: 'error', error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Visiting the web app URL in a browser shows this, so you can check it's live.
function doGet() {
  return ContentService.createTextOutput('Soaring Scholars form receiver is running.');
}

// Run this once from the editor to test: it adds a "Setup test" row.
function testSetup() {
  const res = doPost({ parameters: {
    form: ['Setup test'], name: ['Test Person'], email: ['janelle@soaringscholars.org'],
  } });
  Logger.log(res.getContent());
}

// Stops a typed "=" or "+" from being treated as a spreadsheet formula.
function safe(v) {
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
