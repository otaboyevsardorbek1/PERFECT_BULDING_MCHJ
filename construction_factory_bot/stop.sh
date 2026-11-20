#!/bin/bash
# =====================================================
# Qurilish Korxonasi — xizmatlarni to'xtatish (lokal rejim)
# Docker uchun: docker compose down
# =====================================================
cd "$(dirname "$0")"

GREEN='\033[0;32m'; YELLOW='\033[1;33m'; BLUE='\033[0;34m'; NC='\033[0m'
API_PORT="${API_PORT:-8000}"
WEB_PORT="${WEB_PORT:-3000}"

echo -e "${BLUE}=== TO'XTATISH ===${NC}"

stop_pid() {  # stop_pid <nom> <pid-fayl>
    local name="$1" pidf="$2"
    if [ -f "$pidf" ]; then
        local pid; pid="$(cat "$pidf")"
        if ps -p "$pid" >/dev/null 2>&1; then
            kill -15 "$pid" 2>/dev/null
            sleep 1
            ps -p "$pid" >/dev/null 2>&1 && kill -9 "$pid" 2>/dev/null
            echo -e "${GREEN}✓ $name to'xtatildi${NC}"
        else
            echo -e "${YELLOW}⚠ $name allaqachon to'xtagan${NC}"
        fi
        rm -f "$pidf"
    fi
}

stop_pid "Bot" pids/bot.pid
stop_pid "Web" pids/web.pid
stop_pid "API" pids/api.pid

# Portlarni bo'shatish (faqat lokal jarayonlar uchun)
for p in "$WEB_PORT" "$API_PORT"; do
    if command -v fuser >/dev/null 2>&1 && fuser "$p/tcp" >/dev/null 2>&1; then
        echo -e "${YELLOW}⚠ $p-port bo'shatilmoqda${NC}"
        fuser -k "$p/tcp" 2>/dev/null
    fi
done

echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN}✅ Barcha lokal xizmatlar to'xtatildi${NC}"
echo -e "   (Docker ishlayotgan bo'lsa: docker compose down)${NC}"
echo -e "${BLUE}========================================${NC}"