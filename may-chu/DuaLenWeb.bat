@echo off
rem Đưa bản mới của Tòa nhà tri thức lên web (https://toa-nha-tri-thuc.euroviaalu.workers.dev).
rem Chạy kiểm tra trước; chỉ khi đạt hết mới đưa lên. Xong sẽ kiểm tra lại bản trên web.
cd /d "%~dp0"
call npm test
if errorlevel 1 (
  echo.
  echo KIEM TRA KHONG DAT - dung lai, chua dua len web.
  pause
  exit /b 1
)
echo.
echo Kiem tra dat. Dang dua len web...
call npx wrangler deploy
if errorlevel 1 (
  echo.
  echo DUA LEN WEB BI LOI - xem thong bao o tren.
  pause
  exit /b 1
)
echo.
echo Dang kiem tra ban tren web...
set HOST=toa-nha-tri-thuc.euroviaalu.workers.dev
node test\smoke.mjs
echo.
echo Xong. Mo https://toa-nha-tri-thuc.euroviaalu.workers.dev de thu (Chrome hoac Edge, di lai gan co van, bam nut micro).
pause
