# 林下之风 · 前端

面向中文阅读场景的**名言 / 经典文章聚合站**前端。双人协作项目：本仓库只包含前端，后端由搭档提供，通过 `/api` 约定交互。

> 状态：核心链路已完成（路由 / 请求层 / 状态层 / 主题 / 名言与文章模块），后端接口尚未全部就绪，部分页面目前显示错误态属预期行为。

## 技术栈

| 分类 | 选型 |
| --- | --- |
| 框架 | React 19 + TypeScript 6 |
| 构建 | Vite 8 + pnpm |
| 路由 | React Router 7（`BrowserRouter` + 嵌套路由 + `React.lazy`） |
| 状态 | Redux Toolkit + React Redux |
| UI | Ant Design 6 + @ant-design/icons |
| 样式 | **纯 CSS Modules + CSS 自定义属性**（未使用 Sass / Tailwind） |
| 请求 | Axios（统一实例 + 拦截器） |
| 提示 | Sonner |
| 规范 | ESLint 10 + typescript-eslint |

## 快速开始

```bash
pnpm install
pnpm dev      # http://localhost:5050
```

要求 Node.js ≥ 20.19，包管理器 pnpm。

### 连接后端

前端所有请求都发往 `/api`，由 Vite 代理转发，避免跨域：

```bash
# .env.development
VITE_API_BASE_URL=/api
VITE_PROXY_TARGET=http://127.0.0.1:8080   # 改成后端实际地址
```

改完 **必须重启 dev server**（Vite 不会热更新环境变量）。

如果后端接口本身不带 `/api` 前缀，打开 `vite.config.ts` 里的 `rewrite` 注释：

```ts
rewrite: (path) => path.replace(/^\/api/, ''),
```

## 常用命令

```bash
pnpm dev        # 开发服务器
pnpm build      # tsc -b && vite build（类型错误会中断构建）
pnpm lint       # ESLint
pnpm typecheck  # 只做类型检查（不产出）
pnpm preview    # 预览生产构建
```

## 目录结构

```text
src/
├── api/                 请求层：axios 实例、领域接口与类型
│   ├── http-client.ts   唯一 axios 实例 + 请求/响应拦截器
│   ├── http-error.ts    RequestError（网络 / HTTP / 业务三类错误）
│   ├── global-type.ts   ApiResponse<T>、PaginatedResponse<T>
│   ├── auth/            登录、注册、退出
│   ├── quote/           名言列表、详情
│   └── article/         文章列表、详情
├── stores/              Redux Toolkit
│   ├── store.ts         configureStore + RootState / AppDispatch
│   ├── store-provider.tsx
│   └── slices/          appUi（主题）、auth（登录态）
├── hooks/
│   ├── use-request/     请求状态：loading / error / data / 防竞态 / reset
│   ├── use-infinite-scroll/  IntersectionObserver 无限滚动
│   └── use-theme/       主题三方同步（Redux ↔ DOM ↔ localStorage）
├── components/          通用组件（AuthRoute、PageSkeleton）
├── global-pages/        布局与全局页面（main-page、app-skeleton、not-found）
├── pages/               业务页面（home / quote / quote-detail / article / article-detail / auth）
├── styles/              variable.css（设计变量）、global.css（reset）
└── utils/               storage-keys、debounce、throttle
```

## 架构要点

### 请求层

- 全项目一个 axios 实例，`baseURL` 来自环境变量
- 请求拦截器自动注入 `Authorization: Bearer <token>`
- 响应拦截器统一解包 `{ code, message, data }`，`code !== 0` 抛 `RequestError`
- 网络错误 / HTTP 4xx-5xx / 业务错误统一成一种异常，页面只处理 `error.message`

### 状态层

- Redux 只放跨页面状态：`appUi.theme`、`auth.*`
- 页面局部状态（表单、页码、弹窗）继续用 `useState`
- 登录态同时写内存与 `localStorage`，刷新后由 slice 初始化恢复

### 主题

- 设计变量集中 `src/styles/variable.css`，深色通过 `<html class="dark">` 覆盖
- `index.html` 内联脚本在 React 挂载前设置 `.dark`，避免首屏闪烁
- `useTheme` 负责 Redux → DOM → localStorage 的同步，并监听系统偏好变化

### 路由与加载

- 页面全部 `React.lazy`，按路由分包
- 两层 `Suspense`：根级用 `AppSkeleton`（整页），布局内用 `PageSkeleton`（只替换内容区）
- `AuthRoute` 做登录守卫；`App.tsx` 里用 `REQUIRE_AUTH` 常量控制开关（本地联调可关）

## 后端契约

统一响应：

```ts
interface ApiResponse<T> { code: number | string; message: string; data: T }
interface PaginatedResponse<T> { list: T[]; total: number; page: number; pageSize: number }
```

已接入的接口：

```text
POST /api/auth/login
POST /api/auth/register
POST /api/auth/logout

GET  /api/quotes?page=&pageSize=&category=
GET  /api/quotes/:id

GET  /api/articles?page=&pageSize=&category=
GET  /api/articles/:id
```

> 字段以真实后端为准；`src/api/*/type.ts` 是唯一需要跟着契约改的地方。

## 已知边界

- 后端尚未全部就绪：列表页当前显示「加载失败 + 重试」属预期
- 分类筛选项写死在前端，待 `/quotes/categories`、`/articles/categories` 接口
- `REQUIRE_AUTH = false`：本地联调暂时跳过登录守卫，联调完应改回 `true`
- `debounce` / `throttle` 已实现但尚未被页面使用（等搜索功能）
- 未配置自动化测试

## 部署

```bash
pnpm build     # 产物在 dist/
```

Nginx 示例（SPA 回退 + 接口反代）：

```nginx
server {
  listen 80;
  server_name example.com;
  root /var/www/linxiazhifeng/dist;
  index index.html;

  location /api/ {
    proxy_pass http://127.0.0.1:8080;   # 后端地址
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
  }

  location / {
    try_files $uri $uri/ /index.html;   # history 路由必须回退
  }
}
```

## 后续计划

1. 等后端接口：首页最新内容、分类动态获取、个人中心、搜索
2. 搜索框接入 `debounce` + `/search`
3. 点赞 / 收藏（乐观更新 + 失败回滚）
4. 补关键 Hook 的单测（`useRequest` 竞态、`debounce`）

## License

MIT
