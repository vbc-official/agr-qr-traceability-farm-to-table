#!/usr/bin/env python3
"""Python runner and input validator for agr-qr-traceability-farm-to-table."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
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
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
