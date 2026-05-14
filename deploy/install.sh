#!/usr/bin/env bash
set -euo pipefail

if [ "${EUID:-$(id -u)}" -ne 0 ]; then
  echo "[ERROR] 请使用 root 或 sudo 执行：sudo bash deploy/install.sh"
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PACKAGE_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

SERVICE_NAME="${SERVICE_NAME:-autowin-server}"
INSTALL_DIR="${INSTALL_DIR:-/opt/autowin-server}"
DATA_DIR="${DATA_DIR:-/var/lib/autowin-server}"
RUN_USER="${RUN_USER:-autowin-server}"
RUN_GROUP="${RUN_GROUP:-autowin-server}"
SERVICE_PORT="${SERVICE_PORT:-8680}"
PUBLIC_PORT="${PUBLIC_PORT:-9070}"
INSTALL_NGINX="${INSTALL_NGINX:-1}"

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] 未检测到 node，请先安装 Node.js 18+（建议 20 LTS）"
  exit 1
fi

if ! command -v npm >/dev/null 2>&1; then
  echo "[ERROR] 未检测到 npm，请先安装 npm"
  exit 1
fi

if ! command -v systemctl >/dev/null 2>&1; then
  echo "[ERROR] 未检测到 systemctl，当前系统不支持 systemd"
  exit 1
fi

if [ ! -f "${PACKAGE_ROOT}/package.json" ] || [ ! -f "${PACKAGE_ROOT}/src/server/server.js" ]; then
  echo "[ERROR] 当前目录不是有效的 AutoWin Studio 服务端发布包"
  echo "[HINT] 请先执行：tar -xzf autowin-studio-server-*.tar.gz && cd autowin-studio-server-*"
  exit 1
fi

echo "[INFO] 创建运行用户与目录"
if ! getent group "${RUN_GROUP}" >/dev/null 2>&1; then
  groupadd -r "${RUN_GROUP}"
fi
if ! id -u "${RUN_USER}" >/dev/null 2>&1; then
  useradd -r -g "${RUN_GROUP}" -m -s /usr/sbin/nologin "${RUN_USER}"
fi

mkdir -p "${INSTALL_DIR}" "${DATA_DIR}"

echo "[INFO] 同步发布文件 -> ${INSTALL_DIR}"
if command -v rsync >/dev/null 2>&1; then
  rsync -a --delete "${PACKAGE_ROOT}/" "${INSTALL_DIR}/"
else
  cp -a "${PACKAGE_ROOT}/." "${INSTALL_DIR}/"
fi

chown -R "${RUN_USER}:${RUN_GROUP}" "${INSTALL_DIR}" "${DATA_DIR}"

echo "[INFO] 安装 Node 运行依赖"
cd "${INSTALL_DIR}"
npm install --omit=dev --no-audit --no-fund
npm install --no-save express cors cookie-parser multer --omit=dev --no-audit --no-fund

NODE_BIN="$(command -v node)"
SERVICE_FILE="/etc/systemd/system/${SERVICE_NAME}.service"

echo "[INFO] 生成 systemd 服务：${SERVICE_FILE}"
cat >"${SERVICE_FILE}" <<EOF
[Unit]
Description=AutoWin Studio Server
After=network.target

[Service]
Type=simple
User=${RUN_USER}
Group=${RUN_GROUP}
WorkingDirectory=${INSTALL_DIR}
Environment=NODE_ENV=production
Environment=AUTOWIN_PORT=${SERVICE_PORT}
Environment=AUTOWIN_DATA_DIR=${DATA_DIR}
ExecStart=${NODE_BIN} ${INSTALL_DIR}/src/server/server.js
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF

if [ "${INSTALL_NGINX}" = "1" ] && command -v nginx >/dev/null 2>&1; then
  NGINX_FILE="/etc/nginx/conf.d/${SERVICE_NAME}.conf"
  echo "[INFO] 生成 Nginx 配置：${NGINX_FILE}"
  cat >"${NGINX_FILE}" <<EOF
server {
    listen ${PUBLIC_PORT};
    server_name _;

    location / {
        proxy_pass http://127.0.0.1:${SERVICE_PORT};
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF
  nginx -t
  systemctl reload nginx || true
fi

echo "[INFO] 启动服务"
systemctl daemon-reload
systemctl enable "${SERVICE_NAME}.service"
systemctl restart "${SERVICE_NAME}.service"

echo "[OK] 安装完成"
echo "[OK] 服务状态: systemctl status ${SERVICE_NAME}.service --no-pager"
echo "[OK] 本机访问: http://127.0.0.1:${SERVICE_PORT}/"
echo "[OK] 外部访问: http://<server-ip>:${PUBLIC_PORT}/"
