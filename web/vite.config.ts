import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 前端通过 /api 代理访问 go-zero usercenter-api（宿主机 1004）
// 例：前端 /api/usercenter/v1/user/register → http://127.0.0.1:1004/usercenter/v1/user/register
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:1004',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})
