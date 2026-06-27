import type { ExcelRow, KPIData, ChartDataItem, FilterState } from '../types';
import { COLUMN_MAP } from '../types';
import { findColumn } from './excelParser';

/**
 * Safely parse a cell value to number.
 * Handles: null, undefined, empty string, comma-separated thousands ("13,548"),
 * dot-separated thousands if value also contains comma decimal ("13.548,5").
 */
function parseNumeric(val: string | number | boolean | null | undefined): number {
  if (val === null || val === undefined || val === '') return 0;
  if (typeof val === 'number') return isNaN(val) ? 0 : val;
  if (typeof val === 'boolean') return val ? 1 : 0;

  // Convert to string and trim
  let str = String(val).trim();
  if (str === '') return 0;

  // Remove thousand-separator commas: "13,548" → "13548"
  // Also handle "1,234,567"
  str = str.replace(/,/g, '');

  const num = Number(str);
  return isNaN(num) ? 0 : num;
}

function getNumericValue(row: ExcelRow, headers: string[], colName: string): number {
  const col = findColumn(headers, colName);
  if (!col) return 0;
  return parseNumeric(row[col]);
}

function getStringValue(row: ExcelRow, headers: string[], colName: string): string {
  const col = findColumn(headers, colName);
  if (!col) return '';
  const val = row[col];
  if (val === null || val === undefined) return '';
  return String(val).trim();
}

export function applyFilters(rows: ExcelRow[], headers: string[], filters: FilterState): ExcelRow[] {
  return rows.filter(row => {
    if (filters.month.length > 0) {
      const val = getStringValue(row, headers, COLUMN_MAP.month);
      if (val && !filters.month.includes(val)) return false;
    }
    if (filters.region.length > 0) {
      const val = getStringValue(row, headers, COLUMN_MAP.region);
      if (val && !filters.region.includes(val)) return false;
    }
    if (filters.plan.length > 0) {
      const val = getStringValue(row, headers, COLUMN_MAP.plan);
      if (val && !filters.plan.includes(val)) return false;
    }
    if (filters.trainingFormat.length > 0) {
      const val = getStringValue(row, headers, COLUMN_MAP.trainingFormat);
      if (val && !filters.trainingFormat.includes(val)) return false;
    }
    if (filters.trainingMethod.length > 0) {
      const val = getStringValue(row, headers, COLUMN_MAP.trainingMethod);
      if (val && !filters.trainingMethod.includes(val)) return false;
    }
    if (filters.instructor.length > 0) {
      const val = getStringValue(row, headers, COLUMN_MAP.instructor);
      if (val && !filters.instructor.includes(val)) return false;
    }
    return true;
  });
}

export function calculateKPIs(rows: ExcelRow[], headers: string[]): KPIData {
  const courseCol = findColumn(headers, COLUMN_MAP.courseName);
  const uniqueCourses = courseCol 
    ? new Set(rows.map(r => r[courseCol]).filter(v => v !== null && v !== undefined && String(v).trim() !== ''))
    : new Set<unknown>();

  const totalRegistered = rows.reduce((sum, row) => 
    sum + getNumericValue(row, headers, COLUMN_MAP.registeredCount), 0);

  const totalActualAttendance = rows.reduce((sum, row) => 
    sum + getNumericValue(row, headers, COLUMN_MAP.actualAttendance), 0);

  const totalTrainingHours = rows.reduce((sum, row) => 
    sum + getNumericValue(row, headers, COLUMN_MAP.trainingHours), 0);

  const totalTrainingSessions = rows.reduce((sum, row) => 
    sum + getNumericValue(row, headers, COLUMN_MAP.trainingSessions), 0);

  // Average evaluation
  const evalValues = rows
    .map(row => getNumericValue(row, headers, COLUMN_MAP.evaluation))
    .filter(v => v > 0);
  const avgEvaluation = evalValues.length > 0 
    ? evalValues.reduce((a, b) => a + b, 0) / evalValues.length 
    : 0;

  // NPS if column exists
  const npsCol = findColumn(headers, 'NPS');
  let avgNPS: number | null = null;
  if (npsCol) {
    const npsValues = rows
      .map(row => {
        const v = row[npsCol];
        return v !== null && v !== undefined ? Number(v) : NaN;
      })
      .filter(v => !isNaN(v));
    if (npsValues.length > 0) {
      avgNPS = npsValues.reduce((a, b) => a + b, 0) / npsValues.length;
    }
  }

  return {
    totalCourses: uniqueCourses.size || rows.length,
    totalRegistered,
    totalActualAttendance,
    totalTrainingHours,
    totalTrainingSessions,
    avgEvaluation,
    avgNPS,
  };
}

export function groupByColumn(rows: ExcelRow[], headers: string[], colName: string): ChartDataItem[] {
  const col = findColumn(headers, colName);
  if (!col) return [];
  
  const groups = new Map<string, number>();
  rows.forEach(row => {
    const val = row[col];
    if (val !== null && val !== undefined && String(val).trim() !== '') {
      const key = String(val).trim();
      groups.set(key, (groups.get(key) || 0) + 1);
    }
  });

  return Array.from(groups.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => {
      // Try numeric sort for months
      const aNum = Number(a.name);
      const bNum = Number(b.name);
      if (!isNaN(aNum) && !isNaN(bNum)) return aNum - bNum;
      return a.name.localeCompare(b.name, 'vi');
    });
}

export function sumByColumn(
  rows: ExcelRow[], 
  headers: string[], 
  groupCol: string, 
  sumCol: string
): ChartDataItem[] {
  const gCol = findColumn(headers, groupCol);
  const sCol = findColumn(headers, sumCol);
  if (!gCol || !sCol) return [];

  const groups = new Map<string, number>();
  rows.forEach(row => {
    const key = row[gCol];
    if (key !== null && key !== undefined && String(key).trim() !== '') {
      const keyStr = String(key).trim();
      const val = parseNumeric(row[sCol]);
      groups.set(keyStr, (groups.get(keyStr) || 0) + val);
    }
  });

  return Array.from(groups.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

export function avgByColumn(
  rows: ExcelRow[], 
  headers: string[], 
  groupCol: string, 
  avgCol: string
): ChartDataItem[] {
  const gCol = findColumn(headers, groupCol);
  const aCol = findColumn(headers, avgCol);
  if (!gCol || !aCol) return [];

  const groups = new Map<string, { sum: number; count: number }>();
  rows.forEach(row => {
    const key = row[gCol];
    const val = parseNumeric(row[aCol]);
    if (key !== null && key !== undefined && String(key).trim() !== '' && !isNaN(val) && val > 0) {
      const keyStr = String(key).trim();
      const existing = groups.get(keyStr) || { sum: 0, count: 0 };
      existing.sum += val;
      existing.count += 1;
      groups.set(keyStr, existing);
    }
  });

  return Array.from(groups.entries())
    .map(([name, { sum, count }]) => ({ name, value: Math.round((sum / count) * 100) / 100 }))
    .sort((a, b) => b.value - a.value);
}

export function getUniqueValues(rows: ExcelRow[], headers: string[], colName: string): string[] {
  const col = findColumn(headers, colName);
  if (!col) return [];
  
  const values = new Set<string>();
  rows.forEach(row => {
    const val = row[col];
    if (val !== null && val !== undefined && String(val).trim() !== '') {
      values.add(String(val).trim());
    }
  });
  
  return Array.from(values).sort((a, b) => {
    const aNum = Number(a);
    const bNum = Number(b);
    if (!isNaN(aNum) && !isNaN(bNum)) return aNum - bNum;
    return a.localeCompare(b, 'vi');
  });
}
