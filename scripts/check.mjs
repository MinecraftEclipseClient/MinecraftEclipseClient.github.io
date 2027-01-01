import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const read = path => readFile(new URL('../' + path, import.meta.url));
for (const [route, page] of [['','home'],['news/','news'],['download/','download'],['changelog/','changelog'],['docs/','docs']]) {
  const html = (await read(route + 'index.html')).toString('utf8');
  assert.match(html,new RegExp('data-page="' + page + '"'));
  assert.match(html,/name="viewport"/);
  assert.match(html,/src="\/site.js"/);
  assert.match(html,/href="\/style.css"/);
}
const document = async file => {
  const payload = JSON.parse(await read('api/v1/' + file + '.json'));
  assert.equal(payload.schema,1);
  return payload;
};
const manifest = await document('manifest');
assert.match(manifest.revision,/^[0-9a-f]{64}$/);
assert.deepEqual(manifest.languages,['en','de']);
assert.equal((await document('status')).revision,manifest.revision);
assert.ok((await document('config')).manifest_url.includes('/Eclipse-Releases/'));
for (const [group, key] of [['news','articles'],['skins','skins'],['capes','capes']]) {
  const records = (await document(group))[key];
  assert.ok(Array.isArray(records));
  for (const record of records) {
    assert.ok(record.translations.en);
    for (const asset of [record.background,record.icon,record.texture,record.preview].filter(Boolean)) {
      assert.match(asset,/^assets\/[0-9a-f]{64}\.png$/);
      assert.equal(createHash('sha256').update(await read('api/v1/' + asset)).digest('hex'),asset.split('/')[1].slice(0,-4));
    }
  }
}
assert.ok((await read('assets/eclipse.png')).length > 8);
assert.doesNotMatch((await read('markdown.js')).toString('utf8'),/innerHTML|insertAdjacentHTML/);
console.log('Static routes, public schema, asset hashes, and DOM-only Markdown passed.');
