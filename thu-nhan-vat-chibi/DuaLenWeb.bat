@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist ban-web mkdir ban-web
copy /y ..\may-chu\public\three.min.js ban-web\three.min.js >nul
powershell -NoProfile -Command "(Get-Content -Raw -Encoding UTF8 index.html) -replace '\.\./may-chu/public/three\.min\.js','three.min.js' -replace '<meta charset=\"utf-8\">','<meta charset=\"utf-8\"><meta name=\"robots\" content=\"noindex\">' | Set-Content -Encoding UTF8 ban-web\index.html"
cd ..\may-chu
call npx wrangler deploy --config ..\thu-nhan-vat-chibi\wrangler.jsonc
pause
