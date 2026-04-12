import { NavLink } from 'react-router-dom'
import { Home, Search, Plus, Heart, User, LayoutDashboard } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import styles from './TabBar.module.css'

const userTabs = [
  { to: '/',        label: 'Home',    Icon: Home },
  { to: '/browse',  label: 'Browse',  Icon: Search },
  { to: '/sell',    label: 'Sell',    Icon: Plus },
  { to: '/donate',  label: 'Donate',  Icon: Heart },
  { to: '/profile', label: 'Profile', Icon: User },
]

const charityTabs = [
  { to: '/',        label: 'Home',    Icon: Home },
  { to: '/browse',  label: 'Browse',  Icon: Search },
  { to: '/charity', label: 'Manage',  Icon: LayoutDashboard },
  { to: '/donate',  label: 'Donate',  Icon: Heart },
  { to: '/profile', label: 'Profile', Icon: User },
]

export default function TabBar() {
  const { profile } = useAuth()
  const tabs = profile?.role === 'charity_rep' ? charityTabs : userTabs

  return (
    <nav className={styles.tabBar} aria-label="Mobile navigation">
      {tabs.map(({ to, label, Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            [styles.tab, isActive ? styles.tabActive : ''].join(' ')
          }
        >
          {({ isActive }) => (
            <>
              <span className={styles.tabIcon}>
                <Icon size={22} strokeWidth={isActive ? 2.5 : 1.75} />
              </span>
              <span className={styles.tabLabel}>{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
