const User = require('../models/User');
const nexudusService = require('./nexudusService');
const sequelize = require('../config/db');

class UserSyncService {
  /**
   * Sincroniza todos los usuarios desde las APIs Nexudus
   * Primero obtiene usuarios del API 1, luego enriquece con datos del API 2
   * @returns {Promise<Object>} Resultado de la sincronización
   */
  async syncAllUsers() {
    const transaction = await sequelize.transaction();
    
    try {
      console.log('\n=== INICIANDO SINCRONIZACIÓN DE USUARIOS ===\n');

      // Paso 1: Obtener usuarios del API 1 (sys/users)
      const nexudusUsers = await nexudusService.getAllUsers();
      
      // Paso 2: Obtener coworkers del API 2 (spaces/coworkers)
      const coworkers = await nexudusService.getAllCoworkers();
      
      // Paso 3: Procesar y mapear datos
      const coworkerMap = this.buildCoworkerMap(coworkers);
      
      // Paso 4: Sincronizar en la base de datos
      const syncResults = await this.syncUsersToDatabase(
        nexudusUsers, 
        coworkerMap, 
        transaction
      );

      // Confirmar transacción
      await transaction.commit();

      console.log('\n=== SINCRONIZACIÓN COMPLETADA ===\n');
      return {
        success: true,
        timestamp: new Date(),
        summary: syncResults,
      };
    } catch (error) {
      await transaction.rollback();
      console.error('Error en sincronización:', error.message);
      throw new Error(`Sincronización fallida: ${error.message}`);
    }
  }

  /**
   * Construye un mapa de coworkers usando EMAIL como clave
   * Mapeo más robusto que por ID
   * @param {Array} coworkers - Array de coworkers del API 2
   * @returns {Map} Mapa con email como clave y coworker completo como valor
   */
  buildCoworkerMap(coworkers) {
    const map = new Map();
    
    coworkers.forEach(coworker => {
      // El coworker viene con estructura de usuario anidada o flat
      const email = coworker.Email || (coworker.User && coworker.User.Email);
      
      if (email) {
        const emailLower = email.toLowerCase();
        
        // Si no existe, crear entrada; si existe, agregar contrato
        if (!map.has(emailLower)) {
          map.set(emailLower, {
            coworker: coworker,
            contractIds: []
          });
        }
        
        // Agregar ContractId si existe
        if (coworker.CoworkerContractId) {
          map.get(emailLower).contractIds.push(coworker.CoworkerContractId);
        }
      }
    });

    console.log(`✓ Mapa de coworkers construido: ${map.size} usuarios con información de licencias`);
    return map;
  }

  /**
   * Sincroniza usuarios a la base de datos
   * Procesa API 1 (usuarios) y los enriquece con API 2 (coworkers)
   * Luego procesa coworkers que no tenían matching en API 1
   * @param {Array} nexudusUsers - Usuarios del API 1
   * @param {Map} coworkerMap - Mapa de coworkers indexado por email
   * @param {Transaction} transaction - Transacción de Sequelize
   * @returns {Promise<Object>}
   */
  async syncUsersToDatabase(nexudusUsers, coworkerMap, transaction) {
    let created = 0;
    let updated = 0;
    let errors = 0;
    const matchedCoworkers = new Set(); // Track qué coworkers fueron matched

    console.log(`\n📥 Procesando ${nexudusUsers.length} usuarios de API 1...`);

    // PASO 1: Procesar todos los usuarios de API 1
    for (const nexudusUser of nexudusUsers) {
      try {
        const emailLower = (nexudusUser.Email || '').toLowerCase();
        const coworkerData = coworkerMap.get(emailLower);
        
        if (coworkerData) {
          matchedCoworkers.add(emailLower);
        }

        const userData = this.mapNexudusUserToLocal(nexudusUser, coworkerData);
        
        const [user, isCreated] = await User.findOrCreate({
          where: { email: userData.email },
          defaults: userData,
          transaction,
        });

        if (!isCreated) {
          await user.update(userData, { transaction });
          updated++;
        } else {
          created++;
        }

        if ((created + updated) % 10 === 0) {
          console.log(`  ✓ Procesados: ${created + updated}/${nexudusUsers.length}`);
        }
      } catch (error) {
        errors++;
        console.error(
          `  ✗ Error procesando usuario "${nexudusUser.Email}": ${error.message}`
        );
      }
    }

    // PASO 2: Procesar coworkers que NO fueron matched en API 1
    console.log(`\n📥 Procesando coworkers no matcheados de API 2...`);
    let coworkersOnlyCount = 0;

    for (const [email, coworkerData] of coworkerMap) {
      // Si no fue matched, es un coworker que no estaba en API 1
      if (!matchedCoworkers.has(email)) {
        try {
          const coworker = coworkerData.coworker;
          
          // Usar coworker como "usuario" si no existe email en el sistema
          const userData = this.mapNexudusUserToLocal(
            {
              Id: null,
              Email: email,
              FullName: coworker.FullName || 'Sin nombre',
              IsActive: true,
              Address: null,
            },
            coworkerData
          );

          const [user, isCreated] = await User.findOrCreate({
            where: { email: email },
            defaults: userData,
            transaction,
          });

          if (!isCreated) {
            await user.update(userData, { transaction });
            updated++;
          } else {
            created++;
            coworkersOnlyCount++;
          }
        } catch (error) {
          errors++;
          console.error(
            `  ✗ Error procesando coworker "${email}": ${error.message}`
          );
        }
      }
    }

    if (coworkersOnlyCount > 0) {
      console.log(`  ✓ Creados ${coworkersOnlyCount} usuarios solo en API 2`);
    }

    const summary = {
      totalProcessed: nexudusUsers.length,
      coworkersOnly: coworkersOnlyCount,
      created,
      updated,
      errors,
    };

    console.log('\n--- Resumen de Sincronización ---');
    console.log(`Usuarios de API 1: ${summary.totalProcessed}`);
    console.log(`Usuarios solo en API 2: ${summary.coworkersOnly}`);
    console.log(`Total creados: ${summary.created}`);
    console.log(`Total actualizados: ${summary.updated}`);
    console.log(`Errores: ${summary.errors}`);

    return summary;
  }

  /**
   * Mapea los datos de Nexudus al formato local
   * @param {Object} nexudusUser - Usuario de Nexudus (API 1)
   * @param {Object} coworkerData - Datos del coworker (API 2) {coworker, contractIds}
   * @returns {Object} Datos normalizados para guardar en BD
   */
  mapNexudusUserToLocal(nexudusUser, coworkerData) {
    const hasLicense = coworkerData && 
                       coworkerData.contractIds && 
                       coworkerData.contractIds.length > 0;

    return {
      nexudusUserId: nexudusUser.Id || null,
      nexudusCoworkerId: coworkerData?.coworker?.Id || null,
      fullName: nexudusUser.FullName || coworkerData?.coworker?.FullName || 'N/A',
      email: nexudusUser.Email || coworkerData?.coworker?.Email || '',
      address: coworkerData?.coworker?.Address || nexudusUser.Address || null,
      userActive: coworkerData?.coworker?.UserActive ?? nexudusUser.IsActive ?? true,
      coworkerContractIds: hasLicense ? coworkerData.contractIds : null,
      isLicensedClient: hasLicense,
      sourceUser: nexudusUser,
      sourceCoworker: coworkerData?.coworker || null,
      lastSyncedAt: new Date(),
    };
  }

  /**
   * Obtiene estadísticas de usuarios
   * @returns {Promise<Object>}
   */
  async getStats() {
    try {
      const totalUsers = await User.count();
      const activeUsers = await User.count({
        where: { userActive: true },
      });
      const licensedClients = await User.count({
        where: { isLicensedClient: true },
      });
      const inactiveUsers = totalUsers - activeUsers;

      return {
        totalUsers,
        activeUsers,
        inactiveUsers,
        licensedClients,
        nonLicensedUsers: totalUsers - licensedClients,
      };
    } catch (error) {
      console.error('Error obteniendo estadísticas:', error.message);
      throw error;
    }
  }
}

module.exports = new UserSyncService();
