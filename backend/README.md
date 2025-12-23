# Karuna Villas Backend - E-Mail Service

Ein sicherer Node.js/Express Server für das Kontaktformular der Karuna Villas Website.

## 🚀 Features

- ✅ Sicherer E-Mail-Versand mit SMTP
- ✅ Input-Validierung und Sanitization
- ✅ Rate Limiting zum Schutz vor Spam
- ✅ CORS-Konfiguration
- ✅ Sicherheits-Headers mit Helmet
- ✅ Umfassende Fehlerbehandlung
- ✅ Responsive HTML-E-Mail-Templates

## 📋 Voraussetzungen

- Node.js (Version 16 oder höher)
- NPM oder Yarn
- SMTP-Zugangsdaten (z.B. Gmail, Outlook, oder eigener Mail-Server)

## 🛠️ Installation

1. **Dependencies installieren:**
   ```bash
   cd backend
   npm install
   ```

2. **Umgebungsvariablen konfigurieren:**
   ```bash
   # Kopiere die Beispiel-Datei
   cp env-example.txt .env
   ```

3. **SMTP-Konfiguration in .env bearbeiten:**
   ```env
   # Server Konfiguration
   PORT=3001
   NODE_ENV=development

   # SMTP Konfiguration
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=deine-email@gmail.com
   SMTP_PASS=dein-app-passwort

   # E-Mail Konfiguration
   FROM_EMAIL=deine-email@gmail.com
   FROM_NAME=Karuna Villas Contact Form
   TO_EMAIL=karunavillas2025@gmail.com

   # Frontend URL
   FRONTEND_URL=http://localhost:4321
   ```

## 📧 SMTP-Konfiguration

### Gmail verwenden

1. **App-Passwort erstellen:**
   - Gehe zu [Google Account Settings](https://myaccount.google.com/)
   - Sicherheit → 2-Faktor-Authentifizierung aktivieren
   - App-Passwörter → Mail → Passwort generieren
   - Dieses Passwort in `SMTP_PASS` verwenden

2. **Gmail-Einstellungen:**
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURE=false
   ```

### Outlook/Hotmail verwenden

```env
SMTP_HOST=smtp-mail.outlook.com
SMTP_PORT=587
SMTP_SECURE=false
```

### Eigener Mail-Server

```env
SMTP_HOST=mail.deine-domain.de
SMTP_PORT=587
SMTP_SECURE=false
```

## 🚀 Server starten

### Entwicklung
```bash
npm run dev
```

### Produktion
```bash
npm start
```

Der Server läuft dann auf: `http://localhost:3001`

## 📡 API-Endpoints

### POST /api/send-email
Sendet eine E-Mail über das Kontaktformular.

**Request Body:**
```json
{
  "name": "Max Mustermann",
  "email": "max@example.com",
  "subject": "Anfrage zu Villa-Buchung",
  "message": "Hallo, ich interessiere mich für..."
}
```

**Response (Erfolg):**
```json
{
  "success": true,
  "message": "E-Mail erfolgreich gesendet"
}
```

### GET /api/health
Server-Status prüfen.

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "service": "Karuna Villas Email Service"
}
```

## 🔒 Sicherheitsfeatures

- **Rate Limiting:** Max. 5 E-Mails pro IP in 15 Minuten
- **Input-Validierung:** Alle Eingaben werden validiert und sanitized
- **CORS:** Nur erlaubte Origins können API aufrufen
- **Helmet:** Security Headers für zusätzlichen Schutz
- **Error Handling:** Sichere Fehlerbehandlung ohne sensible Daten

## 🛡️ Validierungsregeln

- **Name:** 2-100 Zeichen, nur Buchstaben und Sonderzeichen
- **E-Mail:** Gültige E-Mail-Adresse
- **Betreff:** 5-200 Zeichen
- **Nachricht:** 10-2000 Zeichen

## 🔧 Troubleshooting

### E-Mails kommen nicht an

1. **SMTP-Verbindung prüfen:**
   - Logs in der Konsole überprüfen
   - SMTP-Credentials validieren

2. **Firewall/Port-Probleme:**
   - Port 587 oder 465 freigeben
   - Bei Hosting-Providern SMTP-Ports prüfen

3. **Gmail-spezifische Probleme:**
   - 2-Faktor-Authentifizierung aktiviert?
   - App-Passwort verwendet?
   - "Weniger sichere Apps" deaktiviert?

### Server startet nicht

```bash
# Dependencies neu installieren
rm -rf node_modules
npm install

# Port-Konflikte prüfen
lsof -i :3001
```

## 📝 Logs

Der Server loggt wichtige Ereignisse:
- SMTP-Verbindung
- E-Mail-Versand
- Fehler und Warnings
- Rate-Limit-Verstöße

## 🔄 Frontend-Integration

Das Frontend sendet Anfragen an:
```javascript
fetch('http://localhost:3001/api/send-email', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(contactData)
})
```

## 📞 Support

Bei Problemen:
1. Logs in der Konsole prüfen
2. SMTP-Konfiguration validieren
3. Network/Firewall-Einstellungen überprüfen
