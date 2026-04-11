import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import NotificationBell from './NotificationBell'
import styles from './Navbar.module.css'

function Avatar({ name }: { name: string }) {
  const initials = name
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
  return <span className={styles.avatar}>{initials || '?'}</span>
}

export default function Navbar() {
  const { session, profile, signOut } = useAuth()

  return (
    <header className={styles.navbar}>
      <div className={styles.inner}>
        <Link to="/" className={styles.brand}>
          <span className={styles.brandMark}>FC</span>
          <span className={styles.brandName}>FullCircle</span>
        </Link>

        <nav className={styles.links} aria-label="Main navigation">
          <NavLink
            to="/browse"
            className={({ isActive }) =>
              [styles.link, isActive ? styles.linkActive : ''].join(' ')
            }
          >
            Browse
          </NavLink>
          {session && (
            <>
              <NavLink
                to="/sell"
                className={({ isActive }) =>
                  [styles.link, isActive ? styles.linkActive : ''].join(' ')
                }
              >
                Sell
              </NavLink>
              <NavLink
                to="/donate"
                className={({ isActive }) =>
                  [styles.link, isActive ? styles.linkActive : ''].join(' ')
                }
              >
                Donate
              </NavLink>
            </>
          )}
        </nav>

        <div className={styles.authArea}>
          {session ? (
            <>
              <NotificationBell />
              <Link to="/profile" className={styles.profileBtn}>
                <Avatar name={profile?.display_name ?? profile?.email ?? ''} />
                <span className={styles.profileName}>
                  {profile?.display_name ?? 'My account'}
                </span>
              </Link>
              <button className={styles.signOutBtn} onClick={signOut}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={styles.signInLink}>
                Sign in
              </Link>
              <Link to="/signup" className={styles.signUpBtn}>
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
