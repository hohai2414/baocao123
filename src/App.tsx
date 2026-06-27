import { useState, useCallback, useMemo } from 'react';
import { FileUpload } from './components/FileUpload';
import { KPICards } from './components/KPICards';
import { Charts } from './components/Charts';
import { Filters } from './components/Filters';
import { GeminiKeyInput } from './components/GeminiKeyInput';
import { AIReport } from './components/AIReport';
import { parseExcelFile } from './utils/excelParser';
import {
  calculateKPIs,
  applyFilters,
  groupByColumn,
  sumByColumn,
  avgByColumn,
  getUniqueValues,
} from './utils/dataProcessor';
import { generateAIReport } from './utils/geminiApi';
import { COLUMN_MAP } from './types';
import type { DashboardData, FilterState, AIReportState } from './types';
import { BarChart3, Sparkles } from 'lucide-react';

const INITIAL_FILTERS: FilterState = {
  month: [],
  region: [],
  plan: [],
  trainingFormat: [],
  trainingMethod: [],
  instructor: [],
};

function App() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [geminiKey, setGeminiKey] = useState('');
  const [aiReport, setAiReport] = useState<AIReportState>({
    content: '',
    isLoading: false,
    error: null,
  });
  const [parseError, setParseError] = useState<string | null>(null);

  const handleFileLoaded = useCallback((buffer: ArrayBuffer, name: string) => {
    try {
      setParseError(null);
      const data = parseExcelFile(buffer);
      setDashboardData(data);
      setFileName(name);
      setFilters(INITIAL_FILTERS);
      setAiReport({ content: '', isLoading: false, error: null });
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'Lỗi khi đọc file Excel');
      setDashboardData(null);
    }
  }, []);

  // Filter options from raw data (before filtering)
  const filterOptions = useMemo(() => {
    if (!dashboardData) {
      return {
        months: [],
        regions: [],
        plans: [],
        trainingFormats: [],
        trainingMethods: [],
        instructors: [],
      };
    }
    return {
      months: getUniqueValues(dashboardData.rows, dashboardData.headers, COLUMN_MAP.month),
      regions: getUniqueValues(dashboardData.rows, dashboardData.headers, COLUMN_MAP.region),
      plans: getUniqueValues(dashboardData.rows, dashboardData.headers, COLUMN_MAP.plan),
      trainingFormats: getUniqueValues(dashboardData.rows, dashboardData.headers, COLUMN_MAP.trainingFormat),
      trainingMethods: getUniqueValues(dashboardData.rows, dashboardData.headers, COLUMN_MAP.trainingMethod),
      instructors: getUniqueValues(dashboardData.rows, dashboardData.headers, COLUMN_MAP.instructor),
    };
  }, [dashboardData]);

  // Filtered rows
  const filteredRows = useMemo(() => {
    if (!dashboardData) return [];
    return applyFilters(dashboardData.rows, dashboardData.headers, filters);
  }, [dashboardData, filters]);

  // KPIs from filtered data
  const kpis = useMemo(() => {
    if (!dashboardData) return null;
    return calculateKPIs(filteredRows, dashboardData.headers);
  }, [filteredRows, dashboardData]);

  // Chart data from filtered data
  const chartData = useMemo(() => {
    if (!dashboardData) return null;
    const h = dashboardData.headers;
    return {
      coursesByMonth: groupByColumn(filteredRows, h, COLUMN_MAP.month),
      coursesByPlan: groupByColumn(filteredRows, h, COLUMN_MAP.plan),
      coursesByFormat: groupByColumn(filteredRows, h, COLUMN_MAP.trainingFormat),
      coursesByMethod: groupByColumn(filteredRows, h, COLUMN_MAP.trainingMethod),
      attendanceByRegion: sumByColumn(filteredRows, h, COLUMN_MAP.region, COLUMN_MAP.actualAttendance),
      topCourses: sumByColumn(filteredRows, h, COLUMN_MAP.courseName, COLUMN_MAP.actualAttendance),
      evalByInstructor: avgByColumn(filteredRows, h, COLUMN_MAP.instructor, COLUMN_MAP.evaluation),
    };
  }, [filteredRows, dashboardData]);

  const handleGenerateReport = useCallback(async () => {
    if (!geminiKey || !kpis || !chartData) return;

    setAiReport({ content: '', isLoading: true, error: null });

    try {
      const report = await generateAIReport(geminiKey, {
        kpis,
        ...chartData,
      });
      setAiReport({ content: report, isLoading: false, error: null });
    } catch (err) {
      setAiReport({
        content: '',
        isLoading: false,
        error: err instanceof Error ? err.message : 'Lỗi không xác định',
      });
    }
  }, [geminiKey, kpis, chartData]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Ambient background effects */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -left-40 top-0 h-[500px] w-[500px] rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="absolute -right-40 top-1/3 h-[400px] w-[400px] rounded-full bg-purple-500/10 blur-[120px]" />
        <div className="absolute bottom-0 left-1/3 h-[300px] w-[300px] rounded-full bg-blue-500/10 blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/25">
              <BarChart3 className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-white via-white to-white/60 bg-clip-text text-transparent">
                Training Dashboard
              </h1>
              <p className="text-xs text-white/40">Phân tích dữ liệu đào tạo • Powered by AI</p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-purple-400" />
              <span className="text-xs text-white/30">v1.0</span>
            </div>
          </div>
        </header>

        {/* File Upload */}
        <section className="mb-6">
          <FileUpload
            onFileLoaded={handleFileLoaded}
            isLoaded={!!dashboardData}
            fileName={fileName}
          />
        </section>

        {parseError && (
          <div className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            ⚠️ {parseError}
          </div>
        )}

        {dashboardData && (
          <div className="mb-4 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-2 text-xs text-white/30">
            📊 Sheet: <span className="text-cyan-400/70">{dashboardData.sheetName}</span> •{' '}
            {filteredRows.length.toLocaleString('vi-VN')} / {dashboardData.rows.length.toLocaleString('vi-VN')} dòng dữ liệu •{' '}
            {dashboardData.headers.length} cột
          </div>
        )}

        {dashboardData && (
          <>
            {/* Filters */}
            <section className="mb-6">
              <Filters
                filters={filters}
                onFilterChange={setFilters}
                options={filterOptions}
              />
            </section>

            {/* KPIs */}
            {kpis && (
              <section className="mb-6">
                <KPICards kpis={kpis} />
              </section>
            )}

            {/* Charts */}
            {chartData && (
              <section className="mb-6">
                <Charts {...chartData} />
              </section>
            )}

            {/* Gemini API Key */}
            <section className="mb-6">
              <GeminiKeyInput onKeyChange={setGeminiKey} />
            </section>

            {/* AI Report */}
            <section className="mb-6">
              <AIReport
                onGenerate={handleGenerateReport}
                report={aiReport.content}
                isLoading={aiReport.isLoading}
                error={aiReport.error}
                hasApiKey={!!geminiKey}
                hasData={!!dashboardData}
              />
            </section>
          </>
        )}

        {/* Footer */}
        <footer className="mt-12 border-t border-white/5 pt-6 text-center text-xs text-white/20">
          <p>Training Dashboard © {new Date().getFullYear()} • Dữ liệu được xử lý hoàn toàn trên trình duyệt</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
