import { useState } from 'react';
import type { FilterState } from '../types';
import { Filter, X, ChevronDown } from 'lucide-react';

interface FiltersProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  options: {
    months: string[];
    regions: string[];
    plans: string[];
    trainingFormats: string[];
    trainingMethods: string[];
    instructors: string[];
  };
}

interface MultiSelectProps {
  label: string;
  selected: string[];
  options: string[];
  onChange: (values: string[]) => void;
}

function MultiSelect({ label, selected, options, onChange }: MultiSelectProps) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleOption = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter(v => v !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  if (options.length === 0) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-sm transition-all ${
          selected.length > 0
            ? 'border-cyan-500/50 bg-cyan-500/10 text-cyan-300'
            : 'border-white/10 bg-white/5 text-white/60 hover:border-white/20'
        }`}
      >
        <span className="truncate">
          {selected.length > 0 ? `${label} (${selected.length})` : label}
        </span>
        <ChevronDown className={`ml-2 h-4 w-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div className="absolute left-0 z-20 mt-1 max-h-60 w-full overflow-auto rounded-xl border border-white/10 bg-slate-800/95 p-1 shadow-2xl backdrop-blur-xl">
            {options.map(option => (
              <button
                key={option}
                onClick={() => toggleOption(option)}
                className={`flex w-full items-center rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                  selected.includes(option)
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : 'text-white/70 hover:bg-white/10'
                }`}
              >
                <div className={`mr-2 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                  selected.includes(option)
                    ? 'border-cyan-500 bg-cyan-500'
                    : 'border-white/30'
                }`}>
                  {selected.includes(option) && (
                    <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <span className="truncate">{option}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function Filters({ filters, onFilterChange, options }: FiltersProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const hasActiveFilters = Object.values(filters).some(arr => arr.length > 0);

  const clearAll = () => {
    onFilterChange({
      month: [],
      region: [],
      plan: [],
      trainingFormat: [],
      trainingMethod: [],
      instructor: [],
    });
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-2 text-white/80 hover:text-white transition-colors"
        >
          <Filter className="h-4 w-4" />
          <span className="text-sm font-semibold">Bộ lọc</span>
          {hasActiveFilters && (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-cyan-500 text-[10px] font-bold text-white">
              {Object.values(filters).reduce((a, b) => a + b.length, 0)}
            </span>
          )}
          <ChevronDown className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
        </button>
        {hasActiveFilters && (
          <button
            onClick={clearAll}
            className="flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/20"
          >
            <X className="h-3 w-3" />
            Xóa tất cả
          </button>
        )}
      </div>
      {isExpanded && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <MultiSelect
            label="Tháng"
            selected={filters.month}
            options={options.months}
            onChange={(v) => onFilterChange({ ...filters, month: v })}
          />
          <MultiSelect
            label="Khu vực"
            selected={filters.region}
            options={options.regions}
            onChange={(v) => onFilterChange({ ...filters, region: v })}
          />
          <MultiSelect
            label="Kế hoạch"
            selected={filters.plan}
            options={options.plans}
            onChange={(v) => onFilterChange({ ...filters, plan: v })}
          />
          <MultiSelect
            label="Hình thức ĐT"
            selected={filters.trainingFormat}
            options={options.trainingFormats}
            onChange={(v) => onFilterChange({ ...filters, trainingFormat: v })}
          />
          <MultiSelect
            label="Phương thức ĐT"
            selected={filters.trainingMethod}
            options={options.trainingMethods}
            onChange={(v) => onFilterChange({ ...filters, trainingMethod: v })}
          />
          <MultiSelect
            label="Giảng viên"
            selected={filters.instructor}
            options={options.instructors}
            onChange={(v) => onFilterChange({ ...filters, instructor: v })}
          />
        </div>
      )}
    </div>
  );
}
