#!/bin/bash

# 项目根目录
PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"

# 启动所有服务
start_services() {
    echo "=== 启动 TimescaleDB Docker 容器 ==="
    docker run -d \
        --name trading-timescaledb \
        -p 5432:5432 \
        -e POSTGRES_DB=trading_platform \
        -e POSTGRES_USER=trading \
        -e POSTGRES_PASSWORD=trading123 \
        -v trading-pgdata:/var/lib/postgresql/data \
        timescale/timescaledb:latest-pg16
    
    echo "等待数据库启动..."
    sleep 5
    
    echo "=== 初始化数据库 ==="
    docker exec -i trading-timescaledb psql -U trading -d trading_platform < "$PROJECT_ROOT/db/init/01_init_kline.sql"
    
    echo "=== 启动 market-data-service ==="
    cd "$PROJECT_ROOT/market-data-service"
    mvn spring-boot:run &
    MARKET_DATA_PID=$!
    echo "market-data-service PID: $MARKET_DATA_PID"
    
    echo "等待 market-data-service 启动..."
    sleep 10
    
    echo "=== 启动 web-service ==="
    cd "$PROJECT_ROOT/web-service"
    mvn spring-boot:run &
    WEB_SERVICE_PID=$!
    echo "web-service PID: $WEB_SERVICE_PID"
    
    echo "等待 web-service 启动..."
    sleep 10
    
    echo "=== 启动 web-app ==="
    cd "$PROJECT_ROOT/web-app"
    npm run dev &
    WEB_APP_PID=$!
    echo "web-app PID: $WEB_APP_PID"
    
    echo "=== 所有服务启动完成 ==="
    echo "market-data-service: http://localhost:8182"
    echo "web-service: http://localhost:8181"
    echo "web-app: http://localhost:3000"
    
    # 保存进程 ID 到文件
    echo "$MARKET_DATA_PID" > "$PROJECT_ROOT/scripts/.market_data_pid"
    echo "$WEB_SERVICE_PID" > "$PROJECT_ROOT/scripts/.web_service_pid"
    echo "$WEB_APP_PID" > "$PROJECT_ROOT/scripts/.web_app_pid"
}

# 关闭所有服务
stop_services() {
    echo "=== 关闭 web-app ==="
    if [ -f "$PROJECT_ROOT/scripts/.web_app_pid" ]; then
        WEB_APP_PID=$(cat "$PROJECT_ROOT/scripts/.web_app_pid")
        if ps -p $WEB_APP_PID > /dev/null; then
            kill $WEB_APP_PID
            echo "web-app 已关闭"
        fi
        rm "$PROJECT_ROOT/scripts/.web_app_pid"
    fi
    
    echo "=== 关闭 web-service ==="
    if [ -f "$PROJECT_ROOT/scripts/.web_service_pid" ]; then
        WEB_SERVICE_PID=$(cat "$PROJECT_ROOT/scripts/.web_service_pid")
        if ps -p $WEB_SERVICE_PID > /dev/null; then
            kill $WEB_SERVICE_PID
            echo "web-service 已关闭"
        fi
        rm "$PROJECT_ROOT/scripts/.web_service_pid"
    fi
    
    echo "=== 关闭 market-data-service ==="
    if [ -f "$PROJECT_ROOT/scripts/.market_data_pid" ]; then
        MARKET_DATA_PID=$(cat "$PROJECT_ROOT/scripts/.market_data_pid")
        if ps -p $MARKET_DATA_PID > /dev/null; then
            kill $MARKET_DATA_PID
            echo "market-data-service 已关闭"
        fi
        rm "$PROJECT_ROOT/scripts/.market_data_pid"
    fi
    
    echo "=== 关闭 TimescaleDB Docker 容器 ==="
    if docker ps -a | grep -q trading-timescaledb; then
        docker stop trading-timescaledb
        docker rm trading-timescaledb
        echo "TimescaleDB 容器已关闭"
    fi
    
    echo "=== 所有服务关闭完成 ==="
}

# 查看服务状态
status_services() {
    echo "=== 服务状态 ==="
    
    echo "TimescaleDB Docker 容器:"
    if docker ps | grep -q trading-timescaledb; then
        echo "  运行中"
    else
        echo "  未运行"
    fi
    
    echo "market-data-service:"
    if [ -f "$PROJECT_ROOT/scripts/.market_data_pid" ]; then
        MARKET_DATA_PID=$(cat "$PROJECT_ROOT/scripts/.market_data_pid")
        if ps -p $MARKET_DATA_PID > /dev/null; then
            echo "  运行中 (PID: $MARKET_DATA_PID)"
        else
            echo "  未运行"
            rm "$PROJECT_ROOT/scripts/.market_data_pid"
        fi
    else
        echo "  未运行"
    fi
    
    echo "web-service:"
    if [ -f "$PROJECT_ROOT/scripts/.web_service_pid" ]; then
        WEB_SERVICE_PID=$(cat "$PROJECT_ROOT/scripts/.web_service_pid")
        if ps -p $WEB_SERVICE_PID > /dev/null; then
            echo "  运行中 (PID: $WEB_SERVICE_PID)"
        else
            echo "  未运行"
            rm "$PROJECT_ROOT/scripts/.web_service_pid"
        fi
    else
        echo "  未运行"
    fi
    
    echo "web-app:"
    if [ -f "$PROJECT_ROOT/scripts/.web_app_pid" ]; then
        WEB_APP_PID=$(cat "$PROJECT_ROOT/scripts/.web_app_pid")
        if ps -p $WEB_APP_PID > /dev/null; then
            echo "  运行中 (PID: $WEB_APP_PID)"
        else
            echo "  未运行"
            rm "$PROJECT_ROOT/scripts/.web_app_pid"
        fi
    else
        echo "  未运行"
    fi
}

# 主函数
main() {
    case "$1" in
        start)
            start_services
            ;;
        stop)
            stop_services
            ;;
        status)
            status_services
            ;;
        *)
            echo "用法: $0 {start|stop|status}"
            echo "  start: 启动所有服务"
            echo "  stop: 关闭所有服务"
            echo "  status: 查看服务状态"
            exit 1
            ;;
    esac
}

# 执行主函数
main "$@"
