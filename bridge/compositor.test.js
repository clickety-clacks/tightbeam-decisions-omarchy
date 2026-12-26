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

test('Scottland lookup routes present and attention to each selected window', async () => {
  const views = [
    { role: 'toplevel', mapped: true, id: 0x23a, pid: 7, title: 'Decision request — dr_1' },
    { role: 'toplevel', mapped: true, id: 0x23b, pid: 7, title: 'Decision request — dr_2' },
    { role: 'toplevel', mapped: false, id: 0x23c, pid: 7, title: 'Hidden' },
  ];
  const windows = await backends.scottland.clients(async (method, data) => {
    assert.equal(method, 'window-rules/list-views');
    assert.deepEqual(data, {});
    return views;
  });
  assert.equal(windows.length, 2);
  for (const view of views.slice(0, 2)) {
    const window = matchWindow(windows, { title: view.title, pid: view.pid });
    const calls = [];
    const call = async (method, data) => { calls.push([method, data]); return { result: 'ok' }; };
    assert.equal(await backends.scottland.presentWindow(window, call), true);
    assert.equal(await backends.scottland.attendWindow(window, call), true);
    assert.deepEqual(calls, [
      ['scottland/present', { window: view.id }],
      ['scottland/attention', { window: view.id, attention: true, source: 'tightbeam-decisions' }],
    ]);
  }
});

test('an address that is not hexadecimal never reaches the compositor', async () => {
  assert.equal(await backends.scottland.presentWindow({ address: '0x1; rm', stableId: 'invalid' },
    async () => { throw new Error('called'); }), false);
  assert.equal(await backends.hyprland.presentWindow({ address: 'nope' }), false);
});
