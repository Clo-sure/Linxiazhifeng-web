import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// 先加载变量，再加载全局样式（组件里引用 var(--xxx) 时才有值）
import '@/styles/variable.css'
import '@/styles/global.css'
import { StoreProvider } from '@/stores'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider>
      <App />
    </StoreProvider>
  </StrictMode>,
)
