// SPDX-License-Identifier: GPL-3.0-only
'use strict';
// Package this project's static app only; no minification, services or signing.
const fs = require('node:fs'), path = require('node:path');
const { createRequire } = require('node:module');
const root = path.resolve(__dirname, '..');
const { create } = createRequire(path.join(root, 'tooling/package.json'))('tar');
function member(name, bytes) {
  if (name.length > 15 || bytes.length > 9999999999) throw Error('Invalid ar member');
  const header = [name + '/', '0', '0', '0', '100644', String(bytes.length)]
    .map((s, i) => s.padEnd([16, 12, 6, 6, 8, 10][i])).join('') + '`\n';
  return Buffer.concat([Buffer.from(header), bytes, Buffer.alloc(bytes.length % 2, 10)]);
}
async function build({ test = false } = {}) {
  const meta = JSON.parse(fs.readFileSync(path.join(root, 'source/appinfo.json')));
  if (test) { meta.id = 'com.mbs.cameraoverlaytest'; meta.title = 'Camera Overlay Test'; }
  if (!/^[a-z][a-z0-9.-]+$/.test(meta.id) || !/^\d+\.\d+\.\d+$/.test(meta.version)) throw Error('Invalid app identity');
  const base = path.join(root, '.build', test ? 'test' : 'release');
  fs.mkdirSync(base, { recursive: true });
  const stage = fs.mkdtempSync(path.join(base, 'ipk-'));
  const data = path.join(stage, 'data'), control = path.join(stage, 'control');
  const app = path.join(data, 'usr/palm/applications', meta.id);
  const pkg = path.join(data, 'usr/palm/packages', meta.id);
  fs.mkdirSync(app, { recursive: true }); fs.mkdirSync(pkg, { recursive: true }); fs.mkdirSync(control);
  let size = 0;
  function copy(dir, out) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a,b) => a.name.localeCompare(b.name, 'en'))) {
      if (!/^[A-Za-z0-9._-]+$/.test(e.name)) throw Error('Unsupported app filename');
      const src = path.join(dir, e.name), dest = path.join(out, e.name);
      if (e.isDirectory()) { fs.mkdirSync(dest); copy(src, dest); }
      else if (e.isFile()) { fs.copyFileSync(src, dest); fs.chmodSync(dest, 0o644); }
      else throw Error('App source must contain only regular files and directories');
    }
  }
  copy(path.join(root, 'source'), app);
  if (test) fs.writeFileSync(path.join(app, 'appinfo.json'), JSON.stringify(meta, null, 2) + '\n');
  fs.writeFileSync(path.join(pkg, 'packageinfo.json'), JSON.stringify({ id: meta.id, version: meta.version, app: meta.id }, null, 2) + '\n');
  function permissions(dir) {
    fs.chmodSync(dir, 0o755);
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) permissions(p);
      else { fs.chmodSync(p, 0o644); size += fs.statSync(p).size; }
    }
  }
  permissions(data);
  fs.writeFileSync(path.join(control, 'control'), [
    `Package: ${meta.id}`, `Version: ${meta.version}`, 'Section: misc', 'Priority: optional',
    'Architecture: all', `Installed-Size: ${size}`, 'Maintainer: N/A <nobody@example.com>',
    'Description: This is a webOS application.', 'webOS-Package-Format-Version: 2',
    'webOS-Packager-Version: x.y.x', '',
  ].join('\n'));
  const archives = [];
  for (const [name, cwd, files] of [['control.tar.gz', control, ['control']], ['data.tar.gz', data, ['usr']]]) {
    const file = path.join(stage, name);
    await create({ file, cwd, gzip: true, portable: true, mtime: new Date(0), follow: false }, files);
    archives.push(member(name, fs.readFileSync(file)));
  }
  const out = path.join(root, 'dist', `${meta.id}_${meta.version}_all.ipk`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, Buffer.concat([Buffer.from('!<arch>\n'), member('debian-binary', Buffer.from('2.0\n')), ...archives]));
  console.log('Created ' + path.basename(out)); return out;
}
if (require.main === module) build({ test: process.argv.includes('--test') }).catch(e => { console.error(e.message); process.exitCode = 1; });
module.exports = { build };
