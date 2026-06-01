#!/usr/bin/env bash

# ============================================================
# AutoWin Studio 基础环境一键卸载脚本
# 配套 env-install.sh 使用，卸载所有基础设施组件
# 支持: JDK / MySQL / Redis / RabbitMQ / MinIO / AutoWin 服务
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
  err "请使用 root 或 sudo 执行: sudo bash env-uninstall.sh"
  exit 1
fi

ENV_HOME="${ENV_HOME:-/opt/autowin-env}"
SERVICE_NAME="${SERVICE_NAME:-autowin-server}"
INSTALL_DIR="/opt/${SERVICE_NAME}"
DATA_DIR="/var/lib/${SERVICE_NAME}"

FORCE=0
SKIP_CONFIRM=0
COMPONENTS=()

for arg in "$@"; do
  case "$arg" in
    --force)
      FORCE=1
      ;;
    --yes|-y)
      SKIP_CONFIRM=1
      ;;
    --jdk)
      COMPONENTS+=("jdk")
      ;;
    --mysql)
      COMPONENTS+=("mysql")
      ;;
    --redis)
      COMPONENTS+=("redis")
      ;;
    --rabbitmq)
      COMPONENTS+=("rabbitmq")
      ;;
    --minio)
      COMPONENTS+=("minio")
      ;;
    --app)
      COMPONENTS+=("app")
      ;;
    --all)
      COMPONENTS+=("jdk" "mysql" "redis" "rabbitmq" "minio" "app")
      ;;
    -h|--help)
      echo "用法: sudo bash env-uninstall.sh [选项]"
      echo ""
      echo "选项:"
      echo "  --all         卸载全部组件 (JDK/MySQL/Redis/RabbitMQ/MinIO/AutoWin服务)"
      echo "  --jdk         仅卸载 JDK"
      echo "  --mysql       仅卸载 MySQL"
      echo "  --redis       仅卸载 Redis"
      echo "  --rabbitmq    仅卸载 RabbitMQ + Erlang"
      echo "  --minio       仅卸载 MinIO"
      echo "  --app         仅卸载 AutoWin Studio 服务"
      echo "  --force       强制卸载，忽略错误继续执行"
      echo "  -y, --yes     跳过确认提示"
      echo "  -h, --help    显示帮助信息"
      echo ""
      echo "示例:"
      echo "  sudo bash env-uninstall.sh --all -y          # 一键卸载全部，无需确认"
      echo "  sudo bash env-uninstall.sh --jdk --mysql     # 仅卸载 JDK 和 MySQL"
      echo "  sudo bash env-uninstall.sh --app             # 仅卸载 AutoWin 服务"
      exit 0
      ;;
  esac
done

if [ ${#COMPONENTS[@]} -eq 0 ]; then
  COMPONENTS+=("jdk" "mysql" "redis" "rabbitmq" "minio" "app")
fi

UNINSTALL_JDK=0
UNINSTALL_MYSQL=0
UNINSTALL_REDIS=0
UNINSTALL_RABBITMQ=0
UNINSTALL_MINIO=0
UNINSTALL_APP=0

for comp in "${COMPONENTS[@]}"; do
  case "$comp" in
    jdk)       UNINSTALL_JDK=1 ;;
    mysql)     UNINSTALL_MYSQL=1 ;;
    redis)     UNINSTALL_REDIS=1 ;;
    rabbitmq)  UNINSTALL_RABBITMQ=1 ;;
    minio)     UNINSTALL_MINIO=1 ;;
    app)       UNINSTALL_APP=1 ;;
  esac
done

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

safe_exec() {
  local desc="$1"
  shift
  if [ "$FORCE" = "1" ]; then
    "$@" 2>/dev/null || true
  else
    if ! "$@" 2>/dev/null; then
      warn "${desc} 执行失败，继续下一步..."
    fi
  fi
}

header "AutoWin Studio 基础环境卸载脚本"

echo "即将卸载以下组件:"
[ "$UNINSTALL_APP" = "1" ]      && echo "  - AutoWin Studio 服务 (${INSTALL_DIR}, ${DATA_DIR})"
[ "$UNINSTALL_JDK" = "1" ]      && echo "  - JDK (apt + 离线包)"
[ "$UNINSTALL_MYSQL" = "1" ]    && echo "  - MySQL 8.0 (服务 + 数据 + 配置)"
[ "$UNINSTALL_REDIS" = "1" ]    && echo "  - Redis 7 (服务 + 数据 + 配置)"
[ "$UNINSTALL_RABBITMQ" = "1" ] && echo "  - RabbitMQ + Erlang (服务 + 数据 + 配置)"
[ "$UNINSTALL_MINIO" = "1" ]    && echo "  - MinIO (二进制 + 数据 + 配置)"
echo ""

if [ "$SKIP_CONFIRM" != "1" ]; then
  echo -e "${RED}⚠️  警告: 此操作将删除所有数据库数据、缓存数据、消息队列数据！${NC}"
  echo -e "${RED}   执行前请确认已备份重要数据！${NC}"
  echo ""
  read -rp "确认执行卸载? 输入 YES 继续: " CONFIRM
  if [ "$CONFIRM" != "YES" ]; then
    echo "已取消"
    exit 0
  fi
fi

detect_os

UNINSTALLED=0
FAILED=0
SKIPPED=0
RESULTS=()

# ════════════════════════════════════════════════════════════
# Step 1: 停止所有服务
# ════════════════════════════════════════════════════════════
header "Step 1/8: 停止所有服务"

safe_exec "停止 autowin-server" systemctl stop "$SERVICE_NAME"
safe_exec "停止 mysql" systemctl stop mysql
safe_exec "停止 redis" systemctl stop redis-server
safe_exec "停止 rabbitmq" systemctl stop rabbitmq-server
safe_exec "停止 minio" systemctl stop minio

ok "所有服务已停止"

# ════════════════════════════════════════════════════════════
# Step 2: 卸载 AutoWin Studio 服务
# ════════════════════════════════════════════════════════════
if [ "$UNINSTALL_APP" = "1" ]; then
  header "Step 2/8: 卸载 AutoWin Studio 服务"

  safe_exec "禁用服务" systemctl disable "$SERVICE_NAME"
  rm -f "/etc/systemd/system/${SERVICE_NAME}.service"
  systemctl daemon-reload

  rm -rf "${INSTALL_DIR}"
  rm -rf "${DATA_DIR}"

  if [ ! -d "${INSTALL_DIR}" ] && [ ! -d "${DATA_DIR}" ]; then
    ok "AutoWin Studio 服务已卸载"
    RESULTS+=("AutoWin服务:✓已卸载")
    UNINSTALLED=$((UNINSTALLED + 1))
  else
    warn "AutoWin Studio 服务目录可能未完全删除"
    RESULTS+=("AutoWin服务:⚠部分残留")
    FAILED=$((FAILED + 1))
  fi
else
  header "Step 2/8: 卸载 AutoWin Studio 服务 (跳过)"
  SKIPPED=$((SKIPPED + 1))
  RESULTS+=("AutoWin服务:—跳过")
fi

# ════════════════════════════════════════════════════════════
# Step 3: 卸载 MySQL
# ════════════════════════════════════════════════════════════
if [ "$UNINSTALL_MYSQL" = "1" ]; then
  header "Step 3/8: 卸载 MySQL 8.0"

  safe_exec "停止 MySQL" systemctl stop mysql
  safe_exec "禁用 MySQL" systemctl disable mysql

  if is_debian; then
    apt-get purge -y mysql-server mysql-client mysql-common \
      mysql-server-core-* mysql-client-core-* 2>/dev/null || true
    apt-get autoremove -y --purge 2>/dev/null || true
  elif is_rhel; then
    yum remove -y mysql-server mysql-community-server mysql-community-client 2>/dev/null || true
  fi

  rm -rf /var/lib/mysql
  rm -rf /etc/mysql
  rm -rf /var/log/mysql
  rm -rf ~/.mysql_history
  rm -f /etc/apt/sources.list.d/mysql.list 2>/dev/null || true
  rm -f /etc/apt/sources.list.d/mysql-*.list 2>/dev/null || true

  if ! command -v mysql >/dev/null 2>&1 && [ ! -d /var/lib/mysql ]; then
    ok "MySQL 已完全卸载"
    RESULTS+=("MySQL:✓已卸载")
    UNINSTALLED=$((UNINSTALLED + 1))
  else
    warn "MySQL 可能未完全卸载，请使用兜底方案"
    RESULTS+=("MySQL:⚠可能残留")
    FAILED=$((FAILED + 1))
  fi
else
  header "Step 3/8: 卸载 MySQL (跳过)"
  SKIPPED=$((SKIPPED + 1))
  RESULTS+=("MySQL:—跳过")
fi

# ════════════════════════════════════════════════════════════
# Step 4: 卸载 Redis
# ════════════════════════════════════════════════════════════
if [ "$UNINSTALL_REDIS" = "1" ]; then
  header "Step 4/8: 卸载 Redis 7"

  safe_exec "停止 Redis" systemctl stop redis-server
  safe_exec "禁用 Redis" systemctl disable redis-server

  if is_debian; then
    apt-get purge -y redis-server redis-tools 2>/dev/null || true
    apt-get autoremove -y --purge 2>/dev/null || true
  elif is_rhel; then
    yum remove -y redis 2>/dev/null || true
  fi

  rm -rf /var/lib/redis
  rm -rf /etc/redis
  rm -rf /var/log/redis

  if ! command -v redis-server >/dev/null 2>&1 && [ ! -d /var/lib/redis ]; then
    ok "Redis 已完全卸载"
    RESULTS+=("Redis:✓已卸载")
    UNINSTALLED=$((UNINSTALLED + 1))
  else
    warn "Redis 可能未完全卸载，请使用兜底方案"
    RESULTS+=("Redis:⚠可能残留")
    FAILED=$((FAILED + 1))
  fi
else
  header "Step 4/8: 卸载 Redis (跳过)"
  SKIPPED=$((SKIPPED + 1))
  RESULTS+=("Redis:—跳过")
fi

# ════════════════════════════════════════════════════════════
# Step 5: 卸载 RabbitMQ + Erlang
# ════════════════════════════════════════════════════════════
if [ "$UNINSTALL_RABBITMQ" = "1" ]; then
  header "Step 5/8: 卸载 RabbitMQ + Erlang"

  safe_exec "停止 RabbitMQ" systemctl stop rabbitmq-server
  safe_exec "禁用 RabbitMQ" systemctl disable rabbitmq-server

  if is_debian; then
    apt-get purge -y rabbitmq-server erlang-base erlang-asn1 erlang-crypto \
      erlang-eldap erlang-ftp erlang-inets erlang-mnesia erlang-os-mon \
      erlang-parsetools erlang-public-key erlang-runtime-tools erlang-snmp \
      erlang-ssl erlang-syntax-tools erlang-tftp erlang-tools erlang-xmerl \
      erlang-* 2>/dev/null || true
    apt-get autoremove -y --purge 2>/dev/null || true
  elif is_rhel; then
    yum remove -y rabbitmq-server erlang-* 2>/dev/null || true
  fi

  rm -rf /var/lib/rabbitmq
  rm -rf /etc/rabbitmq
  rm -rf /var/log/rabbitmq
  rm -f /etc/apt/sources.list.d/rabbitmq.list 2>/dev/null || true
  rm -f /etc/apt/sources.list.d/erlang-*.list 2>/dev/null || true
  rm -f /etc/apt/trusted.gpg.d/rabbitmq-*.gpg 2>/dev/null || true

  if ! command -v rabbitmqctl >/dev/null 2>&1 && [ ! -d /var/lib/rabbitmq ]; then
    ok "RabbitMQ + Erlang 已完全卸载"
    RESULTS+=("RabbitMQ:✓已卸载")
    UNINSTALLED=$((UNINSTALLED + 1))
  else
    warn "RabbitMQ 可能未完全卸载，请使用兜底方案"
    RESULTS+=("RabbitMQ:⚠可能残留")
    FAILED=$((FAILED + 1))
  fi
else
  header "Step 5/8: 卸载 RabbitMQ (跳过)"
  SKIPPED=$((SKIPPED + 1))
  RESULTS+=("RabbitMQ:—跳过")
fi

# ════════════════════════════════════════════════════════════
# Step 6: 卸载 MinIO
# ════════════════════════════════════════════════════════════
if [ "$UNINSTALL_MINIO" = "1" ]; then
  header "Step 6/8: 卸载 MinIO"

  safe_exec "停止 MinIO" systemctl stop minio
  safe_exec "禁用 MinIO" systemctl disable minio

  rm -f /usr/local/bin/minio
  rm -f /etc/systemd/system/minio.service
  rm -rf /data/minio-data
  rm -f /etc/default/minio

  if [ ! -f /usr/local/bin/minio ]; then
    ok "MinIO 已完全卸载"
    RESULTS+=("MinIO:✓已卸载")
    UNINSTALLED=$((UNINSTALLED + 1))
  else
    warn "MinIO 可能未完全卸载，请使用兜底方案"
    RESULTS+=("MinIO:⚠可能残留")
    FAILED=$((FAILED + 1))
  fi
else
  header "Step 6/8: 卸载 MinIO (跳过)"
  SKIPPED=$((SKIPPED + 1))
  RESULTS+=("MinIO:—跳过")
fi

# ════════════════════════════════════════════════════════════
# Step 7: 卸载 JDK
# ════════════════════════════════════════════════════════════
if [ "$UNINSTALL_JDK" = "1" ]; then
  header "Step 7/8: 卸载 JDK"

  if is_debian; then
    apt-get purge -y openjdk-*-jdk openjdk-*-jre openjdk-*-jdk-headless \
      openjdk-*-jre-headless default-jdk default-jre 2>/dev/null || true
    apt-get autoremove -y --purge 2>/dev/null || true
  elif is_rhel; then
    yum remove -y java-*-openjdk-devel java-*-openjdk-headless java-*-openjdk 2>/dev/null || true
  fi

  rm -rf "${ENV_HOME}/jdk"
  rm -f /etc/profile.d/autowin-java.sh
  sed -i '/JAVA_HOME/d' /etc/profile /etc/bash.bashrc 2>/dev/null || true

  hash -r 2>/dev/null || true

  if ! command -v java >/dev/null 2>&1; then
    ok "JDK 已完全卸载"
    RESULTS+=("JDK:✓已卸载")
    UNINSTALLED=$((UNINSTALLED + 1))
  else
    JAVA_PATH=$(readlink -f "$(which java)" 2>/dev/null || echo "unknown")
    warn "JDK 仍存在: ${JAVA_PATH}"
    warn "请使用兜底方案手动删除"
    RESULTS+=("JDK:⚠仍存在(${JAVA_PATH})")
    FAILED=$((FAILED + 1))
  fi
else
  header "Step 7/8: 卸载 JDK (跳过)"
  SKIPPED=$((SKIPPED + 1))
  RESULTS+=("JDK:—跳过")
fi

# ════════════════════════════════════════════════════════════
# Step 8: 清理残留 + 验证
# ════════════════════════════════════════════════════════════
header "Step 8/8: 清理残留与验证"

rm -rf "${ENV_HOME}"

if [ "$UNINSTALL_APP" = "1" ]; then
  rm -rf /data
fi

apt-get autoremove -y 2>/dev/null || true

echo ""
echo "══════════════════════════════════════════════════════════"
echo "           卸载结果汇总"
echo "══════════════════════════════════════════════════════════"
echo ""

for result in "${RESULTS[@]}"; do
  comp_name="${result%%:*}"
  comp_status="${result##*:}"
  if [[ "$comp_status" == ✓* ]]; then
    echo -e "  ${GREEN}✓${NC} ${comp_name}: ${comp_status#✓}"
  elif [[ "$comp_status" == ⚠* ]]; then
    echo -e "  ${YELLOW}⚠${NC} ${comp_name}: ${comp_status#⚠}"
  else
    echo -e "  ${BLUE}—${NC} ${comp_name}: 跳过"
  fi
done

echo ""
echo "统计: 成功=${UNINSTALLED} | 失败/残留=${FAILED} | 跳过=${SKIPPED}"

echo ""
echo "--- 端口占用检查 ---"
PORTS=$(ss -tlnp 2>/dev/null | grep -E '3306|6379|5672|9000|8680|8681|8080|8081' || true)
if [ -n "$PORTS" ]; then
  echo -e "${YELLOW}⚠️ 以下端口仍被占用:${NC}"
  echo "$PORTS"
else
  echo -e "${GREEN}✅ 所有端口已释放${NC}"
fi

echo ""
echo "--- 残留进程检查 ---"
PROCS=$(ps aux 2>/dev/null | grep -Ei 'java|mysqld|redis-server|rabbitmq|minio' | grep -v grep || true)
if [ -n "$PROCS" ]; then
  echo -e "${YELLOW}⚠️ 发现残留进程:${NC}"
  echo "$PROCS"
  echo ""
  echo "强制终止残留进程:"
  echo "  sudo kill -9 \$(ps aux | grep -Ei 'java|mysqld|redis-server|rabbitmq|minio' | grep -v grep | awk '{print \$2}')"
else
  echo -e "${GREEN}✅ 无残留进程${NC}"
fi

echo ""
echo "--- 磁盘空间 ---"
df -h / | tail -1

echo ""
if [ "$FAILED" -gt 0 ]; then
  echo -e "${YELLOW}══════════════════════════════════════════════════════════${NC}"
  echo -e "${YELLOW}  ⚠️  部分组件卸载不完整，请参考兜底方案手动处理${NC}"
  echo -e "${YELLOW}══════════════════════════════════════════════════════════${NC}"
  echo ""
  echo "兜底方案:"
  echo ""
  echo "  1. 查找残留文件:"
  echo "     find / -name 'mysql' -o -name 'redis' -o -name 'rabbitmq' -o -name 'minio' 2>/dev/null | head -20"
  echo ""
  echo "  2. 查找 JDK 实际路径:"
  echo "     readlink -f \$(which java) 2>/dev/null"
  echo "     find / -name 'java' -type f 2>/dev/null | head -10"
  echo ""
  echo "  3. 强制删除残留目录:"
  echo "     rm -rf /var/lib/mysql /etc/mysql /var/lib/redis /etc/redis"
  echo "     rm -rf /var/lib/rabbitmq /etc/rabbitmq /usr/local/bin/minio"
  echo "     rm -rf /opt/autowin-env /usr/lib/jvm/java*"
  echo ""
  echo "  4. 清理 apt 残留配置:"
  echo "     dpkg -l | grep -Ei 'mysql|redis|rabbitmq|erlang|minio|openjdk'"
  echo "     apt-get purge -y \$(dpkg -l | grep -Ei 'mysql|redis|rabbitmq|erlang|openjdk' | awk '{print \$2}')"
  echo ""
  echo "  5. 清理 systemd 残留:"
  echo "     systemctl list-unit-files | grep -Ei 'mysql|redis|rabbitmq|minio|autowin'"
  echo "     systemctl reset-failed"
  echo "     systemctl daemon-reload"
  echo ""
  echo "  6. 终极清理 (谨慎使用):"
  echo "     # 删除所有相关目录和配置"
  echo "     rm -rf /opt/autowin-server /var/lib/autowin-server /opt/autowin-env /data"
  echo "     rm -rf /var/lib/mysql /etc/mysql /var/lib/redis /etc/redis"
  echo "     rm -rf /var/lib/rabbitmq /etc/rabbitmq /usr/local/bin/minio"
  echo "     rm -rf /usr/lib/jvm/java* /etc/profile.d/autowin-*.sh"
  echo "     apt-get autoremove -y && apt-get clean"
  echo "     systemctl daemon-reload"
else
  echo -e "${GREEN}══════════════════════════════════════════════════════════${NC}"
  echo -e "${GREEN}  ✅  所有组件已完全卸载，可以重新部署！${NC}"
  echo -e "${GREEN}══════════════════════════════════════════════════════════${NC}"
  echo ""
  echo "重新部署:"
  echo "  1. 解压环境包:  tar -xzf autowin-env-1.3.0-*.tar.gz && cd autowin-env-1.3.0-*"
  echo "  2. 安装环境:    sudo bash env-install.sh"
  echo "  3. 解压服务包:  tar -xzf autowin-server-1.3.0-*.tar.gz && cd autowin-server-1.3.0-*"
  echo "  4. 安装服务:    sudo bash deploy/install.sh"
fi

echo ""
