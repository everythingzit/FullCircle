import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import styles from './AuthLayout.module.css'

interface AuthLayoutProps {
  children: ReactNode
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <Link to="/" className={styles.brand}>
          <span className={styles.brandMark}>FC</span>
          <span className={styles.brandName}>FullCircle</span>
        </Link>
        {children}
      </div>
    </div>
  )
}
