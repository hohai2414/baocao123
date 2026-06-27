import type { KPIData, ChartDataItem } from '../types';

interface DashboardSummary {
  kpis: KPIData;
  coursesByMonth: ChartDataItem[];
  coursesByPlan: ChartDataItem[];
  coursesByFormat: ChartDataItem[];
  coursesByMethod: ChartDataItem[];
  attendanceByRegion: ChartDataItem[];
  topCourses: ChartDataItem[];
  evalByInstructor: ChartDataItem[];
}

export async function generateAIReport(
  apiKey: string,
  summary: DashboardSummary
): Promise<string> {
  const prompt = `Bạn là chuyên gia phân tích dữ liệu đào tạo doanh nghiệp. Hãy phân tích dữ liệu dashboard sau và viết báo cáo bằng tiếng Việt.

DỮ LIỆU TỔNG HỢP:

1. CÁC CHỈ SỐ KPI:
- Tổng số khóa đào tạo: ${summary.kpis.totalCourses}
- Tổng số lượng đăng ký tham gia: ${summary.kpis.totalRegistered}
- Tổng số lượng tham dự thực tế: ${summary.kpis.totalActualAttendance}
- Tổng số giờ đào tạo: ${summary.kpis.totalTrainingHours}
- Tổng số lượt đào tạo: ${summary.kpis.totalTrainingSessions}
- Điểm đánh giá đào tạo trung bình: ${summary.kpis.avgEvaluation.toFixed(2)}
${summary.kpis.avgNPS !== null ? `- NPS trung bình: ${summary.kpis.avgNPS.toFixed(2)}` : ''}

2. SỐ KHÓA THEO THÁNG:
${summary.coursesByMonth.map(d => `- Tháng ${d.name}: ${d.value} khóa`).join('\n')}

3. SỐ KHÓA THEO KẾ HOẠCH:
${summary.coursesByPlan.map(d => `- ${d.name}: ${d.value} khóa`).join('\n')}

4. SỐ KHÓA THEO HÌNH THỨC ĐÀO TẠO:
${summary.coursesByFormat.map(d => `- ${d.name}: ${d.value} khóa`).join('\n')}

5. SỐ KHÓA THEO PHƯƠNG THỨC ĐÀO TẠO:
${summary.coursesByMethod.map(d => `- ${d.name}: ${d.value} khóa`).join('\n')}

6. TỔNG THAM DỰ THỰC TẾ THEO KHU VỰC:
${summary.attendanceByRegion.map(d => `- ${d.name}: ${d.value} lượt`).join('\n')}

7. TOP 10 KHÓA ĐÀO TẠO THEO SỐ LƯỢNG THAM DỰ:
${summary.topCourses.slice(0, 10).map((d, i) => `${i + 1}. ${d.name}: ${d.value} lượt`).join('\n')}

8. ĐIỂM ĐÁNH GIÁ TRUNG BÌNH THEO GIẢNG VIÊN:
${summary.evalByInstructor.slice(0, 15).map(d => `- ${d.name}: ${d.value}`).join('\n')}

Hãy viết báo cáo gồm 5 phần:
1. **TÓM TẮT ĐIỀU HÀNH**: Tổng quan ngắn gọn về hoạt động đào tạo
2. **CÁC CHỈ SỐ NỔI BẬT**: Phân tích các KPI quan trọng
3. **NHẬN XÉT XU HƯỚNG**: Phân tích xu hướng theo thời gian, khu vực, hình thức
4. **CÁC ĐIỂM BẤT THƯỜNG**: Nhận diện các điểm đáng lưu ý, bất thường
5. **KHUYẾN NGHỊ HÀNH ĐỘNG**: Đề xuất cải thiện cụ thể

Viết chuyên nghiệp, có số liệu cụ thể, dùng Markdown formatting.`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 4096,
        },
      }),
    }
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(
      errorData?.error?.message || `Gemini API error: ${response.status} ${response.statusText}`
    );
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Không nhận được phản hồi từ Gemini API');
  }

  return text;
}
