# ARCHITECTURE.md - Pyro Chaos Story

## Globale Schnittstellen & Variablen
- `window.GAME_SIM`: `{ chapter, money, chaosScore, activeTool, isFlyingPlane }` - Globaler Spielsimulationszustand.
- `window.World`: Szene, Kamera, Renderer, Low-Poly Strand-Pier & Meer, zivile zerstörbare Gebäude (Strandhütten, Marktstände, Holzhäuser, Wachtürme) und Physik-Bruchstücke (`init`, `createBuildings`, `buildBuilding`, `loadChapter`, `checkExplosion`, `destroyBuilding`, `update`, `render`, `onWindowResize`, `buildings`, `debris`, `triggerCameraShake`, `updateCameraShake`).
- `window.Player`: Third-Person Low-Poly Charakter mit Lauf-Logik & Joystick-Steuerung (`init`, `update`, `mesh`, `position`, `rotation`, `speed`).
- `window.Fireworks`: Pyrotechnik-Modul (`init`, `cycleTool`, `updateHUDTool`, `updateInventoryDisplay`, `bundleItems`, `throwItem`, `placeItem`, `explode`, `update`, `projectiles`, `explosions`, `tools`, `toolNames`, `inventory`, `trajectoryLine`, `targetRing`).
- `window.NPCs`: Passanten-Modul mit Panik-KI, Greif-Mechanik, Seil-Gurt & Rucksack-Raketen (`init`, `createNPC`, `tryAttachRocket`, `triggerPanic`, `update`, `npcs`).
- `window.Story`: Story-Kampagnen-Modul, Missionen, Shop, Flugzeug-Reise (`init`, `openModal`, `closeModal`, `claim`, `buy`, `banner`, `startPlaneTravel`, `update`, `missions`, `shopItems`).
- `window.AudioEngine`: Prozedurales Web-Audio-System (`init`, `ensureContext`, `playFuse`, `playExplosion`, `playLaunch`, `playCollapse`, `playPlane`, `ctx`).

## DOM Elemente & IDs
- `#game-container`: Hauptcontainer für Three.js Canvas.
- `#hud`: Spiel-HUD (Kapitel, Geld, Chaos-Score).
- `#hud-stats`: Statistik-Container im HUD.
- `#chapter-label`: Kapitel Anzeige im HUD.
- `#money-label`: Geld Anzeige im HUD.
- `#chaos-label`: Chaos-Score Anzeige im HUD.
- `#tool-label`: Aktives Werkzeug Anzeige im HUD.
- `#touch-overlay`: Touch-Steuerungs-Overlay für mobile Geräte.
- `#joystick-zone`, `#joystick-base`, `#joystick-stick`: Virtueller Touch-Joystick links für Charakterbewegung.
- `#camera-zone`: Touch-Bereich für freie Kamera-Drehung rechts.
- `#action-buttons`, `#btn-grab`, `#btn-throw`, `#btn-place`, `#btn-bundle`: Kontextabhängige Aktions-Buttons unten rechts (Greifen/Anbinden, In Hand anzünden & Werfen, Platzieren, Bündeln).
- `#btn-mission-board`: Missions-Board Button im HUD zum Öffnen der Kampagne & des Shops.
- `#story-modal`: Missions- & Shop-Modal-Dialog.
- `#mission-list`: Missionsliste Container im Modal.
- `#shop-list`: Shopliste Container im Modal.
- `#btn-close-story`: Schließen-Button im Modal.
- `#btn-travel-plane`: Flugzeug-Reise-Button im Modal für Kapitelwechsel.
- `#completion-banner`: Erfolgs- und Benachrichtigungsbanner für Missionen und Shop.


