#!/usr/bin/env bash
set -uo pipefail

ROOT_DIR="/workspaces/Firework"
ACTIVE_FILE="$ROOT_DIR/.active_project"
LCK_FILE="/tmp/autopilot.lock"

if [ ! -f "$ACTIVE_FILE" ]; then
  echo "=== ERROR: .active_project fehlt! ==="
  exit 1
fi

PROJ=$(tr -d '[:space:]' < "$ACTIVE_FILE")
PROJ_DIR="$ROOT_DIR/games/$PROJ"

if [ ! -d "$PROJ_DIR" ]; then
  echo "=== ERROR: Projektordner $PROJ_DIR existiert nicht! ==="
  exit 1
fi

if [ -e "$LCK_FILE" ]; then
  echo "=== ERROR: Autopilot läuft bereits ($LCK_FILE) ==="
  exit 1
fi

touch "$LCK_FILE"
trap 'rm -f "$LCK_FILE"; echo "=== Autopilot beendet ==="' EXIT

if ! curl -s --max-time 2 http://127.0.0.1:3001/v1/models >/dev/null; then
  echo "=== Starte FreeLLMAPI auf Port 3001... ==="
  setsid npm --prefix ~/freellmapi run dev </dev/null >/tmp/freellmapi.log 2>&1 & sleep 5
  sleep 3
fi

cd "$PROJ_DIR"
git -C "$ROOT_DIR" add -A && git -C "$ROOT_DIR" commit -m "Auto-Backup ($PROJ)" >/dev/null 2>&1 || true

FAIL_COUNT=0
get_completed_tasks_count() {
  grep -o -- "- [x]" "$PROJ_DIR/TASKS.md" 2>/dev/null | wc -l || true | tr -d '[:space:]'
}

echo "=== Autopilot gestartet für Projekt: $PROJ ==="

while grep -qF -- "- [ ]" "$PROJ_DIR/TASKS.md"; do
  echo "=========================================="
  echo "=== Projekt: $PROJ | Prüfe nächsten Task ==="
  echo "=========================================="

  prev_completed=$(get_completed_tasks_count)
  echo "=== Abgeschlossene Tasks bisher: $prev_completed ==="
  echo "=== Starte Cline (Timeout 600s)... ==="

  set +e
  timeout 600s cline -y "Lies TASKS.md und .clinerules im aktuellen Ordner ($PROJ_DIR), arbeite den ersten offenen Punkt (- [ ]) ab, teste mit node $ROOT_DIR/test.js, hake ihn in TASKS.md als (- [x]) ab und protokolliere kurz in PROGRESS.md." < /dev/null
  cline_exit=$?
  

  curr_completed=$(get_completed_tasks_count)

  if [ "$curr_completed" -gt "$prev_completed" ]; then
    echo "=== SUCCESS: Task abgehakt! ==="
    FAIL_COUNT=0
    git -C "$ROOT_DIR" add -A && git -C "$ROOT_DIR" commit -m "[$PROJ] Task abgeschlossen" >/dev/null 2>&1 || true
    git -C "$ROOT_DIR" push || echo "=== WARNING: git push fehlgeschlagen, mache weiter... ==="
    echo "=== Warte 65 Sekunden (API-Cooldown-Schutz)... ==="
    sleep 65
  else
    FAIL_COUNT=$((FAIL_COUNT + 1))
    echo "=== WARNING: Kein Task abgeschlossen (Exit: $cline_exit). Fehler: $FAIL_COUNT / 300 ==="

    if [ "$FAIL_COUNT" -ge 300 ]; then
      echo "=== ERROR: 30 Fehlversuche in Folge. Stoppe Autopilot. ==="
      exit 1
    fi

    if [ "$FAIL_COUNT" -le 3 ]; then
      wait_time=65
    elif [ "$FAIL_COUNT" -le 6 ]; then
      wait_time=180
    else
      wait_time=30
    fi

    echo "=== Warte $wait_time Sekunden vor nächstem Versuch... ==="
    sleep "$wait_time"
  fi
done

echo "=== Alle Tasks für $PROJ erledigt! Finaler Git Push... ==="
git -C "$ROOT_DIR" add -A && git -C "$ROOT_DIR" commit -m "[$PROJ] Alle Tasks erledigt" >/dev/null 2>&1 || true
git -C "$ROOT_DIR" push || true
echo "=== Autopilot fertig ==="
