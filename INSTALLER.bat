@echo off
chcp 65001 >nul
title Furryfier Installer - Vencord
echo.
echo  =========================================
echo       FURRYFIER INSTALLER - VENCORD
echo  =========================================
echo.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0install-furryfier.ps1"
echo.
pause
