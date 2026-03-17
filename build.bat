@echo off
cd /d "%~dp0"
echo Copiando node.exe...
copy "%PROGRAMFILES%\nodejs\node.exe" node.exe

echo Instalando dependencias...
call npm install

echo Empacotando com caxa...
call npx caxa --input . --output discord-compress.exe -- "{{caxa}}/node.exe" "{{caxa}}/src/index.js"

echo Limpando node.exe temporario...
del node.exe

echo.
echo Build concluido: discord-compress.exe
pause