@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
    py -3 launcher.py
    if errorlevel 1 pause
    exit /b
)
where python >nul 2>nul
if %errorlevel%==0 (
    python launcher.py
    if errorlevel 1 pause
    exit /b
)
echo Python 3.10 or newer is needed by this portable edition.
echo Use the installable web edition instead, or install Python from python.org.
pause
