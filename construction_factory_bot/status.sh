#!/bin/bash
# =====================================================
# Qurilish Korxonasi — xizmatlar holati
# =====================================================
cd "$(dirname "$0")"

GREEN='\033[0;32m'; RED='\033[0;31m'; BLUE='\033[0;34m'; NC='\033[0m'
API_PORT="${API_PORT:-8000}"
WEB_PORT="${WEB_PORT:-3000}"

echo -e "${BLUE}=== XIZMATLAR HOLATI ===${NC}"

check_pid() {
    local name="$1" pidf="$2" url="$3"
    if [ -f "$pidf" ] && ps -p "$(cat "$pidf")" >/dev/null 2>&1; then
        echo -e "  ${GREEN}●${NC} $name: ishlayapti (PID $(cat "$pidf"))  $url"
    else
        echo -e "  ${RED}●${NC} $name: to'xtagan"
    fi
}

check_pid "API" pids/api.pid "http://localhost:${API_PORT}"
check_pid "Web" pids/web.pid "http://localhost:${WEB_PORT}"
check_pid "Bot" pids/bot.pid ""

echo -e "${BLUE}=== HTTP TEKSHIRUV ==="
printf "  API  /health : "; curl -s -o /dev/null -w "%{http_code}\n" -m 5 "http://127.0.0.1:${API_PORT}/health" || echo "yo'q"
printf "  Web  /health : "; curl -s -o /dev/null -w "%{http_code}\n" -m 5 "http://127.0.0.1:${WEB_PORT}/health" || echo "yo'q"
printf "  Web  /m/     : "; curl -s -o /dev/null -w "%{http_code}\n" -m 5 "http://127.0.0.1:${WEB_PORT}/m/" || echo "yo'q"

# Docker ishlatilayotgan bo'lsa
if command -v docker >/dev/null 2>&1 && docker compose ps >/dev/null 2>&1; then
    echo -e "${BLUE}=== DOCKER COMPOSE ===${NC}"
    docker compose ps 2>/dev/null
fi