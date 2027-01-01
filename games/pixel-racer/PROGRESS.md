# PROGRESS.md

## Aufgabe 1: Grundgerüst, iPad-Touch-UI, 5x7-Bitmap-Font & 64x40-Formelwagen

- [x] `PixelSprites.drawText(ctx, text, x, y, scale, color, align, shadowColor)` als echter `5x7`-Pixel-Bitmap-Font implementiert (A–Z, a–z, 0–9, Umlaute, Satzzeichen).
- [x] Auto-Sprite (`64x40`) mit detailed Heckansicht, Spoiler, Airbox, Fahrerhelm, Seitenkästen, Hinterreifen mit Profil, Vorderräder zum Lenken, Regen-Rücklicht und Doppel-Auspuff mit Flammen (palette-basiert) in `PixelSprites.getCarSprite` vorbereitet.
- [x] `PixelSprites.getCarSprite(paletteName, steerState, wheelFrame, isBraking, hasFlame, drsOpen)` mit `Map`-Cache und 100 % gleiche Bauform per Paletten-Tausch für alle 10 Teams fertiggestellt.
- [x] 32x48 Pixel-Sprites für `tree`, `palm`, `snowTree`, `cactus`, `pitSign`, `startGate` hinzugefügt.
- [x] Test bestanden: `node test.js` liefert `QA SUCCESS` ohne Fehler, keine `NaN`-Werte und `qaReady: true`.

## Aufgabe 2: Deterministische Fahrphysik, 6-Gang-Getriebe, Reifentemperatur & Grip

- [x] Physik-Update mit `dt = Math.min(Math.max(rawDt || 0.016, 0.001), 0.05)` und `Number.isFinite`-Schutz implementiert.
- [x] Motor & Getriebe: Topspeed 340 km/h (Windschatten 358 km/h, DRS 380 km/h), 6 Gänge bei [75, 135, 195, 250, 300, 340] km/h, `rpm`‑Bereich 3500..14500, `accel = 135 * gearTorqueFactor`, `brakeDecel = 260`, `drag = 28`.
- [x] Reifentemperatur‑Logik: Start 65 °C, optimal 80..105 °C, Überhitzung >115 °C.
- [x] Trocken (`wetness < 0.3`): SLICKS Grip 1.0, WETS Grip 0.86, +4 °C/s Hitze, 2.5× Verschleiß, –15 km/h Topspeed.
- [x] Nass (`wetness >= 0.3`): SLICKS Grip 0.42, WETS Grip 0.94.
- [x] Eis (`onIce=true`): SLICKS Grip 0.28, WETS Grip 0.68.
- [x] Fliehkraft `centrifugal = Math.pow(speed/340, 2) * curve * 1.85`, Drift‑Aufbau bei Überschreitung des `gripFactor`, Speed‑Reduktion bei Drift.
- [x] Slipstream‑Ladung: Gegner in 150..3800 m hinterher, `|dx| < 0.28`, `slipstream` lädt in 1.1 s von 0 auf 1 (+18 km/h), aktiviert DRS bei `slipstream > 0.8` und `|curve| < 0.35`.
- [x] Reifenverschleiß: 0.45 %/s (bei 0 % max 165 km/h, Grip 0.35).
- [x] Kraftstoffverbrauch: 0.55 %/s (bei 0 % Notlauf max 140 km/h).
- [x] Offroad (`|playerX| > 1.05`): max 125 km/h + Kamera‑Shake.

- [x] Test: QA SUCCESS ausgeführt, Ausgabe .

- [x] Test: node test.js erfolgreich (QA SUCCESS)
### Task 2: Deterministische Fahrphysik (physics.js)
- Implemented full physics module with gear system, tire temperature, grip, wear, fuel, slipstream, drift, and off‑road handling.
- QA test passes (QA SUCCESS → QA SUCCESS).
