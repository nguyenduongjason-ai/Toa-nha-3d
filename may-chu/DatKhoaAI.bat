@echo off
rem Đặt khóa Claude API cho cố vấn AI (khóa chỉ lưu ở Cloudflare, không nằm trong mã nguồn).
rem Lấy khóa ở https://console.anthropic.com > API keys > Create key, và nạp tiền trả trước ở mục Billing.
rem Cửa sổ sẽ hỏi: "Enter a secret value" - dán khóa vào (không thấy chữ hiện ra là bình thường) rồi bấm Enter.
cd /d "%~dp0"
call npx wrangler secret put ANTHROPIC_API_KEY
echo.
echo Xong. Muon cap nhat web de co van dung AI, chay DuaLenWeb.bat
pause
