@echo off
echo 🚀 Karuna Villas Backend wird gestartet...
echo.

REM Prüfen ob node installiert ist
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js ist nicht installiert!
    echo Bitte installiere Node.js von https://nodejs.org/
    pause
    exit /b 1
)

REM Prüfen ob node_modules existiert
if not exist "node_modules" (
    echo 📦 Dependencies werden installiert...
    npm install
    echo.
)

REM Prüfen ob .env existiert
if not exist ".env" (
    echo ⚠️  .env Datei nicht gefunden!
    echo Bitte kopiere env-example.txt zu .env und konfiguriere deine SMTP-Einstellungen.
    echo.
    pause
    exit /b 1
)

echo 🌐 Server startet auf Port 3001...
echo 📧 E-Mail-Service wird initialisiert...
echo.
echo Drücke Ctrl+C zum Beenden
echo.

npm start
