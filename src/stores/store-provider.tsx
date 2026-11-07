import type { ReactNode } from 'react'
import { Provider } from 'react-redux'

import { store } from './store'

/** 把 store 注入组件树，useSelector / useDispatch 才能在子组件里工作 */
export function StoreProvider({ children }: { children: ReactNode }) {
  return <Provider store={store}>{children}</Provider>
}
