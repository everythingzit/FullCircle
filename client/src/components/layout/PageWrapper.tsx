import type { ReactNode } from 'react'
import styles from './PageWrapper.module.css'

interface PageWrapperProps {
  children: ReactNode
  narrow?: boolean
}

export default function PageWrapper({ children, narrow = false }: PageWrapperProps) {
  return (
    <div className={[styles.wrapper, narrow ? styles.narrow : ''].filter(Boolean).join(' ')}>
      {children}
    </div>
  )
}
