/**
 * Configuración Centralizada - Proyecto CV Profesional
 * Aquí se centralizan todas las configuraciones del sistema
 */

module.exports = {
  // ─── OLLAMA CONFIGURATION ───
  ollama: {
    host: process.env.OLLAMA_HOST || '127.0.0.1',
    port: process.env.OLLAMA_PORT || 11434,
    model: process.env.OLLAMA_MODEL || 'tinyllama:latest',
    timeout: 60000, // 60 segundos
  },

  // ─── SERVER CONFIGURATION ───
  server: {
    port: process.env.PORT || 3001,
    host: process.env.HOST || 'localhost',
  },

  // ─── CV TEMPLATES ───
  templates: {
    default: 'modern-two-column',
    available: ['modern-two-column', 'classic', 'creative'],
  },

  // ─── VALIDATION RULES ───
  validation: {
    name: {
      min: 2,
      max: 50,
    },
    email: {
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    phone: {
      min: 8,
      max: 20,
    },
    description: {
      min: 10,
      max: 1000,
    },
  },

  // ─── AI REFINEMENT ───
  refinement: {
    enabled: true,
    languages: ['es', 'en'],
    sections: ['summary', 'experience', 'education', 'skills'],
    timeout: 30000,
  },

  // ─── FILE UPLOAD ───
  upload: {
    maxPhotoSize: 5 * 1024 * 1024, // 5MB
    allowedFormats: ['image/jpeg', 'image/png', 'image/webp'],
  },

  // ─── LOGGING ───
  logging: {
    level: process.env.LOG_LEVEL || 'info', // info, warn, error, debug
    format: '[CV]', // Prefijo de logs
  },
};
