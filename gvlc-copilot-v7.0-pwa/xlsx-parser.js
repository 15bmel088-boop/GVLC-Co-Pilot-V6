// Lightweight, 100% local Excel (.xlsx) and CSV parser for Chrome Extensions
// Uses Chrome's built-in DecompressionStream('deflate-raw') — zero external libraries needed.

const XLSXParser = (() => {
  function normalizePhone(val) {
    if (val === null || val === undefined) return "";
    let s = String(val).trim();
    // Handle scientific notation like 9.87654321E+09 if any
    if (/^\d+(\.\d+)?[eE]\+?\d+$/.test(s)) {
      s = String(Math.round(Number(s)));
    }
    // Strip decimal ".0" if Excel stored mobile as float
    s = s.replace(/\.0+$/, "");
    const digits = s.replace(/\D/g, "");
    if (digits.length >= 10) {
      return digits.slice(-10);
    }
    return digits;
  }

  function formatExcelDate(val) {
    if (val === null || val === undefined) return "";
    const s = String(val).trim();
    if (!s) return "";
    // Check if Excel serial date number (approx years 1982–2077)
    const num = Number(s);
    if (!Number.isNaN(num) && num >= 30000 && num <= 65000 && /^\d+(\.\d+)?$/.test(s)) {
      const utcMs = Math.round((num - 25569) * 86400 * 1000);
      const d = new Date(utcMs);
      if (!Number.isNaN(d.getTime())) {
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const dd = String(d.getUTCDate()).padStart(2, "0");
        const mm = months[d.getUTCMonth()];
        const yyyy = d.getUTCFullYear();
        return `${dd}-${mm}-${yyyy}`;
      }
    }
    return s;
  }

  function colLettersToIndex(letters) {
    let idx = 0;
    for (let i = 0; i < letters.length; i++) {
      idx = idx * 26 + (letters.charCodeAt(i) - 64);
    }
    return idx - 1;
  }

  async function inflateRaw(uint8) {
    const ds = new DecompressionStream("deflate-raw");
    const writer = ds.writable.getWriter();
    writer.write(uint8);
    writer.close();
    const out = await new Response(ds.readable).arrayBuffer();
    return new Uint8Array(out);
  }

  // Read ZIP Central Directory cleanly (works with Excel data descriptors)
  async function unzipEntries(arrayBuffer, wantedPathsSet) {
    const view = new DataView(arrayBuffer);
    const bytes = new Uint8Array(arrayBuffer);

    // Locate End of Central Directory (0x06054b50) scanning backwards
    let eocdOffset = -1;
    const minOffset = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= minOffset; i--) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocdOffset = i;
        break;
      }
    }
    if (eocdOffset === -1) {
      throw new Error("Invalid .xlsx file (not a valid ZIP archive). If this is an old .xls file, please Save As .xlsx or .csv in Excel.");
    }

    const totalEntries = view.getUint16(eocdOffset + 10, true);
    const cdOffset = view.getUint32(eocdOffset + 16, true);
    const decoder = new TextDecoder("utf-8");

    const files = {};
    let ptr = cdOffset;

    for (let i = 0; i < totalEntries; i++) {
      if (view.getUint32(ptr, true) !== 0x02014b50) break;
      const method = view.getUint16(ptr + 10, true);
      const compSize = view.getUint32(ptr + 20, true);
      const nameLen = view.getUint16(ptr + 28, true);
      const extraLen = view.getUint16(ptr + 30, true);
      const commentLen = view.getUint16(ptr + 32, true);
      const localOffset = view.getUint32(ptr + 42, true);

      const fileName = decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
      ptr += 46 + nameLen + extraLen + commentLen;

      if (wantedPathsSet && !wantedPathsSet.has(fileName) && !fileName.startsWith("xl/worksheets/sheet")) {
        continue;
      }

      // Jump to local header to find exact data start
      const lNameLen = view.getUint16(localOffset + 26, true);
      const lExtraLen = view.getUint16(localOffset + 28, true);
      const dataStart = localOffset + 30 + lNameLen + lExtraLen;
      const rawSlice = bytes.subarray(dataStart, dataStart + compSize);

      if (method === 0) {
        files[fileName] = decoder.decode(rawSlice);
      } else if (method === 8) {
        const inflated = await inflateRaw(rawSlice);
        files[fileName] = decoder.decode(inflated);
      }
    }

    return files;
  }

  function parseSharedStrings(xmlText) {
    if (!xmlText) return [];
    const doc = new DOMParser().parseFromString(xmlText, "application/xml");
    const siNodes = doc.getElementsByTagName("si");
    const list = new Array(siNodes.length);
    for (let i = 0; i < siNodes.length; i++) {
      const tNodes = siNodes[i].getElementsByTagName("t");
      if (tNodes.length === 1) {
        list[i] = tNodes[0].textContent || "";
      } else {
        let combined = "";
        for (let j = 0; j < tNodes.length; j++) {
          combined += tNodes[j].textContent || "";
        }
        list[i] = combined;
      }
    }
    return list;
  }

  function parseSheetXml(xmlText, sharedStrings) {
    const doc = new DOMParser().parseFromString(xmlText, "application/xml");
    const rowNodes = doc.getElementsByTagName("row");
    const rows = [];

    for (let r = 0; r < rowNodes.length; r++) {
      const rowEl = rowNodes[r];
      const cellNodes = rowEl.getElementsByTagName("c");
      const rowArr = [];
      let hasAnyValue = false;

      for (let c = 0; c < cellNodes.length; c++) {
        const cell = cellNodes[c];
        const ref = cell.getAttribute("r") || "";
        const colMatch = ref.match(/^([A-Z]+)/);
        const colIdx = colMatch ? colLettersToIndex(colMatch[1]) : c;
        const type = cell.getAttribute("t") || "";

        let val = "";
        if (type === "s") {
          const vEl = cell.getElementsByTagName("v")[0];
          if (vEl) {
            const sIdx = parseInt(vEl.textContent, 10);
            val = sharedStrings[sIdx] !== undefined ? sharedStrings[sIdx] : "";
          }
        } else if (type === "inlineStr") {
          const tEls = cell.getElementsByTagName("t");
          for (let k = 0; k < tEls.length; k++) val += tEls[k].textContent || "";
        } else {
          const vEl = cell.getElementsByTagName("v")[0];
          if (vEl) val = vEl.textContent || "";
        }

        val = String(val).trim();
        if (val) hasAnyValue = true;
        rowArr[colIdx] = val;
      }

      if (hasAnyValue) {
        // Fill sparse undefined cells with ""
        for (let i = 0; i < rowArr.length; i++) {
          if (rowArr[i] === undefined) rowArr[i] = "";
        }
        rows.push(rowArr);
      }
    }

    return rows;
  }

  function parseCSVText(text) {
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"') {
          if (text[i + 1] === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          field += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ",") {
          row.push(field.trim());
          field = "";
        } else if (ch === "\r" || ch === "\n") {
          if (ch === "\r" && text[i + 1] === "\n") i++;
          row.push(field.trim());
          if (row.some((cell) => cell !== "")) rows.push(row);
          row = [];
          field = "";
        } else {
          field += ch;
        }
      }
    }
    if (field !== "" || row.length > 0) {
      row.push(field.trim());
      if (row.some((cell) => cell !== "")) rows.push(row);
    }
    return rows;
  }

  // Returns { headers: string[], rows: Object[] }
  async function parseFile(file) {
    const nameLower = (file.name || "").toLowerCase();
    let matrix = [];

    if (nameLower.endsWith(".csv") || nameLower.endsWith(".txt")) {
      const text = await file.text();
      matrix = parseCSVText(text);
    } else if (nameLower.endsWith(".xlsx")) {
      const buf = await file.arrayBuffer();
      const wanted = new Set(["xl/sharedStrings.xml", "xl/worksheets/sheet1.xml"]);
      const entries = await unzipEntries(buf, wanted);
      const sheetKey = entries["xl/worksheets/sheet1.xml"]
        ? "xl/worksheets/sheet1.xml"
        : Object.keys(entries).find((k) => k.startsWith("xl/worksheets/sheet"));

      if (!sheetKey) {
        throw new Error("Could not find worksheet data inside this .xlsx file.");
      }
      const sharedStrings = parseSharedStrings(entries["xl/sharedStrings.xml"]);
      matrix = parseSheetXml(entries[sheetKey], sharedStrings);
    } else {
      throw new Error("Unsupported file format. Please upload an .xlsx or .csv file.");
    }

    if (matrix.length < 2) {
      throw new Error("The uploaded file appears empty or has no data rows.");
    }

    // Find the first non-empty header row (usually row 0, or row 1 if title banner exists)
    let headerIdx = 0;
    for (let i = 0; i < Math.min(5, matrix.length); i++) {
      const nonEmpty = matrix[i].filter((c) => c !== "").length;
      if (nonEmpty >= 2) {
        headerIdx = i;
        break;
      }
    }

    const headers = matrix[headerIdx].map((h, i) => h || `Column_${i + 1}`);
    const dataRows = [];
    for (let r = headerIdx + 1; r < matrix.length; r++) {
      const arr = matrix[r];
      const obj = {};
      for (let c = 0; c < headers.length; c++) {
        obj[headers[c]] = arr[c] !== undefined ? arr[c] : "";
      }
      dataRows.push(obj);
    }

    return { headers, rows: dataRows };
  }


  // V7.0: Parse ALL worksheets in a multi-sheet .xlsx workbook (e.g., Personal Meet Dec/Nov/Oct)
  async function parseAllSheets(file) {
    const nameLower = (file.name || "").toLowerCase();
    if (nameLower.endsWith(".csv") || nameLower.endsWith(".txt")) {
      const single = await parseFile(file);
      return [{ sheetName: file.name, headers: single.headers, rows: single.rows }];
    }
    if (!nameLower.endsWith(".xlsx")) {
      throw new Error("Unsupported file format. Please upload an .xlsx or .csv file.");
    }
    const buf = await file.arrayBuffer();
    const wanted = new Set(["xl/sharedStrings.xml", "xl/workbook.xml"]);
    const entries = await unzipEntries(buf, wanted);
    const sharedStrings = parseSharedStrings(entries["xl/sharedStrings.xml"]);

    // Extract friendly sheet names from xl/workbook.xml if available
    const friendlyNames = [];
    if (entries["xl/workbook.xml"]) {
      try {
        const wbDoc = new DOMParser().parseFromString(entries["xl/workbook.xml"], "application/xml");
        const sNodes = wbDoc.getElementsByTagName("sheet");
        for (let i = 0; i < sNodes.length; i++) {
          friendlyNames.push(sNodes[i].getAttribute("name") || `Sheet${i + 1}`);
        }
      } catch (e) {}
    }

    const sheetKeys = Object.keys(entries)
      .filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(k))
      .sort((a, b) => {
        const na = parseInt(a.replace(/\D/g, ""), 10) || 0;
        const nb = parseInt(b.replace(/\D/g, ""), 10) || 0;
        return na - nb;
      });

    if (!sheetKeys.length) {
      throw new Error("Could not find any worksheets inside this .xlsx file.");
    }

    const results = [];
    for (let idx = 0; idx < sheetKeys.length; idx++) {
      const sk = sheetKeys[idx];
      const matrix = parseSheetXml(entries[sk], sharedStrings);
      if (matrix.length < 2) continue;
      let headerIdx = 0;
      for (let i = 0; i < Math.min(5, matrix.length); i++) {
        if (matrix[i].filter((c) => c !== "").length >= 2) {
          headerIdx = i;
          break;
        }
      }
      const headers = matrix[headerIdx].map((h, i) => h || `Column_${i + 1}`);
      const dataRows = [];
      for (let r = headerIdx + 1; r < matrix.length; r++) {
        const arr = matrix[r];
        const obj = {};
        for (let c = 0; c < headers.length; c++) {
          obj[headers[c]] = arr[c] !== undefined ? arr[c] : "";
        }
        dataRows.push(obj);
      }
      results.push({
        sheetName: friendlyNames[idx] || sk.split("/").pop(),
        headers,
        rows: dataRows
      });
    }
    return results;
  }

  // Parse Excel serial date or string date into UTC timestamp (ms) at start of day, or null
  function parseDateMs(val) {
    if (val === null || val === undefined) return null;
    const s = String(val).trim();
    if (!s) return null;

    // Excel serial date
    const num = Number(s);
    if (!Number.isNaN(num) && num >= 30000 && num <= 65000 && /^\d+(\.\d+)?$/.test(s)) {
      const utcMs = Math.round((Math.floor(num) - 25569) * 86400 * 1000);
      return Number.isNaN(utcMs) ? null : utcMs;
    }

    // DD-MM-YYYY or DD/MM/YYYY (common in Indian Excel exports)
    const dmy = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/);
    if (dmy) {
      let dd = parseInt(dmy[1], 10);
      let mm = parseInt(dmy[2], 10);
      let yy = parseInt(dmy[3], 10);
      if (yy < 100) yy += 2000;
      if (mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31) {
        return Date.UTC(yy, mm - 1, dd);
      }
    }

    // YYYY-MM-DD
    const ymd = s.match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})/);
    if (ymd) {
      return Date.UTC(parseInt(ymd[1], 10), parseInt(ymd[2], 10) - 1, parseInt(ymd[3], 10));
    }

    // Fallback native Date.parse (e.g. "02-Dec-2026" or "Dec 2, 2026")
    const parsed = Date.parse(s);
    if (!Number.isNaN(parsed)) {
      const d = new Date(parsed);
      return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    }
    return null;
  }

  function formatMsToDateStr(ms) {
    if (ms === null || ms === undefined || !Number.isFinite(ms)) return "";
    const d = new Date(ms);
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const dd = String(d.getUTCDate()).padStart(2, "0");
    const mm = months[d.getUTCMonth()];
    const yyyy = d.getUTCFullYear();
    return `${dd}-${mm}-${yyyy}`;
  }

  function parsePointsNumber(val) {
    if (val === null || val === undefined) return 0;
    const cleaned = String(val).replace(/[,₹\s]/g, "").replace(/[^0-9.\-]/g, "").trim();
    if (!cleaned) return 0;
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : 0;
  }

  // Auto-detect likely column names for GVLC files (v6.0: Enrollment Date, First Scan Date & Total Points Earned)
  function detectColumns(headers) {
    const find = (patterns) => {
      for (const pat of patterns) {
        const hit = headers.find((h) => pat.test(h.toLowerCase().trim()));
        if (hit) return hit;
      }
      return "";
    };

    return {
      mobile: find([/mobile/, /phone/, /contact/, /whatsapp/, /mob\b/, /cell/, /number/]),
      gvlcId: find([/gvlc/, /member\s*id/, /membership\s*id/, /membership/, /account\s*id/, /enrollment\s*(id|no|number|code)/, /\bid\b/, /code/]),
      name: find([/carpenter/, /contractor/, /member\s*name/, /customer/, /full\s*name/, /\bname\b/]),
      memberType: find([/^\s*tier\s*$/, /\btier\b/, /member\s*type/, /\btype\b/, /category/, /role/]),
      city: find([/^\s*city\s*$/, /\bcity\b/, /\btown\b/, /district/]),
      ccVerified: find([/verified\s*by\s*call\s*cent/, /call\s*cent/, /\bcc\s*verif/]),
      bdeVerified: find([/verified\s*by\s*bde/, /\bbde\s*verif/]),
      kycStatus: find([/e-?kyc\s*status/, /kyc\s*status/, /aadha?r\s*status/, /e-?kyc/, /\bkyc\b/]),
      bankStatus: find([/bank\s*verif/, /bank\s*status/, /bank\s*account\s*status/, /bank\s*detail/, /\bbank\b/]),
      firstLoginDate: find([/first\s*login/, /1st\s*login/, /login\s*date/]),
      enrollmentDate: find([/^\s*enrollment\s*date\s*$/, /date\s*of\s*enrollment/, /enrollment\s*date/, /enrolled\s*(on|date)/, /registration\s*date/, /joining\s*date/]),
      firstScanDate: find([/^\s*first\s*scan\s*date\s*$/, /first\s*scan\s*date/, /1st\s*scan\s*date/, /first\s*scan/]),
      pointsEarned: find([/^\s*total\s*points?\s*earned\s*$/, /total\s*points?\s*earned/, /points?\s*earned/, /earned\s*points?/, /total\s*points?/, /current\s*point/, /point\s*balance/]),
      pennyDate: find([/penny/, /drop\s*date/, /transfer\s*date/, /credit\s*date/, /\bdate\b/]),
      currentPoints: find([/current\s*point/, /point\s*balance/, /total\s*point/, /balance/]),
      expiringPoints: find([/expir/, /month\s*end/])
    };
  }

  return {
    parseFile,
    parseAllSheets,
    detectColumns,
    normalizePhone,
    formatExcelDate,
    parseDateMs,
    formatMsToDateStr,
    parsePointsNumber
  };
})();
