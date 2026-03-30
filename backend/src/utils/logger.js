const fs = require('fs');
const path = require('path');

class Logger {
  constructor() {
    this.logsDir = path.join(__dirname, '../../logs');
    
    // Crear directorio de logs si no existe
    if (!fs.existsSync(this.logsDir)) {
      fs.mkdirSync(this.logsDir, { recursive: true });
    }
  }

  /**
   * Escribe un log con timestamp
   * @param {string} level - ERROR, WARN, INFO, DEBUG
   * @param {string} message - Mensaje a registrar
   * @param {Object} data - Datos adicionales (opcional)
   */
  log(level, message, data = null) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      message,
      ...(data && { data }),
    };

    // Imprimir en consola según el nivel
    const color = {
      ERROR: '\x1b[31m',  // Rojo
      WARN: '\x1b[33m',   // Amarillo
      INFO: '\x1b[32m',   // Verde
      DEBUG: '\x1b[36m',  // Cian
    };

    const resetColor = '\x1b[0m';
    console.log(
      `${color[level] || ''}[${timestamp}] ${level}: ${message}${resetColor}`,
      data ? JSON.stringify(data, null, 2) : ''
    );

    // Guardar en archivo
    this.writeToFile(logEntry);
  }

  error(message, data) {
    this.log('ERROR', message, data);
  }

  warn(message, data) {
    this.log('WARN', message, data);
  }

  info(message, data) {
    this.log('INFO', message, data);
  }

  debug(message, data) {
    this.log('DEBUG', message, data);
  }

  /**
   * Escribe el log en archivo
   */
  writeToFile(logEntry) {
    try {
      const date = new Date().toISOString().split('T')[0];
      const logFile = path.join(this.logsDir, `${date}.log`);
      
      fs.appendFileSync(logFile, JSON.stringify(logEntry) + '\n');
    } catch (error) {
      console.error('Error escribiendo log:', error.message);
    }
  }
}

module.exports = new Logger();
