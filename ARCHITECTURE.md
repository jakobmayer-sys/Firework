# Architektur-Spezifikation: Pyro-Kurier & Hafenfest

## 1. Globale Schnittstellen (window.*)
- `window.GAME_SIM`: `{ chapter: 1, money: 250, chaosScore: 0, applause: 50, activeSlot: 0, isFlyingPlane: false, showCamActive: false, inventory: [Infinity, 10, 5, 3, 2, Infinity] }`
  * Slots: `0` = China-Böller, `1` = Standard-Rakete, `2` = 3er-Cluster-Rakete, `3` = Gold-Vulkan, `4` = Mega-Abriss-Fass, `5` = Raketen-Gurt.
- `window.World`: `{ init(scene), loadChapter(chapterNum), clearWorld(), update(dt), getGroundHeight(x, z), isWater(x, z), getDestructibles(), getMissionTargetPos(), startPlaneSequence(nextChapter, onComplete) }`
- `window.Player`: `{ init(scene), update(dt, input), getPosition(), getRotationY(), setVisible(bool), setPosition(x, y, z), triggerDive(), triggerTumble(impulseVec), holdItemMesh(slotIndex), getHeldWorldPos() }`
- `window.Fireworks`: `{ init(scene), update(dt), throwFirecracker(origin, dir), placeAndIgnite(slotIndex, pos, targetNpc), bundleRockets(), getActiveExplosions() }`
- `window.NPCs`: `{ init(scene, count), update(dt), getNearestNPC(pos, maxDist), attachRocketToNPC(npc, rocketObj), reactToExplosion(pos, radius, isHarmful) }`
- `window.Story`: `{ init(), getCurrentMission(), onAction(eventType, amount), claimReward(), buyUpgrade(upgradeId), openModal(), closeModal() }`
- `window.AudioEngine`: `{ init(), playFuse(), playCrack(), playWhistle(), playBoom(size), playApplause(), playBoo(), playSplash(), playCrash() }`

## 2. Feste HTML-IDs (index.html)
- Canvas-Container: `#game-canvas`
- Klemmbrett-HUD oben links: `#hud-clipboard`, `#hud-chapter`, `#hud-money`, `#hud-chaos`, `#hud-applause-fill`, `#hud-mission-title`, `#hud-mission-progress`, `#btn-open-missions`, `#btn-settings`
- Richtungs-Pfeil & Floating-Popups: `#target-arrow`, `#floating-popups`
- Pyro-Glas-Leiste unten mittig: `#pyro-bar` mit 6 Kapseln `#slot-0` bis `#slot-5` + `#btn-bundle`
- Touch-Steuerung: `#joystick-zone`, `#joystick-knob`, `#camera-zone`
- Kontext-Buttons unten rechts: `#btn-action-primary` (Text wechselt je nach Slot!), `#btn-action-bind` (nur bei Raketen sichtbar), `#btn-jump`, `#btn-showcam`
- Modals: `#modal-missions` (mit `#mission-list`, `#shop-list`, `#btn-claim-mission`, `#btn-fly-next`, `#btn-close-missions`), `#modal-settings`
