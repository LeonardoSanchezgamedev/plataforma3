@echo off
title PLATAFORMA3 - Servidor de Desarrollo
echo ========================================
echo  Iniciando PLATAFORMA3...
echo ========================================
echo.
echo Abriendo el navegador en http://localhost:3000
echo.
cd /d "%~dp0"
npm run dev
pause
