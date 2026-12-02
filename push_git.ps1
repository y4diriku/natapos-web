param(
    [string]$Message = "chore(web): update dashboard NATA POS"
)

# Bersihkan sisa file backup patch (.bak_*) agar tidak ikut ter-upload
Get-ChildItem -Path . -Recurse -Filter "*.bak_*" -ErrorAction SilentlyContinue | Remove-Item -Force

if (-not (Test-Path ".git")) {
    Write-Host "Folder ini belum diinisialisasi Git. Jalankan 'git init' dan 'git remote add origin <URL_REPO>' terlebih dahulu." -ForegroundColor Yellow
    exit 1
}

$branch = git branch --show-current
if (-not $branch) { $branch = "main" }

Write-Host "=== Status Perubahan ($branch) ===" -ForegroundColor Cyan
git status -s

git add .

$changes = git status --porcelain
if (-not $changes) {
    Write-Host "Tidak ada perubahan baru untuk di-commit. Melakukan push ke origin/$branch..." -ForegroundColor Yellow
} else {
    git commit -m "$Message"
}

Write-Host "=== Mengirim ke origin/$branch ===" -ForegroundColor Cyan
git push -u origin $branch
Write-Host "Selesai! Cek progres deploy otomatis di dashboard Vercel." -ForegroundColor Green
