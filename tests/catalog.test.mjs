import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, existsSync} from 'node:fs';

const root = new URL('../docs/', import.meta.url);
const read = url => readFileSync(url, 'utf8');
const home = read(new URL('index.html', root));
const cards = [...home.matchAll(/<a class="card" href="([^"]+)"/g)].map(match => match[1]);
const files = readdirSync(root, {recursive: true}).filter(path => path.endsWith('.html'));

test('every experiment has one card, consistent numbering and a results panel', () => {
  const lessons = files.filter(path => path.startsWith('experiments/'));
  assert.deepEqual([...cards].sort(), lessons.sort());
  const ids = new Set();
  for (const [i, path] of cards.entries()) {
    const page = read(new URL(path, root));
    const id = page.match(/data-experiment="([^"]+)"/)?.[1];
    assert.ok(id && !ids.has(id), path);
    ids.add(id);
    assert.ok(page.includes('Experiment ' + String(i + 1).padStart(2, '0') + ' of ' + cards.length), path);
    assert.match(page, /id="(evidence|extra-result)"/, path);
    assert.match(page, /class="page-nav"/, path);
  }
});

test('local assets, links and fragment targets exist at every directory depth', () => {
  for (const path of files) {
    const source = new URL(path, root);
    for (const [, ref] of read(source).matchAll(/(?:src|href)="([^"]+)"/g)) {
      const dest = new URL(ref, source);
      if (dest.protocol !== 'file:') continue;
      assert.ok(dest.href.startsWith(root.href) && existsSync(dest), path + ' → ' + ref);
      if (dest.hash) assert.ok(read(dest).includes('id="' + dest.hash.slice(1) + '"'), path + ' → ' + ref);
    }
    assert.doesNotMatch(read(source), /<(?:img|script|link)\b[^>]*(?:src|href)="https?:/i);
  }
});

test('all four optional tour steps advance in order and return to the catalog', () => {
  const tour = read(new URL('tour.html', root));
  const stops = [...tour.matchAll(/href="([^"]+\?tour)"/g)].map(match => new URL(match[1], root));
  assert.equal(stops.length, 4);
  for (const [i, url] of stops.entries()) {
    const page = read(url);
    assert.ok(page.includes('data-step="' + (i + 1) + '"'));
    const next = page.match(/class="cta" href="([^"]+)"/)[1];
    assert.equal(new URL(next, url).href, (stops[i + 1] ?? new URL('index.html#experiments', root)).href);
  }
});
