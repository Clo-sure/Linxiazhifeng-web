import { useState, type FormEvent } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { LockOutlined, MailOutlined } from '@ant-design/icons'
import { toast } from 'sonner'

import { login, register } from '@/api'
import { useRequest } from '@/hooks'
import type { AppDispatch, RootState } from '@/stores'
import { setAuthenticated } from '@/stores/slices/auth-slice'
import styles from './index.module.css'

type AuthMode = 'login' | 'register'

/** 与后端约定的最简校验：邮箱格式 + 密码至少 8 位 */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function AuthPage() {
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  const location = useLocation()
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated)

  const [mode, setMode] = useState<AuthMode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  /** 只存「表单校验」的错误；请求错误由 useRequest 的 error 提供 */
  const [formError, setFormError] = useState('')

  /**
   * 登录和注册的返回结构一致，用一个 Hook 承载：
   *   loading  → 按钮禁用
   *   error    → 表单下方红字（hook 还会自动 toast）
   *   reset    → 切换 tab 时清掉上一次错误
   */
  const { run, loading, error, reset } = useRequest(
    (params: { email: string; password: string }) =>
      mode === 'login' ? login(params) : register(params),
  )

  // 已登录用户访问 /auth，直接送回首页
  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  function validate(): string {
    if (!EMAIL_RE.test(email)) return '请输入有效的邮箱地址'
    // 后端测试账号密码为 6 位，具体规则以后端校验为准，前端只做最基本的拦截
    if (password.length < 6) return '密码至少 6 位'
    if (mode === 'register' && password !== confirm) return '两次输入的密码不一致'
    return ''
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (loading) return

    const message = validate()
    if (message) {
      setFormError(message)
      return
    }

    setFormError('')
    const res = await run({ email, password })
    if (!res) return // 失败时 hook 已 toast，错误也会显示在表单里

    // 映射：后端的 user_profile → 前端 store 的字段
    const { token, user_profile } = res.data
    dispatch(
      setAuthenticated({
        token,
        userId: user_profile.id,
        email: user_profile.email,
        displayName: user_profile.nickname,
      }),
    )
    toast.success(mode === 'login' ? '登录成功' : '注册成功')

    const from = (location.state as { from?: string } | null)?.from
    navigate(from ?? '/', { replace: true })
  }

  function switchMode(next: AuthMode) {
    setMode(next)
    setFormError('')
    reset() // 清掉上一个模式的请求错误
  }

  const message = formError || error?.message

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <span className={styles.logo}>林</span>
          <h1 className={styles.title}>林下之风</h1>
        </div>

        <div className={styles.tabs} role="tablist">
          {(['login', 'register'] as const).map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={mode === item}
              className={mode === item ? `${styles.tab} ${styles.tabActive}` : styles.tab}
              onClick={() => switchMode(item)}
            >
              {item === 'login' ? '登录' : '注册'}
            </button>
          ))}
        </div>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <label className={styles.field}>
            <span className={styles.label}>邮箱</span>
            <span className={styles.inputWrap}>
              <MailOutlined className={styles.inputIcon} />
              <input
              className={styles.input}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
                autoComplete="email"
              />
            </span>
          </label>

          <label className={styles.field}>
            <span className={styles.label}>密码</span>
            <span className={styles.inputWrap}>
              <LockOutlined className={styles.inputIcon} />
              <input
              className={styles.input}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="至少 6 位"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
            </span>
          </label>

          {mode === 'register' && (
            <label className={styles.field}>
              <span className={styles.label}>确认密码</span>
              <input
                className={styles.input}
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="再输入一次"
                autoComplete="new-password"
              />
            </label>
          )}

          {message && (
            <p className={styles.error} role="alert">
              {message}
            </p>
          )}

          <button className={styles.submit} type="submit" disabled={loading}>
            {loading ? '提交中…' : mode === 'login' ? '登录' : '注册'}
          </button>
        </form>

        
      </div>
    </div>
  )
}
