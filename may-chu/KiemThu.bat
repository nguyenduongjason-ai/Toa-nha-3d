@echo off
chcp 65001 >nul
rem Kiem thu Toa nha tri thuc ngay tren may, KHONG ton token. Ket qua: ..\kiem-thu\KET-QUA.md
cd /d "%~dp0"
if not exist node_modules call npm install
echo.
echo  KIEM THU TOA NHA TRI THUC (chay tren may, khong ton token)
echo    1 = Nhanh  (khoang 1 phut: test, may chu, ket noi, nhan rieng)
echo    2 = Day du (10 den 20 phut: them cac bai thu trong Chrome)
echo.
choice /c 12 /n /t 15 /d 1 /m "Bam 1 hoac 2 (tu chon 1 sau 15 giay): "
if errorlevel 2 (node tools\kiem-thu.mjs day-du) else (node tools\kiem-thu.mjs nhanh)
echo.
start "" notepad "%~dp0..\kiem-thu\KET-QUA.md"
pause
