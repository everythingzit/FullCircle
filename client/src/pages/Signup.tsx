import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingBag, Heart } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import type { UserRole } from '../types'
import AuthLayout from '../components/auth/AuthLayout'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import styles from './Signup.module.css'

const ROLES: { value: UserRole; label: string; desc: string; Icon: typeof ShoppingBag }[] = [
  {
    value: 'user',
    label: 'Sell & buy',
    desc: 'List clothing and place bids on items',
    Icon: ShoppingBag,
  },
  {
    value: 'charity_rep',
    label: 'Represent a charity',
    desc: 'Manage incoming donations for your organization',
    Icon: Heart,
  },
]

function mapError(msg: string): string {
  if (msg.includes('User already registered')) return 'An account with this email already exists.'
  if (msg.includes('Password should be')) return 'Password must be at least 6 characters.'
  return 'Something went wrong. Please try again.'
}

export default function Signup() {
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<UserRole>('user')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const { session } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (session) navigate('/browse', { replace: true })
  }, [session, navigate])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { role, display_name: displayName },
      },
    })

    if (error) {
      setError(mapError(error.message))
      setLoading(false)
      return
    }

    if (data.session) {
      navigate('/browse', { replace: true })
    } else {
      setSuccess(true)
      setLoading(false)
    }
  }

  if (success) {
    return (
      <AuthLayout>
        <div className={styles.successState}>
          <div className={styles.successIcon}>
            <Heart size={24} />
          </div>
          <h1 className={styles.heading}>Check your inbox</h1>
          <p className={styles.subtext}>
            We sent a confirmation link to <strong>{email}</strong>.
            Click it to activate your account.
          </p>
          <Link to="/login" className={styles.backLink}>Back to sign in</Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <h1 className={styles.heading}>Create account</h1>
      <p className={styles.subtext}>Join FullCircle and make fashion circular</p>

      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        {error && <div className={styles.formError}>{error}</div>}

        <Input
          label="Display name"
          type="text"
          value={displayName}
          onChange={e => setDisplayName(e.target.value)}
          placeholder="Jane Doe"
          autoComplete="name"
          required
        />

        <Input
          label="Email"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          required
        />

        <Input
          label="Password"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Min. 6 characters"
          autoComplete="new-password"
          required
        />

        <fieldset className={styles.roleGroup}>
          <legend className={styles.roleLabel}>I want to</legend>
          <div className={styles.roleCards}>
            {ROLES.map(({ value, label, desc, Icon }) => (
              <label
                key={value}
                className={`${styles.roleCard} ${role === value ? styles.selected : ''}`}
              >
                <input
                  type="radio"
                  name="role"
                  value={value}
                  checked={role === value}
                  onChange={() => setRole(value)}
                  className={styles.radioInput}
                />
                <Icon size={18} className={styles.roleIcon} />
                <div className={styles.roleText}>
                  <span className={styles.roleCardTitle}>{label}</span>
                  <span className={styles.roleCardDesc}>{desc}</span>
                </div>
              </label>
            ))}
          </div>
        </fieldset>

        <Button type="submit" fullWidth loading={loading} className={styles.submitBtn}>
          Create account
        </Button>
      </form>

      <p className={styles.footer}>
        Already have an account?{' '}
        <Link to="/login" className={styles.link}>Sign in</Link>
      </p>
    </AuthLayout>
  )
}
