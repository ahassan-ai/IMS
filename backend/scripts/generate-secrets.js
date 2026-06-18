const crypto = require('crypto');

function generateSecret(length = 64) {
  return crypto.randomBytes(length).toString('hex');
}

function generatePassword(length = 16) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
  let password = '';
  for (let i = 0; i < length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}

console.log('# Generated secrets for IMS Platform');
console.log('# Copy these into your .env file (do not commit .env)');
console.log('');
console.log(`JWT_SECRET=${generateSecret()}`);
console.log(`JWT_REFRESH_SECRET=${generateSecret()}`);
console.log(`DB_PASSWORD=${generatePassword()}`);
console.log(`ENCRYPTION_KEY=${generateSecret(32)}`);
console.log('');
console.log('# Optional secrets');
console.log('# AI_API_KEY=');
console.log('# SMTP_PASS=');
console.log('# AWS_SECRET_ACCESS_KEY=');
console.log('# AZURE_STORAGE_CONNECTION_STRING=');
