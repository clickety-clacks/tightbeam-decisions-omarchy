import test from 'node:test';
import assert from 'node:assert/strict';
import { backends, matchWindow } from './compositor.js';

test('a window matches by exact title and owning pid', () => {
  const list = [
    { title: 'Scottland widget: Decision request — dr_1', pid: 7, address: '0x1' },
    { title: 'Decision request — dr_1', pid: 9, address: '0x2' },
    { title: 'Decision request — dr_1', pid: 7, address: '0x3' },
  ];
  assert.equal(matchWindow(list, { title: 'Decision request — dr_1', pid: 7 }).address, '0x3');
  assert.equal(matchWindow(list, { title: 'Decision request — dr_2', pid: 7 }), null);
});

test('an address that is not hexadecimal never reaches the compositor', async () => {
  assert.equal(await backends.scottland.presentWindow({ address: '0x1; rm', stableId: 'invalid' },
    async () => { throw new Error('called'); }), false);
  assert.equal(await backends.hyprland.presentWindow({ address: 'nope' }), false);
});
