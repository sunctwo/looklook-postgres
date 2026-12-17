import { useState } from 'react'
import { register, login, detail, setToken, getToken, type UserInfo } from './api'

type Tab = 'login' | 'register'

export default function App() {
  const [tab, setTab] = useState<Tab>('login')
  const [mobile, setMobile] = useState('13800138000')
  const [password, setPassword] = useState('demo123456')
  const [token, setTok] = useState(getToken())
  const [user, setUser] = useState<UserInfo | null>(null)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setMsg('')
    setUser(null)
    try {
      const resp = tab === 'register' ? await register(mobile, password) : await login(mobile, password)
      const t = resp.accessToken
      setToken(t)
      setTok(t)
      setMsg(`${tab === 'register' ? '注册' : '登录'}成功，已拿到 JWT`)
    } catch (err) {
      setMsg(`失败：${(err as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  async function onDetail() {
    if (!token) { setMsg('请先登录/注册'); return }
    setBusy(true)
    setMsg('')
    try {
      const resp = await detail(token)
      setUser(resp.userInfo)
      setMsg('调用受保护的 /user/detail 成功')
    } catch (err) {
      setMsg(`调用失败：${(err as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  const inputCls = 'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <h1 className="text-2xl font-bold text-indigo-700">looklook 微服务前端</h1>
        <p className="mt-1 text-xs text-gray-500">React19 · Vite · TypeScript · Tailwind → go-zero + PostgreSQL</p>

        <div className="mt-6 flex rounded-lg bg-gray-100 p-1">
          {(['login', 'register'] as Tab[]).map((t) => (
            <button key={t} onClick={() => { setTab(t); setMsg('') }}
              className={`flex-1 rounded-md py-2 text-sm font-medium transition ${tab === t ? 'bg-white text-indigo-700 shadow' : 'text-gray-500'}`}>
              {t === 'login' ? '登录' : '注册'}
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">手机号</label>
            <input className={`${inputCls} mt-1`} value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="手机号" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">密码</label>
            <input className={`${inputCls} mt-1`} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="密码" />
          </div>
          <button type="submit" disabled={busy}
            className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">
            {busy ? '请求中…' : tab === 'login' ? '登录' : '注册'}
          </button>
        </form>

        <div className="mt-4 border-t pt-4">
          <button onClick={onDetail} disabled={busy || !token}
            className="w-full rounded-lg border border-indigo-200 bg-indigo-50 py-2.5 text-sm font-medium text-indigo-700 hover:bg-indigo-100 disabled:opacity-50">
            用 JWT 调用受保护接口 /user/detail
          </button>
          {token && <p className="mt-2 break-all rounded bg-gray-50 p-2 font-mono text-[10px] text-gray-500">token: {token.slice(0, 60)}…</p>}
        </div>

        {msg && <p className={`mt-4 rounded-lg p-3 text-sm ${msg.startsWith('失败') || msg.startsWith('调用失败') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{msg}</p>}
        {user && (
          <div className="mt-3 rounded-lg bg-gray-50 p-3 text-sm">
            <p><span className="text-gray-500">用户ID:</span> {user.id}</p>
            <p><span className="text-gray-500">手机号:</span> {user.mobile}</p>
            <p><span className="text-gray-500">昵称:</span> {user.nickname || '（空）'}</p>
          </div>
        )}
      </div>
    </div>
  )
}
