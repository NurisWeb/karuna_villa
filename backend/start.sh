#!/bin/bash

echo "🚀 Karuna Villas Backend wird gestartet..."
echo ""

# Prüfen ob node installiert ist
if ! command -v node &> /dev/null; then
    echo "❌ Node.js ist nicht installiert!"
    echo "Bitte installiere Node.js von https://nodejs.org/"
    exit 1
fi

# Prüfen ob node_modules existiert
if [ ! -d "node_modules" ]; then
    echo "📦 Dependencies werden installiert..."
    npm install
    echo ""
fi

# Prüfen ob .env existiert
if [ ! -f ".env" ]; then
    echo "⚠️  .env Datei nicht gefunden!"
    echo "Bitte kopiere env-example.txt zu .env und konfiguriere deine SMTP-Einstellungen."
    echo ""
    exit 1
fi

echo "🌐 Server startet auf Port 3001..."
echo "📧 E-Mail-Service wird initialisiert..."
echo ""
echo "Drücke Ctrl+C zum Beenden"
echo ""

npm start
