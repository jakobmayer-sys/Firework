# TASKS – 3D-Studio

- [x] **Task 1: 3D-Viewer (`index.html`) erstellen**
  Erstelle `games/3d-studio/index.html`, die `<model-viewer src="modell.glb" camera-controls auto-rotate style="width:100vw;height:100vh;background:#0f172a;"></model-viewer>` über `https://ajax.googleapis.com/ajax/libs/model-viewer/3.4.0/model-viewer.min.js` lädt, plus einen Touch-Button unten rechts zum Umschalten zwischen 3D-Ansicht (`modell.glb`) und Render-Bild (`preview.png`).

- [x] **Task 2: 3D-Modell (`build_scene.py`) bauen & rendern**
  Erstelle `games/3d-studio/build_scene.py`. Leere die Szene (`bpy.ops.wm.read_factory_settings(use_empty=True)`). Modelliere einen Low-Poly-Formel-1-Rennwagen mit 4 separaten Rädern (`Wheel_FL`, `Wheel_FR`, `Wheel_RL`, `Wheel_RR`) exakt auf `z = 0`, Front-/Heckflügel, Cockpit und Fahrerhelm. Füge `SUN`-Licht und Kamera hinzu, rendere `preview.png` (800x600) und exportiere `modell.glb` via `xvfb-run -a blender -b -P build_scene.py`.

- [x] **Task 3: Selbstkontrolle & QA-Test**
  Prüfe `preview.png` (visuell und per kurzem Python-Pixelcheck gegen schwarze/einfarbige Bilder) sowie ob `modell.glb` existiert. Korrigiere Fehler bei Bedarf und führe `node /workspaces/Firework/test.js` aus. QA-Test bestanden.
