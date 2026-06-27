import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, Area, AreaChart,
} from 'recharts';
import type { ChartDataItem } from '../types';

const COLORS = [
  '#06b6d4', '#8b5cf6', '#f59e0b', '#10b981', '#f43f5e',
  '#3b82f6', '#ec4899', '#14b8a6', '#f97316', '#6366f1',
  '#84cc16', '#a855f7',
];

interface ChartCardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

function ChartCard({ title, children, className = '' }: ChartCardProps) {
  return (
    <div className={`rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl ${className}`}>
      <h3 className="mb-4 text-sm font-semibold text-white/70">{title}</h3>
      <div className="h-[300px] w-full">
        {children}
      </div>
    </div>
  );
}

/**
 * Format number with dot as thousands separator: 13548 → "13.548"
 */
function formatNumber(v: number): string {
  if (Number.isInteger(v)) {
    return v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }
  const [intPart, decPart] = v.toFixed(2).split('.');
  return intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + decPart;
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-white/10 bg-slate-800/95 px-4 py-3 shadow-2xl backdrop-blur-xl">
        <p className="text-sm font-medium text-white/60">{label}</p>
        <p className="text-lg font-bold text-cyan-400">{formatNumber(payload[0].value)}</p>
      </div>
    );
  }
  return null;
};

interface ChartsProps {
  coursesByMonth: ChartDataItem[];
  coursesByPlan: ChartDataItem[];
  coursesByFormat: ChartDataItem[];
  coursesByMethod: ChartDataItem[];
  attendanceByRegion: ChartDataItem[];
  topCourses: ChartDataItem[];
  evalByInstructor: ChartDataItem[];
}

export function Charts({
  coursesByMonth,
  coursesByPlan,
  coursesByFormat,
  coursesByMethod,
  attendanceByRegion,
  topCourses,
  evalByInstructor,
}: ChartsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Courses by Month - Area Chart */}
      <ChartCard title="📅 Số khóa theo Tháng">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={coursesByMonth}>
            <defs>
              <linearGradient id="colorMonth" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="value" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#colorMonth)" />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Courses by Plan - Pie Chart */}
      <ChartCard title="📋 Số khóa theo Kế hoạch">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={coursesByPlan}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={3}
              dataKey="value"
              label={({ name, value }) => `${name}: ${value}`}
              labelLine={{ stroke: 'rgba(255,255,255,0.3)' }}
            >
              {coursesByPlan.map((_, index) => (
                <Cell key={`cell-plan-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ color: 'rgba(255,255,255,0.6)', fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Courses by Training Format - Bar Chart */}
      <ChartCard title="🎓 Số khóa theo Hình thức đào tạo">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={coursesByFormat} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis type="number" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} />
            <YAxis type="category" dataKey="name" width={120} tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="value" radius={[0, 6, 6, 0]}>
              {coursesByFormat.map((_, index) => (
                <Cell key={`cell-format-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Courses by Training Method - Pie Chart */}
      <ChartCard title="💡 Số khóa theo Phương thức đào tạo">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={coursesByMethod}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={3}
              dataKey="value"
              label={({ name, value }) => `${name}: ${value}`}
              labelLine={{ stroke: 'rgba(255,255,255,0.3)' }}
            >
              {coursesByMethod.map((_, index) => (
                <Cell key={`cell-method-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ color: 'rgba(255,255,255,0.6)', fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Attendance by Region - Bar Chart */}
      <ChartCard title="🌍 Tổng tham dự thực tế theo Khu vực">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={attendanceByRegion}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} angle={-20} textAnchor="end" height={60} />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="value" radius={[6, 6, 0, 0]}>
              {attendanceByRegion.map((_, index) => (
                <Cell key={`cell-region-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Top 10 Courses - Horizontal Bar Chart */}
      <ChartCard title="🏆 Top 10 Khóa đào tạo theo số lượng tham dự" className="lg:col-span-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={topCourses.slice(0, 10)} layout="vertical" margin={{ left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis type="number" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} />
            <YAxis type="category" dataKey="name" width={250} tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="value" radius={[0, 6, 6, 0]} fill="#8b5cf6">
              {topCourses.slice(0, 10).map((_, index) => (
                <Cell key={`cell-top-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Evaluation by Instructor - Line Chart */}
      <ChartCard title="⭐ Điểm đánh giá trung bình theo Giảng viên" className="lg:col-span-2">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={evalByInstructor.slice(0, 20)} margin={{ bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 10 }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} angle={-45} textAnchor="end" interval={0} />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} domain={[0, 'auto']} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="value" stroke="#f59e0b" strokeWidth={2} dot={{ fill: '#f59e0b', r: 4, stroke: '#1e293b', strokeWidth: 2 }} activeDot={{ r: 6, stroke: '#f59e0b', strokeWidth: 2, fill: '#1e293b' }} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}
