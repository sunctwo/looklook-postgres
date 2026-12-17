import axios from 'axios'

// 所有请求走 /api，由 Vite 代理转发到 go-zero usercenter-api
const http = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

export interface AuthResp {
  accessToken: string
  accessExpire: number
  refreshAfter: number
}

export interface UserInfo {
  id: number
  mobile: string
  nickname: string
  sex: number
  avatar: string
  info: string
}

// looklook 统一响应体：{ code: 200, msg: "OK", data: {...} }
// 成功码是 200（不是 0），真实业务数据在 data 字段里
interface Envelope<T> {
  code: number
  msg: string
  data: T
}

function unwrap<T>(env: Envelope<T>): T {
  if (!env || env.code !== 200) {
    throw new Error(env?.msg || `业务错误 code=${env?.code}`)
  }
  return env.data
}

export function register(mobile: string, password: string) {
  return http.post<Envelope<AuthResp>>('/usercenter/v1/user/register', { mobile, password })
    .then((r) => unwrap<AuthResp>(r.data))
}

export function login(mobile: string, password: string) {
  return http.post<Envelope<AuthResp>>('/usercenter/v1/user/login', { mobile, password })
    .then((r) => unwrap<AuthResp>(r.data))
}

export function detail(token: string) {
  return http.post<Envelope<{ userInfo: UserInfo }>>(
    '/usercenter/v1/user/detail',
    {},
    { headers: { Authorization: `Bearer ${token}` } },
  ).then((r) => unwrap<{ userInfo: UserInfo }>(r.data))
}

export function setToken(token: string) {
  localStorage.setItem('accessToken', token)
}

export function getToken() {
  return localStorage.getItem('accessToken') || ''
}
