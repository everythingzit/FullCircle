import { Link } from 'react-router-dom'
import { ArrowRight, ShoppingBag, Heart, Award } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { CHARITIES } from '../constants/charities'
import styles from './Home.module.css'

const STATS = [
  { value: '1 200+', label: 'Items donated' },
  { value: '6',      label: 'Charity partners' },
  { value: '$18K',   label: 'Raised for charities' },
  { value: '340+',   label: 'Active sellers' },
]

const HOW_IT_WORKS = [
  {
    icon: ShoppingBag,
    title: 'List your item',
    body: 'Upload a photo, describe your piece, pick a charity you care about, and set a starting price. Takes under 2 minutes.',
  },
  {
    icon: Award,
    title: 'Buyers bid',
    body: 'Bidding opens for 2 hours. The highest bidder wins, and proceeds go to your chosen charity.',
  },
  {
    icon: Heart,
    title: 'No bid? Auto-donated',
    body: "If no one bids, the item is automatically donated directly to the charity. Nothing is wasted.",
  },
]

const FEATURED_CHARITY = CHARITIES[1]

export default function Home() {
  const { session } = useAuth()

  return (
    <main className={styles.main}>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.heroEyebrow}>Thrift for good</div>
          <h1 className={styles.heroHeading}>
            Your old clothes,<br />
            someone's new start.
          </h1>
          <p className={styles.heroSub}>
            FullCircle connects sellers with buyers, and every piece that doesn't sell goes straight
            to a charity of your choice. Fashion meets giving.
          </p>
          <div className={styles.heroCtas}>
            <Link to="/browse" className={styles.ctaPrimary}>
              Browse listings
              <ArrowRight size={16} strokeWidth={2} />
            </Link>
            {!session && (
              <Link to="/signup" className={styles.ctaSecondary}>
                Start selling
              </Link>
            )}
            {session && (
              <Link to="/sell" className={styles.ctaSecondary}>
                List an item
              </Link>
            )}
          </div>
        </div>

        <div className={styles.heroVisual}>
          <div className={styles.heroCard}>
            <img src="/cargo.jpg" alt="Cargo pants" className={styles.heroCardPhoto} />
            <div className={styles.heroCardInfo}>
              <div className={styles.heroCardTitle} />
              <div className={styles.heroCardMeta} />
              <div className={styles.heroCardBid}>
                <span className={styles.heroCardBidLabel}>Current bid</span>
                <span className={styles.heroCardBidAmount}>CA$42</span>
              </div>
              <div className={styles.heroCardTimer}>1h 24m left</div>
            </div>
          </div>
          <div className={styles.heroBadge}>
            <Heart size={14} strokeWidth={2.5} />
            Benefiting Le Chaînon
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className={styles.statsSection}>
        <div className={styles.statsInner}>
          {STATS.map(s => (
            <div key={s.label} className={styles.statItem}>
              <span className={styles.statValue}>{s.value}</span>
              <span className={styles.statLabel}>{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className={styles.section}>
        <div className={styles.sectionInner}>
          <p className={styles.sectionEyebrow}>Simple by design</p>
          <h2 className={styles.sectionHeading}>How FullCircle works</h2>
          <div className={styles.steps}>
            {HOW_IT_WORKS.map((step, i) => {
              const Icon = step.icon
              return (
                <div key={i} className={styles.step}>
                  <div className={styles.stepIcon}>
                    <Icon size={22} strokeWidth={1.75} />
                  </div>
                  <h3 className={styles.stepTitle}>{step.title}</h3>
                  <p className={styles.stepBody}>{step.body}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Featured charity */}
      <section className={styles.charitySection}>
        <div className={styles.sectionInner}>
          <p className={styles.sectionEyebrow}>Spotlight</p>
          <h2 className={styles.sectionHeading}>This week's featured charity</h2>
          <div className={styles.charityCard}>
            <div className={styles.charityLogo}>
              <Heart size={28} strokeWidth={1.5} />
            </div>
            <div className={styles.charityBody}>
              <h3 className={styles.charityName}>{FEATURED_CHARITY.name}</h3>
              <p className={styles.charityCity}>{FEATURED_CHARITY.city}</p>
              <p className={styles.charityDesc}>{FEATURED_CHARITY.description}</p>
            </div>
            <Link to="/sell" className={styles.charityAction}>
              Donate to them
              <ArrowRight size={14} strokeWidth={2} />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA strip */}
      <section className={styles.ctaStrip}>
        <div className={styles.sectionInner}>
          <h2 className={styles.ctaHeading}>Ready to make a difference?</h2>
          <p className={styles.ctaSub}>
            List something you no longer need, or find your next favourite piece.
          </p>
          <div className={styles.heroCtas}>
            <Link to={session ? '/sell' : '/signup'} className={styles.ctaPrimary}>
              {session ? 'List an item' : 'Create account'}
              <ArrowRight size={16} strokeWidth={2} />
            </Link>
            <Link to="/browse" className={styles.ctaSecondary}>
              Browse first
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
