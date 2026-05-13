#!/usr/bin/env bash
set -euo pipefail

APP_NAME="autowin-server"
INSTALL_DIR="/opt/${APP_NAME}"
DATA_DIR="/var/lib/${APP_NAME}"

RED='\033[0;31m'
GREEN='\033[0;32m'
NC='\033[0m'

info()  { echo -e "${GREEN}[INFO]${NC} $*"; }

if [[ $EUID -ne 0 ]]; then
  echo -e "${RED}[ERROR]${NC} 请使用 root 权限运行: sudo bash uninstall.sh"
  exit 1
fi

read -p "确认卸载 AutoWin Studio Server? 此操作将删除所有数据。[y/N] " -r CONFIRM
if [[ ! "$CONFIRM" =~ ^[Yy]$ ]]; then
  echo "已取消"
  exit 0
fi

info "停止服务..."
systemctl stop "${APP_NAME}" 2>/dev/null || true
systemctl disable "${APP_NAME}" 2>/dev/null || true

info "移除 systemd 服务..."
rm -f "/etc/systemd/system/${APP_NAME}.service"
systemctl daemon-reload

info "移除 Nginx 配置..."
rm -f "/etc/nginx/sites-enabled/${APP_NAME}.conf"
rm -f "/etc/nginx/sites-available/${APP_NAME}.conf"
nginx -t 2>/dev/null && systemctl reload nginx 2>/dev/null || true

info "删除安装目录..."
rm -rf "${INSTALL_DIR}"

info "删除数据目录..."
rm -rf "${DATA_DIR}"

info "删除系统用户..."
userdel "${APP_NAME}" 2>/dev/null || true

echo ""
info "卸载完成"
