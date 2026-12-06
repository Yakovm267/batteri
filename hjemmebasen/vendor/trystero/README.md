# Trystero (lagt lokalt)

Bruges kun af live-rummet (`live.js`). `trystero.min.js` er bygget med esbuild ud fra npm-pakkerne `@trystero-p2p/nostr` og `@trystero-p2p/ws-relay` version 0.27.0 (MIT, Dan Motzenbecker, se `LICENSE`).
`ws-relay` bruges kun ved lokal test (`?relay=ws://localhost:8787`). Til daglig finder telefonerne hinanden via offentlige Nostr-relæer, og al data går derefter direkte og krypteret mellem telefonerne.
