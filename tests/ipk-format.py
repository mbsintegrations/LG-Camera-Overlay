# SPDX-License-Identifier: GPL-3.0-only
"""Independent stdlib reader checks production/test IPK structure and permissions."""
import io, json, pathlib, tarfile
root = pathlib.Path(__file__).resolve().parents[1]
meta = json.loads((root / 'source/appinfo.json').read_text())
for appid in [meta['id'], 'com.mbs.cameraoverlaytest']:
    raw = (root / f"dist/{appid}_{meta['version']}_all.ipk").read_bytes()
    assert raw[:8] == b'!<arch>\n'
    members, pos = {}, 8
    while pos < len(raw):
        head = raw[pos:pos+60]
        assert len(head) == 60 and head[58:] == b'`\n'
        name, size = head[:16].decode().strip().rstrip('/'), int(head[48:58])
        assert name not in members
        members[name] = raw[pos+60:pos+60+size]
        assert len(members[name]) == size
        pos += 60 + size + size % 2
    assert pos == len(raw)
    assert list(members) == ['debian-binary', 'control.tar.gz', 'data.tar.gz']
    assert members['debian-binary'] == b'2.0\n'
    with tarfile.open(fileobj=io.BytesIO(members['control.tar.gz'])) as archive:
        assert archive.getnames() == ['control']
        control = dict(line.split(': ', 1) for line in archive.extractfile('control').read().decode().splitlines())
        assert control['Package'] == appid and control['Version'] == meta['version']
        assert control['Architecture'] == 'all' and control['webOS-Package-Format-Version'] == '2'
    with tarfile.open(fileobj=io.BytesIO(members['data.tar.gz'])) as archive:
        size = 0
        for entry in archive.getmembers():
            assert not entry.name.startswith('/') and '..' not in pathlib.PurePosixPath(entry.name).parts
            assert entry.isdir() or entry.isfile()
            assert entry.mode & 0o777 == (0o755 if entry.isdir() else 0o644)
            size += entry.size
        package = json.load(archive.extractfile(f'usr/palm/packages/{appid}/packageinfo.json'))
        assert package == dict(id=appid, version=meta['version'], app=appid)
        assert int(control['Installed-Size']) == size
        app = json.load(archive.extractfile(f'usr/palm/applications/{appid}/appinfo.json'))
        assert app['id'] == appid and app['version'] == meta['version']
        assert app['defaultWindowType'] == 'overlay' and app['transparent'] is True
    print(f'PASS independent IPK metadata, paths, permissions and size: {appid}')
