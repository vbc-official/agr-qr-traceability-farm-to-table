<#
.SYNOPSIS
PowerShell runner for standalone skill repository agr-qr-traceability-farm-to-table.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/agr-qr-traceability-farm-to-table'
)

$ErrorActionPreference = 'Stop'
$SkillId = '382'
$SkillSlug = 'agr-qr-traceability-farm-to-table'
$RepoUrl = 'https://github.com/vbc-official/agr-qr-traceability-farm-to-table.git'

$RequiredInputs = @(
    @{ Field = 'Chuỗi công đoạn sản xuất'; Detail = 'Các bước từ đầu vào (giống, phân, thuốc) -> canh tác -> thu hoạch -> sơ chế/đóng gói -> vận chuyển -> phân phối.' },
    @{ Field = 'Hệ thống mã định danh'; Detail = 'Mã số doanh nghiệp/GTIN (GS1) nếu đã đăng ký, mã vùng trồng (PUC), mã cơ sở đóng gói (PHC).' },
    @{ Field = 'Dữ liệu sự kiện (CTE/KDE)'; Detail = 'Thông tin cần hiển thị cho người tiêu dùng và thông tin lưu nội bộ (ngày thu hoạch, lô hàng, kết quả test nhanh/COA).' },
    @{ Field = 'Phương thức in ấn & dán tem'; Detail = 'Quy cách bao bì, máy in tem nhiệt/in trực tiếp lên thùng carton và phần mềm quản lý truy xuất dự kiến sử dụng.' }
)
$Checklist = @(
    'Sơ đồ quy ước cấu trúc mã lô (Batch/Lot) và luồng dữ liệu CTE/KDE từ trang trại đến bàn ăn',
    'Bảng đối chiếu tuân thủ 08 nhóm thông tin bắt buộc theo Thông tư 02/2024/TT-BKHCN',
    'Quy trình vận hành chuẩn (SOP) kích hoạt tem QR tại nhà đóng gói',
    'Kịch bản diễn tập truy xuất ngược và thu hồi sản phẩm (Mock Recall)'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Thiết lập hệ thống QR truy xuất nguồn gốc nông sản từ trang trại'
            Category = 'Nông nghiệp, OCOP, HTX & ESG Xanh'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
