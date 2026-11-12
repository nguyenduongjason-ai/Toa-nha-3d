@echo off
chcp 65001 >nul
rem Soan ban nhap bai hoc tu wiki bang AI tren may (Ollama), KHONG ton token. Ket qua: ..\noi-dung-nhap\tang-<so>\
cd /d "%~dp0"
node tools\soan-bai-nhap.mjs %*
node tools\xem-bai-nhap.mjs mo
echo.
pause
