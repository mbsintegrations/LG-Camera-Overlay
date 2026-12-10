// SPDX-License-Identifier: GPL-3.0-only
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { run } = require('../setup/runtime.cjs');
test('camera tool certificate failures give safe guidance without leaking stderr', async () => {
  await assert.rejects(run(process.execPath, ['-e',
    'process.stderr.write("rtsps://user:private-camera-token@example.invalid/feed Certificate verify failed");process.exit(1)']),
  e => e.safe === true && /TLS certificate verification failed/.test(e.message) &&
    /Do not disable/.test(e.message) && !/private-camera-token|example.invalid|rtsps:/.test(e.message));
});
test('unclassified camera tool errors remain private', async () => {
  await assert.rejects(run(process.execPath, ['-e',
    'process.stderr.write("private-camera-token bad input");process.exit(1)']),
  e => !e.safe && e.message === 'command failed');
});
