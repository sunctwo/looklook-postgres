# syntax=docker/dockerfile:1

# ============ 构建阶段：一次编译全部 11 个服务 ============
FROM golang:1.22-alpine AS builder
WORKDIR /src
ENV CGO_ENABLED=0 GOOS=linux

# 先拉依赖，充分利用层缓存
COPY go.mod go.sum ./
RUN go mod download

COPY . .

# 编译 11 个服务到 /out/bin，并整理配置文件到 /out/etc
RUN set -eux; \
    mkdir -p /out/bin /out/etc; \
    build() { go build -trimpath -ldflags="-s -w" -o "/out/bin/$1" "$2"; }; \
    build usercenter-rpc ./app/usercenter/cmd/rpc; \
    build usercenter-api ./app/usercenter/cmd/api; \
    build travel-rpc     ./app/travel/cmd/rpc; \
    build travel-api     ./app/travel/cmd/api; \
    build payment-rpc    ./app/payment/cmd/rpc; \
    build payment-api    ./app/payment/cmd/api; \
    build order-rpc      ./app/order/cmd/rpc; \
    build order-api      ./app/order/cmd/api; \
    build order-mq       ./app/order/cmd/mq; \
    build mqueue-scheduler ./app/mqueue/cmd/scheduler; \
    build mqueue-job     ./app/mqueue/cmd/job; \
    cp app/usercenter/cmd/rpc/etc/usercenter.yaml   /out/etc/usercenter-rpc.yaml; \
    cp app/usercenter/cmd/api/etc/usercenter.yaml   /out/etc/usercenter-api.yaml; \
    cp app/travel/cmd/rpc/etc/travel.yaml           /out/etc/travel-rpc.yaml; \
    cp app/travel/cmd/api/etc/travel.yaml           /out/etc/travel-api.yaml; \
    cp app/payment/cmd/rpc/etc/payment.yaml         /out/etc/payment-rpc.yaml; \
    cp app/payment/cmd/api/etc/payment.yaml         /out/etc/payment-api.yaml; \
    cp app/order/cmd/rpc/etc/order.yaml             /out/etc/order-rpc.yaml; \
    cp app/order/cmd/api/etc/order.yaml             /out/etc/order-api.yaml; \
    cp app/order/cmd/mq/etc/order.yaml              /out/etc/order-mq.yaml; \
    cp app/mqueue/cmd/scheduler/etc/mqueue.yaml     /out/etc/mqueue-scheduler.yaml; \
    cp app/mqueue/cmd/job/etc/mqueue.yaml           /out/etc/mqueue-job.yaml; \
    sed -i \
      -e 's/127\.0\.0\.1:2001/order-rpc:2001/g' \
      -e 's/127\.0\.0\.1:2002/payment-rpc:2002/g' \
      -e 's/127\.0\.0\.1:2003/travel-rpc:2003/g' \
      -e 's/127\.0\.0\.1:2004/usercenter-rpc:2004/g' \
      /out/etc/*.yaml

# ============ 运行阶段：极简 alpine，只带二进制 + 配置 ============
FROM alpine:3.20
RUN apk add --no-cache ca-certificates tzdata
ENV TZ=Asia/Shanghai
WORKDIR /app
COPY --from=builder /out/bin /app/bin
COPY --from=builder /out/etc /app/etc

# 具体启动哪个服务由 compose 的 command 指定，例如：
#   /app/bin/usercenter-api -f /app/etc/usercenter-api.yaml
CMD ["/bin/sh"]
