/**
 * Utilidad para generar tokens JWT para testing
 * Uso: node src/utils/generateToken.js
 */

const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

dotenv.config();

function generateTestToken() {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    console.error('❌ Error: JWT_SECRET no está definido en .env');
    process.exit(1);
  }

  // Token que expira en 24 horas
  const token = jwt.sign(
    {
      id: 1,
      role: 'admin',
      iat: Math.floor(Date.now() / 1000),
    },
    secret,
    {
      expiresIn: '24h',
    }
  );

  console.log('\n╔════════════════════════════════════════════╗');
  console.log('║  TOKEN JWT PARA TESTING                    ║');
  console.log('╚════════════════════════════════════════════╝\n');

  console.log('Usa este token en el header Authorization:\n');
  console.log('Authorization: Bearer ' + token);

  console.log('\n\nEjemplo completo de curl:\n');
  console.log(`curl -X POST http://localhost:3001/api/users/sync \\`);
  console.log(`  -H "Authorization: Bearer ${token}"`);

  console.log('\n\nDetalles del token:');
  const decoded = jwt.decode(token);
  console.log(JSON.stringify(decoded, null, 2));

  console.log('\n✅ Token generado exitosamente');
}

generateTestToken();
