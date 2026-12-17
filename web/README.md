# looklook 前端（React + Vite + TypeScript + Tailwind）

go-zero 后端的学习型前端，演示完整前后端链路：**注册/登录 → JWT → 受保护接口 → PostgreSQL**。

## 技术栈

| 层 | 选型 |
|---|---|
| 框架 | React 19 |
| 构建 | Vite 6 |
| 语言 | TypeScript 5.7 |
| 样式 | Tailwind CSS 3 |
| HTTP | axios |

## 启动

> 先按根目录 `README-PG.md` 起后端基础设施 + usercenter-api（监听 1004）。

```bash
# 官方 npm 源（本机默认腾讯镜像被禁）
npm install --registry=https://registry.npmjs.org
npm run dev        # http://localhost:5173
npm run lint       # ESLint 9 flat config
npm run build      # tsc -b && vite build
```

Vite 把 `/api` 代理到 `http://127.0.0.1:1004`，并 rewrite 去掉 `/api` 前缀：

```
浏览器 /api/usercenter/v1/user/register
  → Vite 代理 → http://127.0.0.1:1004/usercenter/v1/user/register
```

## 接口约定

looklook 统一响应体是 `{ code, msg, data }`，**成功码为 200**（不是 0），业务数据在 `data` 字段。前端 `src/api.ts` 的 `unwrap` 已按此解包。

| 接口 | 路径 | 鉴权 |
|---|---|---|
| 注册 | `POST /usercenter/v1/user/register` | 否 |
| 登录 | `POST /usercenter/v1/user/login` | 否 |
| 用户信息 | `POST /usercenter/v1/user/detail` | JWT（Bearer） |

## CI（GitHub Actions）

仓库根目录 `.github/workflows/ci.yml`，push / PR 到 main 时触发，两个 job 并行：

| job | 步骤 |
|---|---|
| Backend · lint + build | `go vet ./...` → `go build ./...` |
| Frontend · lint + build | `npm ci` → `npm run lint`（eslint）→ `npm run build`（tsc + vite） |

## 实测验证结论（2026-12-17）

全链路在沙箱内实测通过：

- `npm run build`：89 模块编译通过，产物正常
- 经 Vite 代理走 注册 → 登录 → 带 JWT 调 detail：全部 `{"code":200}`
- 不带 token 调 detail：HTTP 401（JWT 中间件生效）
- 注册用户真实落库 PostgreSQL（`public.user` 表）
