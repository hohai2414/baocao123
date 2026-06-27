import type { KPIData } from '../types';
import { BookOpen, Users, UserCheck, Clock, BarChart3, Star, TrendingUp } from 'lucide-react';

interface KPICardsProps {
  kpis: KPIData;
}

/**
 * Format number with dot as thousands separator (Vietnamese style).
 * 13548 → "13.548", 1234567 → "1.234.567"
 */
function formatNumber(v: number, decimals: number = 0): string {
  if (decimals > 0) {
    const fixed = v.toFixed(decimals);
    const [intPart, decPart] = fixed.split('.');
    const formatted = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `${formatted},${decPart}`;
  }
  return Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

const kpiConfig = [
  {
    key: 'totalCourses' as const,
    label: 'Tổng số khóa đào tạo',
    icon: BookOpen,
    gradient: 'from-violet-500 to-purple-600',
    bgGlow: 'shadow-violet-500/20',
    format: (v: number) => formatNumber(v),
  },
  {
    key: 'totalRegistered' as const,
    label: 'Tổng đăng ký tham gia',
    icon: Users,
    gradient: 'from-cyan-500 to-blue-600',
    bgGlow: 'shadow-cyan-500/20',
    format: (v: number) => formatNumber(v),
  },
  {
    key: 'totalActualAttendance' as const,
    label: 'Tổng tham dự thực tế',
    icon: UserCheck,
    gradient: 'from-emerald-500 to-green-600',
    bgGlow: 'shadow-emerald-500/20',
    format: (v: number) => formatNumber(v),
  },
  {
    key: 'totalTrainingHours' as const,
    label: 'Tổng số giờ đào tạo',
    icon: Clock,
    gradient: 'from-amber-500 to-orange-600',
    bgGlow: 'shadow-amber-500/20',
    format: (v: number) => formatNumber(v, 1),
  },
  {
    key: 'totalTrainingSessions' as const,
    label: 'Tổng số lượt đào tạo',
    icon: BarChart3,
    gradient: 'from-rose-500 to-pink-600',
    bgGlow: 'shadow-rose-500/20',
    format: (v: number) => formatNumber(v),
  },
  {
    key: 'avgEvaluation' as const,
    label: 'Đánh giá trung bình',
    icon: Star,
    gradient: 'from-yellow-500 to-amber-600',
    bgGlow: 'shadow-yellow-500/20',
    format: (v: number) => v.toFixed(2),
  },
];

export function KPICards({ kpis }: KPICardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {kpiConfig.map((config) => {
        const Icon = config.icon;
        const value = kpis[config.key];
        return (
          <div
            key={config.key}
            className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl transition-all duration-300 hover:border-white/20 hover:bg-white/10 hover:shadow-xl ${config.bgGlow}`}
          >
            <div className={`absolute -right-4 -top-4 h-24 w-24 rounded-full bg-gradient-to-br ${config.gradient} opacity-10 blur-2xl transition-all group-hover:opacity-20`} />
            <div className="relative">
              <div className="mb-3 flex items-center justify-between">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${config.gradient} shadow-lg`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
              </div>
              <p className="text-2xl font-bold text-white">{config.format(value)}</p>
              <p className="mt-1 text-xs font-medium text-white/50">{config.label}</p>
            </div>
          </div>
        );
      })}
      {kpis.avgNPS !== null && (
        <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl transition-all duration-300 hover:border-white/20 hover:bg-white/10 hover:shadow-xl shadow-teal-500/20">
          <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-gradient-to-br from-teal-500 to-cyan-600 opacity-10 blur-2xl transition-all group-hover:opacity-20" />
          <div className="relative">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 shadow-lg">
                <TrendingUp className="h-5 w-5 text-white" />
              </div>
            </div>
            <p className="text-2xl font-bold text-white">{kpis.avgNPS.toFixed(2)}</p>
            <p className="mt-1 text-xs font-medium text-white/50">NPS trung bình</p>
          </div>
        </div>
      )}
    </div>
  );
}
