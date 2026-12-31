# Amine PS4

Rebranded offline-first local host based on the supplied Slopkit project. The original exploit implementation and payload binaries are preserved; the interface and branding have been rebuilt.

## Offline use

All runtime JavaScript and payload files are bundled locally. Serve this folder from a local HTTP host on the console's network and open its local URL. The optional service worker caches the runtime files after the first successful online/local-host visit when the browser supports service workers. Service-worker support varies by browser; it is not required when the local host is available. A first visit cannot be cached before the files have been served once.

## Compatibility found in the supplied source

The implementation explicitly supports firmware 9.00 through 14.02 only. Firmware 14.03, 14.04 and 14.05 are not present in the supplied implementation map and are not claimed as supported by this rebuild. Do not use this package to infer compatibility beyond those versions.

The supplied README states GoldHEN v2.19b.3. No new payload or firmware offsets were invented.

## Low-memory profile

The interface uses fewer decorative effects and reduced diagnostic logging. The unused duplicate root-level payload copy was removed; the runtime payload at `src/ps4/payload.bin` remains unchanged. Exploit-critical allocation and spray parameters were deliberately not reduced because changing them can break exploit reliability or firmware compatibility. This is a lower-overhead UI/package profile, not a guarantee that the exploit can run on a console with insufficient available system memory.
