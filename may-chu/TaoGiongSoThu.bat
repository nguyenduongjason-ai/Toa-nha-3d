@echo off
rem Tao lai giong doc cho So thu cua be (can Internet, Python va goi edge-tts). Chay sau khi sua chu trong public\kdt-so-thu.js.
cd /d "%~dp0"
set PYTHONUTF8=1
python tools	ao-giong-so-thu.py
if errorlevel 1 (echo. & echo CO LOI - neu thieu edge-tts: python -m pip install edge-tts)
pause
