# Security

See [LG TV privacy and network protection](docs/PRIVACY-AND-NETWORK.md) for LG privacy settings, media/IoT isolation, the Overlay's required connections and private camera/token handling.

Report vulnerabilities using this repository's private GitHub security advisory reporting when available. Do not disclose camera stream URLs, relay/session tokens, SSH keys, passphrases or unredacted HA traces in public issues. If private reporting is unavailable, open an issue asking for a private reporting route without exploit details or secrets.

Use the current release and review dependency advisories. The relay is intended for a trusted local installation with loopback listeners and pinned SSH. It is not designed for a public reverse proxy or hostile multi-tenant host. The shared relay token grants access to all configured routes. Pairing first-use trust must be established on a trusted network; future pin mismatches are refused.

Supported fixes target the latest release. See [dependency boundaries](docs/LICENSING.md). Version 1.2.2 updates ws to 8.23.0 for [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr), which could exhaust memory through automatic pong buffering. The relay uses ws at runtime; upgrade the relay/dependencies, not just the TV app. The vulnerable official CLI build tree was removed and replaced with a static-app packager using patched tar 8.1.7. Runtime and tooling audits are checked independently; external CLI installations are outside those audits.
