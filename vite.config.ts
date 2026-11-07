import { fileURLToPath, URL } from 'node:url'

import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  // 第三个参数传 '' 表示加载所有变量（不只是 VITE_ 前缀的）
  const env = loadEnv(mode, process.cwd(), '')
  const proxyTarget = env.VITE_PROXY_TARGET || 'http://127.0.0.1:8080'

  return {
    plugins: [react()],

    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },

    css: {
      modules: {
        // CSS 里写 .page-title，TSX 里用 styles.pageTitle
        localsConvention: 'camelCaseOnly',
        generateScopedName: '[name]__[local]___[hash:base64:5]',
      },
    },

    server: {
      port: 5050,
      open: true,
      proxy: {
        /**
         * 浏览器请求 /api/xxx → Vite 转发到后端，规避跨域。
         * 如果后端接口本身不带 /api 前缀，取消下面 rewrite 的注释。
         */
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
          // rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
  }
})
