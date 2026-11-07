import { LoginOutlined, LogoutOutlined, MoonOutlined, SunOutlined } from '@ant-design/icons'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'

import { useTheme } from '@/hooks'
import type { AppDispatch, RootState } from '@/stores'
import { clearAuth } from '@/stores/slices/auth-slice'
import styles from './index.module.css'

/** 全站顶部导航：品牌 / 导航 / 登录态 / 主题切换 */
const NAV_ITEMS = [
  { to: '/', label: '首页' },
  { to: '/quotes', label: '名言' },
  { to: '/articles', label: '文章' },
]

export default function HeaderSection() {
  const { theme, resolved, toggleTheme } = useTheme()
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated)

  function handleLogout() {
    dispatch(clearAuth())
    navigate('/auth', { replace: true })
  }

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link className={styles.brand} to="/">
          <span className={styles.logo}>林</span>
          <span className={styles.brandText}>
            林下之风
          </span>
        </Link>

        <nav className={styles.nav}>
          {NAV_ITEMS.map((item) => (
            <Link key={item.to} className={styles.navLink} to={item.to}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className={styles.actions}>
          {isAuthenticated ? (
            <button type="button" className={styles.textButton} onClick={handleLogout}>
              <LogoutOutlined />
              退出
            </button>
          ) : (
            <Link className={styles.textButton} to="/auth">
              <LoginOutlined />
              登录
            </Link>
          )}

          <button
            type="button"
            className={styles.themeButton}
            onClick={toggleTheme}
            title={`当前：${theme}（渲染 ${resolved}）`}
            aria-label="切换深浅色主题"
          >
            {resolved === 'dark' ? <SunOutlined /> : <MoonOutlined />}
          </button>
        </div>
      </div>
    </header>
  )
}
