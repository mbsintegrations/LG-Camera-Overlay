# Changelog

## 1.2.2 — 10 December 2026

- Update runtime ws to 8.23.0, fixing automatic-pong memory exhaustion (GHSA-37g9-w4hg-h9qr, PR #32). Rebuild/update the relay; a TV IPK alone does not patch it.
- Replace the vulnerable build-only official CLI tree with a static-app IPK packager using patched tar 8.1.7. Preserve unminified app bytes/notices, package metadata and read/execute permissions. Audit runtime and tooling separately in CI.
- Recognize common camera-preview certificate failures with private, actionable guidance; do not disable TLS verification. The specific Windows certificate cause in #31 remains unconfirmed.
- Add OLED55B9PLA / firmware 05.50.00 community evidence for Netflix playback/audio, real UniFi detection, BACK and timeout on 1.2.1.
- Document #30’s corrected 55NANO819QA report: HDMI live playback works; native-app menus work but native video hides the panel. No layering fix is claimed.
- Player behaviour and HA blueprints are unchanged. Existing TV apps need no reinstall for the relay patch. HA OS App remains experimental and untested.

## 1.2.1 — 3 November 2026

- Fix #28: an already-on TV rejecting the optional screen-on command no longer stops the camera launch. Both TV-active guards remain; actual launch errors are not suppressed. Thanks to Artur Laptev for the report.
- Apply the same best-effort screen restoration to the configurator test button, including request failures.
- Add Home Assistant script-engine and configurator regression coverage. Re-import the launch blueprint to apply the fix; existing 1.2.0 TV apps and relays remain compatible.

## 1.2.0 — 31 October 2026

- Add an optional shared pause helper to alert coordinators, plus a schedule/sensor-driven pause and resume blueprint. Normal and priority alerts check pause both at arrival and before execution; manual camera buttons remain available.
- Add optional screen restoration before alerts: dismiss LG's screensaver on an already-active TV without sending HOME/BACK. Disabled by default; can also restore an intentionally blanked screen. Physically confirmed on OLED65B9PLA, including with Home Launcher underneath. Other models require validation.
- Supply matching 1.2.0 TV, setup and Docker bundle versions, and build TV packages in fresh staging folders to exclude stale artifacts.

- Camera panel appearance: screen position (four corners or centre), distance from the screen edge, optional border and its colour, optional frame rate next to LIVE, and compact mode (title and countdown over the picture on a translucent background), set in the configurator's camera-panel step and in the launch blueprint. Defaults keep the previous look, and existing scripts need no change.
- Thanks to Artur Laptev (@artur-laptev) for the appearance controls in #25 and the review fixes.
- Updated installation, upgrade, Launcher coexistence and validation guides. The HA OS/Supervisor package remains experimental and untested.

## 1.1.0 — 25 October 2026

- Added a guided configurator for TV pairing, camera setup, panel preview, Home Assistant script generation and private Docker installation export.
- Validated the NAS Docker relay with HA Test and a physical LG TV. Added illustrated installation routes and a separate experimental, untested HA OS package.

## 1.0.0

- Public project based on the previously deployed multi-TV overlay.
- Portable software decode by default; optional macOS VideoToolbox fallback.
- Strict config validation, required explicit camera/TV route and secret-safe encoder diagnostics.
- Official CLI pairing import with verified SSH authentication and host-key pinning.
- Separate build-tool dependency tree, local Docker/Compose build and cross-platform CI.
- Home Assistant launch and alert blueprints, installation, troubleshooting and recovery guides.
