import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
  "id": "382",
  "slug": "agr-qr-traceability-farm-to-table",
  "title": "Thiết lập hệ thống QR truy xuất nguồn gốc nông sản từ trang trại",
  "description": "Hướng dẫn thiết kế cấu trúc dữ liệu, quy trình gắn mã lô, lựa chọn chuẩn GS1/TCVN 12850:2019 và triển khai tem QR truy xuất nguồn gốc điện tử cho nông sản từ khâu gieo trồng đến tay người tiêu dùng.",
  "category": "Nông nghiệp, OCOP, HTX & ESG Xanh",
  "language": "vi",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Chuỗi công đoạn sản xuất",
      "detail": "Các bước từ đầu vào (giống, phân, thuốc) -> canh tác -> thu hoạch -> sơ chế/đóng gói -> vận chuyển -> phân phối."
    },
    {
      "field": "Hệ thống mã định danh",
      "detail": "Mã số doanh nghiệp/GTIN (GS1) nếu đã đăng ký, mã vùng trồng (PUC), mã cơ sở đóng gói (PHC)."
    },
    {
      "field": "Dữ liệu sự kiện (CTE/KDE)",
      "detail": "Thông tin cần hiển thị cho người tiêu dùng và thông tin lưu nội bộ (ngày thu hoạch, lô hàng, kết quả test nhanh/COA)."
    },
    {
      "field": "Phương thức in ấn & dán tem",
      "detail": "Quy cách bao bì, máy in tem nhiệt/in trực tiếp lên thùng carton và phần mềm quản lý truy xuất dự kiến sử dụng."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Phân biệt QR truy xuất nguồn gốc động và QR tĩnh giới thiệu",
      "actions": [
        "Loại bỏ cách làm cũ dùng 1 mã QR cố định trỏ về trang chủ website/Facebook; thiết lập mã QR biến đổi theo từng lô sản xuất (Batch/Lot) hoặc từng đơn vị sản phẩm.",
        "Đảm bảo dữ liệu tối thiểu theo Thông tư 02/2024/TT-BKHCN: tên sản phẩm, hình ảnh, tên đơn vị sản xuất/kinh doanh, địa chỉ, các công đoạn sản xuất/chế biến và thời gian thực hiện."
      ]
    },
    {
      "stepTitle": "Thiết kế cấu trúc mã định danh (GTIN + Lot/Batch) theo TCVN 12850",
      "actions": [
        "Quy ước cấu trúc mã lô thống nhất nội bộ: ví dụ `[Mã vùng trồng]-[Mã sản phẩm]-[Ngày thu hoạch YYMMDD]-[Số thứ tự mẻ]`.",
        "Nếu hướng tới chuỗi bán lẻ hiện đại hoặc xuất khẩu, sử dụng chuẩn GS1 Digital Link để một mã QR vừa quét được tại quầy thu ngân vừa tra cứu web."
      ]
    },
    {
      "stepTitle": "Xác định các Điểm kiểm soát tới hạn (CTE) và Dữ liệu cốt lõi (KDE)",
      "actions": [
        "Thiết lập các sự kiện bắt buộc phải ghi nhận vào phần mềm: Xuất vật tư, Phun thuốc/Bón phân, Thu hoạch (số kg), Đóng gói (số thùng/túi), Xuất kho.",
        "Đính kèm minh chứng số (ảnh chụp, phiếu kiểm nghiệm lô, chứng nhận VietGAP/OCOP) gắn trực tiếp vào từng mã lô."
      ]
    },
    {
      "stepTitle": "Tích hợp phần mềm, in tem chống giả/biến đổi và thử nghiệm quét",
      "actions": [
        "Lựa chọn nền tảng truy xuất nguồn gốc kết nối được với Cổng thông tin truy xuất quốc gia (hoặc hệ thống của Sở KH&CN/Sở NN&PTNT địa phương).",
        "In thử nghiệm tem QR trên chất liệu chống ẩm/chống rách (phù hợp kho lạnh/nông sản ướt), quét kiểm tra tốc độ tải trang và độ chính xác dữ liệu trên cả iOS và Android."
      ]
    },
    {
      "stepTitle": "Vận hành thu hồi giả lập (Mock Recall) và quản lý kích hoạt tem",
      "actions": [
        "Thiết lập quy trình kích hoạt tem theo lô trước khi xe hàng rời kho để tránh tình trạng quét mã báo chưa có dữ liệu.",
        "Chạy bài kiểm tra truy xuất ngược giả lập: chọn ngẫu nhiên 1 mã QR trên kệ hàng, truy ngược trong vòng dưới 2 giờ phải ra được đúng hộ trồng, ngày bón phân/phun thuốc và các khách hàng khác cùng lô."
      ]
    }
  ],
  "rules": [
    "Nguyên tắc 1 bước lùi - 1 bước tiến (One step back - One step forward): Mỗi mắt xích trong chuỗi phải lưu được nguồn nhận hàng (ai giao, lô nào) và nơi giao hàng (giao cho ai, số lượng bao nhiêu).",
    "Cấu trúc dữ liệu theo Thông tư 02/2024/TT-BKHCN: Bắt buộc có 08 nhóm thông tin tối thiểu (tên hàng hóa, hình ảnh, đơn vị sản xuất, địa chỉ, công đoạn sản xuất, thời gian, mã truy xuất, tiêu chuẩn áp dụng).",
    "Mục tiêu diễn tập thu hồi (Mock Recall): Phải xác định được 100% đường đi và nguồn gốc lô hàng nghi ngờ trong thời gian tối đa 2-4 giờ."
  ],
  "pitfalls": [
    "In hàng vạn tem QR có cùng một đường link cố định trỏ về trang giới thiệu chung, khi cơ quan quản lý hoặc siêu thị kiểm tra bị đánh giá là không có hệ thống truy xuất nguồn gốc.",
    "Nông dân và công nhân đóng gói quên nhập dữ liệu thu hoạch/đóng gói lên app khiến người tiêu dùng quét mã thấy trắng thông tin hoặc lỗi 404.",
    "Dùng giấy decal thường dán lên rau củ, trái cây bảo quản lạnh khiến tem bị nhòe mực, rách nát không quét được mã."
  ],
  "checklist": [
    "Sơ đồ quy ước cấu trúc mã lô (Batch/Lot) và luồng dữ liệu CTE/KDE từ trang trại đến bàn ăn",
    "Bảng đối chiếu tuân thủ 08 nhóm thông tin bắt buộc theo Thông tư 02/2024/TT-BKHCN",
    "Quy trình vận hành chuẩn (SOP) kích hoạt tem QR tại nhà đóng gói",
    "Kịch bản diễn tập truy xuất ngược và thu hồi sản phẩm (Mock Recall)"
  ]
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

export function buildDetailedAuditReport(payload: Record<string, unknown>): string {
  const summary = validateSkillInput(payload);
  const lines: string[] = [
    `# Audit Report: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `- Ready: ${summary.ready}`,
    `- Readiness: ${summary.readinessPercent}%`,
    `- Missing: ${summary.missingFields.join(", ") || "None"}`,
    "",
    "## Workflow Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((step, idx) => {
    lines.push(`${idx + 1}. **${step.stepTitle}**`);
    step.actions.forEach((a) => lines.push(`   - ${a}`));
  });
  lines.push("", "## Guardrails");
  SKILL_SPEC.rules.forEach((r) => lines.push(`- ${r}`));
  return lines.join("\n");
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
