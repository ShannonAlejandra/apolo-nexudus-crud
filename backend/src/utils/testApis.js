/**
 * Script para probar la conexión a las APIs Nexudus
 * Uso: node src/utils/testApis.js
 */

const nexudusService = require('../services/nexudusService');
const logger = require('./logger');

async function testNexudusConnection() {
  console.log('\n╔════════════════════════════════════════════╗');
  console.log('║  TEST DE CONEXIÓN A APIS NEXUDUS           ║');
  console.log('╚════════════════════════════════════════════╝\n');

  try {
    // Test 1: Validar conexión básica
    console.log('📡 Test 1: Validando conexión básica...');
    const isConnected = await nexudusService.validateConnection();
    
    if (isConnected) {
      console.log('✅ Conexión básica exitosa\n');
    } else {
      console.log('❌ Falló la conexión básica\n');
      return;
    }

    // Test 2: Obtener usuarios
    console.log('📡 Test 2: Obteniendo usuarios de API 1...');
    const users = await nexudusService.getAllUsers();
    console.log(`✅ Obtenidos ${users.length} usuarios\n`);
    console.log('Primeros usuarios (primeros 2):');
    console.log(JSON.stringify(users.slice(0, 2), null, 2));

    // Test 3: Obtener coworkers
    console.log('\n📡 Test 3: Obteniendo coworkers de API 2...');
    const coworkers = await nexudusService.getAllCoworkers();
    console.log(`✅ Obtenidos ${coworkers.length} coworkers\n`);
    console.log('Primeros coworkers (primeros 2):');
    console.log(JSON.stringify(coworkers.slice(0, 2), null, 2));

    console.log('\n╔════════════════════════════════════════════╗');
    console.log('║  ✅ TODOS LOS TESTS COMPLETADOS            ║');
    console.log('╚════════════════════════════════════════════╝\n');

  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    logger.error('Error en test de APIs', { message: error.message });
    process.exit(1);
  }
}

testNexudusConnection();
