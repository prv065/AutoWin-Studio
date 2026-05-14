#!/usr/bin/env bash

set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

info()  { echo -e "${BLUE}[INFO]${NC} $*"; }
ok()    { echo -e "${GREEN}[OK]${NC}   $*"; }
warn()  { echo -e "${YELLOW}[WARN]${NC} $*"; }
err()   { echo -e "${RED}[ERROR]${NC} $*" >&2; }
header() { echo -e "\n${BOLD}${CYAN}═══ $* ═══${NC}\n"; }

if [ "${EUID:-$(id -u)}" -ne 0 ]; then
  err "请使用 root 或 sudo 执行: sudo bash deploy/install.sh"
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PACKAGE_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

DEFAULTS_SERVICE_NAME="autowin-server"
DEFAULTS_INSTALL_DIR="/opt/${DEFAULTS_SERVICE_NAME}"
DEFAULTS_DATA_DIR="/var/lib/${DEFAULTS_SERVICE_NAME}"
DEFAULTS_RUN_USER="${DEFAULTS_SERVICE_NAME}"
DEFAULTS_RUN_GROUP="${DEFAULTS_SERVICE_NAME}"
DEFAULTS_SERVICE_PORT=8680
DEFAULTS_PUBLIC_PORT=9070
DEFAULTS_INSTALL_NGINX=0

SERVICE_NAME="${SERVICE_NAME:-$DEFAULTS_SERVICE_NAME}"
INSTALL_DIR="${INSTALL_DIR:-$DEFAULTS_INSTALL_DIR}"
DATA_DIR="${DATA_DIR:-$DEFAULTS_DATA_DIR}"
RUN_USER="${RUN_USER:-$DEFAULTS_RUN_USER}"
RUN_GROUP="${RUN_GROUP:-$DEFAULTS_RUN_GROUP}"
SERVICE_PORT="${SERVICE_PORT:-$DEFAULTS_SERVICE_PORT}"
PUBLIC_PORT="${PUBLIC_PORT:-$DEFAULTS_PUBLIC_PORT}"
INSTALL_NGINX="${INSTALL_NGINX:-$DEFAULTS_INSTALL_NGINX}"

check_command() {
  if command -v "$1" >/dev/null 2>&1; then
    local ver
    case "$1" in
      node)  ver=$(node --version 2>/dev/null || echo "unknown") ;;
      npm)   ver=$(npm --version 2>/dev/null || echo "unknown") ;;
      *)     ver="installed" ;;
    esac
    ok "$1 ${ver:+($ver)}"
    return 0
  else
    err "未找到: $1"
    return 1
  fi
}

auto_install_nodejs() {
  local OS_ID=$(grep '^ID=' /etc/os-release 2>/dev/null | cut -d'"' -f2 || echo "unknown")
  info "正在自动安装 Node.js >= 18 ..."

  case "$OS_ID" in
    ubuntu|debian)
      apt-get update -qq && \
      apt-get install -y -qq curl gnupg ca-certificates && \
      curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && \
      apt-get install -y -qq nodejs
      ;;
    centos|rhel|rocky|alma)
      yum install -y -q curl && \
      curl -fsSL https://rpm.nodesource.com/setup_20.x | bash - && \
      yum install -y -q nodejs
      ;;
    fedora)
      dnf install -y -q curl && \
      dnf module enable -y nodejs:20 && \
      dnf install -y -q nodejs
      ;;
    *)
      err "不支持的操作系统: ${OS_ID}，请手动安装 Node.js >= 18"
      return 1
      ;;
  esac

  if command -v node >/dev/null 2>&1; then
    NODE_VER=$(node --version 2>/dev/null | sed 's/^v//')
    ok "Node.js 自动安装成功: v${NODE_VER}"
    return 0
  else
    err "Node.js 自动安装失败"
    return 1
  fi
}

auto_install_npm() {
  info "正在自动安装 npm ..."
  local OS_ID=$(grep '^ID=' /etc/os-release 2>/dev/null | cut -d'"' -f2 || echo "unknown")

  case "$OS_ID" in
    ubuntu|debian)
      apt-get install -y -qq npm
      ;;
    centos|rhel|rocky|alma|fedora)
      yum install -y -q npm 2>/dev/null || dnf install -y -q npm
      ;;
    *)
      err "不支持的操作系统: ${OS_ID}，请手动安装 npm"
      return 1
      ;;
  esac

  if command -v npm >/dev/null 2>&1; then
    NPM_VER=$(npm --version 2>/dev/null)
    ok "npm 自动安装成功: v${NPM_VER}"
    return 0
  else
    err "npm 自动安装失败"
    return 1
  fi
}

header "AutoWin Studio Web Server 安装向导"

echo -e "${BOLD}本安装脚本将执行以下操作:${NC}"
echo "  1. 检测运行环境（Node.js、npm、systemd 等）"
echo "  2. 创建系统用户和目录"
echo "  3. 同步发布文件到安装目录"
echo "  4. 安装 Node 运行依赖"
echo "  5. 配置 systemd 服务"
echo "  6. （可选）配置 Nginx 反向代理"
echo "  7. 启动服务并验证"
echo ""

read -rp "是否继续安装? [Y/n]: " confirm
case "${confirm,,}" in
  n|no|N|NO) err "用户取消安装"; exit 1 ;;
esac

header "Step 1/6 - 基础环境检测"

FAIL_COUNT=0

if [ ! -f "${PACKAGE_ROOT}/package.json" ] || [ ! -f "${PACKAGE_ROOT}/src/server/server.js" ]; then
  err "当前目录不是有效的 AutoWin Studio 服务端发布包"
  echo "[HINT] 请先执行: tar -xzf autowin-studio-server-*.tar.gz && cd autowin-studio-server-*"
  exit 1
fi
ok "发布包校验通过: ${PACKAGE_ROOT}"

echo ""
echo -e "${BOLD}检测必需组件...${NC}"

NODE_VER=""
NODE_NEED_INSTALL=0
NPM_NEED_INSTALL=0

if command -v node >/dev/null 2>&1; then
  NODE_VER=$(node --version 2>/dev/null | sed 's/^v//')
  NODE_MAJOR=$(echo "$NODE_VER" | cut -d. -f1)
  if [ "$NODE_MAJOR" -ge 18 ] 2>/dev/null; then
    ok "Node.js v${NODE_VER} ✓ (要求 >= 18)"
  else
    warn "Node.js 版本过低: v${NODE_VER} (要求 >= 18)，将自动升级..."
    NODE_NEED_INSTALL=1
  fi
else
  warn "Node.js 未安装 (要求 >= 18)，将自动安装..."
  NODE_NEED_INSTALL=1
fi

if command -v npm >/dev/null 2>&1; then
  NPM_VER=$(npm --version 2>/dev/null)
  ok "npm v${NPM_VER} ✓"
else
  warn "npm 未安装，将自动安装..."
  NPM_NEED_INSTALL=1
fi

if command -v systemctl >/dev/null 2>&1; then
  ok "systemctl ✓"
else
  err "systemctl 未找到，当前系统不支持 systemd"
  ((FAIL_COUNT++)) || true
fi

TOTAL_MEM_KB=$(grep MemTotal /proc/meminfo 2>/dev/null | awk '{print $2}' || echo 0)
TOTAL_MEM_GB=$((TOTAL_MEM_KB / 1024 / 1024))
if [ "$TOTAL_MEM_GB" -ge 1 ] 2>/dev/null; then
  ok "系统内存: ${TOTAL_MEM_GB}GB ✓"
else
  warn "无法检测系统内存"
fi

DISK_AVAIL_KB=$(df -k "${PACKAGE_ROOT}" 2>/dev/null | awk 'NR==2{print $4}')
DISK_AVAIL_MB=$((DISK_AVAIL_KB / 1024))
if [ "$DISK_AVAIL_MB" -ge 200 ] 2>/dev/null; then
  ok "磁盘可用空间: ${DISK_AVAIL_MB}MB ✓ (建议 >= 200MB)"
elif [ "$DISK_AVAIL_MB" -ge 50 ] 2>/dev/null; then
  warn "磁盘可用空间: ${DISK_AVAIL_MB}MB (偏小，建议 >= 200MB)"
else
  err "磁盘可用空间不足: ${DISK_AVAIL_MB}MB (需要 >= 200MB)"
  ((FAIL_COUNT++)) || true
fi

OS_ID=$(grep '^ID=' /etc/os-release 2>/dev/null | cut -d'"' -f2 || echo "unknown")
OS_VERSION=$(grep '^VERSION_ID=' /etc/os-release 2>/dev/null | cut -d'"' -f2 || echo "")
ARCH=$(uname -m)
ok "操作系统: ${OS_ID} ${OS_VERSION} (${ARCH})"

if [ "$NODE_NEED_INSTALL" = "1" ] || [ "$NPM_NEED_INSTALL" = "1" ]; then
  echo ""
  header "自动修复缺失环境"

  if [ "$NODE_NEED_INSTALL" = "1" ]; then
    if auto_install_nodejs; then
      NODE_VER=$(node --version 2>/dev/null | sed 's/^v//')
      NODE_MAJOR=$(echo "$NODE_VER" | cut -d. -f1)
      if [ "$NODE_MAJOR" -ge 18 ] 2>/dev/null; then
        ok "Node.js 环境修复成功: v${NODE_VER}"
      else
        err "Node.js 安装后版本仍不满足要求: v${NODE_VER}"
        ((FAIL_COUNT++)) || true
      fi
    else
      err "Node.js 自动安装失败"
      ((FAIL_COUNT++)) || true
    fi
  fi

  if [ "$NPM_NEED_INSTALL" = "1" ]; then
    if ! command -v npm >/dev/null 2>&1 && [ "$NODE_NEED_INSTALL" = "1" ]; then
      info "npm 随 Node.js 一起安装，验证中..."
      sleep 1
    fi
    if ! command -v npm >/dev/null 2>&1; then
      if auto_install_npm; then
        ok "npm 环境修复成功"
      else
        err "npm 自动安装失败"
        ((FAIL_COUNT++)) || true
      fi
    else
      NPM_VER=$(npm --version 2>/dev/null)
      ok "npm 已可用: v${NPM_VER}"
    fi
  fi
fi

if [ "$FAIL_COUNT" -gt 0 ]; then
  err "环境检测失败，有 ${FAIL_COUNT} 项无法自动修复。请手动处理后重试。"
  exit 1
fi

echo ""
ok "所有环境检测通过 ✓ (含自动修复)"

header "Step 2/6 - 安装配置（交互式）"

echo -e "${BOLD}请输入安装配置（直接回车使用默认值）:${NC}"
echo ""

read -rp "  服务名称       [${SERVICE_NAME}]: " input
SERVICE_NAME="${input:-$SERVICE_NAME}"

read -rp "  安装目录       [${INSTALL_DIR}]: " input
INSTALL_DIR="${input:-$INSTALL_DIR}"

read -rp "  数据目录       [${DATA_DIR}]: " input
DATA_DIR="${input:-$DATA_DIR}"

read -rp "  运行用户       [${RUN_USER}]: " input
RUN_USER="${input:-$RUN_USER}"

read -rp "  服务端口       [${SERVICE_PORT}]: " input
SERVICE_PORT="${input:-$SERVICE_PORT}"

if command -v nginx >/dev/null 2>&1; then
  read -rp "  配置 Nginx 反向代理? (可选) [y/N]: " input
  case "${input,,}" in
    y|yes) INSTALL_NGINX=1 ;;
    *) INSTALL_NGINX=0 ;;
  esac
  if [ "$INSTALL_NGINX" = "1" ]; then
    read -rp "    Nginx 对外端口 [9070]: " input
    PUBLIC_PORT="${input:-9070}"
  fi
else
  INSTALL_NGINX=0
fi

echo ""
echo -e "${BOLD}配置确认:${NC}"
echo "  服务名称:   ${SERVICE_NAME}"
echo "  安装目录:   ${INSTALL_DIR}"
echo "  数据目录:   ${DATA_DIR}"
echo "  运行用户:   ${RUN_USER}"
echo "  服务端口:   ${SERVICE_PORT}"
if [ "$INSTALL_NGINX" = "1" ]; then
  echo "  Nginx:      是 (对外端口: ${PUBLIC_PORT})"
else
  echo "  Nginx:      否 (直接访问服务端口)"
fi
echo ""

read -rp "确认以上配置? [Y/n]: " confirm
case "${confirm,,}" in
  n|no|N|NO) err "用户取消安装"; exit 1 ;;
esac

header "Step 3/6 - 创建用户与目录"

if ! getent group "${RUN_GROUP}" >/dev/null 2>&1; then
  groupadd -r "${RUN_GROUP}" && ok "创建组: ${RUN_GROUP}" || err "创建组失败: ${RUN_GROUP}"
else
  ok "组已存在: ${RUN_GROUP}"
fi

if ! id -u "${RUN_USER}" >/dev/null 2>&1; then
  useradd -r -g "${RUN_GROUP}" -m -s /usr/sbin/nologin "${RUN_USER}" && \
    ok "创建用户: ${RUN_USER}" || err "创建用户失败: ${RUN_USER}"
else
  ok "用户已存在: ${RUN_USER}"
fi

mkdir -p "${INSTALL_DIR}" "${DATA_DIR}" "${DATA_DIR}/logs"
chown -R "${RUN_USER}:${RUN_GROUP}" "${INSTALL_DIR}" "${DATA_DIR}"
ok "目录权限设置完成"

header "Step 4/6 - 同步文件 & 安装依赖"

echo "正在同步文件..."
if command -v rsync >/dev/null 2>&1; then
  rsync -a --delete "${PACKAGE_ROOT}/" "${INSTALL_DIR}/"
else
  cp -a "${PACKAGE_ROOT}/." "${INSTALL_DIR}/"
fi
chown -R "${RUN_USER}:${RUN_GROUP}" "${INSTALL_DIR}"
ok "文件同步完成 -> ${INSTALL_DIR}"

cd "${INSTALL_DIR}"
echo "正在安装 Node 运行依赖..."
npm install --omit=dev --no-audit --no-fund --prefix "${INSTALL_DIR}" 2>&1 | tail -3
npm install --no-save express cors cookie-parser multer --omit=dev --no-audit --no-fund 2>&1 | tail -3
ok "依赖安装完成"

header "Step 5/6 - 配置服务"

NODE_BIN="$(command -v node)"
SERVICE_FILE="/etc/systemd/system/${SERVICE_NAME}.service"

cat >"${SERVICE_FILE}" <<SERVICE_EOF
[Unit]
Description=AutoWin Studio Server
Documentation=https://github.com/autowin-studio
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=${RUN_USER}
Group=${RUN_GROUP}
WorkingDirectory=${INSTALL_DIR}
Environment=NODE_ENV=production
Environment=AUTOWIN_PORT=${SERVICE_PORT}
Environment=AUTOWIN_DATA_DIR=${DATA_DIR}
ExecStart=${NODE_BIN} ${INSTALL_DIR}/src/server/server.js
Restart=on-failure
RestartSec=5
StartLimitIntervalSec=60
StartLimitBurst=5
StandardOutput=journal
StandardError=journal
SyslogIdentifier=${SERVICE_NAME}

[Install]
WantedBy=multi-user.target
SERVICE_EOF
ok "systemd 服务文件: ${SERVICE_FILE}"

if [ "${INSTALL_NGINX}" = "1" ] && command -v nginx >/dev/null 2>&1; then
  NGINX_FILE="/etc/nginx/conf.d/${SERVICE_NAME}.conf"
  cat >"${NGINX_FILE}" <<NGINX_EOF
# AutoWin Studio Server - Generated by install.sh
server {
    listen ${PUBLIC_PORT};
    server_name _;

    client_max_body_size 10m;

    location / {
        proxy_pass http://127.0.0.1:${SERVICE_PORT};
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_set_header Connection "";
        proxy_buffering off;
        proxy_cache off;
        proxy_read_timeout 300s;
        proxy_send_timeout 300s;

        # WebSocket support
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
    }

    # Access log with detailed format
    access_log /var/log/nginx/${SERVICE_NAME}-access.log combined;
    error_log /var/log/nginx/${SERVICE_NAME}-error.log;
}
NGINX_EOF
  if nginx -t 2>/dev/null; then
    systemctl reload nginx 2>/dev/null || true
    ok "Nginx 配置完成 -> 端口 ${PUBLIC_PORT}"
  else
    warn "Nginx 配置语法错误，跳过"
  fi
else
  info "跳过 Nginx 配置"
fi

header "Step 6/6 - 启动服务 & 验证"

systemctl daemon-reload
systemctl enable "${SERVICE_NAME}.service"
systemctl restart "${SERVICE_NAME}.service"

sleep 2

if systemctl is-active --quiet "${SERVICE_NAME}.service"; then
  ok "服务启动成功 ✓"
else
  err "服务启动失败！查看日志:"
  echo "  journalctl -u ${SERVICE_NAME}.service -n 50 --no-pager"
  exit 1
fi

SERVER_IP=$(hostname -I 2>/dev/null | awk '{print $1}' || curl -s ifconfig.me 2>/dev/null || echo "<your-server-ip>")

echo ""
echo -e "${GREEN}${BOLD}═══════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}${BOLD}         AutoWin Studio Server 安装成功！              ${NC}"
echo -e "${GREEN}${BOLD}═══════════════════════════════════════════════════════${NC}"
echo ""
echo -e "  ${BOLD}服务信息:${NC}"
echo "    服务名称:   ${SERVICE_NAME}"
echo "    本机访问:   http://127.0.0.1:${SERVICE_PORT}/"
if [ "$INSTALL_NGINX" = "1" ]; then
  echo "    外部访问:   http://${SERVER_IP}:${PUBLIC_PORT}/"
else
  echo "    外部访问:   http://${SERVER_IP}:${SERVICE_PORT}/"
fi
echo "    数据目录:   ${DATA_DIR}"
echo "    日志文件:   ${DATA_DIR}/logs/server.log"
echo "    配置文件:   ${DATA_DIR}/settings.json"
echo ""
echo -e "  ${BOLD}常用管理命令:${NC}"
echo "    查看状态:   systemctl status ${SERVICE_NAME}.service --no-pager"
echo "    启动服务:   systemctl start ${SERVICE_NAME}.service"
echo "    停止服务:   systemctl stop ${SERVICE_NAME}.service"
echo "    重启服务:   systemctl restart ${SERVICE_NAME}.service"
echo "    查看日志:   journalctl -u ${SERVICE_NAME}.service -f --no-pager"
echo "    查看详情:   journalctl -u ${SERVICE_NAME}.service -n 100 --no-pager"
echo "    应用日志:   tail -f ${DATA_DIR}/logs/server.log"
echo "    卸载服务:   bash ${SCRIPT_DIR}/uninstall.sh"
echo ""
echo -e "  ${BOLD}环境检测命令:${NC}"
echo "    Node 版本:  node --version"
echo "    内存占用:   free -h"
echo "    磁盘占用:   df -h ${INSTALL_DIR}"
echo "    端口监听:   ss -tlnp | grep '${SERVICE_PORT}'"
if [ "$INSTALL_NGINX" = "1" ]; then
  echo "    Nginx状态:  nginx -t && systemctl status nginx --no-pager | head -5"
fi
echo "    进程信息:   ps aux | grep 'server.js' | grep -v grep"
echo ""
