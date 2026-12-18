#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="382"
SKILL_SLUG="agr-qr-traceability-farm-to-table"
REPO_URL="https://github.com/vbc-official/agr-qr-traceability-farm-to-table.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Chuỗi công đoạn sản xuất" "Các bước từ đầu vào (giống, phân, thuốc) -> canh tác -> thu hoạch -> sơ chế/đóng gói -> vận chuyển -> phân phối."
  printf '  - %s: %s\n' "Hệ thống mã định danh" "Mã số doanh nghiệp/GTIN (GS1) nếu đã đăng ký, mã vùng trồng (PUC), mã cơ sở đóng gói (PHC)."
  printf '  - %s: %s\n' "Dữ liệu sự kiện (CTE/KDE)" "Thông tin cần hiển thị cho người tiêu dùng và thông tin lưu nội bộ (ngày thu hoạch, lô hàng, kết quả test nhanh/COA)."
  printf '  - %s: %s\n' "Phương thức in ấn & dán tem" "Quy cách bao bì, máy in tem nhiệt/in trực tiếp lên thùng carton và phần mềm quản lý truy xuất dự kiến sử dụng."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Sơ đồ quy ước cấu trúc mã lô (Batch/Lot) và luồng dữ liệu CTE/KDE từ trang trại đến bàn ăn"
  printf '%s\n' "2. [ ] Bảng đối chiếu tuân thủ 08 nhóm thông tin bắt buộc theo Thông tư 02/2024/TT-BKHCN"
  printf '%s\n' "3. [ ] Quy trình vận hành chuẩn (SOP) kích hoạt tem QR tại nhà đóng gói"
  printf '%s\n' "4. [ ] Kịch bản diễn tập truy xuất ngược và thu hồi sản phẩm (Mock Recall)"
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
