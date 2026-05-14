#!/usr/bin/env bash
set -euo pipefail

if [ "${EUID:-$(id -u)}" -ne 0 ]; then
  echo "[ERROR] 请使用 root 或 sudo 执行：sudo bash deploy/install-interactive.sh"
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

ask() {
  local prompt="$1"
  local default="$2"
  local value=""
  read -r -p "${prompt} [${default}]: " value
  echo "${value:-$default}"
}

echo "=== AutoWin Studio 服务端交互式安装 ==="

SERVICE_NAME="$(ask "服务名" "autowin-server")"
INSTALL_DIR="$(ask "安装目录" "/opt/autowin-server")"
DATA_DIR="$(ask "数据目录" "/var/lib/autowin-server")"
RUN_USER="$(ask "运行用户" "autowin-server")"
RUN_GROUP="$(ask "运行用户组" "autowin-server")"
SERVICE_PORT="$(ask "服务监听端口" "8680")"
PUBLIC_PORT="$(ask "Nginx 外部端口" "9070")"

read -r -p "是否配置 Nginx 反向代理？(y/n) [y]: " nginx_choice
nginx_choice="${nginx_choice:-y}"
if [ "${nginx_choice}" = "y" ] || [ "${nginx_choice}" = "Y" ]; then
  INSTALL_NGINX="1"
else
  INSTALL_NGINX="0"
fi

echo
echo "即将应用以下配置："
echo "SERVICE_NAME=${SERVICE_NAME}"
echo "INSTALL_DIR=${INSTALL_DIR}"
echo "DATA_DIR=${DATA_DIR}"
echo "RUN_USER=${RUN_USER}"
echo "RUN_GROUP=${RUN_GROUP}"
echo "SERVICE_PORT=${SERVICE_PORT}"
echo "PUBLIC_PORT=${PUBLIC_PORT}"
echo "INSTALL_NGINX=${INSTALL_NGINX}"
echo

read -r -p "确认执行安装？(yes/no) [yes]: " confirm
confirm="${confirm:-yes}"
if [ "${confirm}" != "yes" ]; then
  echo "已取消安装。"
  exit 0
fi

SERVICE_NAME="${SERVICE_NAME}" \
INSTALL_DIR="${INSTALL_DIR}" \
DATA_DIR="${DATA_DIR}" \
RUN_USER="${RUN_USER}" \
RUN_GROUP="${RUN_GROUP}" \
SERVICE_PORT="${SERVICE_PORT}" \
PUBLIC_PORT="${PUBLIC_PORT}" \
INSTALL_NGINX="${INSTALL_NGINX}" \
bash "${SCRIPT_DIR}/install.sh"
