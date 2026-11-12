@echo off
rem Đặt mã giáo viên. Ai mở web bằng link có ?gv=MÃ này sẽ được khung tên vàng, huy hiệu và vòng vàng của thầy cô.
rem Mã chỉ lưu ở Cloudflare. Chọn một mã dài, khó đoán (ví dụ 12 ký tự trở lên), rồi đưa riêng cho từng thầy cô.
rem Cửa sổ sẽ hỏi: "Enter a secret value" - gõ mã vào (không thấy chữ hiện ra là bình thường) rồi bấm Enter.
cd /d "%~dp0"
call npx wrangler secret put MA_GV
echo.
echo Xong. Link cho thay co: https://toa-nha-tri-thuc.euroviaalu.workers.dev/?gv=MA_CUA_BAN
pause
