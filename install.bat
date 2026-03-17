@echo off
cd /d "%~dp0"

:: Check for administrator privileges
net session >nul 2>&1
if %errorLevel% neq 0 (
  echo ERRO: Execute como Administrador ^(clique direito no bat ^> Executar como administrador^)
  pause
  exit /b 1
)

set "INSTALL_DIR=%APPDATA%\discord-compress"
set "EXE_PATH=%INSTALL_DIR%\discord-compress.exe"
set "REG_VIDEO=HKEY_CLASSES_ROOT\SystemFileAssociations\video\shell\ComprimirDiscord"
set "REG_MP4=HKEY_CLASSES_ROOT\SystemFileAssociations\.mp4\shell\ComprimirDiscord"

echo Instalando discord-compress...

if not exist "discord-compress.exe" (
  echo ERRO: discord-compress.exe nao encontrado. Execute build.bat primeiro.
  pause
  exit /b 1
)

:: Create install directory and copy exe
if not exist "%INSTALL_DIR%" mkdir "%INSTALL_DIR%"
copy /Y "discord-compress.exe" "%EXE_PATH%"

:: Register for all video files (via PerceivedType)
reg add "%REG_VIDEO%"         /v "MUIVerb" /t REG_SZ /d "Comprimir para Discord" /f
reg add "%REG_VIDEO%\command" /ve /t REG_SZ /d "cmd.exe /c \"\"%EXE_PATH%\" \"%%1\"\"" /f

:: Register specifically for .mp4
reg add "%REG_MP4%"           /v "MUIVerb" /t REG_SZ /d "Comprimir para Discord" /f
reg add "%REG_MP4%\command"   /ve /t REG_SZ /d "cmd.exe /c \"\"%EXE_PATH%\" \"%%1\"\"" /f

echo.
echo Instalacao concluida! Reiniciando Explorer...
taskkill /f /im explorer.exe >nul 2>&1
start explorer.exe
echo Explorer reiniciado. Clique com o botao direito em qualquer .mp4.
pause
