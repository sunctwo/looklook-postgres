# syntax=docker/dockerfile:1

# ============ 构建阶段：Node 编译静态资源 ============
FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# ============ 运行阶段：nginx 托管静态文件 + 反代 API ============
FROM nginx:1.27-alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
