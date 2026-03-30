const userSyncService = require('../services/userSyncService');
const dotenv = require('dotenv');

dotenv.config();

/**
 * Job que sincroniza usuarios automáticamente en intervalos regulares
 * Se ejecuta cada X horas según SYNC_INTERVAL_HOURS en .env
 */
class SyncJob {
  constructor() {
    this.intervalId = null;
    this.isRunning = false;
    this.syncIntervalHours = parseInt(process.env.SYNC_INTERVAL_HOURS) || 24;
  }

  /**
   * Inicia el job de sincronización
   */
  start() {
    if (this.intervalId) {
      console.log('⚠️ El job de sincronización ya está activo');
      return;
    }

    const intervalMs = this.syncIntervalHours * 60 * 60 * 1000;
    
    console.log(`\n🔄 Job de sincronización iniciado`);
    console.log(`   Intervalo: cada ${this.syncIntervalHours} hora(s)\n`);

    // Ejecutar sincronización inicial
    this.executeSyncWithErrorHandling();

    // Establecer intervalo
    this.intervalId = setInterval(() => {
      this.executeSyncWithErrorHandling();
    }, intervalMs);
  }

  /**
   * Ejecuta la sincronización con manejo de errores
   */
  async executeSyncWithErrorHandling() {
    if (this.isRunning) {
      console.log('⏳ Sincronización anterior en progreso, saltando iteración...');
      return;
    }

    this.isRunning = true;

    try {
      console.log(`\n[${new Date().toLocaleString()}] 🔄 Ejecutando sincronización automática...`);
      
      const result = await userSyncService.syncAllUsers();
      
      console.log(`✅ Sincronización completada exitosamente`);
      console.log(`   Usuarios creados: ${result.summary.created}`);
      console.log(`   Usuarios actualizados: ${result.summary.updated}`);
      console.log(`   Errores: ${result.summary.errors}\n`);
    } catch (error) {
      console.error(`❌ Error en sincronización automática: ${error.message}\n`);
    } finally {
      this.isRunning = false;
    }
  }

  /**
   * Detiene el job de sincronización
   */
  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log('🛑 Job de sincronización detenido');
    }
  }

  /**
   * Obtiene el estado del job
   */
  getStatus() {
    return {
      isActive: this.intervalId !== null,
      isRunning: this.isRunning,
      intervalHours: this.syncIntervalHours,
    };
  }
}

module.exports = new SyncJob();
