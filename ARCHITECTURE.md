# ARCHITECTURE.md - Pyro Chaos Story

## Globale Schnittstellen & Variablen
- `window.GAME_SIM`: `{ chapter, money, chaosScore, activeTool, isFlyingPlane }`
- `window.World`: Szene, Kamera, Renderer, Low-Poly Strand-Pier & Meer, zivile zerstörbare Gebäude (Strandhütten, Marktstände, Holzhäuser, Wachtürme) und Physik-Bruchstücke (`init`, `createBuildings`, `buildBuilding`, `checkExplosion`, `destroyBuilding`, `update`, `render`, `buildings`, `debris`, `triggerCameraShake`, `updateCameraShake`).
- `window.Player`: Third-Person Low-Poly Charakter mit Lauf-Logik & Joystick-Steuerung.
- `window.Fireworks`: Pyrotechnik-Modul (`init`, `cycleTool`, `updateHUDTool`, `throwItem`, `placeItem`, `explode`, `update`, projectiles & cluster tools).
- `window.NPCs`: Passanten-Modul mit Panik-KI, Greif-Mechanik, Seil-Gurt & Rucksack-Raketen (`init`, `createNPC`, `tryAttachRocket`, `triggerPanic`, `update`, `npcs`).
- `window.Story`: Story-Kampagnen-Modul, Missionen, Shop, Flugzeug-Reise (`init`, `openModal`, `closeModal`, `claim`, `buy`, `banner`, `startPlaneTravel`, `update`).
- `window.AudioEngine`: Prozedurales Web-Audio-System (`init`, `ensureContext`, `playFuse`, `playExplosion`, `playLaunch`, `playCollapse`, `playPlane`).

## DOM Elemente & IDs
- `#game-container`: Hauptcontainer für Three.js Canvas.
- `#hud`: Spiel-HUD (Kapitel, Geld, Chaos-Score).
- `#tool-label`: Aktives Werkzeug Anzeige im HUD.
- `#joystick-zone`, `#joystick-stick`: Virtueller Touch-Joystick links.
- `#camera-zone`: Touch-Bereich für freie Kamera-Drehung rechts.
- `#action-buttons`, `#btn-grab`, `#btn-throw`, `#btn-place`: Kontextabhängige Aktions-Buttons unten rechts.
- `#btn-mission-board`, `#story-modal`, `#mission-list`, `#shop-list`, `#btn-close-story`, `#btn-travel-plane`: Missionen-Board & Shop UI.

