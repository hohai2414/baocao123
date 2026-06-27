export interface ExcelRow {
  [key: string]: string | number | boolean | null | undefined;
}

export interface SheetData {
  name: string;
  data: ExcelRow[];
  headers: string[];
}

export interface DashboardData {
  rows: ExcelRow[];
  headers: string[];
  sheetName: string;
}

export interface KPIData {
  totalCourses: number;
  totalRegistered: number;
  totalActualAttendance: number;
  totalTrainingHours: number;
  totalTrainingSessions: number;
  avgEvaluation: number;
  avgNPS: number | null;
}

export interface FilterState {
  month: string[];
  region: string[];
  plan: string[];
  trainingFormat: string[];
  trainingMethod: string[];
  instructor: string[];
}

export interface ChartDataItem {
  name: string;
  value: number;
  count?: number;
}

export interface AIReportState {
  content: string;
  isLoading: boolean;
  error: string | null;
}

// Column mapping - maps Vietnamese column names to internal keys
export const COLUMN_MAP = {
  stt: 'Stt',
  fromDate: 'Từ ngày',
  toDate: 'Đến ngày',
  time: 'Thời gian',
  employeeCode: 'Mã NV',
  instructor: 'Giảng viên',
  department: 'Đơn vị (Khối/TT/Phòng/Ban)',
  instructorType: 'GV Nội bộ/Thuê ngoài',
  registeredCount: 'Số lượng đăng ký tham gia',
  courseName: 'Khóa đào tạo',
  trainingDuration: 'Thời lượng đào tạo (ngày)',
  cancelled: 'Khóa bị hủy/hoãn',
  programCategory: 'Phân loại chương trình đào tạo',
  trainingFormat: 'Hình thức đào tạo',
  trainingMethod: 'Phương thức đào tạo',
  actualAttendance: 'Tổng số lượng tham dự thực tế (lượt người)',
  participantType: 'Phân loại đối tượng tham gia',
  region: 'Khu vực',
  location: 'Địa điểm',
  evaluation: 'HV Đánh giá tổng thể lớp học',
  plan: 'Kế hoạch',
  trainingTarget: 'Đối tượng đào tạo',
  trainingHours: 'Số giờ đào tạo',
  trainingSessions: 'Số lượt đào tạo',
  programType: 'Loại Chương trình',
  notes: 'Ghi chú',
  preTraining: 'PT trước ĐT',
  duringTraining: 'PT Trong ĐT',
  postTraining: 'PT sau đào tạo',
  techSupport: 'Hỗ trợ kỹ thuật',
  month: 'Tháng',
} as const;

export type ColumnKey = keyof typeof COLUMN_MAP;
