@echo off
cd /d "%~dp0"

net session >nul 2>&1
if %errorLevel% neq 0 (
  echo ERRO: Execute como Administrador
  pause
  exit /b 1
)

set "INSTALL_DIR=%APPDATA%\discord-compress"

echo Desinstalando discord-compress...

reg delete "HKEY_CLASSES_ROOT\SystemFileAssociations\video\shell\ComprimirDiscord" /f 2>nul
reg delete "HKEY_CLASSES_ROOT\SystemFileAssociations\.mp4\shell\ComprimirDiscord"  /f 2>nul
echo Entradas do registro removidas.

if exist "%INSTALL_DIR%" (
  rmdir /S /Q "%INSTALL_DIR%"
  echo Pasta de instalacao removida: %INSTALL_DIR%
)

echo.
echo Desinstalacao concluida!
pause
