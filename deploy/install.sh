#!/usr/bin/env bash
set -euo pipefail

# AutoWin Studio Server Installer
# Usage: sudo bash install.sh

APP_NAME="autowin-server"
INSTALL_DIR="/opt/${APP_NAME}"
DATA_DIR="/var/lib/${APP_NAME}"
SERVICE_NAME="${APP_NAME}"
DEFAULT_PORT=80
INTERNAL_PORT=8680

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

info()  { echo -e "${BLUE}[INFO]${NC} $*"; }
ok()    { echo -e "${GREEN}[ OK ]${NC} $*"; }
warn()  { echo -e "${YELLOW}[WARN]${NC} $*"; }
fail()  { echo -e "${RED}[FAIL]${NC} $*"; exit 1; }
step()  { echo -e "\n${CYAN}${BOLD}>>> $*${NC}"; }

# Banner
echo ""
echo -e "${BOLD}${CYAN}┌──────────────────────────────────────────┐${NC}"
echo -e "${BOLD}${CYAN}│     AutoWin Studio Server Installer      │${NC}"
echo -e "${BOLD}${CYAN}└──────────────────────────────────────────┘${NC}"

# Read version from version.txt if available
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PARENT_DIR="$(dirname "$SCRIPT_DIR")"
VERSION="unknown"
BUILD_TIME=""
if [[ -f "${SCRIPT_DIR}/version.txt" ]]; then
  VERSION=$(grep '^version=' "${SCRIPT_DIR}/version.txt" | cut -d= -f2 || echo "unknown")
  BUILD_TIME=$(grep '^buildTime=' "${SCRIPT_DIR}/version.txt" | cut -d= -f2 || echo "")
elif [[ -f "${PARENT_DIR}/version.txt" ]]; then
  VERSION=$(grep '^version=' "${PARENT_DIR}/version.txt" | cut -d= -f2 || echo "unknown")
  BUILD_TIME=$(grep '^buildTime=' "${PARENT_DIR}/version.txt" | cut -d= -f2 || echo "")
fi
echo -e "  版本: ${BOLD}${VERSION}${NC}"
[[ -n "$BUILD_TIME" ]] && echo -e "  构建: ${BUILD_TIME}"
echo ""

# --- Preflight ---
if [[ $EUID -ne 0 ]]; then
  fail "请使用 root 权限运行: sudo bash install.sh"
fi

if ! grep -qiE "ubuntu|debian" /etc/os-release 2>/dev/null; then
  warn "此安装脚本针对 Ubuntu/Debian 设计，其他系统可能需要调整。"
fi

# --- Step 1: Check & Install Dependencies ---
step "步骤 1/6: 检查运行环境"

DEPS_INSTALLED=0
DEPS_TOTAL=0

check_and_install() {
  local name="$1"
  local cmd="$2"
  local install_cmd="$3"
  DEPS_TOTAL=$((DEPS_TOTAL + 1))

  if command -v "$cmd" &>/dev/null; then
    ok "$name 已安装: $(command -v "$cmd")"
    DEPS_INSTALLED=$((DEPS_INSTALLED + 1))
    return 0
  else
    warn "$name 未安装"
    if [[ -n "$install_cmd" ]]; then
      info "正在自动安装 $name ..."
      eval "$install_cmd" 2>&1 | tail -3
      if command -v "$cmd" &>/dev/null; then
        ok "$name 安装成功"
        DEPS_INSTALLED=$((DEPS_INSTALLED + 1))
        return 0
      fi
    fi
    return 1
  fi
}

# Node.js (>= 18)
NODE_OK=false
if command -v node &>/dev/null; then
  NODE_VER=$(node -v | sed 's/v//' | cut -d. -f1)
  if [[ "$NODE_VER" -ge 18 ]]; then
    ok "Node.js 已安装: $(node -v)"
    DEPS_INSTALLED=$((DEPS_INSTALLED + 1)); DEPS_TOTAL=$((DEPS_TOTAL + 1))
    NODE_OK=true
  else
    warn "Node.js 版本过低 ($(node -v))，需要 >= 18"
    DEPS_TOTAL=$((DEPS_TOTAL + 1))
  fi
else
  DEPS_TOTAL=$((DEPS_TOTAL + 1))
  warn "Node.js 未安装"
fi

if [[ "$NODE_OK" != "true" ]]; then
  info "正在安装 Node.js 20.x ..."
  if command -v curl &>/dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  elif command -v wget &>/dev/null; then
    wget -qO- https://deb.nodesource.com/setup_20.x | bash -
  fi
  apt-get install -y nodejs 2>&1 | tail -3
  if command -v node &>/dev/null && [[ "$(node -v | sed 's/v//' | cut -d. -f1)" -ge 18 ]]; then
    ok "Node.js 安装成功: $(node -v)"
    DEPS_INSTALLED=$((DEPS_INSTALLED + 1))
  else
    fail "Node.js 安装失败，请手动安装 Node.js >= 18"
  fi
fi

# Nginx
check_and_install "Nginx" "nginx" "apt-get install -y nginx"

# Python3 (optional)
DEPS_TOTAL=$((DEPS_TOTAL + 1))
if command -v python3 &>/dev/null; then
  ok "Python3 已安装: $(python3 --version 2>&1)"
  DEPS_INSTALLED=$((DEPS_INSTALLED + 1))
else
  warn "Python3 未安装（可选，环境检查功能需要）"
  info "正在安装 Python3 ..."
  apt-get install -y python3 2>&1 | tail -3
  if command -v python3 &>/dev/null; then
    ok "Python3 安装成功"
    DEPS_INSTALLED=$((DEPS_INSTALLED + 1))
  fi
fi

# Helm (optional)
DEPS_TOTAL=$((DEPS_TOTAL + 1))
if command -v helm &>/dev/null; then
  ok "Helm 已安装: $(helm version --short 2>/dev/null)"
  DEPS_INSTALLED=$((DEPS_INSTALLED + 1))
else
  warn "Helm 未安装（可选，Helm Chart 生成器需要）"
fi

echo ""
info "依赖检查完成: ${DEPS_INSTALLED}/${DEPS_TOTAL} 已就绪"

# --- Step 2: Port Configuration ---
step "步骤 2/6: 配置端口"
echo ""
echo -e "  ${BOLD}前端展示端口${NC}：用户在浏览器中访问的端口（Nginx 监听）"
echo -e "  ${BOLD}内部服务端口${NC}：Node.js 应用监听的端口（仅本地访问）"
echo ""
read -p "  前端展示端口 [${DEFAULT_PORT}]: " INPUT_PORT
FRONTEND_PORT="${INPUT_PORT:-${DEFAULT_PORT}}"

read -p "  内部服务端口 [${INTERNAL_PORT}]: " INPUT_INTERNAL
INTERNAL_PORT="${INPUT_INTERNAL:-${INTERNAL_PORT}}"

echo ""
info "前端端口: ${FRONTEND_PORT}  |  内部端口: ${INTERNAL_PORT}"

# --- Step 3: Install Files ---
step "步骤 3/6: 安装文件"

SOURCE_DIR="$PARENT_DIR"
if [[ ! -f "${SOURCE_DIR}/package.json" ]]; then
  SOURCE_DIR="$SCRIPT_DIR"
fi
if [[ ! -f "${SOURCE_DIR}/package.json" ]]; then
  fail "找不到安装包，请确认解压完整"
fi

info "安装目录: ${INSTALL_DIR}"
mkdir -p "${INSTALL_DIR}"
cp -r "${SOURCE_DIR}/." "${INSTALL_DIR}/" 2>/dev/null || true
ok "文件复制完成"

# --- Step 4: Install Node Dependencies ---
step "步骤 4/6: 安装 Node.js 依赖"

cd "${INSTALL_DIR}"
npm install --production --no-optional 2>&1 | tail -3
ok "依赖安装完成"

# Create data directory and user
mkdir -p "${DATA_DIR}"
if ! id "${APP_NAME}" &>/dev/null; then
  useradd --system --no-create-home --shell /usr/sbin/nologin "${APP_NAME}" 2>/dev/null || true
fi
chown -R "${APP_NAME}:${APP_NAME}" "${DATA_DIR}" "${INSTALL_DIR}"

# --- Step 5: Configure Services ---
step "步骤 5/6: 配置服务"

# systemd
info "配置 systemd 服务..."
NODE_BIN=$(command -v node)
cat > "/etc/systemd/system/${SERVICE_NAME}.service" << SVCEOF
[Unit]
Description=AutoWin Studio Server
After=network.target

[Service]
Type=simple
User=${APP_NAME}
Group=${APP_NAME}
WorkingDirectory=${INSTALL_DIR}
ExecStart=${NODE_BIN} src/server/server.js
Restart=on-failure
RestartSec=5
Environment=NODE_ENV=production
Environment=AUTOWIN_PORT=${INTERNAL_PORT}
Environment=AUTOWIN_DATA_DIR=${DATA_DIR}

[Install]
WantedBy=multi-user.target
SVCEOF

systemctl daemon-reload
systemctl enable "${SERVICE_NAME}" 2>/dev/null
systemctl restart "${SERVICE_NAME}"
sleep 2

if systemctl is-active --quiet "${SERVICE_NAME}"; then
  ok "服务启动成功"
else
  warn "服务启动异常，查看日志: journalctl -u ${SERVICE_NAME} -n 20"
fi

# Nginx
info "配置 Nginx 反向代理..."
cat > "/etc/nginx/sites-available/${APP_NAME}.conf" << NGINXEOF
server {
    listen ${FRONTEND_PORT};
    server_name _;

    client_max_body_size 10m;

    location / {
        proxy_pass http://127.0.0.1:${INTERNAL_PORT};
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_read_timeout 86400;
        proxy_send_timeout 86400;
    }
}
NGINXEOF

ln -sf "/etc/nginx/sites-available/${APP_NAME}.conf" "/etc/nginx/sites-enabled/"
if [[ "${FRONTEND_PORT}" == "80" ]] && [[ -f "/etc/nginx/sites-enabled/default" ]]; then
  warn "端口 80 与默认站点冲突，已移除默认站点"
  rm -f "/etc/nginx/sites-enabled/default"
fi

if nginx -t 2>/dev/null; then
  systemctl reload nginx
  ok "Nginx 配置完成"
else
  warn "Nginx 配置有误，请检查: nginx -t"
fi

# Firewall
if command -v ufw &>/dev/null && ufw status 2>/dev/null | grep -q "active"; then
  ufw allow "${FRONTEND_PORT}/tcp" >/dev/null 2>&1
  ok "防火墙已开放端口 ${FRONTEND_PORT}"
fi

# --- Step 6: Done ---
step "步骤 6/6: 安装完成"

SERVER_IP=$(hostname -I 2>/dev/null | awk '{print $1}' || echo "服务器IP")
echo ""
echo -e "${BOLD}${GREEN}┌──────────────────────────────────────────┐${NC}"
echo -e "${BOLD}${GREEN}│          安装成功！                       │${NC}"
echo -e "${BOLD}${GREEN}└──────────────────────────────────────────┘${NC}"
echo ""
echo -e "  ${BOLD}访问地址:${NC}  http://${SERVER_IP}:${FRONTEND_PORT}"
echo ""
echo -e "  ${BOLD}常用命令:${NC}"
echo -e "    查看状态:  systemctl status ${SERVICE_NAME}"
echo -e "    查看日志:  journalctl -u ${SERVICE_NAME} -f"
echo -e "    重启服务:  systemctl restart ${SERVICE_NAME}"
echo -e "    停止服务:  systemctl stop ${SERVICE_NAME}"
echo -e "    卸载:      bash ${INSTALL_DIR}/deploy/uninstall.sh"
echo ""
