@echo off
rem Dat khoa quan tri de xem danh sach nguoi vang hoc (trang vang.html).
rem Khoa la mot chuoi DAI tu chon (it nhat 16 ky tu), vi du 3 tu bat ky + so. Cua so hoi "Enter a secret value": dan/go khoa vao (khong thay chu hien la binh thuong) roi Enter.
rem Nho khoa nay: ban se go no vao trang vang.html. Khong dua cho ai khac.
cd /d "%~dp0"
call npx wrangler secret put QUAN_TRI_KEY
echo.
echo Xong. Chay DuaLenWeb.bat de cap nhat web, roi mo trang /vang.html
pause
