@echo off
chcp 65001 >nul
rem Đặt khóa Azure Speech để cô giáo Lớp tiếng Anh tự gọi tên bé bằng đúng giọng của cô (khóa chỉ lưu ở Cloudflare).
rem Cách lấy khóa (miễn phí, gói F0 = 500.000 ký tự/tháng):
rem   1. Vào https://portal.azure.com , đăng nhập hoặc tạo tài khoản Microsoft Azure.
rem   2. Tìm "Speech services" > Create. Region: Southeast Asia. Pricing tier: Free F0.
rem   3. Tạo xong, mở mục "Keys and Endpoint", chép KEY 1.
rem Cửa sổ sẽ hỏi "Enter a secret value": dán khóa (không thấy chữ hiện ra là bình thường) rồi bấm Enter.
rem Nếu chọn vùng khác Southeast Asia, sửa AZURE_SPEECH_REGION trong wrangler.jsonc cho trùng.
cd /d "%~dp0"
call npx wrangler secret put AZURE_SPEECH_KEY
echo.
echo Xong. Chay DuaLenWeb.bat de cap nhat web.
pause
