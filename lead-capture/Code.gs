/**
 * Beat the Control Tower: lead capture into a Google Sheet.
 *
 * Setup (about 5 minutes, see lead-capture/README.md):
 *   1. Create a Google Sheet. Extensions > Apps Script. Paste this whole file over Code.gs. Save.
 *   2. Deploy > New deployment > type "Web app".
 *        Execute as: Me      Who has access: Anyone
 *   3. Authorize, then copy the Web app URL (ends in /exec).
 *   4. Put that URL in formEndpoint in QT_CFG at the top of Beat_the_Control_Tower_QTower_AI.html.
 *
 * Every "Reserve my seat" press adds one row to the "Leads" tab.
 */

var SHEET_NAME = "Leads";

// Column order in the sheet. "received_at" is set here; the rest come from the game.
var COLUMNS = [
  "received_at", "email", "name", "company", "role", "phone", "city", "consent",
  "score_lakh", "ai_lakh", "gap_lakh", "guardrail_breaches", "rank", "room_size",
  "source", "ts"
];

function doPost(e) {
  try {
    var data = JSON.parse((e && e.postData && e.postData.contents) || "{}");

    var email = String(data.email || "").trim();
    if (!isValidEmail(email)) return reply({ ok: false, error: "invalid_email" });
    if (data.consent !== true) return reply({ ok: false, error: "no_consent" });
    data.email = email.toLowerCase();

    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var sheet = getSheet();
      var row = COLUMNS.map(function (key) {
        if (key === "received_at") return new Date();
        var v = data[key];
        if (v === undefined || v === null) return "";
        // Stop a typed value like "=HYPERLINK(...)" from running as a formula in the sheet.
        if (typeof v === "string") { v = v.slice(0, 300); if (/^[=+\-@]/.test(v)) v = "'" + v; }
        return v;
      });
      sheet.appendRow(row);
    } finally {
      lock.releaseLock();
    }
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  }
}

// Opening the /exec URL in a browser shows this, so you can check the deployment is live.
function doGet() {
  return reply({ ok: true, service: "Beat the Control Tower lead capture" });
}

function getSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(COLUMNS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, COLUMNS.length).setFontWeight("bold");
  }
  return sheet;
}

// Same rule as the game: name@domain.tld, no spaces, no double dots, letters-only TLD of 2+.
function isValidEmail(e) {
  if (!e || e.length > 254) return false;
  var m = /^([A-Za-z0-9!#$%&'*+\/=?^_`{|}~.-]{1,64})@([A-Za-z0-9.-]+)$/.exec(e);
  if (!m) return false;
  if (/^\.|\.$|\.\./.test(m[1])) return false;
  var parts = m[2].split(".");
  if (parts.length < 2) return false;
  for (var i = 0; i < parts.length; i++) {
    if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/.test(parts[i])) return false;
  }
  return /^[A-Za-z]{2,}$/.test(parts[parts.length - 1]);
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
