const axios = require('axios');
const dotenv = require('dotenv');

dotenv.config();

class NexudusService {
  constructor() {
    this.baseURL = process.env.NEXUDUS_API_BASE_URL;
    this.username = process.env.NEXUDUS_USERNAME;
    this.password = process.env.NEXUDUS_PASSWORD;
    this.maxRetries = 3;
    this.retryDelay = 2000; // ms
    
    // Crear instancia de axios con autenticación básica
    this.client = axios.create({
      baseURL: this.baseURL,
      auth: {
        username: this.username,
        password: this.password,
      },
      timeout: 10000,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Realiza reintentos automáticos en caso de fallo
   * @param {Function} fn - Función que retorna una promesa
   * @returns {Promise}
   */
  async retryRequest(fn) {
    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        const isLastAttempt = attempt === this.maxRetries;
        const isRetryableError = 
          error.response?.status >= 500 || 
          error.code === 'ECONNREFUSED' ||
          error.code === 'ETIMEDOUT';

        console.log(
          `Intento ${attempt}/${this.maxRetries} - Error: ${error.message}`
        );

        if (isLastAttempt || !isRetryableError) {
          throw error;
        }

        // Esperar antes de reintentar
        await new Promise(resolve => setTimeout(resolve, this.retryDelay * attempt));
      }
    }
  }

  /**
   * Obtiene todos los usuarios del sistema desde Nexudus
   * Maneja múltiples formatos de respuesta
   * @returns {Promise<Array>}
   */
  async getAllUsers() {
    try {
      console.log('Iniciando descarga de usuarios desde Nexudus API 1...');
      
      const response = await this.retryRequest(() =>
        this.client.get('/sys/users')
      );

      // Intentar extraer array de diferentes estructuras de respuesta
      let users = this.extractArrayFromResponse(response.data, 'usuarios');

      if (!users || users.length === 0) {
        console.warn('⚠️ No se encontraron usuarios en la respuesta');
        return [];
      }

      console.log(`✓ Descargados ${users.length} usuarios`);
      return users;
    } catch (error) {
      console.error('Error obteniendo usuarios:', error.message);
      console.error('Stack:', error.stack);
      throw new Error(`Error al obtener usuarios de Nexudus: ${error.message}`);
    }
  }

  /**
   * Obtiene los coworkers (usuarios con licencia de cliente)
   * Maneja múltiples formatos de respuesta
   * @returns {Promise<Array>}
   */
  async getAllCoworkers() {
    try {
      console.log('Iniciando descarga de coworkers desde Nexudus API 2...');
      
      const response = await this.retryRequest(() =>
        this.client.get('/spaces/coworkers')
      );

      // Intentar extraer array de diferentes estructuras de respuesta
      let coworkers = this.extractArrayFromResponse(response.data, 'coworkers');

      if (!coworkers || coworkers.length === 0) {
        console.warn('⚠️ No se encontraron coworkers en la respuesta');
        return [];
      }

      console.log(`✓ Descargados ${coworkers.length} coworkers`);
      return coworkers;
    } catch (error) {
      console.error('Error obteniendo coworkers:', error.message);
      console.error('Stack:', error.stack);
      throw new Error(`Error al obtener coworkers de Nexudus: ${error.message}`);
    }
  }

  /**
   * Extrae array de datos de diferentes estructuras de respuesta
   * Maneja respuestas API con data en distintas propiedades
   * @param {*} data - Datos de respuesta
   * @param {string} type - Tipo de datos (para logging)
   * @returns {Array}
   */
  extractArrayFromResponse(data, type = 'datos') {
    // Si ya es un array, retornarlo
    if (Array.isArray(data)) {
      console.log(`✓ Respuesta es un array directo con ${data.length} elemento(s)`);
      return data;
    }

    // Si es un objeto, intentar extraer array de propiedades comunes
    if (typeof data === 'object' && data !== null) {
      console.log(`ℹ️ Respuesta es un objeto. Propiedades encontradas:`, Object.keys(data));
      
      // Intenta propiedades comunes en APIs REST
      const possibleKeys = [
        'data',
        'results',
        'records',
        'items',
        'users',
        'coworkers',
        'value',
        'content'
      ];

      for (const key of possibleKeys) {
        if (Array.isArray(data[key])) {
          console.log(`✓ Encontrados ${type} en propiedad '${key}' (${data[key].length} elementos)`);
          return data[key];
        }
      }

      // Si no encontró en propiedades comunes pero hay datos, intenta primera propiedad
      for (const key of Object.keys(data)) {
        if (Array.isArray(data[key])) {
          console.log(`✓ Encontrados ${type} en propiedad dinámica '${key}'`);
          return data[key];
        }
      }

      // Si aún no encontró nada pero objeto es iterable, devolverlo como array
      if (data && Object.keys(data).length > 0) {
        console.log(`⚠️ Retornando objeto como array (límite de fallback)`);
        return Array.isArray(data) ? data : [];
      }

      // No hay datos
      console.warn(`⚠️ Respuesta vacía o sin estructura de array`);
      return [];
    }

    // Si es null o undefined
    console.warn(`⚠️ Respuesta es ${typeof data}`);
    return [];
  }

  /**
   * Valida la conexión a las APIs Nexudus
   * @returns {Promise<Boolean>}
   */
  async validateConnection() {
    try {
      console.log('Validando conexión a Nexudus...');
      
      const response = await this.retryRequest(() =>
        this.client.get('/sys/users?limit=1')
      );
      
      // Solo validar que recibimos una respuesta exitosa
      if (response.status === 200) {
        console.log('✓ Conexión a Nexudus validada exitosamente');
        return true;
      }
    } catch (error) {
      console.error('✗ Error validando conexión:', error.message);
      return false;
    }
  }
}

module.exports = new NexudusService();
