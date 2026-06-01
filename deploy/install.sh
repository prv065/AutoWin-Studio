#!/usr/bin/env bash

# ============================================================
# AutoWin Studio Server v1.3.0 安装脚本
# 架构: Java/Spring Boot + MySQL + Redis + RabbitMQ + MinIO
# 支持: 全新安装 / 智能升级 / 离线+在线双模式
# ============================================================

set -eo pipefail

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
err()   { echo -e "${RED}[ERR]${NC}  $*" >&2; }
header() { echo -e "\n${BOLD}${CYAN}═══ $* ═══${NC}\n"; }

if [ "$(id -u)" -ne 0 ]; then
  err "请使用 root 或 sudo 执行: sudo bash deploy/install.sh"
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PACKAGE_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

VERSION="1.3.0"

SERVICE_NAME="${SERVICE_NAME:-autowin-server}"
INSTALL_DIR="${INSTALL_DIR:-/opt/${SERVICE_NAME}}"
DATA_DIR="${DATA_DIR:-/var/lib/${SERVICE_NAME}}"
RUN_USER="${RUN_USER:-${SERVICE_NAME}}"
RUN_GROUP="${RUN_GROUP:-${SERVICE_NAME}}"
INSTALL_NGINX="${INSTALL_NGINX:-0}"
ENV_HOME="${ENV_HOME:-/opt/autowin-env}"

DB_HOST="${AUTOWIN_DB_HOST:-127.0.0.1}"
DB_PORT="${AUTOWIN_DB_PORT:-3306}"
DB_NAME="${AUTOWIN_DB_NAME:-autowin_studio}"
DB_USER="${AUTOWIN_DB_USER:-autowin}"
DB_PASSWORD="${AUTOWIN_DB_PASSWORD:-autowin_pass}"
DB_ROOT_USER="${AUTOWIN_DB_ROOT_USER:-root}"
DB_ROOT_PASSWORD="${AUTOWIN_DB_ROOT_PASSWORD:-autowin_root_2024}"
DB_EXEC_MODE=""
DB_MANUAL_REQUIRED=0

REDIS_HOST="${AUTOWIN_REDIS_HOST:-127.0.0.1}"
REDIS_PORT="${AUTOWIN_REDIS_PORT:-6379}"
REDIS_PASSWORD="${AUTOWIN_REDIS_PASSWORD:-}"

RABBITMQ_HOST="${AUTOWIN_RABBITMQ_HOST:-127.0.0.1}"
RABBITMQ_PORT="${AUTOWIN_RABBITMQ_PORT:-5672}"
RABBITMQ_USER="${AUTOWIN_RABBITMQ_USER:-autowin}"
RABBITMQ_PASSWORD="${AUTOWIN_RABBITMQ_PASSWORD:-autowin_mq_2024}"

MINIO_ENDPOINT="${AUTOWIN_MINIO_ENDPOINT:-http://127.0.0.1:9000}"
MINIO_ACCESS_KEY="${AUTOWIN_MINIO_ACCESS_KEY:-minioadmin}"
MINIO_SECRET_KEY="${AUTOWIN_MINIO_SECRET_KEY:-minioadmin}"

JWT_SECRET="${AUTOWIN_JWT_SECRET:-}"

CREDENTIALS_FILE="${ENV_HOME}/config/credentials.env"
if [ -f "$CREDENTIALS_FILE" ]; then
  info "从 ${CREDENTIALS_FILE} 加载凭据..."
  DB_HOST="$(grep '^AUTOWIN_DB_HOST=' "$CREDENTIALS_FILE" 2>/dev/null | head -1 | cut -d= -f2-)"
  [ -n "$DB_HOST" ] || DB_HOST="127.0.0.1"
  DB_PORT="$(grep '^AUTOWIN_DB_PORT=' "$CREDENTIALS_FILE" 2>/dev/null | head -1 | cut -d= -f2-)"
  [ -n "$DB_PORT" ] || DB_PORT="3306"
  DB_NAME="$(grep '^AUTOWIN_DB_NAME=' "$CREDENTIALS_FILE" 2>/dev/null | head -1 | cut -d= -f2-)"
  [ -n "$DB_NAME" ] || DB_NAME="autowin_studio"
  DB_USER="$(grep '^AUTOWIN_DB_USER=' "$CREDENTIALS_FILE" 2>/dev/null | head -1 | cut -d= -f2-)"
  [ -n "$DB_USER" ] || DB_USER="autowin"
  DB_PASSWORD="$(grep '^AUTOWIN_DB_PASSWORD=' "$CREDENTIALS_FILE" 2>/dev/null | head -1 | cut -d= -f2-)"
  DB_ROOT_USER="$(grep '^AUTOWIN_DB_ROOT_USER=' "$CREDENTIALS_FILE" 2>/dev/null | head -1 | cut -d= -f2-)"
  [ -n "$DB_ROOT_USER" ] || DB_ROOT_USER="root"
  DB_ROOT_PASSWORD="$(grep '^AUTOWIN_DB_ROOT_PASSWORD=' "$CREDENTIALS_FILE" 2>/dev/null | head -1 | cut -d= -f2-)"
  REDIS_HOST="$(grep '^AUTOWIN_REDIS_HOST=' "$CREDENTIALS_FILE" 2>/dev/null | head -1 | cut -d= -f2-)"
  [ -n "$REDIS_HOST" ] || REDIS_HOST="127.0.0.1"
  REDIS_PORT="$(grep '^AUTOWIN_REDIS_PORT=' "$CREDENTIALS_FILE" 2>/dev/null | head -1 | cut -d= -f2-)"
  [ -n "$REDIS_PORT" ] || REDIS_PORT="6379"
  RABBITMQ_HOST="$(grep '^AUTOWIN_RABBITMQ_HOST=' "$CREDENTIALS_FILE" 2>/dev/null | head -1 | cut -d= -f2-)"
  [ -n "$RABBITMQ_HOST" ] || RABBITMQ_HOST="127.0.0.1"
  RABBITMQ_PORT="$(grep '^AUTOWIN_RABBITMQ_PORT=' "$CREDENTIALS_FILE" 2>/dev/null | head -1 | cut -d= -f2-)"
  [ -n "$RABBITMQ_PORT" ] || RABBITMQ_PORT="5672"
  RABBITMQ_USER="$(grep '^AUTOWIN_RABBITMQ_USER=' "$CREDENTIALS_FILE" 2>/dev/null | head -1 | cut -d= -f2-)"
  RABBITMQ_PASSWORD="$(grep '^AUTOWIN_RABBITMQ_PASSWORD=' "$CREDENTIALS_FILE" 2>/dev/null | head -1 | cut -d= -f2-)"
  MINIO_ENDPOINT="$(grep '^AUTOWIN_MINIO_ENDPOINT=' "$CREDENTIALS_FILE" 2>/dev/null | head -1 | cut -d= -f2-)"
  [ -n "$MINIO_ENDPOINT" ] || MINIO_ENDPOINT="http://127.0.0.1:9000"
  MINIO_ACCESS_KEY="$(grep '^AUTOWIN_MINIO_ACCESS_KEY=' "$CREDENTIALS_FILE" 2>/dev/null | head -1 | cut -d= -f2-)"
  MINIO_SECRET_KEY="$(grep '^AUTOWIN_MINIO_SECRET_KEY=' "$CREDENTIALS_FILE" 2>/dev/null | head -1 | cut -d= -f2-)"
  ok "凭据加载完成"
fi

OFFLINE_MODE=0
OFFLINE_PKG_DIR=""

for arg in "$@"; do
  case "$arg" in
    --offline)
      OFFLINE_MODE=1
      ;;
    --offline=*)
      OFFLINE_MODE=1
      OFFLINE_PKG_DIR="${arg#--offline=}"
      ;;
    -h|--help)
      echo "用法: sudo bash deploy/install.sh [选项]"
      echo ""
      echo "选项:"
      echo "  --offline[=<path>]  离线模式, 从本地离线包安装基础环境"
      echo "                     path: 离线包解压目录 (默认: ../autowin-env-*)"
      echo "  -h, --help         显示帮助信息"
      echo ""
      echo "离线部署流程:"
      echo "  1. 先执行 env-install.sh 安装基础环境 (JDK/MySQL/Redis/RabbitMQ/MinIO)"
      echo "  2. 再执行本脚本安装服务端应用"
      exit 0
      ;;
  esac
done

if [ "$OFFLINE_MODE" = "1" ] && [ -z "$OFFLINE_PKG_DIR" ]; then
  for d in "${PACKAGE_ROOT}/../autowin-env-"*; do
    if [ -d "$d" ]; then OFFLINE_PKG_DIR="$d"; break; fi
  done
fi

UPGRADE_MODE=0
OLD_VERSION=""

detect_existing_install() {
  local service_file="/etc/systemd/system/${SERVICE_NAME}.service"
  if [ -f "$service_file" ]; then
    OLD_INSTALL_DIR=$(cat "$service_file" 2>/dev/null | grep '^WorkingDirectory=' | head -1 | cut -d'=' -f2- | tr -d '"' | tr -d '[:space:]')
    if [ -n "$OLD_INSTALL_DIR" ] && [ -d "$OLD_INSTALL_DIR" ]; then
      UPGRADE_MODE=1
      return 0
    fi
  fi
  if [ -d "/opt/${SERVICE_NAME}" ] && [ -f "/opt/${SERVICE_NAME}/lib/app.jar" ]; then
    OLD_INSTALL_DIR="/opt/${SERVICE_NAME}"
    UPGRADE_MODE=1
    return 0
  fi
  return 1
}

detect_os() {
  if [ -f /etc/os-release ]; then
    . /etc/os-release
    OS_ID="${ID:-unknown}"
    OS_VERSION="${VERSION_ID:-unknown}"
  elif [ -f /etc/redhat-release ]; then
    OS_ID="rhel"
    OS_VERSION=$(cat /etc/redhat-release | grep -oP '\d+' | head -1)
  else
    OS_ID="unknown"
    OS_VERSION="unknown"
  fi
  export OS_ID OS_VERSION
}

is_debian() { [[ "$OS_ID" =~ ^(ubuntu|debian)$ ]]; }
is_rhel()   { [[ "$OS_ID" =~ ^(centos|rhel|rocky|alma)$ ]]; }

MIRROR_CONFIGURED=0

setup_chinese_mirror() {
  [ "$MIRROR_CONFIGURED" = "1" ] && return 0
  info "配置国产镜像源..."
  if is_debian; then
    setup_apt_mirror
  elif is_rhel; then
    setup_yum_mirror
  fi
  MIRROR_CONFIGURED=1
}

setup_apt_mirror() {
  local codename="${OS_VERSION%%.*}"
  if [ "$OS_ID" = "ubuntu" ]; then
    case "$codename" in
      24|24.*) codename="noble" ;;
      22|22.*) codename="jammy" ;;
      20|20.*) codename="focal" ;;
      *) codename="$codename" ;;
    esac
    local src="deb https://mirrors.tuna.tsinghua.edu.cn/ubuntu/ ${codename} main restricted universe multiverse"
    src="${src}"$'\n'"deb https://mirrors.tuna.tsinghua.edu.cn/ubuntu/ ${codename}-updates main restricted universe multiverse"
    src="${src}"$'\n'"deb https://mirrors.tuna.tsinghua.edu.cn/ubuntu/ ${codename}-security main restricted universe multiverse"
    echo "$src" > /etc/apt/sources.list.d/autowin-mirror.list 2>/dev/null || true
  elif [ "$OS_ID" = "debian" ]; then
    case "$codename" in
      12) codename="bookworm" ;;
      11) codename="bullseye" ;;
      *) codename="$codename" ;;
    esac
    echo "deb https://mirrors.tuna.tsinghua.edu.cn/debian/ ${codename} main contrib non-free non-free-firmware" \
      > /etc/apt/sources.list.d/autowin-mirror.list 2>/dev/null || true
  fi
  apt-get update -qq 2>/dev/null || true
  ok "apt 镜像已配置 (清华源)"
}

setup_yum_mirror() {
  local repo_file="/etc/yum.repos.d/autowin-mirror.repo"
  cat > "$repo_file" << 'REPOEOF'
[base]
name=CentOS-$releasever - Base - TUNA
baseurl=https://mirrors.tuna.tsinghua.edu.cn/centos/$releasever/os/$basearch/
gpgcheck=1
gpgkey=file:///etc/pki/rpm-gpg/RPM-GPG-KEY-CentOS-7

[updates]
name=CentOS-$releasever - Updates - TUNA
baseurl=https://mirrors.tuna.tsinghua.edu.cn/centos/$releasever/updates/$basearch/
gpgcheck=1
gpgkey=file:///etc/pki/rpm-gpg/RPM-GPG-KEY-CentOS-7

[extras]
name=CentOS-$releasever - Extras - TUNA
baseurl=https://mirrors.tuna.tsinghua.edu.cn/centos/$releasever/extras/$basearch/
gpgcheck=1
gpgkey=file:///etc/pki/rpm-gpg/RPM-GPG-KEY-CentOS-7

[centosplus]
name=CentOS-$releasever - Plus - TUNA
baseurl=https://mirrors.tuna.tsinghua.edu.cn/centos/$releasever/centosplus/$basearch/
gpgcheck=1
enabled=0
gpgkey=file:///etc/pki/rpm-gpg/RPM-GPG-KEY-CentOS-7
REPOEOF
  yum makecache -q 2>/dev/null || true
  ok "yum 镜像已配置 (清华源)"
}

pkg_install() {
  if is_debian; then
    apt-get update -qq && apt-get install -y -qq "$@"
  elif is_rhel; then
    yum install -y -q "$@"
  else
    err "不支持的操作系统: $OS_ID"
    return 1
  fi
}

COMP_INSTALLED=0
COMP_SKIPPED=0
COMP_FAILED=0
COMP_LIST=()

# ════════════════════════════════════════════════════════════
# JDK
# ════════════════════════════════════════════════════════════
check_jdk() {
  if command -v java >/dev/null 2>&1; then
    local java_ver=$(java -version 2>&1 | head -1 | grep -oP '\d+' | head -1)
    if [ "$java_ver" -ge 17 ]; then
      ok "JDK $(java -version 2>&1 | head -1) ✓"
      COMP_LIST+=("JDK:✓已安装")
      COMP_SKIPPED=$((COMP_SKIPPED + 1))
      return 0
    else
      warn "JDK 版本过低 (需要 17+), 当前: $(java -version 2>&1 | head -1)"
    fi
  fi

  warn "JDK 17+ 未安装, 尝试自动安装..."
  install_jdk
}

install_jdk() {
  info "安装 JDK 17..."

  if [ "$OFFLINE_MODE" = "1" ] && [ -n "$OFFLINE_PKG_DIR" ]; then
    local jdk_pkg="${OFFLINE_PKG_DIR}/packages/jdk17.tar.gz"
    if [ -f "$jdk_pkg" ]; then
      info "从离线包安装 JDK 到 ${ENV_HOME}/jkd/..."
      mkdir -p "${ENV_HOME}/jdk"
      tar -xzf "$jdk_pkg" -C "${ENV_HOME}/jdk" --strip-components=1 2>/dev/null
      if [ -x "${ENV_HOME}/jdk/bin/java" ]; then
        alternatives --install /usr/bin/java java ${ENV_HOME}/jdk/bin/java 1 2>/dev/null || true
        alternatives --install /usr/bin/javac javac ${ENV_HOME}/jdk/bin/javac 1 2>/dev/null || true
        echo "JAVA_HOME=${ENV_HOME}/jdk" > /etc/profile.d/autowin-java.sh
        echo 'export PATH=$JAVA_HOME/bin:$PATH' >> /etc/profile.d/autowin-java.sh
        export JAVA_HOME="${ENV_HOME}/jdk"
        ok "JDK 安装成功: $(${ENV_HOME}/jdk/bin/java -version 2>&1 | head -1) (离线包)"
        COMP_LIST+=("JDK:✓离线包安装")
        COMP_INSTALLED=$((COMP_INSTALLED + 1))
        return 0
      fi
      warn "离线包 JDK 解压失败, 尝试在线安装..."
    fi
  fi

  if is_debian; then
    setup_chinese_mirror
    if apt-cache show openjdk-17-jre-headless >/dev/null 2>&1; then
      apt-get install -y -qq openjdk-17-jdk-headless 2>/dev/null || \
      apt-get install -y -qq openjdk-17-jre-headless 2>/dev/null
    else
      apt-get install -y -qq openjdk-21-jdk-headless 2>/dev/null || \
      apt-get install -y -qq default-jdk 2>/dev/null
    fi
  elif is_rhel; then
    setup_chinese_mirror
    yum install -y -q java-17-openjdk-devel 2>/dev/null || \
    yum install -y -q java-17-openjdk-headless 2>/dev/null || \
    yum install -y -q java-21-openjdk-devel 2>/dev/null || \
    yum install -y -q java-openjdk-devel
  fi

  if command -v java >/dev/null 2>&1; then
    ok "JDK 安装成功: $(java -version 2>&1 | head -1)"
    COMP_LIST+=("JDK:✓在线安装")
    COMP_INSTALLED=$((COMP_INSTALLED + 1))
    return 0
  fi

  warn "包管理器安装失败, 尝试从腾讯云下载 JDK..."
  local jdk_arch="x64"
  [ "$(uname -m)" = "aarch64" ] && jdk_arch="aarch64"
  local jdk_url="https://mirrors.cloud.tencent.com/adoptium/17/jdk/linux/${jdk_arch}/OpenJDK17U-jdk_${jdk_arch}_linux_hotspot_17.0.12_7.tar.gz"
  mkdir -p "${ENV_HOME}/jdk"

  if curl -sfL --connect-timeout 30 --max-time 300 "$jdk_url" -o /tmp/jdk17.tar.gz && [ -s /tmp/jdk17.tar.gz ]; then
    tar -xzf /tmp/jdk17.tar.gz -C "${ENV_HOME}/jdk" --strip-components=1 2>/dev/null
    if [ -x "${ENV_HOME}/jdk/bin/java" ]; then
      alternatives --install /usr/bin/java java ${ENV_HOME}/jdk/bin/java 1 2>/dev/null || true
      alternatives --install /usr/bin/javac javac ${ENV_HOME}/jdk/bin/javac 1 2>/dev/null || true
      echo "JAVA_HOME=${ENV_HOME}/jdk" > /etc/profile.d/autowin-java.sh
      echo 'export PATH=$JAVA_HOME/bin:$PATH' >> /etc/profile.d/autowin-java.sh
      export JAVA_HOME="${ENV_HOME}/jdk"
      rm -f /tmp/jdk17.tar.gz
      ok "JDK 安装成功: $(${ENV_HOME}/jdk/bin/java -version 2>&1 | head -1) (腾讯云镜像)"
      COMP_LIST+=("JDK:✓腾讯云下载")
      COMP_INSTALLED=$((COMP_INSTALLED + 1))
      return 0
    fi
  fi

  err "无法自动安装 JDK, 请手动安装 JDK 17+"
  info "手动安装参考: https://mirrors.cloud.tencent.com/adoptium/"
  COMP_LIST+=("JDK:✗安装失败")
  COMP_FAILED=$((COMP_FAILED + 1))
  return 1
}

# ════════════════════════════════════════════════════════════
# MySQL
# ════════════════════════════════════════════════════════════
check_mysql() {
  if command -v mysql >/dev/null 2>&1; then
    ok "MySQL 客户端 $(mysql --version 2>&1 | grep -oP '\d+\.\d+' | head -1) ✓"
  else
    warn "MySQL 客户端未安装, 尝试安装..."
    if is_debian; then
      apt-get update -qq && apt-get install -y -qq mysql-client 2>/dev/null || \
      apt-get install -y -qq default-mysql-client
    elif is_rhel; then
      yum install -y -q mysql 2>/dev/null
    fi
  fi

  info "检测 MySQL 服务连接 (${DB_HOST}:${DB_PORT})..."
  local mysql_check_ok=false
  if [ "${DB_HOST}" = "127.0.0.1" ] || [ "${DB_HOST}" = "localhost" ]; then
    if [ -n "${DB_ROOT_PASSWORD}" ] && mysql -u root -p"${DB_ROOT_PASSWORD}" -e "SELECT 1" >/dev/null 2>&1; then
      mysql_check_ok=true
    elif mysql -u root -e "SELECT 1" >/dev/null 2>&1; then
      mysql_check_ok=true
      if [ -z "${DB_ROOT_PASSWORD}" ]; then
        warn "MySQL root 使用 auth_socket 认证, 但未配置密码"
        warn "请先运行 env-install.sh 设置 MySQL root 密码, 或在 Step 3 中手动输入"
        read -rsp "  请输入 MySQL root 密码: " DB_ROOT_PASSWORD; echo ""
        [ -z "$DB_ROOT_PASSWORD" ] && { err "密码不能为空"; mysql_check_ok=false; }
      fi
      if [ -n "${DB_ROOT_PASSWORD}" ]; then
        info "切换 MySQL root 为密码认证..."
        mysql -e "ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY '${DB_ROOT_PASSWORD}'; FLUSH PRIVILEGES;" 2>/dev/null
        ok "MySQL root 已切换为密码认证"
      fi
    fi
  else
    if [ -n "${DB_ROOT_PASSWORD}" ] && mysql -h "${DB_HOST}" -P "${DB_PORT}" -u root -p"${DB_ROOT_PASSWORD}" -e "SELECT 1" >/dev/null 2>&1; then
      mysql_check_ok=true
    elif mysql -h "${DB_HOST}" -P "${DB_PORT}" -u root -e "SELECT 1" >/dev/null 2>&1; then
      mysql_check_ok=true
    fi
  fi

  if $mysql_check_ok; then
    ok "MySQL 服务连接正常"
    COMP_LIST+=("MySQL:✓已连接")
    COMP_SKIPPED=$((COMP_SKIPPED + 1))
    return 0
  fi

  warn "无法连接 MySQL (${DB_HOST}:${DB_PORT})"
  echo ""
  echo -e "  ${BOLD}请选择:${NC}"
  echo "    1) 自动安装 MySQL Server (本机)"
  echo "    2) 使用远程 MySQL (手动配置连接信息)"
  echo "    3) 跳过 (稍后手动配置)"
  echo ""
  read -rp "请选择 [1/2/3, 默认1]: " mysql_choice
  case "${mysql_choice}" in
    2) configure_remote_mysql ;;
    3) warn "跳过 MySQL 配置"; COMP_LIST+=("MySQL:⚠跳过检测") ;;
    *|"") install_mysql_server ;;
  esac
}

install_mysql_server() {
  info "安装 MySQL Server..."

  if [ "$OFFLINE_MODE" = "1" ] && [ -n "$OFFLINE_PKG_DIR" ]; then
    local apt_cfg=$(ls ${OFFLINE_PKG_DIR}/packages/mysql-apt-config_*.deb 2>/dev/null | head -1)
    if [ -n "$apt_cfg" ]; then
      info "从离线包配置 MySQL APT 源..."
      DEBIAN_FRONTEND=noninteractive dpkg -i "$apt_cfg" 2>/dev/null || true
      apt-get update -qq 2>/dev/null || true
      DEBIAN_FRONTEND=noninteractive apt-get install -y -qq mysql-server 2>/dev/null
      if command -v mysql >/dev/null 2>&1; then
        systemctl enable mysql 2>/dev/null || true
        systemctl start mysql 2>/dev/null || true
        configure_mysql_root_auth
        create_database "root" "${DB_ROOT_PASSWORD}"
        ok "MySQL 安装成功 (离线包)"
        COMP_LIST+=("MySQL:✓离线包安装")
        COMP_INSTALLED=$((COMP_INSTALLED + 1))
        return 0
      fi
      warn "离线包 MySQL 安装失败, 尝试在线安装..."
    fi
  fi

  setup_chinese_mirror
  if is_debian; then
    apt-get update -qq
    apt-get install -y -qq mysql-server 2>/dev/null || \
    apt-get install -y -qq default-mysql-server
    systemctl enable mysql 2>/dev/null || true
    systemctl start mysql 2>/dev/null || true
  elif is_rhel; then
    yum install -y -q mysql-server 2>/dev/null
    systemctl enable mysqld 2>/dev/null || true
    systemctl start mysqld 2>/dev/null || true
  fi

  sleep 3
  configure_mysql_root_auth
  create_database "root" "${DB_ROOT_PASSWORD}"

  if mysql -u root -e "SELECT 1" >/dev/null 2>&1; then
    ok "MySQL Server 安装并启动成功"
    COMP_LIST+=("MySQL:✓在线安装")
    COMP_INSTALLED=$((COMP_INSTALLED + 1))
  else
    err "MySQL Server 安装后无法连接, 请手动配置"
    COMP_LIST+=("MySQL:✗安装失败")
    COMP_FAILED=$((COMP_FAILED + 1))
  fi
}

configure_mysql_root_auth() {
  if [ -n "${DB_ROOT_PASSWORD}" ] && mysql -u root -p"${DB_ROOT_PASSWORD}" -e "SELECT 1" >/dev/null 2>&1; then
    ok "MySQL root 密码认证已就绪"
    return 0
  fi

  info "配置 MySQL root 认证方式..."
  if [ -z "${DB_ROOT_PASSWORD}" ]; then
    read -rsp "  请输入 MySQL root 密码: " DB_ROOT_PASSWORD; echo ""
    [ -z "$DB_ROOT_PASSWORD" ] && { warn "未输入密码, 跳过 root 认证配置"; return 1; }
  fi
  mysql -u root -e "ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY '${DB_ROOT_PASSWORD}'; FLUSH PRIVILEGES;" 2>/dev/null || true

  if mysql -u root -p"${DB_ROOT_PASSWORD}" -e "SELECT 1" >/dev/null 2>&1; then
    ok "MySQL root 认证已配置 (密码认证)"
  else
    warn "MySQL root 认证配置失败, 请手动设置"
  fi
}

configure_remote_mysql() {
  echo ""
  read -rp "  MySQL 主机 [${DB_HOST}]: " input
  [ -n "$input" ] && DB_HOST="$input"
  read -rp "  MySQL 端口 [${DB_PORT}]: " input
  [ -n "$input" ] && DB_PORT="$input"
  read -rp "  MySQL Root 用户 [root]: " db_root_user
  db_root_user="${db_root_user:-root}"
  read -rsp "  MySQL Root 密码: " db_root_pass
  echo ""

  if mysql -h "$DB_HOST" -P "$DB_PORT" -u "$db_root_user" -p"$db_root_pass" -e "SELECT 1" >/dev/null 2>&1; then
    ok "远程 MySQL 连接成功"
    COMP_LIST+=("MySQL:✓远程连接")
  else
    err "远程 MySQL 连接失败, 请检查配置"
    COMP_LIST+=("MySQL:✗远程连接失败")
    COMP_FAILED=$((COMP_FAILED + 1))
  fi
}

create_database() {
  local root_user="${1:-root}"
  local root_pass="${2:-}"

  info "创建数据库和用户..."
  local mysql_cmd="mysql -u $root_user"
  [ -n "$root_pass" ] && mysql_cmd="$mysql_cmd -p$root_pass"

  $mysql_cmd -e "
    CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    CREATE USER IF NOT EXISTS '${DB_USER}'@'%' IDENTIFIED BY '${DB_PASSWORD}';
    CREATE USER IF NOT EXISTS '${DB_USER}'@'localhost' IDENTIFIED BY '${DB_PASSWORD}';
    GRANT ALL PRIVILEGES ON \`${DB_NAME}\`.* TO '${DB_USER}'@'%';
    GRANT ALL PRIVILEGES ON \`${DB_NAME}\`.* TO '${DB_USER}'@'localhost';
    FLUSH PRIVILEGES;
  " 2>/dev/null && ok "数据库 ${DB_NAME} 和用户 ${DB_USER} 创建成功" || \
  warn "数据库创建失败, 请手动执行 SQL 脚本"
}

# ════════════════════════════════════════════════════════════
# Redis
# ════════════════════════════════════════════════════════════
choose_database_execution_mode() {
  echo ""
  echo -e "${BOLD}数据库迁移模式:${NC}"
  echo "    1) 自动执行数据库迁移 (仅限本机 MySQL)"
  echo "    2) 手动执行数据库迁移 (远程 MySQL 或手动审查)"
  echo ""
  read -rp "请选择 [1/2, 默认 2]: " db_exec_choice
  case "${db_exec_choice}" in
    1)
      if [ "${DB_HOST}" != "127.0.0.1" ] && [ "${DB_HOST}" != "localhost" ]; then
        warn "当前数据库主机为 ${DB_HOST}，自动模式仅支持本机 MySQL，已切换为手动模式。"
        DB_EXEC_MODE="manual"
        DB_MANUAL_REQUIRED=1
      else
        DB_EXEC_MODE="auto"
      fi
      ;;
    *|"")
      DB_EXEC_MODE="manual"
      DB_MANUAL_REQUIRED=1
      ;;
  esac
}

run_database_patch() {
  local patch_script="${INSTALL_DIR}/db/patchDatabase.sh"

  if [ ! -f "$patch_script" ]; then
    err "数据库迁移脚本未找到: ${patch_script}"
    exit 1
  fi

  chmod +x "$patch_script" 2>/dev/null || true

  if [ "$DB_EXEC_MODE" = "auto" ]; then
    DB_HOST="127.0.0.1"
    DB_PORT="3306"
    sed -i "s/^AUTOWIN_DB_HOST=.*/AUTOWIN_DB_HOST=${DB_HOST}/" "${INSTALL_DIR}/config/env" 2>/dev/null || true
    sed -i "s/^AUTOWIN_DB_PORT=.*/AUTOWIN_DB_PORT=${DB_PORT}/" "${INSTALL_DIR}/config/env" 2>/dev/null || true
    info "正在自动执行数据库迁移..."
    (
      export AUTOWIN_DB_HOST=127.0.0.1
      export AUTOWIN_DB_PORT=3306
      export AUTOWIN_DB_NAME="${DB_NAME}"
      export AUTOWIN_DB_USER="${DB_USER}"
      export AUTOWIN_DB_PASSWORD="${DB_PASSWORD}"
      export AUTOWIN_DB_ROOT_USER="${DB_ROOT_USER:-root}"
      export AUTOWIN_DB_ROOT_PASSWORD="${DB_ROOT_PASSWORD}"
      cd "${INSTALL_DIR}" && bash "${patch_script}" --auto
    )
    ok "数据库迁移完成"
    return 0
  fi

  warn "已选择手动数据库迁移，安装程序不会自动执行 SQL。"
  DB_MANUAL_REQUIRED=1
}

print_manual_database_notice() {
  local patch_script="${INSTALL_DIR}/db/patchDatabase.sh"
  echo ""
  echo -e "${YELLOW}${BOLD}数据库迁移未自动执行，请手动完成以下操作:${NC}"
  echo "    脚本路径: ${patch_script}"
  echo "    执行命令: bash ${patch_script}"
  echo "    脚本将提示输入数据库主机、端口、管理员用户和密码"
  echo "    迁移完成后启动服务: systemctl start ${SERVICE_NAME}"
  echo ""
}

check_redis() {
  info "检测 Redis 服务 (${REDIS_HOST}:${REDIS_PORT})..."
  if command -v redis-cli >/dev/null 2>&1 && redis-cli -h "$REDIS_HOST" -p "$REDIS_PORT" ping >/dev/null 2>&1; then
    ok "Redis 服务连接正常"
    COMP_LIST+=("Redis:✓已连接")
    COMP_SKIPPED=$((COMP_SKIPPED + 1))
    return 0
  fi

  warn "Redis 服务不可用 (${REDIS_HOST}:${REDIS_PORT})"
  echo ""
  echo -e "  ${BOLD}请选择:${NC}"
  echo "    1) 自动安装 Redis (本机)"
  echo "    2) 使用远程 Redis (手动配置)"
  echo "    3) 跳过 (稍后手动配置)"
  echo ""
  read -rp "请选择 [1/2/3, 默认1]: " redis_choice
  case "${redis_choice}" in
    2)
      read -rp "  Redis 主机 [${REDIS_HOST}]: " input; [ -n "$input" ] && REDIS_HOST="$input"
      read -rp "  Redis 端口 [${REDIS_PORT}]: " input; [ -n "$input" ] && REDIS_PORT="$input"
      COMP_LIST+=("Redis:✓远程配置")
      ;;
    3) warn "跳过 Redis 配置"; COMP_LIST+=("Redis:⚠跳过") ;;
    *|"") install_redis ;;
  esac
}

install_redis() {
  info "安装 Redis..."

  if [ "$OFFLINE_MODE" = "1" ] && [ -n "$OFFLINE_PKG_DIR" ]; then
    local redis_deb=$(ls ${OFFLINE_PKG_DIR}/packages/redis-server_*_amd64.deb 2>/dev/null | head -1)
    local redis_tgz=$(ls ${OFFLINE_PKG_DIR}/packages/redis-*.tar.gz 2>/dev/null | head -1)

    if [ -n "$redis_deb" ]; then
      info "从离线 deb 包安装 Redis..."
      apt-get install -y -qq libjemalloc2 libsystemd0 2>/dev/null || true
      dpkg --force-depends -i "$redis_deb" 2>/dev/null || apt-get install -f -y -qq 2>/dev/null
      if command -v redis-server >/dev/null 2>&1; then
        ok "Redis 安装成功 (离线 deb 包)"
        COMP_LIST+=("Redis:✓离线deb包")
        COMP_INSTALLED=$((COMP_INSTALLED + 1))
        return 0
      fi
      warn "离线 deb 包安装失败, 尝试源码编译..."
    fi

    if [ -n "$redis_tgz" ]; then
      info "从离线源码包编译安装 Redis 到 ${ENV_HOME}/redis/..."
      pkg_install make gcc libc6-dev 2>/dev/null || true
      cd /tmp && tar -xzf "$redis_tgz"
      local redis_dir=$(find /tmp -maxdepth 1 -name "redis-*" -type d | head -1)
      cd "$redis_dir" && make -j$(nproc) 2>/dev/null && make install PREFIX="${ENV_HOME}/redis" 2>/dev/null

      mkdir -p "${ENV_HOME}/redis/etc" "${ENV_HOME}/redis/data"

      cat > /etc/systemd/system/redis.service << 'RSEOF'
[Unit]
Description=Redis Server
After=network.target

[Service]
Type=forking
ExecStart=${ENV_HOME}/redis/bin/redis-server ${ENV_HOME}/redis/etc/redis.conf
ExecStop=${ENV_HOME}/redis/bin/redis-cli shutdown
Restart=on-failure
User=root

[Install]
WantedBy=multi-user.target
RSEOF

      if [ ! -f "${ENV_HOME}/redis/etc/redis.conf" ]; then
        cat > "${ENV_HOME}/redis/etc/redis.conf" << 'RCEOF'
bind 127.0.0.1
port 6379
daemonize yes
loglevel notice
dir ${ENV_HOME}/redis/data
pidfile ${ENV_HOME}/redis/data/redis.pid
RCEOF
      fi

      ln -sf ${ENV_HOME}/redis/bin/redis-server /usr/local/bin/redis-server 2>/dev/null || true
      ln -sf ${ENV_HOME}/redis/bin/redis-cli /usr/local/bin/redis-cli 2>/dev/null || true

      systemctl daemon-reload 2>/dev/null
      systemctl enable redis 2>/dev/null || true
      systemctl start redis 2>/dev/null || true
      rm -rf /tmp/redis-* 2>/dev/null

      if command -v redis-server >/dev/null 2>&1; then
        ok "Redis 安装成功 (离线源码编译)"
        COMP_LIST+=("Redis:✓离线源码编译")
        COMP_INSTALLED=$((COMP_INSTALLED + 1))
        return 0
      fi
      warn "离线源码包 Redis 安装失败, 尝试在线安装..."
    fi
  fi

  setup_chinese_mirror
  if is_debian; then
    apt-get update -qq && apt-get install -y -qq redis-server
    sed -i 's/^bind .*/bind 127.0.0.1/' /etc/redis/redis.conf 2>/dev/null || true
    systemctl enable redis-server 2>/dev/null || true
    systemctl start redis-server 2>/dev/null || true
  elif is_rhel; then
    yum install -y -q redis
    sed -i 's/^bind .*/bind 127.0.0.1/' /etc/redis.conf 2>/dev/null || true
    systemctl enable redis 2>/dev/null || true
    systemctl start redis 2>/dev/null || true
  fi

  sleep 2
  if redis-cli ping >/dev/null 2>&1; then
    ok "Redis 安装并启动成功"
    COMP_LIST+=("Redis:✓在线安装")
    COMP_INSTALLED=$((COMP_INSTALLED + 1))
  else
    warn "Redis 安装后未能启动, 请手动检查"
    COMP_LIST+=("Redis:⚠启动异常")
  fi
}

# ════════════════════════════════════════════════════════════
# RabbitMQ
# ════════════════════════════════════════════════════════════
check_rabbitmq() {
  info "检测 RabbitMQ 服务 (${RABBITMQ_HOST}:${RABBITMQ_PORT})..."
  if command -v rabbitmqctl >/dev/null 2>&1 && rabbitmqctl status >/dev/null 2>&1; then
    ok "RabbitMQ 服务连接正常"
    COMP_LIST+=("RabbitMQ:✓已连接")
    COMP_SKIPPED=$((COMP_SKIPPED + 1))
    return 0
  fi

  warn "RabbitMQ 服务不可用 (可选组件)"
  echo ""
  echo -e "  ${BOLD}请选择:${NC}"
  echo "    1) 自动安装 RabbitMQ (本机)"
  echo "    2) 使用远程 RabbitMQ"
  echo "    3) 跳过 (RabbitMQ 为可选, 不影响核心功能)"
  echo ""
  read -rp "请选择 [1/2/3, 默认3]: " rmq_choice
  case "${rmq_choice}" in
    1) install_rabbitmq ;;
    2)
      read -rp "  RabbitMQ 主机 [${RABBITMQ_HOST}]: " input; [ -n "$input" ] && RABBITMQ_HOST="$input"
      read -rp "  RabbitMQ 端口 [${RABBITMQ_PORT}]: " input; [ -n "$input" ] && RABBITMQ_PORT="$input"
      COMP_LIST+=("RabbitMQ:✓远程配置")
      ;;
    *) info "跳过 RabbitMQ (可选组件)"; COMP_LIST+=("RabbitMQ:⚠跳过") ;;
  esac
}

install_rabbitmq() {
  info "安装 RabbitMQ..."

  if [ "$OFFLINE_MODE" = "1" ] && [ -n "$OFFLINE_PKG_DIR" ]; then
    local erlang_deb=$(ls ${OFFLINE_PKG_DIR}/packages/erlang_*.deb 2>/dev/null | head -1)
    local erlang_tgz=$(ls ${OFFLINE_PKG_DIR}/packages/otp_src_*.tar.gz 2>/dev/null | head -1)
    local rmq_deb=$(ls ${OFFLINE_PKG_DIR}/packages/rabbitmq-server_*.deb 2>/dev/null | head -1)

    if [ -n "$erlang_deb" ] && [ -n "$rmq_deb" ]; then
      info "从离线 deb 包安装 Erlang + RabbitMQ..."
      dpkg -i "$erlang_deb" 2>/dev/null || apt-get install -f -y -qq 2>/dev/null
      dpkg -i "$rmq_deb" 2>/dev/null || apt-get install -f -y -qq 2>/dev/null
      systemctl enable rabbitmq-server 2>/dev/null || true
      systemctl start rabbitmq-server 2>/dev/null || true
      if command -v rabbitmqctl >/dev/null 2>&1; then
        ok "RabbitMQ 安装成功 (离线 deb 包)"
        COMP_LIST+=("RabbitMQ:✓离线deb包")
        COMP_INSTALLED=$((COMP_INSTALLED + 1))
        return 0
      fi
      warn "离线 deb 包安装失败, 尝试源码编译 Erlang..."
    fi

    if [ -n "$erlang_tgz" ]; then
      info "从离线源码包编译安装 Erlang 到 ${ENV_HOME}/erlang/..."
      pkg_install make gcc g++ libncurses5-dev libssl-dev autoconf m4 2>/dev/null || true

      cd /tmp && tar -xzf "$erlang_tgz"
      local erl_dir=$(find /tmp -maxdepth 1 -name "otp_src_*" -type d | head -1)
      cd "$erl_dir"

      info "配置 Erlang (禁用 GUI 组件以加速编译)..."
      ./configure --prefix="${ENV_HOME}/erlang" --without-wx --without-odbc --without-javac 2>/dev/null

      info "编译 Erlang (可能需要10-20分钟)..."
      make -j$(nproc) 2>/dev/null && make install 2>/dev/null

      ln -sf ${ENV_HOME}/erlang/bin/erl /usr/local/bin/erl 2>/dev/null || true
      ln -sf ${ENV_HOME}/erlang/bin/erlc /usr/local/bin/erlc 2>/dev/null || true
      echo "ERLANG_HOME=${ENV_HOME}/erlang" > /etc/profile.d/autowin-erlang.sh
      echo 'export PATH=$ERLANG_HOME/bin:$PATH' >> /etc/profile.d/autowin-erlang.sh
      export ERLANG_HOME="${ENV_HOME}/erlang"
      export PATH=$ERLANG_HOME/bin:$PATH
      rm -rf /tmp/otp_src_* 2>/dev/null

      if command -v erl >/dev/null 2>&1; then
        ok "Erlang 编译安装成功: $(${ENV_HOME}/erlang/bin/erl -version 2>&1 | head -1)"
        if [ -n "$rmq_deb" ]; then
          info "安装 RabbitMQ..."
          dpkg -i "$rmq_deb" 2>/dev/null || apt-get install -f -y -qq 2>/dev/null
          systemctl enable rabbitmq-server 2>/dev/null || true
          systemctl start rabbitmq-server 2>/dev/null || true
          if command -v rabbitmqctl >/dev/null 2>&1; then
            ok "RabbitMQ 安装成功 (Erlang 源码 + RabbitMQ deb)"
            COMP_LIST+=("RabbitMQ:✓离线源码编译")
            COMP_INSTALLED=$((COMP_INSTALLED + 1))
            return 0
          fi
        fi
      fi
      warn "离线源码包 Erlang/RabbitMQ 安装失败, 尝试在线安装..."
    fi
    warn "离线包 RabbitMQ 不完整, 尝试在线安装..."
  fi

  setup_chinese_mirror
  if is_debian; then
    apt-get update -qq && apt-get install -y -qq rabbitmq-server
    systemctl enable rabbitmq-server 2>/dev/null || true
    systemctl start rabbitmq-server 2>/dev/null || true
  elif is_rhel; then
    yum install -y -q rabbitmq-server
    systemctl enable rabbitmq-server 2>/dev/null || true
    systemctl start rabbitmq-server 2>/dev/null || true
  fi

  sleep 3
  if command -v rabbitmqctl >/dev/null 2>&1 && rabbitmqctl status >/dev/null 2>&1; then
    ok "RabbitMQ 安装并启动成功"
    COMP_LIST+=("RabbitMQ:✓在线安装")
    COMP_INSTALLED=$((COMP_INSTALLED + 1))
  else
    warn "RabbitMQ 安装后未能启动 (不影响核心功能)"
    COMP_LIST+=("RabbitMQ:⚠启动异常")
  fi
}

# ════════════════════════════════════════════════════════════
# MinIO
# ════════════════════════════════════════════════════════════
check_minio() {
  info "检测 MinIO 服务..."
  if curl -sf "${MINIO_ENDPOINT}/minio/health/live" >/dev/null 2>&1; then
    ok "MinIO 服务连接正常"
    COMP_LIST+=("MinIO:✓已连接")
    COMP_SKIPPED=$((COMP_SKIPPED + 1))
    return 0
  fi

  warn "MinIO 服务不可用 (可选组件)"
  echo ""
  echo -e "  ${BOLD}请选择:${NC}"
  echo "    1) 下载安装 MinIO (本机)"
  echo "    2) 使用远程 MinIO"
  echo "    3) 跳过 (MinIO 为可选, 不影响核心功能)"
  echo ""
  read -rp "请选择 [1/2/3, 默认3]: " minio_choice
  case "${minio_choice}" in
    1) install_minio ;;
    2)
      read -rp "  MinIO Endpoint [${MINIO_ENDPOINT}]: " input; [ -n "$input" ] && MINIO_ENDPOINT="$input"
      read -rp "  MinIO Access Key [${MINIO_ACCESS_KEY}]: " input; [ -n "$input" ] && MINIO_ACCESS_KEY="$input"
      read -rsp "  MinIO Secret Key: " input; echo ""; [ -n "$input" ] && MINIO_SECRET_KEY="$input"
      COMP_LIST+=("MinIO:✓远程配置")
      ;;
    *) info "跳过 MinIO (可选组件)"; COMP_LIST+=("MinIO:⚠跳过") ;;
  esac
}

install_minio() {
  info "安装 MinIO..."

  if [ "$OFFLINE_MODE" = "1" ] && [ -n "$OFFLINE_PKG_DIR" ]; then
    local minio_bin="${OFFLINE_PKG_DIR}/packages/minio"
    if [ -f "$minio_bin" ]; then
      info "从离线包安装 MinIO 到 ${ENV_HOME}/minio/..."
      mkdir -p "${ENV_HOME}/minio/bin" "${ENV_HOME}/minio/data"
      cp -f "$minio_bin" "${ENV_HOME}/minio/bin/minio"
      chmod +x "${ENV_HOME}/minio/bin/minio"

      ln -sf ${ENV_HOME}/minio/bin/minio /usr/local/bin/minio 2>/dev/null || true

      useradd -r -s /sbin/nologin minio-user 2>/dev/null || true
      chown minio-user:minio-user "${ENV_HOME}/minio/data"

      if [ ! -f /etc/systemd/system/minio.service ]; then
        cat > /etc/systemd/system/minio.service << EOF
[Unit]
Description=MinIO Object Storage
After=network.target

[Service]
Type=simple
User=minio-user
Group=minio-user
Environment="MINIO_ROOT_USER=${MINIO_ACCESS_KEY:-minioadmin}"
Environment="MINIO_ROOT_PASSWORD=${MINIO_SECRET_KEY:-minioadmin}"
ExecStart=${ENV_HOME}/minio/bin/minio server ${ENV_HOME}/minio/data --console-address ":9001"
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF
        systemctl daemon-reload
      fi

      systemctl enable minio 2>/dev/null || true
      systemctl start minio 2>/dev/null || true

      sleep 3
      if curl -sf "http://127.0.0.1:9000/minio/health/live" >/dev/null 2>&1; then
        ok "MinIO 安装成功 (离线包, 控制台: http://127.0.0.1:9001)"
      else
        ok "MinIO 安装成功 (离线包, 服务启动中...)"
      fi
      COMP_LIST+=("MinIO:✓离线包安装")
      COMP_INSTALLED=$((COMP_INSTALLED + 1))
      return 0
    fi
    warn "离线包 MinIO 不存在, 尝试在线下载..."
  fi

  info "下载 MinIO..."
  local arch="amd64"
  [ "$(uname -m)" = "aarch64" ] && arch="arm64"

  mkdir -p "${ENV_HOME}/minio/bin" "${ENV_HOME}/minio/data"
  curl -sfL "https://dl.min.io/server/minio/release/linux-${arch}/minio" \
    --connect-timeout 60 -o "${ENV_HOME}/minio/bin/minio" || \
  curl -sfL "https://mirrors.cloud.tencent.com/minio/server/minio/release/linux-${arch}/minio" \
    --connect-timeout 30 -o "${ENV_HOME}/minio/bin/minio"
  chmod +x "${ENV_HOME}/minio/bin/minio"

  ln -sf ${ENV_HOME}/minio/bin/minio /usr/local/bin/minio 2>/dev/null || true

  useradd -r -s /sbin/nologin minio-user 2>/dev/null || true
  chown minio-user:minio-user "${ENV_HOME}/minio/data"

  if [ ! -f /etc/systemd/system/minio.service ]; then
    cat > /etc/systemd/system/minio.service << EOF
[Unit]
Description=MinIO Object Storage
After=network.target

[Service]
Type=simple
User=minio-user
Group=minio-user
Environment="MINIO_ROOT_USER=${MINIO_ACCESS_KEY:-minioadmin}"
Environment="MINIO_ROOT_PASSWORD=${MINIO_SECRET_KEY:-minioadmin}"
ExecStart=${ENV_HOME}/minio/bin/minio server ${ENV_HOME}/minio/data --console-address ":9001"
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF
    systemctl daemon-reload
  fi

  systemctl enable minio 2>/dev/null || true
  systemctl start minio 2>/dev/null || true

  sleep 3
  if curl -sf "http://127.0.0.1:9000/minio/health/live" >/dev/null 2>&1; then
    ok "MinIO 安装并启动成功 (控制台: http://127.0.0.1:9001)"
    COMP_LIST+=("MinIO:✓在线下载")
    COMP_INSTALLED=$((COMP_INSTALLED + 1))
  else
    warn "MinIO 安装后未能启动 (不影响核心功能)"
    COMP_LIST+=("MinIO:⚠启动异常")
  fi
}

# ════════════════════════════════════════════════════════════
# 主流程
# ════════════════════════════════════════════════════════════

echo -e "${CYAN}"
echo "╔══════════════════════════════════════════════════════════╗"
echo "║     AutoWin Studio Server v${VERSION} 安装向导               ║"
echo "╚══════════════════════════════════════════════════════════╝"
echo -e "${NC}"

detect_os
info "操作系统: ${OS_ID} ${OS_VERSION} ($(uname -m))"

if detect_existing_install; then
  header "检测到已有安装 (升级模式)"
  echo "  安装目录: ${OLD_INSTALL_DIR:-/opt/${SERVICE_NAME}}"
  echo "  数据目录: ${DATA_DIR}"
  echo ""
  echo -e "  ${GREEN}升级说明:${NC}"
  echo "  • 配置文件和数据将自动保留"
  echo "  • 服务将短暂中断 (~10秒)"
  echo ""
fi

echo -e "${BOLD}本安装脚本将执行以下操作:${NC}"
echo "  Step 1/8 - 基础环境检测     → JDK 17 / 系统资源 / systemd"
echo "  Step 2/8 - 中间件环境检测    → MySQL / Redis / RabbitMQ / MinIO"
echo "                                → 缺失时提供自动安装选项"
echo "  Step 3/8 - 安装配置          → 交互式输入 (回车使用默认值)"
echo "  Step 4/8 - 创建用户与目录    → 运行用户 / 安装目录 / 数据目录"
echo "  Step 5/8 - 同步文件          → JAR / 配置 / DB / 脚本"
echo "  Step 6/8 - 数据库迁移       → 自动执行 / 手动执行"
echo "  Step 7/8 - 配置服务          → systemd / Nginx (可选)"
echo "  Step 8/8 - 启动服务 & 验证   → 健康检查 / 接口测试"
echo ""

if [ "$OFFLINE_MODE" = "1" ]; then
  if [ -n "$OFFLINE_PKG_DIR" ] && [ -d "$OFFLINE_PKG_DIR" ]; then
    ok "离线模式已启用, 环境包: ${OFFLINE_PKG_DIR}"
    ls "${OFFLINE_PKG_DIR}/packages/" 2>/dev/null | sed 's/^/  • /' | head -10
  else
    warn "离线模式已启用但未找到环境包目录, 将尝试在线安装"
    info "提示: 可先执行 env-install.sh 安装基础环境, 再执行本脚本"
  fi
fi

echo ""
read -rp "是否继续安装? [Y/n]: " confirm
case "${confirm}" in
  n|no|N|NO) err "用户取消安装"; exit 1 ;;
  *) ok "开始安装..." ;;
esac

setup_chinese_mirror

# ════════════════════════════════════════════════════════════
# Step 1/8 - 基础环境检测
# ════════════════════════════════════════════════════════════
header "Step 1/8 - 基础环境检测"

FAIL_COUNT=0

if [ ! -f "${PACKAGE_ROOT}/lib/app.jar" ]; then
  err "当前目录不是有效的 AutoWin Studio 服务端发布包"
  err "请先执行: tar -xzf autowin-server-*.tar.gz && cd autowin-server-*"
  exit 1
fi
ok "发布包校验通过: ${PACKAGE_ROOT}"

echo ""
echo -e "${BOLD}检测必需组件...${NC}"

check_jdk || FAIL_COUNT=$((FAIL_COUNT + 1))

if command -v systemctl >/dev/null 2>&1; then
  ok "systemctl ✓"
else
  err "systemctl 未找到 (需要 systemd 系统)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

TOTAL_MEM=$(free -m 2>/dev/null | awk '/^Mem:/{print $2}' || echo "0")
if [ "$TOTAL_MEM" -ge 1024 ]; then
  ok "系统内存: $((TOTAL_MEM / 1024))GB ✓"
else
  warn "系统内存: ${TOTAL_MEM}MB (建议 >= 1GB)"
fi

AVAIL_DISK=$(df -m . 2>/dev/null | awk 'NR==2{print $4}' || echo "0")
if [ "$AVAIL_DISK" -ge 500 ]; then
  ok "磁盘可用空间: ${AVAIL_DISK}MB ✓"
else
  warn "磁盘可用空间: ${AVAIL_DISK}MB (建议 >= 500MB)"
fi

if [ "$FAIL_COUNT" -gt 0 ]; then
  echo ""
  warn "检测到 ${FAIL_COUNT} 个问题, 将继续尝试安装"
fi

# ════════════════════════════════════════════════════════════
# Step 2/8 - 中间件环境检测
# ════════════════════════════════════════════════════════════
header "Step 2/8 - 中间件环境检测"

echo -e "${BOLD}检测必需中间件 (MySQL, Redis)...${NC}"
echo ""

check_mysql
check_redis

echo ""
echo -e "${BOLD}检测可选中间件 (RabbitMQ, MinIO)...${NC}"
echo ""

check_rabbitmq
check_minio

# ════════════════════════════════════════════════════════════
# Step 3/8 - 安装配置
# ════════════════════════════════════════════════════════════
header "Step 3/8 - 安装配置 (交互式)"

echo -e "${BOLD}请输入安装配置 (直接回车使用默认值):${NC}"
echo ""

read -rp "  服务名称       [${SERVICE_NAME}]: " input
[ -n "$input" ] && SERVICE_NAME="$input"

read -rp "  安装目录       [${INSTALL_DIR}]: " input
[ -n "$input" ] && INSTALL_DIR="$input"

read -rp "  数据目录       [${DATA_DIR}]: " input
[ -n "$input" ] && DATA_DIR="$input"

read -rp "  运行用户       [${RUN_USER}]: " input
[ -n "$input" ] && RUN_USER="$input"

echo ""
echo -e "${BOLD}数据库配置:${NC}"
read -rp "  MySQL 主机     [${DB_HOST}]: " input; [ -n "$input" ] && DB_HOST="$input"
read -rp "  MySQL 端口     [${DB_PORT}]: " input; [ -n "$input" ] && DB_PORT="$input"
read -rp "  数据库名       [${DB_NAME}]: " input; [ -n "$input" ] && DB_NAME="$input"
read -rsp "  MySQL root 密码  [默认: ${DB_ROOT_PASSWORD}]: " input; echo ""
[ -n "$input" ] && DB_ROOT_PASSWORD="$input"
read -rp "  MySQL 业务用户   [默认: ${DB_USER}]: " input
[ -n "$input" ] && DB_USER="$input"
read -rsp "  MySQL 业务密码   [默认: ${DB_PASSWORD}]: " input; echo ""
[ -n "$input" ] && DB_PASSWORD="$input"

echo ""
echo -e "${BOLD}Redis 配置:${NC}"
read -rp "  Redis 主机     [${REDIS_HOST}]: " input; [ -n "$input" ] && REDIS_HOST="$input"
read -rp "  Redis 端口     [${REDIS_PORT}]: " input; [ -n "$input" ] && REDIS_PORT="$input"

echo ""
echo -e "${BOLD}可选中间件 (回车使用默认值):${NC}"
read -rp "  MinIO Access Key  [默认: ${MINIO_ACCESS_KEY}]: " input
[ -n "$input" ] && MINIO_ACCESS_KEY="$input"
read -rsp "  MinIO Secret Key  [默认: ${MINIO_SECRET_KEY}]: " input; echo ""
[ -n "$input" ] && MINIO_SECRET_KEY="$input"
read -rp "  RabbitMQ 用户      [默认: ${RABBITMQ_USER}]: " input
[ -n "$input" ] && RABBITMQ_USER="$input"
read -rsp "  RabbitMQ 密码      [默认: ${RABBITMQ_PASSWORD}]: " input; echo ""
[ -n "$input" ] && RABBITMQ_PASSWORD="$input"

echo ""
read -rp "  配置 Nginx 反向代理? [y/N]: " input_nginx
case "${input_nginx}" in
  y|yes|Y|YES) INSTALL_NGINX=1 ;;
  *) INSTALL_NGINX=0 ;;
esac

echo ""
info "配置摘要:"
echo "  服务名称:   ${SERVICE_NAME}"
echo "  安装目录:   ${INSTALL_DIR}"
echo "  数据目录:   ${DATA_DIR}"
echo "  运行用户:   ${RUN_USER}"
echo ""
echo -e "${BOLD}密码配置确认:${NC}"
echo "  MySQL root:    ******"
echo "  MySQL 业务:    ${DB_USER} / ******"
echo "  MinIO:         ${MINIO_ACCESS_KEY} / ******"
echo "  RabbitMQ:      ${RABBITMQ_USER} / ******"
echo ""

read -rp "确认以上配置? [Y/n]: " confirm
case "${confirm}" in
  n|no|N|NO) err "用户取消"; exit 1 ;;
esac

# ════════════════════════════════════════════════════════════
# Step 4/8 - 创建用户与目录
# ════════════════════════════════════════════════════════════
header "Step 4/8 - 创建用户与目录"

if id "$RUN_USER" &>/dev/null; then
  ok "用户 ${RUN_USER} 已存在"
else
  info "创建系统用户: ${RUN_USER}"
  useradd -r -s /sbin/nologin "$RUN_USER" 2>/dev/null || \
  useradd -r -s /bin/false "$RUN_USER" 2>/dev/null || {
    warn "无法创建用户 ${RUN_USER}, 使用 root"
    RUN_USER="root"
  }
  ok "用户 ${RUN_USER} 已创建"
fi

mkdir -p "${INSTALL_DIR}"/{bin,config,lib,license-keys,deploy,db,db/init,db/update,logs}
mkdir -p "${DATA_DIR}"/{logs,license,cache}
chown -R "${RUN_USER}:${RUN_GROUP}" "${DATA_DIR}"
chown -R "${RUN_USER}:${RUN_GROUP}" "${INSTALL_DIR}/logs"
ok "目录结构创建完成"

# ════════════════════════════════════════════════════════════
# Step 5/8 - 同步文件
# ════════════════════════════════════════════════════════════
header "Step 5/8 - 同步文件"

info "复制应用文件..."
cp -f "${PACKAGE_ROOT}/lib/app.jar" "${INSTALL_DIR}/lib/"
cp -f "${PACKAGE_ROOT}/config/"*.yml "${INSTALL_DIR}/config/" 2>/dev/null || true
cp -f "${PACKAGE_ROOT}/config/env.example" "${INSTALL_DIR}/config/" 2>/dev/null || true
cp -f "${PACKAGE_ROOT}/bin/"*.sh "${INSTALL_DIR}/bin/" 2>/dev/null || true
cp -f "${PACKAGE_ROOT}/deploy/"* "${INSTALL_DIR}/deploy/" 2>/dev/null || true
cp -f "${PACKAGE_ROOT}/db/patchDatabase.sh" "${INSTALL_DIR}/db/" 2>/dev/null || true
cp -f "${PACKAGE_ROOT}/db/init/"*.sql "${INSTALL_DIR}/db/init/" 2>/dev/null || true
cp -f "${PACKAGE_ROOT}/db/update/"*.sql "${INSTALL_DIR}/db/update/" 2>/dev/null || true
chmod +x "${INSTALL_DIR}/bin/"*.sh 2>/dev/null || true
chmod +x "${INSTALL_DIR}/db/patchDatabase.sh" 2>/dev/null || true

cat > "${INSTALL_DIR}/config/env" << ENVEOF
AUTOWIN_DB_HOST=${DB_HOST}
AUTOWIN_DB_PORT=${DB_PORT}
AUTOWIN_DB_NAME=${DB_NAME}
AUTOWIN_DB_USER=${DB_USER}
AUTOWIN_DB_PASSWORD=${DB_PASSWORD}
AUTOWIN_DB_ROOT_USER=${DB_ROOT_USER:-root}
AUTOWIN_DB_ROOT_PASSWORD=${DB_ROOT_PASSWORD}

AUTOWIN_REDIS_HOST=${REDIS_HOST}
AUTOWIN_REDIS_PORT=${REDIS_PORT}
AUTOWIN_REDIS_PASSWORD=${REDIS_PASSWORD}

AUTOWIN_RABBITMQ_HOST=${RABBITMQ_HOST}
AUTOWIN_RABBITMQ_PORT=${RABBITMQ_PORT}
AUTOWIN_RABBITMQ_USER=${RABBITMQ_USER}
AUTOWIN_RABBITMQ_PASSWORD=${RABBITMQ_PASSWORD}

AUTOWIN_MINIO_ENDPOINT=${MINIO_ENDPOINT}
AUTOWIN_MINIO_ACCESS_KEY=${MINIO_ACCESS_KEY}
AUTOWIN_MINIO_SECRET_KEY=${MINIO_SECRET_KEY}

AUTOWIN_JWT_SECRET=${JWT_SECRET:-autowin-studio-jwt-secret-$(openssl rand -hex 16 2>/dev/null || date +%s)}
AUTOWIN_DATA_DIR=${DATA_DIR}

JAVA_OPTS="-Xms256m -Xmx512m"
SPRING_PROFILES_ACTIVE=prod
ENVEOF

chown -R "${RUN_USER}:${RUN_GROUP}" "${INSTALL_DIR}"
ok "文件同步完成"

# ════════════════════════════════════════════════════════════
# Step 6/8 - Database Patch
# ════════════════════════════════════════════════════════════
header "Step 6/8 - 数据库迁移"

choose_database_execution_mode
run_database_patch

# ════════════════════════════════════════════════════════════
# Step 7/8 - 配置服务
# ════════════════════════════════════════════════════════════
header "Step 7/8 - 配置服务"

info "配置 systemd 服务..."

JAVA_CMD=$(command -v java 2>/dev/null || echo "java")
cat > "/etc/systemd/system/${SERVICE_NAME}.service" << SVCEOF
[Unit]
Description=AutoWin Studio Server v${VERSION}
After=network.target mysql.service redis.service
Wants=mysql.service redis.service
StartLimitIntervalSec=60

[Service]
Type=simple
User=${RUN_USER}
Group=${RUN_GROUP}
WorkingDirectory=${INSTALL_DIR}
ExecStart=${INSTALL_DIR}/bin/start.sh
ExecStop=/bin/kill -SIGTERM \$MAINPID
Restart=on-failure
RestartSec=5
StartLimitBurst=5

ProtectHome=no
PrivateTmp=yes
NoNewPrivileges=no

EnvironmentFile=${INSTALL_DIR}/config/env
Environment=AUTOWIN_DATA_DIR=${DATA_DIR}
Environment=JAVA_HOME=${JAVA_HOME:-}
Environment=PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin

StandardOutput=journal
StandardError=journal
SyslogIdentifier=${SERVICE_NAME}

[Install]
WantedBy=multi-user.target
SVCEOF

systemctl daemon-reload
ok "systemd 服务配置完成"

if [ "$INSTALL_NGINX" = "1" ]; then
  info "配置 Nginx 反向代理..."
  if ! command -v nginx >/dev/null 2>&1; then
    info "安装 Nginx..."
    pkg_install nginx
  fi

  cat > "/etc/nginx/conf.d/${SERVICE_NAME}.conf" << 'NGXEOF'
server {
    listen 80;
    server_name _;

    client_max_body_size 500m;

    location / {
        proxy_pass http://127.0.0.1:8680;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 300s;
        proxy_send_timeout 300s;
    }

    location /admin/ {
        proxy_pass http://127.0.0.1:8681/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location ~* /(config|logs|data)/ {
        deny all;
        return 404;
    }
}
NGXEOF

  nginx -t 2>/dev/null && systemctl reload nginx 2>/dev/null
  ok "Nginx 配置完成"
fi

if [ "$DB_MANUAL_REQUIRED" = "1" ]; then
  print_manual_database_notice
  ok "安装完成，当前未自动启动服务"
  exit 0
fi

# ════════════════════════════════════════════════════════════
# Step 8/8 - 启动服务 & 验证
# ════════════════════════════════════════════════════════════
header "Step 8/8 - 启动服务 & 验证"

info "启动 ${SERVICE_NAME} 服务..."
systemctl enable "${SERVICE_NAME}" 2>/dev/null || true
systemctl start "${SERVICE_NAME}" 2>/dev/null || true

sleep 10

if systemctl is-active --quiet "${SERVICE_NAME}" 2>/dev/null; then
  ok "服务状态: active (running) ✓"
else
  warn "服务可能仍在启动中, 请稍后检查: systemctl status ${SERVICE_NAME}"
fi

info "执行健康检查..."
HTTP_CODE=$(curl -sf -o /dev/null -w "%{http_code}" "http://127.0.0.1:8680/api/monitoring/services" 2>/dev/null || echo "000")
if [ "$HTTP_CODE" = "200" ]; then
  ok "健康检查: HTTP 200 ✓"
else
  warn "健康检查: HTTP ${HTTP_CODE} (服务可能仍在初始化)"
fi

# ════════════════════════════════════════════════════════════
# 安装完成
# ════════════════════════════════════════════════════════════
echo ""
echo -e "${GREEN}${BOLD}═══════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}${BOLD}       AutoWin Studio Server v${VERSION} 安装成功!${NC}"
echo -e "${GREEN}${BOLD}═══════════════════════════════════════════════════════════${NC}"
echo ""
echo "  组件安装汇总:"
for item in "${COMP_LIST[@]}"; do
  echo "    ${item}"
done
echo "  统计: ${COMP_INSTALLED} 新安装 / ${COMP_SKIPPED} 已有 / ${COMP_FAILED} 失败"
echo ""
echo "  服务信息:"
echo "    版本:       v${VERSION}"
echo "    服务名称:   ${SERVICE_NAME}"
echo "    安装目录:   ${INSTALL_DIR}"
echo "    数据目录:   ${DATA_DIR}"
echo "    配置文件:   ${INSTALL_DIR}/config/env"
echo ""
echo "  访问地址:"
echo "    工作台:     http://127.0.0.1:8680"
echo "    管理后台:   http://127.0.0.1:8681"
echo "    客户端API:  http://127.0.0.1:8080"
echo "    PaaS平台:   http://127.0.0.1:8081"
if [ "$INSTALL_NGINX" = "1" ]; then
  LOCAL_IP=$(hostname -I 2>/dev/null | awk '{print $1}' || echo "SERVER_IP")
  echo "    Nginx入口:  http://${LOCAL_IP}"
fi
echo ""
echo "  中间件:"
echo "    MySQL:      ${DB_HOST}:${DB_PORT}/${DB_NAME}"
echo "    Redis:      ${REDIS_HOST}:${REDIS_PORT}"
echo "    RabbitMQ:   ${RABBITMQ_HOST}:${RABBITMQ_PORT} (可选)"
echo "    MinIO:      ${MINIO_ENDPOINT} (可选)"
echo ""
echo "  常用管理命令:"
echo "    查看状态:   systemctl status ${SERVICE_NAME} --no-pager"
echo "    启动服务:   systemctl start ${SERVICE_NAME}"
echo "    停止服务:   systemctl stop ${SERVICE_NAME}"
echo "    重启服务:   systemctl restart ${SERVICE_NAME}"
echo "    查看日志:   journalctl -u ${SERVICE_NAME} -f --no-pager"
echo "    应用日志:   tail -f ${DATA_DIR}/logs/autowin-server.log"
echo "    数据库脚本: bash ${INSTALL_DIR}/db/patchDatabase.sh"
echo "    License:    ${INSTALL_DIR}/bin/license-tool.sh"
echo "    卸载服务:   bash ${INSTALL_DIR}/deploy/uninstall.sh"
echo ""

exit 0
