import test from 'node:test';
import assert from 'node:assert/strict';
import { extractChannels, findNewChannels } from '../channel-identity.mjs';

test('category moves, extra links and quality changes do not create new channels', () => {
  const previous = [
    '#EXTINF:-1 tvg-id="Sky" group-title="FÚTBOL | INTERNACIONAL",⚽ SkySP PL [UK]',
    '#EXTINF:-1 tvg-id="DAZN" group-title="DEPORTES | DAZN",⚽ DAZN 1 España · 1080p · Enlace 1'
  ].join('\n');

  const current = [
    '#EXTINF:-1 tvg-id="Sky" group-title="FÚTBOL | PREMIER",⚽ SkySP PL [UK]',
    '#EXTINF:-1 tvg-id="Sky" group-title="FÚTBOL | PREMIER",⚽ SkySP PL [UK] · 1080p · Enlace 2',
    '#EXTINF:-1 tvg-id="DAZN" group-title="DEPORTES | DAZN",⚽ DAZN 1 España · 720p · Enlace 1'
  ].join('\n');

  assert.deepEqual(findNewChannels(previous, current), []);
});

test('one new channel with several links creates exactly one addition', () => {
  const previous = '#EXTINF:-1 group-title="FÚTBOL",⚽ SkySP PL [UK]';
  const current = [
    '#EXTINF:-1 group-title="FÚTBOL | PREMIER",⚽ SkySP PL [UK] · 1080p',
    '#EXTINF:-1 group-title="FÚTBOL | PREMIER",🏆 Premier Sports 1 [UK] · 1080p · Enlace 1',
    '#EXTINF:-1 group-title="FÚTBOL | PREMIER",🏆 Premier Sports 1 [UK] · 720p · Enlace 2'
  ].join('\n');

  const additions = findNewChannels(previous, current);
  assert.equal(additions.length, 1);
  assert.equal(additions[0].name, 'Premier Sports 1 [UK]');
});

test('middle dots that belong to a channel name are preserved', () => {
  const entries = '#EXTINF:-1 group-title="CANALES",📺 Canal · Internacional · 1080p · Enlace 1';
  const channels = extractChannels(entries);

  assert.equal(channels.length, 1);
  assert.equal(channels[0].name, 'Canal · Internacional');
});

test('commas in quoted M3U attributes are not treated as the title separator', () => {
  const entries = '#EXTINF:-1 tvg-name="News, International" group-title="INTERNACIONAL, VARIOS",📺 Canal Internacional';
  const channels = extractChannels(entries);

  assert.equal(channels.length, 1);
  assert.equal(channels[0].group, 'INTERNACIONAL, VARIOS');
  assert.equal(channels[0].name, 'Canal Internacional');
});
