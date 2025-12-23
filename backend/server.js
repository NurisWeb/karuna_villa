const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Sicherheits-Middleware
app.use(helmet());

// CORS-Konfiguration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'https://book-karuna-villas.com',
  credentials: true,
  optionsSuccessStatus: 200
}));

// Body Parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate Limiting
const emailLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 Minuten
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 5, // max 5 E-Mails pro IP in 15 Min
  message: {
    error: 'Zu viele E-Mail-Anfragen von dieser IP. Bitte versuchen Sie es später erneut.',
    retryAfter: '15 Minuten'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// SMTP Transporter erstellen
const createTransporter = () => {
  const config = {
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true', // true für Port 465, false für andere Ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    },
    tls: {
      rejectUnauthorized: false // Für Entwicklung - in Produktion sollte dies true sein
    }
  };

  console.log('SMTP Konfiguration:', {
    host: config.host,
    port: config.port,
    secure: config.secure,
    user: config.auth.user ? config.auth.user.substring(0, 3) + '***' : 'nicht gesetzt'
  });

  return nodemailer.createTransport(config);
};

// Input-Validierungsregeln
const validateContactForm = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name muss zwischen 2 und 100 Zeichen lang sein')
    .matches(/^[a-zA-ZäöüÄÖÜß\s.-]+$/)
    .withMessage('Name enthält ungültige Zeichen'),
  
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Bitte geben Sie eine gültige E-Mail-Adresse ein'),
  
  body('subject')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Betreff muss zwischen 5 und 200 Zeichen lang sein'),
  
  body('message')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Nachricht muss zwischen 10 und 2000 Zeichen lang sein')
];

// Funktion zum Senden der E-Mail
const sendEmail = async (contactData) => {
  const transporter = createTransporter();

  // Transporter-Verbindung testen
  try {
    await transporter.verify();
    console.log('SMTP-Verbindung erfolgreich verifiziert');
  } catch (error) {
    console.error('SMTP-Verbindung fehlgeschlagen:', error);
    throw new Error('E-Mail-Server nicht erreichbar');
  }

  // E-Mail-Optionen
  const mailOptions = {
    from: {
      name: process.env.FROM_NAME || 'Karuna Villas Contact Form',
      address: process.env.FROM_EMAIL
    },
    to: process.env.TO_EMAIL,
    subject: `Neue Kontaktanfrage: ${contactData.subject}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
        <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #ea580c; margin: 0; font-size: 24px;">Neue Kontaktanfrage</h1>
            <div style="width: 50px; height: 3px; background-color: #ea580c; margin: 10px auto;"></div>
          </div>
          
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h3 style="color: #333; margin-top: 0; border-bottom: 2px solid #ea580c; padding-bottom: 10px;">Kontaktdaten</h3>
            <p style="margin: 10px 0;"><strong>Name:</strong> ${contactData.name}</p>
            <p style="margin: 10px 0;"><strong>E-Mail:</strong> ${contactData.email}</p>
            <p style="margin: 10px 0;"><strong>Betreff:</strong> ${contactData.subject}</p>
          </div>
          
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px;">
            <h3 style="color: #333; margin-top: 0; border-bottom: 2px solid #ea580c; padding-bottom: 10px;">Nachricht</h3>
            <p style="line-height: 1.6; color: #555; white-space: pre-wrap;">${contactData.message}</p>
          </div>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; text-align: center; color: #888; font-size: 12px;">
            <p>Diese E-Mail wurde über das Kontaktformular von Karuna Villas gesendet.</p>
            <p>Zeitstempel: ${new Date().toLocaleString('de-DE', { 
              timeZone: 'Europe/Berlin',
              year: 'numeric',
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit'
            })}</p>
          </div>
        </div>
      </div>
    `,
    text: `
Neue Kontaktanfrage von der Karuna Villas Website

Name: ${contactData.name}
E-Mail: ${contactData.email}
Betreff: ${contactData.subject}

Nachricht:
${contactData.message}

Gesendet am: ${new Date().toLocaleString('de-DE')}
    `,
    replyTo: contactData.email
  };

  // E-Mail senden
  const info = await transporter.sendMail(mailOptions);
  console.log('E-Mail erfolgreich gesendet:', info.messageId);
  
  return info;
};

// API-Route für E-Mail-Versand
app.post('/api/send-email', emailLimiter, validateContactForm, async (req, res) => {
  try {
    // Validierungsfehler prüfen
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validierungsfehler',
        errors: errors.array()
      });
    }

    const { name, email, subject, message } = req.body;

    // Zusätzliche Sicherheitsprüfungen
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.error('SMTP-Konfiguration unvollständig');
      return res.status(500).json({
        success: false,
        message: 'Server-Konfigurationsfehler'
      });
    }

    // E-Mail senden
    await sendEmail({ name, email, subject, message });

    res.status(200).json({
      success: true,
      message: 'E-Mail erfolgreich gesendet'
    });

  } catch (error) {
    console.error('Fehler beim E-Mail-Versand:', error);
    
    res.status(500).json({
      success: false,
      message: 'Fehler beim Senden der E-Mail. Bitte versuchen Sie es später erneut.'
    });
  }
});

// Health-Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'Karuna Villas Email Service'
  });
});

// Root-Route
app.get('/', (req, res) => {
  res.json({
    message: 'Karuna Villas Backend Server läuft',
    version: '1.0.0',
    endpoints: [
      'POST /api/send-email - E-Mail senden',
      'GET /api/health - Server-Status'
    ]
  });
});

// 404 Handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint nicht gefunden'
  });
});

// Error Handler
app.use((err, req, res, next) => {
  console.error('Unbehandelter Fehler:', err);
  res.status(500).json({
    success: false,
    message: 'Interner Serverfehler'
  });
});

// Server starten
app.listen(PORT, () => {
  console.log(`🚀 Server läuft auf Port ${PORT}`);
  console.log(`📧 E-Mail-Service bereit`);
  console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL || 'https://book-karuna-villas.com'}`);
  console.log(`📊 Health-Check: http://localhost:${PORT}/api/health`);
});

module.exports = app;
