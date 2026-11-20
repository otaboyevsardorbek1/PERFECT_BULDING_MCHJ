#!/bin/bash
# =====================================================
# Qurilish Korxonasi — barcha xizmatlarni lokal ishga tushirish
# (Docker'siz: FastAPI + Node.js web + Telegram bot)
#
# Ishlatish:  ./run.sh
# To'xtatish: ./stop.sh
# Holat:      ./status.sh
# =====================================================
set -u

cd "$(dirname "$0")"

GREEN='\033[0;32m'; YELLOW='\033[1;33m'; RED='\033[0;31m'; BLUE='\033[0;34m'; NC='\033[0m'

API_PORT="${API_PORT:-8000}"
WEB_PORT="${WEB_PORT:-3000}"

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}   QURILISH KORXONASI — STARTUP        ${NC}"
echo -e "${BLUE}========================================${NC}"

# 1) .env (set -a bilan xavfsiz yuklash — qiymatlardagi bo'shliqlar saqlanadi)
if [ -f .env ]; then
    set -a
    # shellcheck disable=SC1091
    . ./.env
    set +a
    echo -e "${GREEN}✓ .env yuklandi${NC}"
else
    echo -e "${RED}✗ .env topilmadi. Avval: cp .env.example .env  va BOT_TOKEN/ADMIN_IDS ni to'ldiring${NC}"
    exit 1
fi

# 2) Virtual muhit
if [ ! -d venv ]; then
    echo -e "${YELLOW}⚠ venv yaratilmoqda...${NC}"
    python3 -m venv venv || { echo -e "${RED}✗ venv yaratilmadi${NC}"; exit 1; }
fi
# shellcheck disable=SC1091
source venv/bin/activate

# 3) Kutubxonalar
python -c "import fastapi" 2>/dev/null || {
    echo -e "${YELLOW}⚠ Kutubxonalar o'rnatilmoqda...${NC}"
    pip install -q -r requirements.txt || { echo -e "${RED}✗ pip install xatosi${NC}"; exit 1; }
}

# 4) Ishchi papkalar
mkdir -p logs pids reports/excel reports/charts backups

# 5) Oldingi jarayonlarni to'xtatish
for f in pids/api.pid pids/web.pid pids/bot.pid; do
    [ -f "$f" ] && kill -15 "$(cat "$f")" 2>/dev/null
    rm -f "$f"
done
sleep 1

start() {  # start <nom> <pid-fayl> <log-fayl> <buyruq...>
    local name="$1" pidf="$2" logf="$3"; shift 3
    nohup "$@" > "$logf" 2>&1 &
    echo $! > "$pidf"
    echo -e "${GREEN}✓ $name ishga tushdi (PID $(cat "$pidf"))${NC}"
}

# 6) Xizmatlar
echo -e "${BLUE}▶ API (FastAPI) :${NC} http://localhost:${API_PORT}"
start "API" pids/api.pid logs/api.log \
    python -m uvicorn dashboard.app:app --host 0.0.0.0 --port "$API_PORT"

echo -e "${BLUE}▶ Web (Node.js):${NC} http://localhost:${WEB_PORT}"
PORT="$WEB_PORT" PY_API_URL="http://127.0.0.1:${API_PORT}" \
    start "Web" pids/web.pid logs/web.log \
    node web/server.js

echo -e "${BLUE}▶ Telegram bot :${NC} python main.py"
start "Bot" pids/bot.pid logs/bot.log python main.py

echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN}✅ TAYYOR${NC}"
echo -e "  Desktop : http://localhost:${WEB_PORT}"
echo -e "  Mobil   : http://localhost:${WEB_PORT}/m/"
echo -e "  API     : http://localhost:${API_PORT}/health  (docs: /docs)"
echo -e "  Loglar  : logs/{api,web,bot}.log"
echo -e "${YELLOW}⏹ To'xtatish: ./stop.sh${NC}"
echo -e "${BLUE}========================================${NC}"