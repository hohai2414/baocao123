import { useState } from 'react';
import { Sparkles, FileText, FileDown, Loader2, AlertCircle, Copy, Check } from 'lucide-react';
import { exportAsDocx, exportAsTxt } from '../utils/exportReport';

interface AIReportProps {
  onGenerate: () => Promise<void>;
  report: string;
  isLoading: boolean;
  error: string | null;
  hasApiKey: boolean;
  hasData: boolean;
}

export function AIReport({ onGenerate, report, isLoading, error, hasApiKey, hasData }: AIReportProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const canGenerate = hasApiKey && hasData && !isLoading;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 to-pink-600">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <h3 className="text-sm font-semibold text-white/80">Báo cáo AI</h3>
        </div>
        <div className="flex items-center gap-2">
          {report && (
            <>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/60 transition-all hover:bg-white/10 hover:text-white"
              >
                {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                {copied ? 'Đã sao chép' : 'Sao chép'}
              </button>
              <button
                onClick={() => exportAsDocx(report)}
                className="flex items-center gap-1.5 rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-1.5 text-xs font-medium text-blue-400 transition-all hover:bg-blue-500/20"
              >
                <FileDown className="h-3 w-3" />
                .docx
              </button>
              <button
                onClick={() => exportAsTxt(report)}
                className="flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-400 transition-all hover:bg-emerald-500/20"
              >
                <FileText className="h-3 w-3" />
                .txt
              </button>
            </>
          )}
          <button
            onClick={onGenerate}
            disabled={!canGenerate}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-purple-500/25 transition-all hover:shadow-xl hover:shadow-purple-500/30 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {isLoading ? 'Đang tạo...' : 'Tạo báo cáo AI'}
          </button>
        </div>
      </div>

      {!hasApiKey && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          Vui lòng nhập Gemini API Key ở trên để sử dụng tính năng này.
        </div>
      )}

      {!hasData && hasApiKey && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          Vui lòng tải file Excel trước khi tạo báo cáo.
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {report && (
        <div className="mt-4 max-h-[600px] overflow-auto rounded-xl border border-white/10 bg-slate-900/50 p-6">
          <div className="prose prose-invert prose-sm max-w-none">
            {report.split('\n').map((line, i) => {
              const trimmed = line.trim();
              if (!trimmed) return <br key={i} />;
              if (trimmed.startsWith('# ')) {
                return <h1 key={i} className="mt-4 mb-2 text-xl font-bold text-white border-b border-white/10 pb-2">{trimmed.replace(/^#+\s*/, '').replace(/\*\*/g, '')}</h1>;
              }
              if (trimmed.startsWith('## ')) {
                return <h2 key={i} className="mt-4 mb-2 text-lg font-bold text-cyan-400">{trimmed.replace(/^#+\s*/, '').replace(/\*\*/g, '')}</h2>;
              }
              if (trimmed.startsWith('### ')) {
                return <h3 key={i} className="mt-3 mb-1 text-base font-semibold text-purple-400">{trimmed.replace(/^#+\s*/, '').replace(/\*\*/g, '')}</h3>;
              }
              if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                return (
                  <div key={i} className="flex gap-2 py-0.5 text-white/80">
                    <span className="text-cyan-500 shrink-0">•</span>
                    <span dangerouslySetInnerHTML={{ __html: trimmed.replace(/^[-*]\s*/, '').replace(/\*\*(.*?)\*\*/g, '<strong class="text-white">$1</strong>') }} />
                  </div>
                );
              }
              if (/^\d+\.\s/.test(trimmed)) {
                const num = trimmed.match(/^(\d+)\./);
                return (
                  <div key={i} className="flex gap-2 py-0.5 text-white/80">
                    <span className="text-cyan-500 shrink-0 font-semibold">{num?.[1]}.</span>
                    <span dangerouslySetInnerHTML={{ __html: trimmed.replace(/^\d+\.\s*/, '').replace(/\*\*(.*?)\*\*/g, '<strong class="text-white">$1</strong>') }} />
                  </div>
                );
              }
              return (
                <p key={i} className="py-0.5 text-white/80" dangerouslySetInnerHTML={{ __html: trimmed.replace(/\*\*(.*?)\*\*/g, '<strong class="text-white">$1</strong>') }} />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
