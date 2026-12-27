export function extractChannels(text) {
  const channels = [];
  for (const line of String(text || '').split(/\r?\n/)) {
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

export function findNewChannels(previousText, currentText) {
  const previous = extractChannels(previousText);
  const current = extractChannels(currentText);
  const known = new Set(previous.map(channel => channel.key));
  const seen = new Set();
  const additions = [];

  for (const channel of current) {
    if (known.has(channel.key) || seen.has(channel.key)) continue;
    seen.add(channel.key);
    additions.push(channel);
  }

  return additions;
}
