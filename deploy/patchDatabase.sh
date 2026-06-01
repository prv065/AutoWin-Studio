#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
APP_HOME="$(cd "${SCRIPT_DIR}/.." && pwd)"
CONFIG_FILE="${APP_HOME}/config/env"
INIT_DIR="${SCRIPT_DIR}/init"
UPDATE_DIR="${SCRIPT_DIR}/update"
LOG_FILE="${SCRIPT_DIR}/patchDatabase.log"
PATCH_HISTORY_TABLE="autowin_db_patch_history"

DB_HOST_DEFAULT="127.0.0.1"
DB_PORT_DEFAULT="3306"
DB_NAME_DEFAULT="autowin_studio"
DB_USER_DEFAULT="autowin"
DB_PASSWORD_DEFAULT=""
DB_ROOT_USER_DEFAULT="root"
DB_ROOT_PASSWORD_DEFAULT=""

AUTO_MODE=0

info() { printf '[INFO] %s\n' "$*"; }
ok() { printf '[OK]   %s\n' "$*"; }
warn() { printf '[WARN] %s\n' "$*"; }
err() { printf '[ERR]  %s\n' "$*" >&2; }

usage() {
  cat <<'EOF'
用法:
  bash db/patchDatabase.sh
  bash db/patchDatabase.sh --auto

模式:
  默认     交互式输入数据库连接信息
  --auto   使用本地默认值，无需交互
EOF
}

load_defaults() {
  if [ -f "$CONFIG_FILE" ]; then
    DB_HOST="$(grep '^AUTOWIN_DB_HOST=' "$CONFIG_FILE" | head -1 | cut -d= -f2-)"
    DB_PORT="$(grep '^AUTOWIN_DB_PORT=' "$CONFIG_FILE" | head -1 | cut -d= -f2-)"
    DB_NAME="$(grep '^AUTOWIN_DB_NAME=' "$CONFIG_FILE" | head -1 | cut -d= -f2-)"
    DB_USER="$(grep '^AUTOWIN_DB_USER=' "$CONFIG_FILE" | head -1 | cut -d= -f2-)"
    DB_PASSWORD="$(grep '^AUTOWIN_DB_PASSWORD=' "$CONFIG_FILE" | head -1 | cut -d= -f2-)"
    DB_ROOT_USER="$(grep '^AUTOWIN_DB_ROOT_USER=' "$CONFIG_FILE" | head -1 | cut -d= -f2-)"
    DB_ROOT_PASSWORD="$(grep '^AUTOWIN_DB_ROOT_PASSWORD=' "$CONFIG_FILE" | head -1 | cut -d= -f2-)"
  fi

  DB_HOST="${AUTOWIN_DB_HOST:-${DB_HOST:-$DB_HOST_DEFAULT}}"
  DB_PORT="${AUTOWIN_DB_PORT:-${DB_PORT:-$DB_PORT_DEFAULT}}"
  DB_NAME="${AUTOWIN_DB_NAME:-${DB_NAME:-$DB_NAME_DEFAULT}}"
  DB_USER="${AUTOWIN_DB_USER:-${DB_USER:-$DB_USER_DEFAULT}}"
  DB_PASSWORD="${AUTOWIN_DB_PASSWORD:-${DB_PASSWORD:-$DB_PASSWORD_DEFAULT}}"
  DB_ROOT_USER="${AUTOWIN_DB_ROOT_USER:-${DB_ROOT_USER:-$DB_ROOT_USER_DEFAULT}}"
  DB_ROOT_PASSWORD="${AUTOWIN_DB_ROOT_PASSWORD:-${DB_ROOT_PASSWORD:-$DB_ROOT_PASSWORD_DEFAULT}}"
}

parse_args() {
  while [ $# -gt 0 ]; do
    case "$1" in
      --auto)
        AUTO_MODE=1
        ;;
      -h|--help)
        usage
        exit 0
        ;;
      *)
        err "不支持的参数: $1"
        usage
        exit 1
        ;;
    esac
    shift
  done
}

collect_manual_input() {
  echo ""
  read -rp "MySQL 主机 [${DB_HOST}]: " input
  [ -n "$input" ] && DB_HOST="$input"

  read -rp "MySQL 端口 [${DB_PORT}]: " input
  [ -n "$input" ] && DB_PORT="$input"

  read -rp "MySQL 管理员用户 [${DB_ROOT_USER}]: " input
  [ -n "$input" ] && DB_ROOT_USER="$input"

  read -rsp "MySQL 管理员密码: " input
  echo ""
  [ -n "$input" ] && DB_ROOT_PASSWORD="$input"

  read -rp "业务数据库名 [${DB_NAME}]: " input
  [ -n "$input" ] && DB_NAME="$input"

  read -rp "业务数据库用户 [${DB_USER}]: " input
  [ -n "$input" ] && DB_USER="$input"

  read -rsp "业务数据库密码 [按回车保持当前值]: " input
  echo ""
  [ -n "$input" ] && DB_PASSWORD="$input"
}

build_mysql_args() {
  MYSQL_ARGS=(--connect-timeout=5 -h "$DB_HOST" -P "$DB_PORT" -u "$DB_ROOT_USER")
  if [ -n "$DB_ROOT_PASSWORD" ]; then
    MYSQL_ARGS+=(-p"$DB_ROOT_PASSWORD")
  fi
}

mysql_exec() {
  if [ "$USE_SUDO_MYSQL" -eq 1 ]; then
    sudo mysql -u root "$@"
  else
    build_mysql_args
    mysql "${MYSQL_ARGS[@]}" "$@"
  fi
}

USE_SUDO_MYSQL=0

try_sudo_mysql() {
  if [ "$(id -u)" -eq 0 ] && sudo mysql -u root -e "SELECT 1" >/dev/null 2>&1; then
    USE_SUDO_MYSQL=1
    DB_ROOT_USER="root"
    DB_ROOT_PASSWORD=""
  fi
}

mysql_exec_with_fallback() {
  build_mysql_args
  if mysql "${MYSQL_ARGS[@]}" "$@" 2>>"$LOG_FILE"; then
    return 0
  fi
  if [ "$USE_SUDO_MYSQL" -eq 0 ] && [ "$(id -u)" -eq 0 ]; then
    if sudo mysql -u root "$@" 2>>"$LOG_FILE"; then
      USE_SUDO_MYSQL=1
      return 0
    fi
  fi
  return 1
}

check_prerequisites() {
  : > "$LOG_FILE"

  if ! command -v mysql >/dev/null 2>&1; then
    err "mysql 客户端未找到，请先安装 MySQL 客户端。"
    exit 1
  fi

  if [ ! -d "$INIT_DIR" ] && [ ! -d "$UPDATE_DIR" ]; then
    err "数据库脚本目录未找到: ${SCRIPT_DIR}"
    exit 1
  fi
}

check_mysql_connection() {
  info "检测 MySQL 连接: ${DB_HOST}:${DB_PORT}"
  if mysql_exec -e "SELECT 1;" >>"$LOG_FILE" 2>&1; then
    ok "MySQL 连接检测通过"
    return 0
  fi
  if [ "$(id -u)" -eq 0 ]; then
    info "尝试 sudo mysql 连接..."
    if sudo mysql -u root -e "SELECT 1;" >>"$LOG_FILE" 2>&1; then
      USE_SUDO_MYSQL=1
      DB_ROOT_USER="root"
      DB_ROOT_PASSWORD=""
      ok "MySQL 连接检测通过 (sudo mysql)"
      return 0
    fi
  fi
  err "MySQL 不可用或管理员账户无法连接，详见 ${LOG_FILE}。"
  exit 1
}

sql_escape() {
  printf "%s" "$1" | sed "s/'/''/g"
}

ensure_database_and_user() {
  local db_user_escaped
  local db_password_escaped

  db_user_escaped="$(sql_escape "$DB_USER")"
  db_password_escaped="$(sql_escape "$DB_PASSWORD")"

  info "确保数据库和应用用户存在"
  mysql_exec -e "
    CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    CREATE USER IF NOT EXISTS '${db_user_escaped}'@'%' IDENTIFIED BY '${db_password_escaped}';
    ALTER USER '${db_user_escaped}'@'%' IDENTIFIED BY '${db_password_escaped}';
    CREATE USER IF NOT EXISTS '${db_user_escaped}'@'localhost' IDENTIFIED BY '${db_password_escaped}';
    ALTER USER '${db_user_escaped}'@'localhost' IDENTIFIED BY '${db_password_escaped}';
    GRANT ALL PRIVILEGES ON \`${DB_NAME}\`.* TO '${db_user_escaped}'@'%';
    GRANT ALL PRIVILEGES ON \`${DB_NAME}\`.* TO '${db_user_escaped}'@'localhost';
    FLUSH PRIVILEGES;
  " >>"$LOG_FILE" 2>&1
  ok "数据库 ${DB_NAME} 和用户 ${DB_USER} 已就绪"
}

ensure_patch_history_table() {
  mysql_exec "$DB_NAME" -e "
    CREATE TABLE IF NOT EXISTS \`${PATCH_HISTORY_TABLE}\` (
      script_name VARCHAR(255) NOT NULL PRIMARY KEY,
      executed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  " >>"$LOG_FILE" 2>&1
}

database_has_business_tables() {
  local count
  count="$(
    mysql_exec -Nse "
      SELECT COUNT(*)
      FROM information_schema.tables
      WHERE table_schema='${DB_NAME}'
        AND table_name <> '${PATCH_HISTORY_TABLE}';
    " 2>>"$LOG_FILE"
  )"

  [ "${count:-0}" -gt 0 ]
}

record_patch() {
  local script_name
  local script_name_escaped

  script_name="$(basename "$1")"
  script_name_escaped="$(sql_escape "$script_name")"
  mysql_exec "$DB_NAME" -e "
    INSERT INTO \`${PATCH_HISTORY_TABLE}\` (script_name)
    VALUES ('${script_name_escaped}')
    ON DUPLICATE KEY UPDATE executed_at = CURRENT_TIMESTAMP;
  " >>"$LOG_FILE" 2>&1
}

patch_applied() {
  local script_name
  local script_name_escaped
  local count

  script_name="$(basename "$1")"
  script_name_escaped="$(sql_escape "$script_name")"
  count="$(
    mysql_exec "$DB_NAME" -Nse "
      SELECT COUNT(*)
      FROM \`${PATCH_HISTORY_TABLE}\`
      WHERE script_name='${script_name_escaped}';
    " 2>>"$LOG_FILE"
  )"
  [ "${count:-0}" -gt 0 ]
}

apply_sql_file() {
  local file_path="$1"
  local file_name

  file_name="$(basename "$file_path")"
  info "执行脚本: ${file_name}"
  mysql_exec "$DB_NAME" < "$file_path" >>"$LOG_FILE" 2>&1
  record_patch "$file_path"
  ok "完成: ${file_name}"
}

collect_sql_files() {
  local dir_path="$1"
  if [ -d "$dir_path" ]; then
    find "$dir_path" -maxdepth 1 -type f -name '*.sql' | sort
  fi
}

apply_init_scripts() {
  local init_files=()
  while IFS= read -r file_path; do
    [ -n "$file_path" ] && init_files+=("$file_path")
  done < <(collect_sql_files "$INIT_DIR")

  if [ "${#init_files[@]}" -eq 0 ]; then
    warn "未找到初始化脚本，跳过初始化阶段。"
    return 0
  fi

  if database_has_business_tables; then
    info "业务表已存在，跳过初始化阶段。"
    return 0
  fi

  info "执行初始化脚本"
  for file_path in "${init_files[@]}"; do
    apply_sql_file "$file_path"
  done
}

apply_update_scripts() {
  local update_files=()
  while IFS= read -r file_path; do
    [ -n "$file_path" ] && update_files+=("$file_path")
  done < <(collect_sql_files "$UPDATE_DIR")

  if [ "${#update_files[@]}" -eq 0 ]; then
    warn "未找到更新脚本，跳过更新阶段。"
    return 0
  fi

  info "执行更新脚本"
  for file_path in "${update_files[@]}"; do
    if patch_applied "$file_path"; then
      info "跳过已执行的脚本: $(basename "$file_path")"
      continue
    fi
    apply_sql_file "$file_path"
  done
}

main() {
  parse_args "$@"
  load_defaults
  check_prerequisites

  if [ "$AUTO_MODE" -eq 1 ]; then
    info "自动模式已启用，使用本地默认数据库配置。"
  else
    collect_manual_input
  fi

  check_mysql_connection
  ensure_database_and_user
  ensure_patch_history_table
  apply_init_scripts
  apply_update_scripts

  ok "数据库迁移完成"
  info "执行日志: ${LOG_FILE}"
}

main "$@"
