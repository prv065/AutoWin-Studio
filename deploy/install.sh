#!/usr/bin/env bash

# ============================================================
# AutoWin Studio Web Server 安装/升级脚本 (v1.2.2)
# 支持: 全新安装 / 智能升级 / 版本比较 / 降级警告
# ============================================================

# ====== 宽松模式（避免静默退出） ======
set -eo pipefail

# ====== 颜色定义 ======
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

# ====== 权限检查 ======
if [ "$(id -u)" -ne 0 ]; then
  err "请使用 root 或 sudo 执行: sudo bash deploy/install.sh"
  exit 1
fi

echo -e "${CYAN}AutoWin Studio Web Server 安装向导${NC}"
echo -e "===========================================\n"

# ====== 路径初始化 ======
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PACKAGE_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

echo "[DEBUG] SCRIPT_DIR = ${SCRIPT_DIR}"
echo "[DEBUG] PACKAGE_ROOT = ${PACKAGE_ROOT}"

# ====== 默认配置 ======
SERVICE_NAME="${SERVICE_NAME:-autowin-server}"
INSTALL_DIR="${INSTALL_DIR:-/opt/${SERVICE_NAME}}"
DATA_DIR="${DATA_DIR:-/var/lib/${SERVICE_NAME}}"
RUN_USER="${RUN_USER:-${SERVICE_NAME}}"
SERVICE_PORT="${SERVICE_PORT:-8680}"
PUBLIC_PORT="${PUBLIC_PORT:-9070}"
INSTALL_NGINX="${INSTALL_NGINX:-0}"

# ====== 升级检测变量 ======
UPGRADE_MODE=0
OLD_VERSION=""
OLD_INSTALL_DIR=""
NEW_VERSION=""

# ====== 版本比较函数（纯 POSIX 兼容） ======
compare_versions() {
  local v1="$1"
  local v2="$2"

  # 空值处理
  if [ -z "$v1" ] || [ "$v1" = "未知" ] || [ "$v1" = "未知版本" ]; then
    return 0
  fi
  if [ -z "$v2" ] || [ "$v2" = "未知" ] || [ "$v2" = "未知版本" ]; then
    return 0
  fi

  # 完全相等
  if [ "$v1" = "$v2" ]; then
    return 0
  fi

  # 使用 awk 比较（100% 安全）
  local result
  result=$(awk -v ver1="$v1" -v ver2="$v2" 'BEGIN {
    n1 = split(ver1, a, ".")
    n2 = split(ver2, b, ".")
    len = (n1 > n2) ? n1 : n2
    for (i = 1; i <= len; i++) {
      num1 = a[i] + 0
      num2 = b[i] + 0
      if (num1 > num2) { print "1"; exit }
      if (num1 < num2) { print "2"; exit }
    }
    print "0"
  }' 2>/dev/null)

  case "${result:-0}" in
    1) return 1 ;;
    2) return 2 ;;
    *) return 0 ;;
  esac
}

# ====== 获取新版本号 ======
get_new_version() {
  NEW_VERSION=""

  # 方式1: 从 version.txt 读取
  if [ -f "${PACKAGE_ROOT}/version.txt" ]; then
    NEW_VERSION=$(cat "${PACKAGE_ROOT}/version.txt" 2>/dev/null | grep '^version=' | head -1 | cut -d'=' -f2 | tr -d '[:space:]')
  fi

  # 方式2: 从 package.json 读取
  if [ -z "$NEW_VERSION" ] && [ -f "${PACKAGE_ROOT}/package.json" ]; then
    NEW_VERSION=$(cat "${PACKAGE_ROOT}/package.json" 2>/dev/null | grep '"version"' | head -1 | sed 's/.*: *"\([0-9][0-9.]*\)".*/\1/')
  fi

  # 默认值
  if [ -z "$NEW_VERSION" ]; then
    NEW_VERSION="未知"
  fi

  echo "[DEBUG] NEW_VERSION = ${NEW_VERSION}"
}

# ====== 检测已有安装（简化版，避免复杂操作） ======
detect_existing_install() {
  UPGRADE_MODE=0
  OLD_VERSION=""
  OLD_INSTALL_DIR=""
  OLD_DATA_DIR=""

  echo "[DEBUG] 进入 detect_existing_install..."

  local service_file="/etc/systemd/system/${SERVICE_NAME}.service"
  
  if [ -f "$service_file" ]; then
    echo "[DEBUG] 找到服务文件: ${service_file}"
    
    OLD_INSTALL_DIR=$(cat "$service_file" 2>/dev/null | grep '^WorkingDirectory=' | head -1 | cut -d'=' -f2- | tr -d '"' | tr -d "'" | tr -d '[:space:]')
    
    echo "[DEBUG] 从服务文件提取目录: ${OLD_INSTALL_DIR:-空}"

    OLD_DATA_DIR=$(cat "$service_file" 2>/dev/null | grep -i 'Environment=.*DATA_DIR=' | head -1 | sed 's/.*DATA_DIR=\([^ ]*\).*/\1/' | tr -d '"' | tr -d "'" | tr -d '[:space:]')
    echo "[DEBUG] 从服务文件提取旧数据目录: ${OLD_DATA_DIR:-空}"
    
    if [ -n "$OLD_INSTALL_DIR" ] && [ -d "$OLD_INSTALL_DIR" ]; then
      echo "[DEBUG] 目录存在: ${OLD_INSTALL_DIR}"
      
      if [ -f "${OLD_INSTALL_DIR}/version.txt" ]; then
        OLD_VERSION=$(cat "${OLD_INSTALL_DIR}/version.txt" 2>/dev/null | grep '^version=' | head -1 | cut -d'=' -f2 | tr -d '[:space:]')
      elif [ -f "${OLD_INSTALL_DIR}/package.json" ]; then
        OLD_VERSION=$(cat "${OLD_INSTALL_DIR}/package.json" 2>/dev/null | grep '"version"' | head -1 | sed 's/.*: *"\([0-9][0-9.]*\)".*/\1/')
      fi
      
      if [ -z "$OLD_VERSION" ]; then
        OLD_VERSION="未知版本"
      fi
      
      echo "[DEBUG] 检测到旧版本: ${OLD_VERSION}"
      
      UPGRADE_MODE=1
      return 0
    fi
  else
    echo "[DEBUG] 未找到服务文件: ${service_file}"
  fi

  # 方法2: 检查默认安装目录
  local default_dir="/opt/${SERVICE_NAME}"
  
  if [ -d "$default_dir" ] && [ -f "${default_dir}/package.json" ]; then
    echo "[DEBUG] 找到默认目录: ${default_dir}"
    
    OLD_INSTALL_DIR="$default_dir"
    
    if [ -f "${OLD_INSTALL_DIR}/version.txt" ]; then
      OLD_VERSION=$(cat "${OLD_INSTALL_DIR}/version.txt" 2>/dev/null | grep '^version=' | head -1 | cut -d'=' -f2 | tr -d '[:space:]')
    elif [ -f "${OLD_INSTALL_DIR}/package.json" ]; then
      OLD_VERSION=$(cat "${OLD_INSTALL_DIR}/package.json" 2>/dev/null | grep '"version"' | head -1 | sed 's/.*: *"\([0-9][0-9.]*\)".*/\1/')
    fi
    
    if [ -z "$OLD_VERSION" ]; then
      OLD_VERSION="未知版本"
    fi
    
    echo "[DEBUG] 从默认目录检测到版本: ${OLD_VERSION}"
    
    UPGRADE_MODE=1
    return 0
  else
    echo "[DEBUG] 默认目录不存在或无效: ${default_dir}"
  fi

  echo "[DEBUG] 未检测到已有安装"
  return 1
}

# ====== 主逻辑开始 ======

echo "[DEBUG] 开始主逻辑..."

# 检测已安装版本
if detect_existing_install; then
  get_new_version
  
  header "🔄 检测到已有安装 (升级模式)"
  
  echo -e "${YELLOW}${BOLD}当前安装信息:${NC}"
  echo "  已安装版本: ${OLD_VERSION}"
  echo "  安装包版本: ${NEW_VERSION}"
  echo "  安装目录:   ${OLD_INSTALL_DIR:-/opt/${SERVICE_NAME}}"
  echo "  数据目录:   ${DATA_DIR}"
  echo ""
  
  # 版本比较（安全版）
  echo "[DEBUG] 开始版本比较: '${OLD_VERSION}' vs '${NEW_VERSION}'"
  
  cmp_result=0  # 默认值
  
  # 简单字符串比较（适用于语义化版本）
  if [ "$OLD_VERSION" = "$NEW_VERSION" ]; then
    echo "[DEBUG] 版本相同"
    cmp_result=0
  else
    # 使用 Python 进行安全的版本比较（如果可用）
    if command -v python3 >/dev/null 2>&1; then
      echo "[DEBUG] 使用 python3 比较"
      cmp_result=$(python3 -c "
import sys
v1 = sys.argv[1].split('.')
v2 = sys.argv[2].split('.')
for i in range(max(len(v1), len(v2))):
    n1 = int(v1[i]) if i < len(v1) else 0
    n2 = int(v2[i]) if i < len(v2) else 0
    if n1 > n2:
        print(1)
        break
    if n1 < n2:
        print(2)
        break
else:
    print(0)
" "$OLD_VERSION" "$NEW_VERSION" 2>/dev/null || echo "0")
    elif command -v python >/dev/null 2>&1; then
      echo "[DEBUG] 使用 python 比较"
      cmp_result=$(python -c "
v1='$OLD_VERSION'.split('.')
v2='$NEW_VERSION'.split('.')
r=0
for i in range(max(len(v1),len(v2))):
    n1=int(v1[i]) if i<len(v1) else 0
    n2=int(v2[i]) if i<len(v2) else 0
    if n1>n2:r=1;break
    if n1<n2:r=2;break
print(r)
" 2>/dev/null || echo "0")
    else
      # 最后的回退方案：简单字符串比较
      echo "[DEBUG] 使用字符串比较"
      if [[ "$OLD_VERSION" > "$NEW_VERSION" ]]; then
        cmp_result=1
      else
        cmp_result=2
      fi
    fi
  fi
  
  echo "[DEBUG] 比较结果: cmp_result=${cmp_result}"
  
  case $cmp_result in
    0)
      echo -e "${YELLOW}${BOLD}⚠️  版本相同 (${OLD_VERSION})${NC}"
      echo ""
      echo -e "  当前已安装的版本与安装包版本相同。"
      echo -e "  如需重新安装（修复损坏），可继续；否则建议取消。"
      echo ""
      ;;
    1)
      echo -e "${RED}${BOLD}⚠️  检测到降级 (${OLD_VERSION} → ${NEW_VERSION})${NC}"
      echo ""
      echo -e "  ${RED}当前安装的版本比安装包版本更高！${NC}"
      echo -e "  ${RED}降级可能导致数据不兼容或功能异常。${NC}"
      echo ""
      echo -e "  ${YELLOW}如确定要降级，请确保:${NC}"
      echo "    • 已备份重要数据"
      echo "    • 了解可能的风险"
      echo ""
      ;;
    2)
      echo -e "${GREEN}${BOLD}✓ 可升级 (${OLD_VERSION} → ${NEW_VERSION})${NC}"
      echo ""
      ;;
  esac
  
  # 配置文件检测
  FOUND_SETTINGS=""
  if [ -f "${DATA_DIR}/settings.json" ]; then
    FOUND_SETTINGS="${DATA_DIR}/settings.json"
  elif [ -n "$OLD_DATA_DIR" ] && [ -f "${OLD_DATA_DIR}/settings.json" ]; then
    FOUND_SETTINGS="${OLD_DATA_DIR}/settings.json"
  elif [ -n "$OLD_INSTALL_DIR" ] && [ -f "${OLD_INSTALL_DIR}/data/settings.json" ]; then
    FOUND_SETTINGS="${OLD_INSTALL_DIR}/data/settings.json"
  fi

  if [ -n "$FOUND_SETTINGS" ]; then
    echo -e "${GREEN}✓ 配置文件存在 (将被保留) ← ${FOUND_SETTINGS}${NC}"
    
    if cat "${FOUND_SETTINGS}" 2>/dev/null | grep -q '"activated"'; then
      echo -e "${GREEN}✓ 授权信息存在 (无需重新激活)${NC}"
    fi
  else
    echo -e "${YELLOW}⚠ 未检测到配置文件 (全新配置)${NC}"
  fi
  echo ""
  
  echo -e "${BOLD}升级说明:${NC}"
  echo "  • 配置和授权信息将自动保留"
  echo "  • 数据目录 (${DATA_DIR}) 不受影响"
  echo "  • 服务将短暂中断 (~5秒)"
  echo "  • 建议先备份: sudo cp ${DATA_DIR}/settings.json /tmp/settings-backup.json"
  echo ""
else
  header "AutoWin Studio Web Server 安装向导 (全新安装)"
fi

echo -e "${BOLD}本安装脚本将执行以下操作:${NC}"
echo "  1. 检测运行环境（Node.js、npm、systemd 等）"
echo "  2. 创建系统用户和目录"
echo "  3. 同步发布文件到安装目录"
echo "  4. 安装 Node 运行依赖"
echo "  5. 配置 systemd 服务"
echo "  6. （可选）配置 Nginx 反向代理"
echo "  7. 启动服务并验证"
echo ""

echo -e "${CYAN}> 请输入 Y 继续，或 N 取消${NC}"

read -rp "是否继续${UPGRADE_MODE:+升级}安装? [Y/n]: " confirm
case "${confirm}" in
  n|no|N|NO|N|NO) 
    err "用户取消安装" 
    exit 1 
    ;;
  *) 
    ok "开始${UPGRADE_MODE:+升级}安装..." 
    ;;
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

# ====== Node.js 版本检测与多版本管理 ======
# 注意：项目使用 Express 4.x，支持 Node.js >= 14
# 但推荐使用 >= 18 以获得更好的性能和安全更新
MIN_NODE_VERSION="18"
NODE_VER=""
NPM_VER=""
NODE_UPGRADED=0
USE_NVM=0
NVM_NODE_PATH=""

check_and_upgrade_nodejs() {
  if ! command -v node >/dev/null 2>&1; then
    warn "Node.js 未安装，将尝试自动安装..."
    install_nodejs_smart
    return
  fi
  
  NODE_VER=$(node --version 2>/dev/null | sed 's/^v//')
  NPM_VER=$(npm --version 2>/dev/null)
  
  echo "[DEBUG] 当前 Node.js 版本: v${NODE_VER}"
  echo "[DEBUG] 最低要求版本: v${MIN_NODE_VERSION}.x"
  
  # 版本比较
  NEED_UPGRADE=0
  NODE_MAJOR=$(echo "$NODE_VER" | cut -d'.' -f1)
  
  if [ "$NODE_MAJOR" -lt "$MIN_NODE_VERSION" ]; then
    NEED_UPGRADE=1
  fi
  
  if [ "$NEED_UPGRADE" = "1" ]; then
    echo ""
    warn "⚠️ Node.js 版本过低: v${NODE_VER} (需要 >= v${MIN_NODE_VERSION}.x)"
    echo ""
    echo -e "  ${BOLD}升级选项:${NC}"
    echo "    1) 使用 nvm 安装 (推荐 ⭐) ← 不影响其他服务"
    echo "    2) 直接升级系统 Node.js (可能影响其他服务)"
    echo "    3) 跳过升级 (可能导致启动失败)"
    echo ""
    
    read -rp "请选择升级方式 [1/2/3，默认1]: " upgrade_choice
    
    case "${upgrade_choice}" in
      2|2)
        info "选择直接升级系统 Node.js..."
        install_nodejs_system
        ;;
      3|3|n|no|N|NO)
        warn "跳过 Node.js 升级，服务可能无法启动！"
        FAIL_COUNT=$((FAIL_COUNT + 1))
        ;;
      *|1|"")
        info "选择使用 nvm (Node Version Manager)..."
        install_nodejs_nvm
        ;;
    esac
  else
    ok "Node.js v${NODE_VER} ✓ (满足要求)"
    
    # 检查是否通过 nvm 管理
    if [[ "$(which node)" == *".nvm"* ]]; then
      USE_NVM=1
      NVM_NODE_PATH="$(which node)"
      echo "[DEBUG] 检测到 Node.js 通过 nvm 管理: ${NVM_NODE_PATH}"
    fi
  fi
}

# ====== 方案1: 使用 nvm 安装（推荐，不影响其他服务）=====
install_nodejs_nvm() {
  local NVM_DIR_LOCAL="$HOME/.nvm"
  
  # 检查 nvm 是否已安装
  if [ -f "${NVM_DIR_LOCAL}/nvm.sh" ]; then
    ok "nvm 已安装"
  else
    info "正在安装 nvm (Node Version Manager)..."
    
    # 安装 nvm
    if curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh 2>/dev/null | bash >/dev/null 2>&1; then
      ok "nvm 安装成功"
    else
      err "nvm 安装失败，尝试其他方法..."
      install_nodejs_system
      return
    fi
  fi
  
  # 加载 nvm
  export NVM_DIR="${NVM_DIR_LOCAL}"
  [ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
  
  # 安装 Node.js 20
  info "使用 nvm 安装 Node.js ${MIN_NODE_VERSION}.x ..."
  
  if nvm install "${MIN_NODE_VERSION}" 2>/dev/null; then
    nvm use "${MIN_NODE_VERSION}" >/dev/null 2>&1
    
    NODE_VER=$(node --version 2>/dev/null | sed 's/^v//')
    NPM_VER=$(npm --version 2>/dev/null)
    NVM_NODE_PATH="$(which node)"
    
    USE_NVM=1
    NODE_UPGRADED=1
    
    ok "✓ Node.js 通过 nvm 安装成功: v${NODE_VER}"
    echo "[DEBUG] nvm Node.js 路径: ${NVM_NODE_PATH}"
  else
    err "nvm 安装 Node.js 失败"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
}

# ====== 方案2: 系统级安装（可能影响其他服务）=====
install_nodejs_system() {
  warn "⚠️ 此方式会升级系统的 Node.js，可能影响其他服务！"
  
  local OS_ID=$(cat /etc/os-release 2>/dev/null | grep '^ID=' | head -1 | cut -d'=' -f2 | tr -d '"' | tr -d '[:space:]' || echo "unknown")
  
  case "${OS_ID}" in
    ubuntu|debian)
      install_nodejs_debian
      ;;
    centos|rhel|rocky|alma)
      install_nodejs_rhel
      ;;
    *)
      install_nodejs_binary
      ;;
  esac
}

install_nodejs_debian() {
  info "使用 apt 安装 Node.js ${MIN_NODE_VERSION}.x ..."
  
  # 移除旧版
  if command -v node >/dev/null 2>&1; then
    OLD_MAJOR=$(node --version 2>/dev/null | sed 's/^v//' | cut -d'.' -f1)
    if [ "$OLD_MAJOR" -lt "$MIN_NODE_VERSION" ]; then
      info "移除旧版 Node.js..."
      apt-get remove -y nodejs npm 2>/dev/null || true
      dpkg --configure -a 2>/dev/null || true
    fi
  fi
  
  # 添加 NodeSource
  if curl -fsSL https://deb.nodesource.com/setup_${MIN_NODE_VERSION}.x 2>/dev/null | bash - 2>/dev/null; then
    if apt-get install -y nodejs 2>&1 | tail -3; then
      NODE_VER=$(node --version 2>/dev/null | sed 's/^v//')
      NODE_UPGRADED=1
      ok "✓ Node.js 升级成功: v${NODE_VER}"
    else
      err "apt 安装失败，尝试二进制包..."
      install_nodejs_binary
    fi
  else
    err "NodeSource 仓库添加失败，尝试二进制包..."
    install_nodejs_binary
  fi
}

install_nodejs_rhel() {
  info "使用 yum 安装 Node.js ${MIN_NODE_VERSION}.x ..."
  
  if curl -fsSL https://rpm.nodesource.com/setup_${MIN_NODE_VERSION}.x 2>/dev/null | bash - 2>/dev/null && \
     yum install -y nodejs 2>/dev/null; then
    NODE_VER=$(node --version 2>/dev/null | sed 's/^v//')
    NODE_UPGRADED=1
    ok "✓ Node.js 升级成功: v${NODE_VER}"
  else
    err "yum 安装失败，尝试二进制包..."
    install_nodejs_binary
  fi
}

# ====== 方案3: 二进制包安装（终极备用方案）=====
install_nodejs_binary() {
  info "使用预编译二进制包安装 Node.js ${MIN_NODE_VERSION}.x ..."
  
  local NODE_BINARY_VERSION="${MIN_NODE_VERSION}.11.0"
  local ARCH="linux-x64"
  
  # 检测架构
  local UNAME_M=$(uname -m)
  case "$UNAME_M" in
    x86_64)  ARCH="linux-x64" ;;
    aarch64) ARCH="linux-arm64" ;;
    *)       ARCH="linux-x64" ;;
  esac
  
  local DOWNLOAD_URL="https://nodejs.org/dist/v${NODE_BINARY_VERSION}/node-v${NODE_BINARY_VERSION}-${ARCH}.tar.xz"
  local INSTALL_DIR="/usr/local/node-v${NODE_BINARY_VERSION}-${ARCH}"
  
  echo "[DEBUG] 下载地址: ${DOWNLOAD_URL}"
  echo "[DEBUG] 安装目录: ${INSTALL_DIR}"
  
  # 下载并解压
  cd /tmp
  
  if curl -fsSL "$DOWNLOAD_URL" -o "node.tar.xz" 2>/dev/null; then
    rm -rf "$INSTALL_DIR" 2>/dev/null || true
    mkdir -p /usr/local
    tar -xJf "node.tar.xz" -C /usr/local/
    
    # 创建符号链接
    ln -sf "${INSTALL_DIR}/bin/node" /usr/local/bin/node 2>/dev/null || true
    ln -sf "${INSTALL_DIR}/bin/npm" /usr/local/bin/npm 2>/dev/null || true
    ln -sf "${INSTALL_DIR}/bin/npx" /usr/local/bin/npx 2>/dev/null || true
    
    # 清理
    rm -f /tmp/node.tar.xz
    
    NODE_VER=$(node --version 2>/dev/null | sed 's/^v//')
    NPM_VER=$(npm --version 2>/dev/null)
    NODE_UPGRADED=1
    
    ok "✓ Node.js 二进制安装成功: v${NODE_VER}"
  else
    err "二进制包下载失败"
    err "请手动安装 Node.js >= ${MIN_NODE_VERSION}: https://nodejs.org/en/download"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
}

# ====== 智能安装入口 ======
install_nodejs_smart() {
  # 优先尝试 nvm
  if command -v nvm >/dev/null 2>&1 || [ -f "$HOME/.nvm/nvm.sh" ]; then
    install_nodejs_nvm
  else
    # 回退到系统安装
    install_nodejs_system
  fi
}

# 执行 Node.js 检测和升级
check_and_upgrade_nodejs

# 检查 npm
if command -v npm >/dev/null 2>&1; then
  NPM_VER=${NPM_VER:-$(npm --version 2>/dev/null)}
  ok "npm ${NPM_VER}"
else
  warn "npm 未安装"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# 检查 systemctl
if command -v systemctl >/dev/null 2>&1; then
  ok "systemctl ✓"
else
  err "systemctl 未找到（需要 systemd 系统）"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

if [ "$FAIL_COUNT" -gt 0 ]; then
  echo ""
  warn "检测到 ${FAIL_COUNT} 个问题，但将继续尝试安装或自动修复"
  echo ""
fi

header "Step 2/6 - ${UPGRADE_MODE:+升级}配置（${UPGRADE_MODE:+检测到 }${OLD_VERSION:-新安装}）"

echo -e "${BOLD}请输入安装配置（直接回车使用默认值）:${NC}"
echo ""

read -rp "  服务名称       [${SERVICE_NAME}]: " input
if [ -n "$input" ]; then SERVICE_NAME="$input"; fi

read -rp "  安装目录       [${INSTALL_DIR}]: " input
if [ -n "$input" ]; then INSTALL_DIR="$input"; fi

read -rp "  数据目录       [${DATA_DIR}]: " input
if [ -n "$input" ]; then DATA_DIR="$input"; fi

read -rp "  运行用户       [${RUN_USER}]: " input
if [ -n "$input" ]; then RUN_USER="$input"; fi

read -rp "  服务端口       [${SERVICE_PORT}]: " input
if [ -n "$input" ]; then SERVICE_PORT="$input"; fi

read -rp "  是否配置Nginx  [y/N]: " input_nginx
case "${input_nginx}" in
  y|yes|Y|YES) INSTALL_NGINX=1 ;;
  *) INSTALL_NGINX=0 ;;
esac

echo ""
info "配置摘要:"
echo "  服务名称: ${SERVICE_NAME}"
echo "  安装目录: ${INSTALL_DIR}"
echo "  数据目录: ${DATA_DIR}"
echo "  运行用户: ${RUN_USER}"
echo "  服务端口: ${SERVICE_PORT}"
echo "  配置Nginx: ${INSTALL_NGINX}"
echo ""

header "Step 3/6 - 创建用户和目录"

# 创建用户
if id "$RUN_USER" &>/dev/null; then
  ok "用户 ${RUN_USER} 已存在"
else
  info "创建系统用户: ${RUN_USER}"
  useradd -r -s /sbin/nologin "$RUN_USER" 2>/dev/null || \
  useradd -r -s /bin/false "$RUN_USER" 2>/dev/null || {
    warn "无法创建用户 ${RUN_USER}，使用 root"
    RUN_USER="root"
  }
  ok "用户 ${RUN_USER} 已准备就绪"
fi

# 创建目录
mkdir -p "${INSTALL_DIR}"
mkdir -p "${DATA_DIR}"
mkdir -p "${DATA_DIR}/logs"
mkdir -p "${DATA_DIR}/cache"
mkdir -p "${DATA_DIR}/whois-cache"

# ====== 升级模式：备份关键数据 ======
SETTINGS_FILE="${DATA_DIR}/settings.json"
AUTH_TOKEN_FILE="${DATA_DIR}/auth-token.json"
SETTINGS_BACKUP="/tmp/autowin-settings-backup-$(date +%s).json"
AUTH_TOKEN_BACKUP="/tmp/autowin-auth-token-backup-$(date +%s).json"
HAS_SETTINGS_BACKUP=0
HAS_TOKEN_BACKUP=0

if [ "$UPGRADE_MODE" = "1" ]; then
  ACTUAL_SETTINGS=""
  ACTUAL_TOKEN=""

  if [ -f "${DATA_DIR}/settings.json" ]; then
    ACTUAL_SETTINGS="${DATA_DIR}/settings.json"
    ACTUAL_TOKEN="${DATA_DIR}/auth-token.json"
  fi

  if [ -z "$ACTUAL_SETTINGS" ] && [ -n "$OLD_DATA_DIR" ] && [ -f "${OLD_DATA_DIR}/settings.json" ]; then
    ACTUAL_SETTINGS="${OLD_DATA_DIR}/settings.json"
    ACTUAL_TOKEN="${OLD_DATA_DIR}/auth-token.json"
    info "从旧数据目录发现配置: ${OLD_DATA_DIR}"
  fi

  if [ -z "$ACTUAL_SETTINGS" ] && [ -n "$OLD_INSTALL_DIR" ] && [ -f "${OLD_INSTALL_DIR}/data/settings.json" ]; then
    ACTUAL_SETTINGS="${OLD_INSTALL_DIR}/data/settings.json"
    ACTUAL_TOKEN="${OLD_INSTALL_DIR}/data/auth-token.json"
    info "从安装目录/data发现配置: ${OLD_INSTALL_DIR}/data"
  fi

  if [ -n "$ACTUAL_SETTINGS" ]; then
    info "备份配置和授权信息..."
    cp -f "${ACTUAL_SETTINGS}" "${SETTINGS_BACKUP}"
    if [ -f "${SETTINGS_BACKUP}" ]; then
      BACKUP_SIZE=$(wc -c < "${SETTINGS_BACKUP}" 2>/dev/null || echo "0")
      ok "  配置已备份 (${BACKUP_SIZE} bytes) ← ${ACTUAL_SETTINGS}"
      HAS_SETTINGS_BACKUP=1
    else
      warn "  备份失败，继续安装..."
    fi

    if [ -f "${ACTUAL_TOKEN}" ]; then
      cp -f "${ACTUAL_TOKEN}" "${AUTH_TOKEN_BACKUP}"
      if [ -f "${AUTH_TOKEN_BACKUP}" ]; then
        ok "  认证令牌已备份 ← ${ACTUAL_TOKEN}"
        HAS_TOKEN_BACKUP=1
      fi
    fi
  else
    warn "  未找到旧版配置文件"
  fi
fi

chown -R "${RUN_USER}:${RUN_USER}" "${DATA_DIR}" 2>/dev/null || true

ok "目录创建完成"
ok "  安装目录: ${INSTALL_DIR}"
ok "  数据目录: ${DATA_DIR}"

header "Step 4/6 - 同步发布文件"

info "正在复制文件到 ${INSTALL_DIR} ..."

# 使用 rsync 或 cp
if command -v rsync >/dev/null 2>&1; then
  rsync -a --delete \
    --exclude='node_modules' \
    --exclude='.git' \
    --exclude='release' \
    --exclude='*.log' \
    "${PACKAGE_ROOT}/" "${INSTALL_DIR}/"
else
  info "rsync 不可用，使用 cp 复制..."
  rm -rf "${INSTALL_DIR:?}/src" 2>/dev/null || true
  rm -rf "${INSTALL_DIR:?}/deploy" 2>/dev/null || true
  cp -r "${PACKAGE_ROOT}/src" "${INSTALL_DIR}/" 2>/dev/null || true
  cp -r "${PACKAGE_ROOT}/deploy" "${INSTALL_DIR}/" 2>/dev/null || true
  cp -f "${PACKAGE_ROOT}/package.json" "${INSTALL_DIR}/" 2>/dev/null || true
  cp -f "${PACKAGE_ROOT}/package-lock.json" "${INSTALL_DIR}/" 2>/dev/null || true
  cp -f "${PACKAGE_ROOT}/app-icon.ico" "${INSTALL_DIR}/" 2>/dev/null || true
  cp -f "${PACKAGE_ROOT}/requirements.txt" "${INSTALL_DIR}/" 2>/dev/null || true
fi

# 写入 version.txt
cat > "${INSTALL_DIR}/version.txt" << EOFVERSION
version=${NEW_VERSION}
buildTime=$(date '+%Y-%m-%dT%H:%M:%S.%3N')
platform=$(uname -s)-$(uname -m)
node=$(node --version 2>/dev/null || echo "unknown")
productName=autowin-server-server
EOFVERSION

ok "文件同步完成"

header "Step 5/6 - 安装依赖"

cd "${INSTALL_DIR}"

# 如果 Node.js 被升级，需要重新安装依赖（旧依赖不兼容新版本）
if [ "$NODE_UPGRADED" = "1" ] && [ -d "node_modules" ]; then
  info "检测到 Node.js 已升级，正在重新安装依赖..."
  rm -rf node_modules package-lock.json
fi

if command -v npm >/dev/null 2>&1; then
  info "正在安装 Node.js 运行依赖 (Node.js v${NODE_VER:-unknown})..."
  
  if [ -f "package.json" ]; then
    npm install --omit=dev --omit=optional --no-audit --no-fund 2>&1 | tail -5
    
    if [ $? -eq 0 ]; then
      ok "依赖安装成功"
    else
      warn "依赖安装可能有问题（可在启动时重试）"
    fi
  else
    warn "未找到 package.json，跳过依赖安装"
  fi
else
  warn "npm 未安装，跳过依赖安装（部署时手动执行: cd ${INSTALL_DIR} && npm install）"
fi

info "检查网络诊断工具依赖..."

NETTOOLS_MISSING=0

check_sys_tool() {
  local tool="$1"
  local pkg_debian="$2"
  local pkg_rhel="$3"
  if ! command -v "$tool" >/dev/null 2>&1; then
    warn "  ${tool} 未安装 (Debian: ${pkg_debian}, RHEL: ${pkg_rhel})"
    NETTOOLS_MISSING=$((NETTOOLS_MISSING + 1))
    return 1
  else
    ok "  ${tool} ✓"
    return 0
  fi
}

check_sys_tool "ping" "iputils-ping" "iputils" || true
check_sys_tool "traceroute" "traceroute" "traceroute" || true
check_sys_tool "tracepath" "iputils" "iputils" || true
check_sys_tool "whois" "whois" "whois" || true
check_sys_tool "dig" "dnsutils" "bind-utils" || true
check_sys_tool "ss" "iproute2" "iproute" || true

if [ "$NETTOOLS_MISSING" -gt 0 ]; then
  info "检测到 ${NETTOOLS_MISSING} 个网络工具缺失，尝试自动安装..."

  if command -v apt-get >/dev/null 2>&1; then
    apt-get update -qq 2>/dev/null || true
    apt-get install -y --no-install-recommends \
      iputils-ping traceroute whois dnsutils iproute2 2>/dev/null && \
      ok "网络诊断工具安装完成 (apt)" || \
      warn "部分工具安装失败，可手动执行: sudo apt-get install iputils-ping traceroute whois dnsutils iproute2"
  elif command -v yum >/dev/null 2>&1; then
    yum install -y iputils traceroute whois bind-utils iproute 2>/dev/null && \
      ok "网络诊断工具安装完成 (yum)" || \
      warn "部分工具安装失败，可手动执行: sudo yum install iputils traceroute whois bind-utils iproute"
  elif command -v dnf >/dev/null 2>&1; then
    dnf install -y iputils traceroute whois bind-utils iproute 2>/dev/null && \
      ok "网络诊断工具安装完成 (dnf)" || \
      warn "部分工具安装失败，可手动执行: sudo dnf install iputils traceroute whois bind-utils iproute"
  else
    warn "无法自动安装，请手动安装以下工具: ping, traceroute, whois, dig, ss"
  fi
else
  ok "所有网络诊断工具已就绪"
fi

# ====== 升级模式：恢复并验证配置 ======
if [ "$HAS_SETTINGS_BACKUP" = "1" ] && [ -f "${SETTINGS_BACKUP}" ]; then
  info "验证配置和授权信息..."
  
  if [ ! -f "${SETTINGS_FILE}" ]; then
    warn "  settings.json 不存在，从备份恢复..."
    cp -f "${SETTINGS_BACKUP}" "${SETTINGS_FILE}"
  elif [ "$(wc -c < "${SETTINGS_FILE}" 2>/dev/null || echo 0)" -lt "10" ]; then
    warn "  settings.json 异常（<10 bytes），从备份恢复..."
    cp -f "${SETTINGS_BACKUP}" "${SETTINGS_FILE}"
  fi
  
  if grep -q '"activated"' "${SETTINGS_FILE}" 2>/dev/null; then
    if grep -q '"activated": *true' "${SETTINGS_FILE}" 2>/dev/null; then
      ok "  ✓ 授权状态: 已激活"
    else
      warn "  授权状态: 未激活 (需重新激活)"
    fi
  else
    warn "  配置文件格式异常"
  fi
  
  chown "${RUN_USER}:${RUN_USER}" "${SETTINGS_FILE}" 2>/dev/null || true
  chmod 644 "${SETTINGS_FILE}" 2>/dev/null || true
  
  rm -f "${SETTINGS_BACKUP}" 2>/dev/null || true
fi

if [ "$HAS_TOKEN_BACKUP" = "1" ] && [ -f "${AUTH_TOKEN_BACKUP}" ]; then
  info "恢复认证令牌..."
  cp -f "${AUTH_TOKEN_BACKUP}" "${AUTH_TOKEN_FILE}"
  chown "${RUN_USER}:${RUN_USER}" "${AUTH_TOKEN_FILE}" 2>/dev/null || true
  chmod 600 "${AUTH_TOKEN_FILE}" 2>/dev/null || true
  ok "  ✓ 认证令牌已恢复"
  rm -f "${AUTH_TOKEN_BACKUP}" 2>/dev/null || true
fi

header "Step 6/6 - 配置服务 & 启动"

info "配置 systemd 服务..."

# 确定 Node.js 可执行文件路径
if [ "$USE_NVM" = "1" ] && [ -n "$NVM_NODE_PATH" ]; then
  # nvm 模式：创建全局符号链接（避免 systemd 权限问题）
  NODE_EXEC_PATH="/usr/local/bin/autowin-node"
  NVM_BIN_DIR=$(dirname "$NVM_NODE_PATH")
  
  info "使用 nvm 的 Node.js: ${NVM_NODE_PATH}"
  info "创建全局符号链接: ${NODE_EXEC_PATH}"
  
  ln -sf "$NVM_NODE_PATH" "$NODE_EXEC_PATH" 2>/dev/null || true
  ln -sf "${NVM_BIN_DIR}/npm" "/usr/local/bin/autowin-npm" 2>/dev/null || true
  
  echo "[DEBUG] 符号链接已创建"
else
  NODE_EXEC_PATH="$(which node 2>/dev/null || echo '/usr/bin/node')"
  info "使用系统 Node.js: ${NODE_EXEC_PATH}"
fi

cat > "/etc/systemd/system/${SERVICE_NAME}.service" << EOFSERVICE
[Unit]
Description=AutoWin Studio Web Server
After=network.target

[Service]
Type=simple
WorkingDirectory=${INSTALL_DIR}
ExecStart=${NODE_EXEC_PATH} src/server/server.js
Restart=on-failure
RestartSec=10
User=${RUN_USER}
Group=${RUN_USER}
Environment=NODE_ENV=production
Environment=AUTOWIN_PORT=${SERVICE_PORT}
Environment=AUTOWIN_DATA_DIR=${DATA_DIR}
${USE_NVM:+Environment="PATH=/usr/local/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"}
StandardOutput=journal
StandardError=journal
SyslogIdentifier=${SERVICE_NAME}

[Install]
WantedBy=multi-user.target
EOFSERVICE

echo "[DEBUG] ExecStart: ${NODE_EXEC_PATH}"
echo "[DEBUG] USE_NVM: ${USE_NVM}"

systemctl daemon-reload
systemctl enable "${SERVICE_NAME}.service"

if systemctl is-active "${SERVICE_NAME}.service" &>/dev/null; then
  info "重启服务..."
  systemctl restart "${SERVICE_NAME}.service"
  sleep 2
else
  info "启动服务..."
  systemctl start "${SERVICE_NAME}.service"
  sleep 2
fi

if systemctl is-active --quiet "${SERVICE_NAME}.service"; then
  SERVER_IP=$(hostname -I 2>/dev/null | awk '{print $1}' || curl -s ifconfig.me 2>/dev/null || echo "<your-server-ip>")
  
  echo ""
  echo -e "${GREEN}${BOLD}═══════════════════════════════════════════════════════${NC}"
  
  if [ "$UPGRADE_MODE" = "1" ]; then
    echo -e "${GREEN}${BOLD}     AutoWin Studio Server 升级成功！🎉              ${NC}"
  else
    echo -e "${GREEN}${BOLD}         AutoWin Studio Server 安装成功！              ${NC}"
  fi
  
  echo -e "${GREEN}${BOLD}═══════════════════════════════════════════════════════${NC}"
  echo ""
  
  if [ "$UPGRADE_MODE" = "1" ]; then
    echo -e "  ${BOLD}版本变更:${NC}   ${OLD_VERSION:-?} → v${NEW_VERSION}"
    echo -e "  ${GREEN}✓ 配置和授权信息已保留 (无需重新激活)${NC}"
  else
    echo -e "  ${BOLD}版本:${NC}       v${NEW_VERSION}"
  fi
  
  echo -e "  ${GREEN}✓ 数据目录未受影响: ${DATA_DIR}${NC}"
  echo ""
  echo -e "  ${BOLD}访问地址:${NC}"
  echo -e "    http://${SERVER_IP}:${SERVICE_PORT}/"
  echo ""
  echo -e "  ${BOLD}管理命令:${NC}"
  echo -e "    启动:   sudo systemctl start ${SERVICE_NAME}"
  echo -e "    停止:   sudo systemctl stop ${SERVICE_NAME}"
  echo -e "    状态:   sudo systemctl status ${SERVICE_NAME}"
  echo -e "    日志:   sudo journalctl -u ${SERVICE_NAME} -f"
  echo ""
  
  if [ "${INSTALL_NGINX}" = "1" ]; then
    echo -e "  ${BOLD}Nginx 配置:${NC}"
    echo -e "    文件: /etc/nginx/conf.d/autowin.conf"
    echo -e "    访问: http://<domain>/"
    echo ""
  fi
  
  echo -e "${CYAN}💡 提示: 首次访问需输入许可证密钥激活${NC}"
  echo ""
else
  err "服务启动失败！查看日志:"
  echo "  journalctl -u ${SERVICE_NAME}.service -n 50 --no-pager"
  exit 1
fi

exit 0
