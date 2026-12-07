@echo off
chcp 65001 >nul
rem Bật gọi thoại giữa 2 điện thoại ở xa nhau (TURN của Cloudflare, miễn phí 1.000 GB/tháng). Khóa chỉ lưu ở Cloudflare.
rem Cách lấy:
rem   1. Vào https://dash.cloudflare.com > Realtime > TURN Server > Create (đặt tên bất kỳ, ví dụ toa-nha).
rem   2. Chép "Turn Token ID" (dùng cho cửa sổ 1) và "API Token" (dùng cho cửa sổ 2).
rem Mỗi lần cửa sổ hỏi "Enter a secret value": dán giá trị (không thấy chữ hiện ra là bình thường) rồi bấm Enter.
cd /d "%~dp0"
echo.
echo [1/2] Dan Turn Token ID:
call npx wrangler secret put CF_TURN_KEY_ID
echo.
echo [2/2] Dan API Token:
call npx wrangler secret put CF_TURN_API_TOKEN
echo.
echo Xong. Chay DuaLenWeb.bat de cap nhat web.
pause
