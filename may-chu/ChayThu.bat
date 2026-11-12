@echo off
rem Chạy thử Tòa nhà tri thức trên máy này (cổng 8787). Đóng cửa sổ này để dừng.
cd /d "%~dp0"
if not exist node_modules call npm install
start "" http://localhost:8787/
call npx wrangler dev --local --port 8787
pause
