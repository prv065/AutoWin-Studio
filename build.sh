#!/usr/bin/env bash
set -eo pipefail

VERSION="1.3.0"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
SERVER_DIR="$PROJECT_ROOT/server"
DIST_DIR="$PROJECT_ROOT/dist"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

info()  { echo -e "${BLUE}[STEP]${NC} $*"; }
ok()    { echo -e "${GREEN}[OK]${NC}   $*"; }
warn()  { echo -e "${YELLOW}[WARN]${NC} $*"; }
err()   { echo -e "${RED}[ERR]${NC}  $*" >&2; }
header() { echo -e "\n${BOLD}${CYAN}═══ $* ═══${NC}\n"; }

step_compile() {
    header "编译服务端应用"
    cd "$SERVER_DIR"
    info "执行 Maven 编译..."
    mvn clean package -DskipTests -B
    local jar_file="$SERVER_DIR/target/autowin-studio-$VERSION.jar"
    if [ -f "$jar_file" ]; then
        local size=$(du -h "$jar_file" | cut -f1)
        ok "编译成功: $jar_file ($size)"
        return 0
    else
        err "未找到 JAR 文件!"
        return 1
    fi
}

step_license() {
    header "License 生成工具"
    cd "$SERVER_DIR"
    local license_src="src/main/java/com/autowin/studio/license"
    local license_classes="target/license-classes"
    mkdir -p "$license_classes"

    info "编译 License 工具..."
    local java_files=$(find "$license_src" -name "*.java")
    javac -d "$license_classes" -source 17 -target 17 $java_files

    info "启动 License 工具交互界面..."
    java -cp "$license_classes" com.autowin.studio.license.LicenseTool "$@"
}

step_package() {
    header "打包服务端发行版 (tar.gz)"

    local jar_file="$SERVER_DIR/target/autowin-studio-$VERSION.jar"
    if [ ! -f "$jar_file" ]; then
        err "未找到编译产物，请先编译!"
        return 1
    fi

    local dist_name="autowin-server-$VERSION"
    local dist_path="$DIST_DIR/$dist_name"

    info "清理旧的发行目录..."
    rm -rf "$dist_path" "$DIST_DIR/$dist_name.tar.gz"

    info "创建发行目录结构..."
    mkdir -p "$dist_path"/{bin,config,lib,license-keys,data,logs,deploy,db,db/init,db/update}

    info "复制应用 JAR..."
    cp "$jar_file" "$dist_path/lib/app.jar"

    info "复制配置文件..."
    cp "$SERVER_DIR/src/main/resources/application.yml" "$dist_path/config/"
    cp "$SERVER_DIR/src/main/resources/application-dev.yml" "$dist_path/config/"
    cp "$SERVER_DIR/src/main/resources/application-prod.yml" "$dist_path/config/"

    info "复制数据库脚本..."
    for sql_file in "$SERVER_DIR"/src/main/resources/db/migration/*.sql; do
        [ -f "$sql_file" ] || continue
        file_name="$(basename "$sql_file")"
        target_dir="$dist_path/db/update"
        if [[ "$file_name" =~ ^V([0-9]+)__ ]] && [ "${BASH_REMATCH[1]}" -le 2 ]; then
            target_dir="$dist_path/db/init"
        fi
        cp "$sql_file" "$target_dir/"
    done
    [ -f "$PROJECT_ROOT/deploy/patchDatabase.sh" ] && cp "$PROJECT_ROOT/deploy/patchDatabase.sh" "$dist_path/db/"

    info "复制部署文件..."
    [ -f "$PROJECT_ROOT/deploy/autowin-server.service" ] && cp "$PROJECT_ROOT/deploy/autowin-server.service" "$dist_path/deploy/"
    [ -f "$PROJECT_ROOT/deploy/install.sh" ] && cp "$PROJECT_ROOT/deploy/install.sh" "$dist_path/deploy/"
    [ -f "$PROJECT_ROOT/deploy/uninstall.sh" ] && cp "$PROJECT_ROOT/deploy/uninstall.sh" "$dist_path/deploy/"
    [ -f "$PROJECT_ROOT/deploy/nginx/autowin.conf" ] && cp "$PROJECT_ROOT/deploy/nginx/autowin.conf" "$dist_path/deploy/"
    cp "$SERVER_DIR/docker-compose.yml" "$dist_path/deploy/"
    cp "$SERVER_DIR/Dockerfile" "$dist_path/deploy/"

    info "生成启动脚本..."
    cat > "$dist_path/bin/start.sh" << 'START_EOF'
#!/bin/bash
cd "$(dirname "$0")/.."
APP_HOME=`pwd`
LIB_DIR=$APP_HOME/lib
CONFIG_DIR=$APP_HOME/config
DATA_DIR=$APP_HOME/data
LOG_DIR=$APP_HOME/logs

JAVA_OPTS="${JAVA_OPTS:--Xms256m -Xmx512m}"
AUTOWIN_DATA_DIR="$DATA_DIR"
export AUTOWIN_DATA_DIR

java $JAVA_OPTS \
  -jar $LIB_DIR/app.jar \
  --spring.config.location=file:$CONFIG_DIR/ \
  --spring.profiles.active=${SPRING_PROFILES_ACTIVE:-prod} \
  2>&1 | tee $LOG_DIR/autowin-server.log
START_EOF
    chmod +x "$dist_path/bin/start.sh"

    cat > "$dist_path/bin/stop.sh" << 'STOP_EOF'
#!/bin/bash
PID=`pgrep -f "autowin-studio.*app.jar"`
if [ -z "$PID" ]; then
  echo "AutoWin Server is not running"
  exit 0
fi
kill $PID
echo "AutoWin Server stopped (PID: $PID)"
STOP_EOF
    chmod +x "$dist_path/bin/stop.sh"

    cat > "$dist_path/bin/license-tool.sh" << 'LIC_EOF'
#!/bin/bash
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
APP_HOME="$SCRIPT_DIR/.."
java -cp "$APP_HOME/lib/app.jar" com.autowin.studio.license.LicenseTool "$@"
LIC_EOF
    chmod +x "$dist_path/bin/license-tool.sh"

    info "生成环境变量模板..."
    cat > "$dist_path/config/env.example" << ENV_EOF
# AutoWin Studio Server v$VERSION 环境变量配置
# 复制此文件为 .env 并修改相应值

AUTOWIN_DB_HOST=127.0.0.1
AUTOWIN_DB_PORT=3306
AUTOWIN_DB_NAME=autowin_studio
AUTOWIN_DB_USER=autowin
AUTOWIN_DB_PASSWORD=autowin_pass
AUTOWIN_DB_ROOT_USER=root
AUTOWIN_DB_ROOT_PASSWORD=
AUTOWIN_DB_POOL_SIZE=20

AUTOWIN_REDIS_HOST=127.0.0.1
AUTOWIN_REDIS_PORT=6379
AUTOWIN_REDIS_PASSWORD=

AUTOWIN_RABBITMQ_HOST=127.0.0.1
AUTOWIN_RABBITMQ_PORT=5672
AUTOWIN_RABBITMQ_USER=guest
AUTOWIN_RABBITMQ_PASSWORD=guest

AUTOWIN_MINIO_ENDPOINT=http://127.0.0.1:9000
AUTOWIN_MINIO_ACCESS_KEY=minioadmin
AUTOWIN_MINIO_SECRET_KEY=minioadmin

AUTOWIN_JWT_SECRET=autowin-studio-jwt-secret-key-change-me-in-production

JAVA_OPTS="-Xms256m -Xmx512m"
SPRING_PROFILES_ACTIVE=prod
ENV_EOF

    info "生成 README..."
    cat > "$dist_path/README.md" << README_EOF
# AutoWin Studio Server v$VERSION

## 快速开始

### 1. 环境要求
- JDK 17+, MySQL 8.0+, Redis 7+, RabbitMQ 3+ (可选), MinIO (可选)

### 2. 初始化数据库
\`\`\`bash
bash db/patchDatabase.sh
\`\`\`

### 3. 配置环境变量
\`\`\`bash
cp config/env.example .env
\`\`\`

### 4. 生成 License
\`\`\`bash
./bin/license-tool.sh
\`\`\`

### 5. 启动服务
\`\`\`bash
./bin/start.sh
\`\`\`

### 6. 访问服务
- 工作台: http://localhost:8680
- 管理后台: http://localhost:8681
- 客户端接口: http://localhost:8080
- PaaS平台: http://localhost:8081

## Docker 部署
\`\`\`bash
cd deploy && docker-compose up -d
\`\`\`

## License 工具
- 交互模式: \`./bin/license-tool.sh\`
- 生成密钥: \`./bin/license-tool.sh gen-keys\`
- 生成License: \`./bin/license-tool.sh gen-license --days 365 --output data/license.lic\`
- 验证License: \`./bin/license-tool.sh verify data/license.lic license-keys\`
README_EOF

    info "打包 tar.gz..."
    mkdir -p "$DIST_DIR"
    cd "$DIST_DIR"
    tar -czf "$dist_name.tar.gz" "$dist_name"

    if [ -f "$DIST_DIR/$dist_name.tar.gz" ]; then
        local size=$(du -h "$DIST_DIR/$dist_name.tar.gz" | cut -f1)
        ok "打包完成: $DIST_DIR/$dist_name.tar.gz ($size)"
    else
        err "tar.gz 打包失败!"
        return 1
    fi
}

step_docker() {
    header "构建 Docker 镜像"
    cd "$SERVER_DIR"
    local image_name="autowin-server:$VERSION"
    info "构建镜像: $image_name ..."
    docker build -t "$image_name" .

    ok "Docker 镜像构建成功: $image_name"

    info "导出镜像为 tar 文件..."
    mkdir -p "$DIST_DIR"
    docker save -o "$DIST_DIR/autowin-server-$VERSION-docker.tar" "$image_name"

    local size=$(du -h "$DIST_DIR/autowin-server-$VERSION-docker.tar" | cut -f1)
    ok "Docker 镜像已导出: $DIST_DIR/autowin-server-$VERSION-docker.tar ($size)"
}

step_full() {
    header "完整构建流程"
    step_compile
    step_package
    header "构建完成!"
}

show_menu() {
    echo ""
    echo -e "${CYAN}╔══════════════════════════════════════════════════════════╗${NC}"
    echo -e "${CYAN}║        AutoWin Studio Server v$VERSION 打包工具             ║${NC}"
    echo -e "${CYAN}╠══════════════════════════════════════════════════════════╣${NC}"
    echo -e "${CYAN}║                                                          ║${NC}"
    echo -e "${CYAN}║  1. 完整构建并打包 (编译 + tar.gz)                       ║${NC}"
    echo -e "${CYAN}║  2. 仅编译服务端                                         ║${NC}"
    echo -e "${CYAN}║  3. 仅打包 tar.gz (需先编译)                             ║${NC}"
    echo -e "${CYAN}║  4. License 工具 (交互式)                                ║${NC}"
    echo -e "${CYAN}║  5. 生成 License 密钥对                                  ║${NC}"
    echo -e "${CYAN}║  6. 生成 License 文件                                    ║${NC}"
    echo -e "${CYAN}║  7. 验证 License 文件                                    ║${NC}"
    echo -e "${CYAN}║  8. 构建 Docker 镜像                                     ║${NC}"
    echo -e "${CYAN}║  9. 全部构建 (编译 + tar.gz + Docker)                    ║${NC}"
    echo -e "${CYAN}║  0. 退出                                                 ║${NC}"
    echo -e "${CYAN}║                                                          ║${NC}"
    echo -e "${CYAN}╚══════════════════════════════════════════════════════════╝${NC}"
    echo ""
}

if [ $# -gt 0 ]; then
    case "$1" in
        build)   step_compile ;;
        package) step_package ;;
        full)    step_full ;;
        license) step_license "${@:2}" ;;
        gen-keys) step_license gen-keys "${2:-license-keys}" ;;
        gen-license) step_license gen-license "${@:2}" ;;
        verify) step_license verify "${@:2}" ;;
        docker)  step_docker ;;
        *)
            echo "用法: ./build.sh [build|package|full|license|gen-keys|gen-license|verify|docker]"
            echo ""
            echo "  build         编译服务端"
            echo "  package       打包 tar.gz"
            echo "  full          完整构建+打包"
            echo "  license       License工具(交互式)"
            echo "  gen-keys      生成License密钥对"
            echo "  gen-license   生成License文件"
            echo "  verify        验证License文件"
            echo "  docker        构建Docker镜像"
            ;;
    esac
    exit $?
fi

while true; do
    show_menu
    read -rp "请选择操作 [0-9]: " choice
    case "$choice" in
        1) step_full ;;
        2) step_compile ;;
        3) step_package ;;
        4) step_license ;;
        5) step_license gen-keys license-keys ;;
        6) step_license gen-license ;;
        7)
            read -rp "License 文件路径: " lic_file
            read -rp "密钥目录 [license-keys]: " key_dir
            key_dir=${key_dir:-license-keys}
            step_license verify "$lic_file" "$key_dir"
            ;;
        8) step_docker ;;
        9) step_full; step_docker ;;
        0) echo "再见!"; exit 0 ;;
        *) err "无效选择" ;;
    esac
    echo ""
    read -rp "按回车键继续..."
done
