@echo off
rem Tao lai file am thanh tieng Viet cho Hanh trinh Amway (can Internet, can Python va goi edge-tts).
rem Chay sau khi sua noi dung trong public\kdt-amway-cau-chuyen.js.
cd /d "%~dp0"
node tools\xuat-van-ban.mjs
if errorlevel 1 goto loi
set PYTHONUTF8=1
python tools\tao-giong.py
if errorlevel 1 goto loi
echo.
echo Xong. Mo lai khu-do-thi.html de nghe.
pause
exit /b 0
:loi
echo.
echo CO LOI - xem thong bao o tren. Neu thieu edge-tts: python -m pip install edge-tts
pause
exit /b 1
