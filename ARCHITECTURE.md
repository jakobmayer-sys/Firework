# ARCHITECTURE.md - Pyro Chaos Story

## Globale Schnittstellen & Variablen
- `window.GAME_SIM`: `{ chapter, money, chaosScore, activeTool, isFlyingPlane }`
- `window.World`: Szene, Kamera, Renderer, Low-Poly Strand-Pier & Meer.
- `window.Player`: Third-Person Low-Poly Charakter mit Lauf-Logik & Joystick-Steuerung.
- `window.Fireworks`: Pyrotechnik-Modul (Stub/Init).
- `window.NPCs`: Passanten-Modul (Stub/Init).
- `window.Story`: Story-Kampagnen-Modul (Stub/Init).
- `window.AudioEngine`: Web-Audio-System (Stub/Init).

## DOM Elemente & IDs
- `#game-container`: Hauptcontainer für Three.js Canvas.
- `#hud`: Spiel-HUD (Kapitel, Geld, Chaos-Score).
- `#joystick-zone`, `#joystick-stick`: Virtueller Touch-Joystick links.
- `#camera-zone`: Touch-Bereich für freie Kamera-Drehung rechts.
- `#action-buttons`, `#btn-grab`, `#btn-throw`, `#btn-place`: Kontextabhängige Aktions-Buttons unten rechts.
