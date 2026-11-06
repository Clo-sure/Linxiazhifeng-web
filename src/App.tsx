import styles from './App.module.css'

const App = () => {
  return (
    <main className={styles.page}>
      <div>
        <h1 className={styles.pageTitle}>林下之风</h1>
        <p className={styles.pageHint}>
          骨架就绪：@ 别名、CSS Modules、TypeScript 通道已打通
        </p>
      </div>
    </main>
  )
}

export default App
