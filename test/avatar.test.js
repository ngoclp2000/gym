import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { exercises } from '../src/training.js';

test('the trainer GLB contains a skinned character and one animation for every exercise', () => {
  const file = readFileSync(new URL('../public/models/trainer.glb', import.meta.url));
  assert.equal(file.toString('ascii', 0, 4), 'glTF');
  assert.equal(file.readUInt32LE(4), 2);
  assert.equal(file.toString('ascii', 16, 20), 'JSON');
  const gltf = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)));
  assert.ok(gltf.skins.some((skin) => skin.joints.length > 20));
  assert.deepEqual(gltf.animations.map(({ name }) => name).sort(), Object.keys(exercises).sort());
  for (const animation of gltf.animations) {
    assert.ok(animation.channels.some(({ target }) => target.path === 'rotation'), animation.name);
  }
});
