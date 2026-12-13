@echo off
cd /d "%~dp0"
if not exist ".env" (
  echo [Graspvox] Missing backend\.env! Copy .env.example to .env and fill in your Neon DB + Gemini key first.
  pause
  exit /b 1
)
copy /y target\graspvox-backend-2.0.0.jar "%TEMP%\graspvox-runtime.jar" >nul
"C:\Program Files\Java\jdk-21.0.11\bin\java.exe" -jar "%TEMP%\graspvox-runtime.jar"
if errorlevel 1 pause
