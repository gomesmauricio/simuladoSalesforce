// Uso: node tools/gerar-hash.js "usuario-ou-email" "senha" "CODIGO-DE-RECUPERACAO"
// Imprime o bloco para colar em SEED, dentro de js/auth.js.
const crypto = require("crypto");
const [,, user, pass, code] = process.argv;
if (!user || !pass || !code) {
  console.error('Uso: node tools/gerar-hash.js "usuario" "senha" "CODIGO"');
  process.exit(1);
}
const u = user.trim().toLowerCase();
const kdf = (s) => crypto.pbkdf2Sync(s, "sfadm-v2", 300000, 32, "sha256").toString("hex");
console.log(`  ${JSON.stringify(u)}:{\n    h:"${kdf(u + "|" + pass)}",\n    r:"${kdf("rec|" + u + "|" + code.trim().toUpperCase())}"\n  }`);
