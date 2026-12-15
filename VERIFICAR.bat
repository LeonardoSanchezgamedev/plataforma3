@echo off
title PLATAFORMA3 - Verificación de Despliegue Local
echo ========================================================================
echo  PLATAFORMA3 - Servidor de Desarrollo
echo ========================================================================
echo.
echo PASO 1: Verificando dependencias...
npm list --depth=0 2>nul | findstr /c:"next" >nul
if %errorlevel% neq 0 (
    echo [!] Next.js no encontrado. Ejecutando npm install...
    npm install
    if %errorlevel% neq 0 (
        echo [!] Error al instalar dependencias
        pause
        exit /b 1
    )
)
echo [OK] Dependencias verificadas
echo.
echo PASO 2: Iniciando servidor de desarrollo...
echo.
echo ========================================================================
echo  EL SERVIDOR ESTARA LISTO EN: http://localhost:3000
echo ========================================================================
echo.
echo Abre tu navegador y ve a: http://localhost:3000
echo.
echo Para detener el servidor: presiona Ctrl+C en esta ventana
echo ========================================================================
echo.
npm run dev
pause
