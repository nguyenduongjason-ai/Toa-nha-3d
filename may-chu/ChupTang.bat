@echo off
chcp 65001 >nul
rem Chup anh cac tang de tu xem, KHONG ton token. Anh luu o ..\tu-lieu\chup\<ngay>\
cd /d "%~dp0"
node tools\chup-tang.mjs %*
echo.
pause
