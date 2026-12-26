import test from 'node:test';
import assert from 'node:assert/strict';
import { claudeModelVersions } from './model-versions.js';

test('claudeModelVersions falls back to no versions when the harness is missing', async () => {
  const env = { ...process.env, CLAUDE_CODE_EXECUTABLE: '/nonexistent/claude', DR_MODEL_VERSIONS_PATH: '/nonexistent/versions.json' };
  assert.deepEqual(await claudeModelVersions(env), {});
});
