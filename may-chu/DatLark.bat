@echo off
rem Nối Tòa nhà tri thức với nhóm Lark (báo khi có người vào phòng trống, khi cố vấn AI hết hạn mức).
rem Cách lấy địa chỉ: trong nhóm Lark > Cài đặt > Bot > Thêm bot > Custom Bot > sao chép Webhook URL.
rem Cửa sổ hỏi "Enter a secret value": dán địa chỉ vào (không thấy chữ hiện là bình thường) rồi Enter.
cd /d "%~dp0"
call npx wrangler secret put LARK_WEBHOOK_URL
echo.
echo Neu bot bat "Signature verification" thi chay them: npx wrangler secret put LARK_WEBHOOK_SECRET
echo Xong. Chay DuaLenWeb.bat de cap nhat web.
pause
