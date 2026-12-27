import { appendFileSync, readFileSync } from 'node:fs';
import { findNewChannels } from './channel-identity.mjs';

const [previousPath, currentPath] = process.argv.slice(2);
if (!previousPath || !currentPath) {
  throw new Error('Uso: node detect-new-channels.mjs <M3U-anterior> <M3U-actual>');
}

const additions = findNewChannels(
  readFileSync(previousPath, 'utf8'),
  readFileSync(currentPath, 'utf8')
);

function writeOutput(name, value) {
  if (!process.env.GITHUB_OUTPUT) return;
  const safe = String(value).replace(/[\r\n]/g, ' ').trim();
  appendFileSync(process.env.GITHUB_OUTPUT, name + '=' + safe + '\n');
}

if (!additions.length) {
  writeOutput('has_new_channels', 'false');
  writeOutput('message_body', '');
  console.log('No hay canales nuevos; no se enviará ninguna notificación.');
  process.exit(0);
}

const names = additions.slice(0, 3).map(channel => channel.name);
const remaining = additions.length - names.length;
let body = additions.length + ' canal' + (additions.length === 1 ? '' : 'es')
  + ' nuevo' + (additions.length === 1 ? '' : 's') + ': ' + names.join(', ');
if (remaining > 0) body += ' y ' + remaining + ' más';
body += '. Abre Gabriel AceStream para verlos.';
if (body.length > 180) body = body.slice(0, 177).trimEnd() + '…';

writeOutput('has_new_channels', 'true');
writeOutput('new_channel_count', additions.length);
writeOutput('message_body', body);
console.log('Detectados ' + additions.length + ' canales nuevos: ' + additions.map(channel => channel.name).join(', '));
