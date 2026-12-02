# verify-demos

Static, offline demos for two artifacts:

- **Living Proof** — a signed `lp/1` receipt that a live person confirmed an action.
  - Verifier: https://mrpkk.github.io/verify-demos/lp/verify.html
  - 90-second check: https://mrpkk.github.io/verify-demos/lp/check.html
  - Bundle: `lp/lp-verify-demo.zip`
- **Proof of Place** — a signed `pop/1` report for a physical object and its location.
  - Verifier: https://mrpkk.github.io/verify-demos/pop/verify.html
  - Map demo: https://mrpkk.github.io/verify-demos/pop-app/
  - Bundle: `pop/pop-verify-demo.zip`

The verifiers are single HTML files. Download them, disconnect the network, load the artifact and
the pinned key, and read `VALID` / `BAD_SIGNATURE`. The warning `webauthn_attestation_unchecked`
is deliberate: hardware attestation is not verified offline.

## What a valid result proves

- the Ed25519 signature matches the canonical JSON (RFC 8785);
- the media bytes, if any, match the signed hashes;
- for Living Proof, the WebAuthn assertion signature, RP ID hash, origin, challenge, UP/UV and
  sign counter match the signed artifact;
- the verdict follows the declared factors and limits.

## What it does not prove

- legal identity, ownership, liens, valuation, structural integrity;
- that a photo was taken at that moment or that GPS was not spoofed;
- single use or revocation — those need the online registry;
- that a Shamir share was kept in a separate place;
- hardware attestation.

`keys.json` inside a bundle is not a trust anchor. Compare the fingerprint in `README.txt` with
the one received from the issuer outside the bundle.

## API (demo)

- `https://rta.ailegal.legal/lp-api/health`
- `https://rta.ailegal.legal/pop-api/health`

These are demos on a single machine; do not treat them as a production SLA.
