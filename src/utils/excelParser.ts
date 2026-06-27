import * as XLSX from 'xlsx';
import type { ExcelRow, SheetData, DashboardData } from '../types';
import { COLUMN_MAP } from '../types';

const EXPECTED_HEADERS = Object.values(COLUMN_MAP);

/**
 * Key column names used as primary indicators to detect the header row.
 * If a row contains these exact strings, it is almost certainly the header.
 */
const KEY_HEADERS = [
  'Số lượng đăng ký tham gia',
  'Khóa đào tạo',
  'Giảng viên',
  'Hình thức đào tạo',
  'Phương thức đào tạo',
  'Tổng số lượng tham dự thực tế (lượt người)',
  'Khu vực',
  'HV Đánh giá tổng thể lớp học',
  'Kế hoạch',
  'Tháng',
];

/**
 * Normalize cell text for comparison: trim and collapse whitespace
 */
function normalizeText(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

/**
 * Find the header row in a sheet by matching known column names.
 * Scans up to row 50 to handle files where header is not on the first row.
 */
function findHeaderRow(sheet: XLSX.WorkSheet): number {
  const range = XLSX.utils.decode_range(sheet['!ref'] || 'A1');
  let bestRow = 0;
  let bestScore = 0;

  const maxScanRow = Math.min(range.e.r, 50);

  for (let r = range.s.r; r <= maxScanRow; r++) {
    let score = 0;
    for (let c = range.s.c; c <= range.e.c; c++) {
      const cellAddress = XLSX.utils.encode_cell({ r, c });
      const cell = sheet[cellAddress];
      if (cell && cell.v !== undefined) {
        const cellValue = normalizeText(String(cell.v));
        const cellLower = cellValue.toLowerCase();

        // Exact match with key headers → strong signal (weight = 5)
        if (KEY_HEADERS.some(kh => normalizeText(kh).toLowerCase() === cellLower)) {
          score += 5;
          continue;
        }

        // Exact match with any expected header → good signal (weight = 3)
        if (EXPECTED_HEADERS.some(eh => normalizeText(eh).toLowerCase() === cellLower)) {
          score += 3;
          continue;
        }

        // Partial / fuzzy match → weak signal (weight = 1)
        if (EXPECTED_HEADERS.some(eh =>
          cellLower.includes(normalizeText(eh).toLowerCase()) ||
          normalizeText(eh).toLowerCase().includes(cellLower)
        )) {
          score += 1;
        }
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestRow = r;
    }
  }

  return bestRow;
}

/**
 * Parse a single sheet starting from the detected header row
 */
function parseSheet(sheet: XLSX.WorkSheet, sheetName: string): SheetData {
  const headerRow = findHeaderRow(sheet);
  const range = XLSX.utils.decode_range(sheet['!ref'] || 'A1');
  
  // Extract headers (support 2-row header)
  const headers: string[] = [];
  let currentMergedTop = '';
  for (let c = range.s.c; c <= range.e.c; c++) {
    const cell1 = sheet[XLSX.utils.encode_cell({ r: headerRow, c })];
    const cell2 = sheet[XLSX.utils.encode_cell({ r: headerRow + 1, c })];
    
    let topVal = cell1 && cell1.v !== undefined ? normalizeText(String(cell1.v)) : '';
    let bottomVal = cell2 && cell2.v !== undefined ? normalizeText(String(cell2.v)) : '';

    if (topVal) {
      currentMergedTop = topVal;
    }

    // Merge strategy: if bottom row has value, use it. Else fallback to top row (or merged top).
    let finalHeader = bottomVal ? bottomVal : (topVal || currentMergedTop);
    
    headers.push(finalHeader || `Column_${c}`);
  }

  // Extract data rows (start from headerRow + 2 because header is 2 rows)
  const data: ExcelRow[] = [];
  for (let r = headerRow + 2; r <= range.e.r; r++) {
    const row: ExcelRow = {};
    let hasData = false;
    for (let c = range.s.c; c <= range.e.c; c++) {
      const cellAddress = XLSX.utils.encode_cell({ r, c });
      const cell = sheet[cellAddress];
      const header = headers[c - range.s.c];
      if (header) {
        row[header] = cell ? cell.v as string | number | boolean : null;
        if (cell && cell.v !== undefined && cell.v !== null && String(cell.v).trim() !== '') {
          hasData = true;
        }
      }
    }
    if (hasData) {
      data.push(row);
    }
  }

  return { name: sheetName, data, headers };
}

/**
 * Score a sheet to determine if it's the main report sheet
 */
function scoreSheet(sheet: SheetData): number {
  let score = 0;
  // More matching headers = higher score
  const matchedHeaders = sheet.headers.filter(h =>
    EXPECTED_HEADERS.some(eh => 
      h.toLowerCase() === eh.toLowerCase() || 
      h.includes(eh) || 
      eh.includes(h)
    )
  );
  score += matchedHeaders.length * 10;
  // More data rows = higher score
  score += Math.min(sheet.data.length, 100);
  return score;
}

/**
 * Parse an Excel file buffer and return the best sheet data
 */
export function parseExcelFile(buffer: ArrayBuffer): DashboardData {
  const workbook = XLSX.read(buffer, { type: 'array' });
  const sheets: SheetData[] = [];

  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    if (sheet && sheet['!ref']) {
      const parsed = parseSheet(sheet, sheetName);
      if (parsed.data.length > 0) {
        sheets.push(parsed);
      }
    }
  }

  if (sheets.length === 0) {
    throw new Error('Không tìm thấy dữ liệu trong file Excel');
  }

  // Pick the best sheet
  const sorted = sheets.sort((a, b) => scoreSheet(b) - scoreSheet(a));
  const best = sorted[0];

  return {
    rows: best.data,
    headers: best.headers,
    sheetName: best.name,
  };
}

/**
 * Find matching column name in headers (fuzzy match)
 */
export function findColumn(headers: string[], columnName: string): string | null {
  const normCol = normalizeText(columnName).toLowerCase();
  
  // Exact match first (normalized)
  const exact = headers.find(h => normalizeText(h).toLowerCase() === normCol);
  if (exact) return exact;
  
  // Partial match
  const partial = headers.find(h => {
    const normH = normalizeText(h).toLowerCase();
    return normH.includes(normCol) || normCol.includes(normH);
  });
  if (partial) return partial;
  
  return null;
}
