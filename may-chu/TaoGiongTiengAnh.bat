@echo off
rem Tao lai giong doc cho Lop tieng Anh cho be (can Internet, Python va goi edge-tts).
rem Chay sau khi sua noi dung trong public\tieng-anh\bai.json.
cd /d "%~dp0"
set PYTHONUTF8=1
python tools\tao-giong-tieng-anh.py
if errorlevel 1 goto loi
echo.
echo Xong. Tai lai trang tieng-anh.html de nghe.
pause
exit /b 0
:loi
echo.
echo CO LOI - neu thieu edge-tts: python -m pip install edge-tts
pause
exit /b 1
