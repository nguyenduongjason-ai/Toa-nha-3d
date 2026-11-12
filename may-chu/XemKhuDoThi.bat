@echo off
chcp 65001 >nul
rem Xem khu do thi 3D tren may nay va tren dien thoai cung Wi-Fi. Dong cua so nay de dung.
cd /d "%~dp0"
start "" http://localhost:8090/khu-do-thi.html
node serve-khu-do-thi.mjs 8090
pause
