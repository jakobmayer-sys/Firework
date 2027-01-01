# Projekt-Gedächtnis (Memory Bank)
- **Basis-Setup:** Three.js r128, globale Schnittstellen (`window.GAME_SIM`, `World`, `Player`, `Fireworks`, `NPCs`, `Story`, `AudioEngine`), Klemmbrett-HUD (`#hud-clipboard`) und 6-Slot-Pyro-Leiste (`#pyro-bar`) stehen.
- **HOTFIX Schwarzer Bildschirm:** Behebt `gpack is not defined` Crash beim Spielstart. Variable `pack` wurde in `gpack` umbenannt und Geometry von `BoxGeometry` auf `CylinderGeometry + SphereGeometry` aktualisiert (Three.js r128 hat kein CapsuleGeometry). Spieler-Mesh steht nun korrekt beim Start ohne schwarzen Bildschirm.
