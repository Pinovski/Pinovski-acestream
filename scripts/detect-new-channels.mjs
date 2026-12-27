import { appendFileSync, readFileSync } from 'node:fs';

const [previousPath, currentPath] = process.argv.slice(2);
if (!previousPath || !currentPath) {
  throw new Error('Uso: node detect-new-channels.mjs <M3U-anterior> <M3U-actual>');
}

function extractChannels(text) {
  const channels = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.startsWith('#EXTINF')) continue;

    // Encuentra la primera coma separadora ignorando las que estén dentro de atributos entre comillas.
    let quoted = false;
    let comma = -1;
    for (let index = 0; index < line.length; index += 1) {
      if (line[index] === '"' && line[index - 1] !== '\\') quoted = !quoted;
      else if (line[index] === ',' && !quoted) {
        comma = index;
        break;
      }
    }
    if (comma < 0) continue;

    const rawTitle = line.slice(comma + 1).trim();
    const groupMatch = line.match(/\bgroup-title="([^"]*)"/i);
    const group = (groupMatch?.[1] || '').trim();

    // Quita sólo etiquetas técnicas conocidas. Un punto medio que forme parte del nombre
    // del canal se conserva, y la categoría no participa en la identidad.
    const suffixMatch = rawTitle.match(/\s+[·•]\s+(?:\d{3,4}\s?p|\d+k|uhd|fhd|hd|sd|enlace(?:\s+(?:\d+|adicional))?|fuente\s*:|source\s*:).*$/iu);
    const baseTitle = suffixMatch ? rawTitle.slice(0, suffixMatch.index) : rawTitle;
    const name = baseTitle
      .replace(/^[\p{Extended_Pictographic}\p{Emoji_Presentation}\uFE0F\u200D\s]+/u, '')
      .replace(/[\s⭐🆕]+$/u, '')
      .replace(/\s+/gu, ' ')
      .trim();

    const key = name
      .normalize('NFKD')
      .replace(/\p{Diacritic}/gu, '')
      .toLocaleLowerCase('es')
      .replace(/[^\p{Letter}\p{Number}]+/gu, ' ')
      .trim();

    if (!key || key.length < 2) continue;
    channels.push({ key, name, group });
  }

  return channels;
}

const previous = extractChannels(readFileSync(previousPath, 'utf8'));
const current = extractChannels(readFileSync(currentPath, 'utf8'));
const known = new Set(previous.map(channel => channel.key));
const seen = new Set();
const additions = [];

for (const channel of current) {
  if (known.has(channel.key) || seen.has(channel.key)) continue;
  seen.add(channel.key);
  additions.push(channel);
}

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
