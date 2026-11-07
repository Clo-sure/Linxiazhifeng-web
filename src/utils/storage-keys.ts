/**
 * localStorage 的 key 集中管理
 *
 * 同一份数据可能被多处读写（http-client、auth-slice、use-theme、index.html），
 * 字符串写散了一旦不一致，就会出现"登录了但请求没带 token"这类灵异问题。
 */
export const STORAGE_KEYS = {
  /** 登录令牌：http-client 读取它拼 Authorization，auth-slice 负责写/删 */
  token: 'token',
  /** 当前用户 id（后端是 UUID 字符串） */
  userId: 'userId',
  /** 登录用户的邮箱，刷新后用于展示 */
  email: 'email',
  /** 登录用户的昵称，刷新后用于展示 */
  displayName: 'displayName',
  /** 主题偏好：index.html 的防闪烁脚本也读这个 key，改的时候要同步改那边 */
  theme: 'linxiazhifeng-theme',
} as const
