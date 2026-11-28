import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FitZoneLanding } from './FitZoneLanding.jsx'
import useSWR from 'swr'
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Clock3, Dumbbell, HeartPulse, ShieldCheck, Sparkles, Users, Waves } from 'lucide-react'
import { api, apiError, fetcher } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'

const programs = [
  { number: '01', title: 'Strength training', text: 'Build a stronger foundation with free weights, progressive resistance, and thoughtful coaching.', icon: Dumbbell },
  { number: '02', title: 'Functional training', text: 'Move with control through practical strength, mobility, and conditioning sessions.', icon: Waves },
  { number: '03', title: 'Cardio & conditioning', text: 'Find a sustainable pace with intervals, endurance work, and low-impact options.', icon: HeartPulse },
  { number: '04', title: 'Personal coaching', text: 'Work one-to-one with a coach on a plan shaped around your experience and goals.', icon: Users },
  { number: '05', title: 'Group sessions', text: 'Train alongside a supportive group and stay consistent with guided sessions.', icon: Sparkles },
  { number: '06', title: 'Powerlifting', text: 'Develop your squat, bench, and deadlift technique with sensible, progressive practice.', icon: Dumbbell },
  { number: '07', title: 'Women’s training', text: 'A welcoming strength and conditioning environment built around individual goals.', icon: Users },
  { number: '08', title: 'Weight management', text: 'Pair regular movement with realistic habits and qualified guidance for steady progress.', icon: HeartPulse },
  { number: '09', title: 'Return-to-training support', text: 'Ease back into exercise at your own pace. For injuries, follow your clinician’s advice first.', icon: ShieldCheck },
  { number: '10', title: 'HIIT training', text: 'Build power and stamina with coach-led intervals that scale to your current level.', icon: HeartPulse },
  { number: '11', title: 'Recovery & mobility', text: 'Make room for mobility, cooldowns, and thoughtful recovery between training days.', icon: Waves },
]

function SectionTitle({ kicker, title, copy }) {
  return <div className="section-heading"><div><div className="section-kicker">{kicker}</div><h2>{title}</h2></div>{copy && <p>{copy}</p>}</div>
}

function PlanCards({ compact = false }) {
  const { data, isLoading, error } = useSWR('/memberships/plans', fetcher)
  const plans = data?.plans || []
  if (isLoading) return <div className="plans-unavailable" role="status">Loading current FitZone plans…</div>
  if (error) return <div className="plans-unavailable" role="status">Plans are temporarily unavailable. Please check back or contact the FitZone team.</div>
  if (!plans.length) return <div className="plans-unavailable"><p>Membership rates are managed by the FitZone team and will appear here once configured.</p><Link className="arrow-link" to="/contact">Ask about joining <ArrowUpRight size={16} /></Link></div>
  return <div className={`plans-grid${compact ? ' plans-grid-compact' : ''}`}>
    {plans.map((plan, index) => <article className={`plan-card${index === 1 ? ' plan-featured' : ''}`} key={plan.id || plan._id}>
      {index === 1 && <div className="plan-ribbon"><Sparkles size={13} /> POPULAR OPTION</div>}
      <div className="plan-name">{plan.name.toUpperCase()}</div>
      <div className="plan-duration">{plan.durationInMonths} month{plan.durationInMonths === 1 ? '' : 's'} membership</div>
      <div className="plan-price">₹{(plan.pricePaise / 100).toLocaleString('en-IN')}<span> total</span></div>
      <p className="plan-note">INR · billed for {plan.durationInMonths} month{plan.durationInMonths === 1 ? '' : 's'}</p>
      <div className="plan-divider" />
      <ul>{(plan.benefits || []).slice(0, compact ? 3 : 8).map((benefit) => <li key={benefit}><Check size={15} />{benefit}</li>)}</ul>
      <Link className={`button ${index === 1 ? 'button-orange' : 'button-outline'} plan-cta`} to="/membership">View membership <ArrowRight size={16} /></Link>
    </article>)}
  </div>
}

export function HomePage() {
  return <FitZoneLanding />
}

export function AboutPage() {
  return <main className="page-width interior-page"><div className="section-kicker">FITZONE / OUR APPROACH</div><h1>TRAIN FOR<br /><span>YOUR LIFE.</span></h1><p className="interior-lede">FitZone is a place to build strength, find a rhythm, and make fitness part of your everyday life — whatever your starting point.</p><div className="about-grid"><article><div className="section-kicker">01 / WELCOME IN</div><h2>NO PERFECT START REQUIRED.</h2><p>Fitness can feel intimidating when it is treated as all-or-nothing. We believe in practical progress, clear coaching, and an environment where beginners and experienced members can work side by side.</p></article><article><div className="section-kicker">02 / HOW WE WORK</div><h2>EFFORT, WITH A PLAN.</h2><p>Our training approach pairs sound fundamentals with room to explore. Learn good movement habits, build consistency, and make adjustments as your needs change.</p></article></div><div className="about-photo image-coaching" role="img" aria-label="Coach supporting a member through a training session" /><div className="about-pillars"><article><span>01 / MISSION</span><h2>MAKE STRENGTH ACCESSIBLE.</h2><p>Remove the guesswork from getting started with practical guidance and a welcoming place to train.</p></article><article><span>02 / VISION</span><h2>PROGRESS THAT LASTS.</h2><p>Help every member build confidence, consistency, and a healthier relationship with movement.</p></article><article><span>03 / PROMISE</span><h2>PEOPLE BEFORE PR.</h2><p>Coach the person, not just the numbers. There is room to grow at every starting point.</p></article></div><div className="quote-credit">FITZONE / TRAIN WITH PURPOSE</div></main>
}

export function ServicesPage() {
  return <main className="page-width interior-page"><div className="section-kicker">FITZONE / PROGRAMS</div><h1>FIND YOUR<br /><span>WAY TO MOVE.</span></h1><p className="interior-lede">Different goals call for different training. Explore the ways to build strength, stamina, and confidence at your pace.</p><div className="program-grid">{programs.map(({ number, title, text, icon: Icon }) => <article className="program-card" key={title}><div className="program-card-top"><span>{number} / PROGRAM</span><Icon size={22} aria-hidden="true" /></div><h2>{title}</h2><p>{text}</p></article>)}</div><div className="info-callout"><ShieldCheck size={20} /><p>Training is not medical care. If you are returning after an injury, talk with your healthcare professional before changing your activity.</p></div><Link to="/contact" className="button button-orange button-large">Ask about programs <ArrowRight size={18} /></Link></main>
}

export function TrainersPage() {
  const coaches = [
    { number: '01', title: 'Strength & resistance', focus: 'Progressive lifting, movement foundations, and technique practice.' },
    { number: '02', title: 'Conditioning & cardio', focus: 'Pacing, endurance, interval training, and sustainable effort.' },
    { number: '03', title: 'Personal coaching', focus: 'Goal setting and one-to-one session planning.' },
  ]
  return <main className="page-width interior-page"><div className="section-kicker">FITZONE / COACHING</div><h1>GOOD COACHING.<br /><span>REAL PROGRESS.</span></h1><p className="interior-lede">Our coaches help make training clearer, safer, and more consistent. Current staff biographies and certifications can be added once supplied by the FitZone team.</p><div className="program-grid">{coaches.map((coach) => <article className="program-card coach-card" key={coach.number}><div className="section-kicker">{coach.number} / SPECIALIZATION</div><div className="coach-avatar" aria-hidden="true">FZ</div><h2>{coach.title}</h2><p>{coach.focus}</p></article>)}</div><Link className="button button-orange" to="/contact">Ask about coaching <ArrowRight size={17} /></Link></main>
}

export function VideosPage() {
  const videos = [
    ['Strength basics', 'Learn the movement patterns that help build a strong foundation.'],
    ['Warm-up & mobility', 'A practical preparation routine before your training session.'],
    ['Cardio pacing', 'Simple ways to choose an effort level that works for you.'],
  ]
  return <main className="page-width interior-page"><div className="section-kicker">FITZONE / TRAINING LIBRARY</div><h1>LEARN. MOVE.<br /><span>REPEAT.</span></h1><p className="interior-lede">Explore video lessons and coaching topics. FitZone’s own video links can be added when the club channel is supplied.</p><div className="video-grid">{videos.map(([title, description]) => <article className="video-card" key={title}><div className="video-frame image-strength" aria-hidden="true"><span className="video-play">PLAY</span></div><h2>{title}</h2><p>{description}</p><a className="arrow-link" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`beginner ${title} fitness coaching`)}`} target="_blank" rel="noreferrer">Browse learning videos <ArrowUpRight size={16} /></a></article>)}</div></main>
}

export function GalleryPage() {
  const images = [
    ['Strength floor', 'image-strength'], ['Conditioning space', 'image-conditioning'], ['Personal coaching', 'image-coaching'],
  ]
  return <main className="page-width interior-page"><div className="section-kicker">FITZONE / THE CLUB</div><h1>SPACE TO<br /><span>SHOW UP.</span></h1><p className="interior-lede">A look at the training environments behind the FitZone approach.</p><div className="gallery-grid">{images.map(([label, style]) => <figure className="gallery-card" key={label}><div className={`gallery-image ${style}`} role="img" aria-label={label} /><figcaption>{label}</figcaption></figure>)}</div><p className="quiet-note">Club-specific photos can replace these licensed training images when provided.</p></main>
}

async function loadRazorpay() {
  if (window.Razorpay) return true
  return new Promise((resolve) => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export function CheckoutButton({ plan, label = 'Choose this plan', outline = false }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function startCheckout() {
    if (!user) { navigate('/login', { state: { from: '/membership' } }); return }
    setBusy(true)
    setMessage('')
    let orderId
    try {
      const result = await api.post('/payments/create-order', { planId: plan.id || plan._id })
      orderId = result.data.orderId
      const loaded = await loadRazorpay()
      if (!loaded || !window.Razorpay) throw new Error('Secure checkout could not load. Please try again.')
      const checkout = new window.Razorpay({
        key: result.data.keyId,
        amount: result.data.amount,
        currency: result.data.currency,
        name: 'FITZONE',
        description: `${result.data.planName} membership`,
        order_id: result.data.orderId,
        theme: { color: '#c7f443' },
        handler: async (payload) => {
          try {
            await api.post('/payments/verify', payload)
            navigate('/dashboard?membership=active')
          } catch (error) { setMessage(apiError(error, 'Payment could not be verified. Contact FitZone before trying again.')) }
          finally { setBusy(false) }
        },
        modal: { ondismiss: async () => { if (orderId) await api.post('/payments/cancel', { orderId, status: 'cancelled' }).catch(() => {}); setBusy(false) } },
      })
      checkout.on('payment.failed', async () => {
        await api.post('/payments/cancel', { orderId, status: 'failed' }).catch(() => {})
        setMessage('Payment was not completed. No membership was activated.')
        setBusy(false)
      })
      checkout.open()
    } catch (error) {
      setMessage(apiError(error, 'Checkout could not be started.'))
      setBusy(false)
    }
  }

  return <div className="checkout-action"><button type="button" className={`button ${outline ? 'button-outline' : 'button-orange'} plan-cta`} disabled={busy} onClick={startCheckout}>{busy ? 'Preparing secure checkout…' : label} <ArrowRight size={16} /></button>{message && <p role="alert" className="form-error">{message}</p>}</div>
}

function PlanComparison({ plans }) {
  const features = [...new Set(plans.flatMap((plan) => plan.benefits || []))]
  if (!plans.length || !features.length) return null
  return <section className="feature-comparison" aria-labelledby="comparison-title"><div className="section-kicker">MEMBERSHIP / FEATURES</div><h2 id="comparison-title">YOUR PLAN, AT A GLANCE.</h2><div className="table-wrap comparison-wrap"><table><caption className="sr-only">Features included with each available FitZone membership plan</caption><thead><tr><th scope="col">Included feature</th>{plans.map((plan) => <th scope="col" key={plan.id || plan._id}>{plan.name}</th>)}</tr></thead><tbody>{features.map((feature) => <tr key={feature}><th scope="row">{feature}</th>{plans.map((plan) => <td key={plan.id || plan._id}>{(plan.benefits || []).includes(feature) ? <Check size={16} aria-label="Included" /> : <span aria-label="Not included">—</span>}</td>)}</tr>)}</tbody></table></div></section>
}

export function MembershipPage() {
  const { data, isLoading, error } = useSWR('/memberships/plans', fetcher)
  const plans = data?.plans || []
  return <main className="page-width interior-page membership-page"><div className="section-kicker">FITZONE / MEMBERSHIPS</div><h1>INVEST IN<br /><span>YOUR NEXT REP.</span></h1><p className="interior-lede">Memberships are configured by the FitZone team. Prices are shown in INR and confirmed by the server before checkout.</p>
    {isLoading ? <p role="status">Loading available plans…</p> : error ? <div className="plans-unavailable">Membership plans could not be loaded right now.</div> : !plans.length ? <div className="plans-unavailable"><p>No active plans are published yet.</p><Link to="/contact" className="arrow-link">Ask about joining <ArrowUpRight size={16} /></Link></div> : <div className="plans-grid">{plans.map((plan, index) => <article className={`plan-card${index === 1 ? ' plan-featured' : ''}`} key={plan.id || plan._id}>{index === 1 && <div className="plan-ribbon"><Sparkles size={13} /> POPULAR OPTION</div>}<div className="plan-name">{plan.name.toUpperCase()}</div><div className="plan-duration">{plan.durationInMonths} month{plan.durationInMonths === 1 ? '' : 's'} membership</div><div className="plan-price">₹{(plan.pricePaise / 100).toLocaleString('en-IN')}<span> total</span></div><p className="plan-note">INR · billed for {plan.durationInMonths} month{plan.durationInMonths === 1 ? '' : 's'}</p><p className="plan-description">{plan.description}</p><div className="plan-divider" /><ul>{(plan.benefits || []).map((benefit) => <li key={benefit}><Check size={15} />{benefit}</li>)}</ul><CheckoutButton plan={plan} /></article>)}</div>}
    <PlanComparison plans={plans} />
    {!data?.checkoutAvailable && <p className="plans-note"><ShieldCheck size={15} /> Online checkout is available after the FitZone team configures Razorpay Test Mode credentials.</p>}
    <p className="plans-note"><Clock3 size={15} /> Membership activates only after server-side Razorpay verification. Cancelled or unverified payments do not create an active membership.</p>
    <section className="faq-section" aria-labelledby="membership-faq-title"><div className="section-kicker">MEMBERSHIP / QUICK ANSWERS</div><h2 id="membership-faq-title" className="faq-title">GOOD TO KNOW.</h2><div className="faq-list"><details><summary>How are plan prices shown?</summary><p>Prices and benefits come directly from the active plans configured by FitZone and are displayed in INR.</p></details><details><summary>When does my membership activate?</summary><p>Only after the payment is verified by FitZone’s server. Cancelled or unverified payments do not create an active membership.</p></details><details><summary>How do I check in?</summary><p>Once your membership is active, open your member pass from the dashboard and show its QR code at FitZone check-in.</p></details><details><summary>What if online checkout does not complete?</summary><p>Your membership will not be activated unless the payment is verified. If the issue continues, contact the FitZone team before trying again.</p></details></div></section>
  </main>
}

export function ContactPage() {
  const [status, setStatus] = useState({ busy: false, message: '', error: false })
  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = Object.fromEntries(new FormData(form))
    setStatus({ busy: true, message: '', error: false })
    try {
      const response = await api.post('/contact', fields)
      setStatus({ busy: false, message: response.data.message, error: false })
      form.reset()
    } catch (error) { setStatus({ busy: false, message: apiError(error), error: true }) }
  }
  return <main className="page-width interior-page contact-page"><div className="section-kicker">FITZONE / GET IN TOUCH</div><h1>LET’S START<br /><span>A CONVERSATION.</span></h1><p className="interior-lede">Tell us what you are looking for. A FitZone team member can follow up using the contact information you provide.</p><div className="contact-layout"><form className="form-card contact-form" onSubmit={submit}>
    <label>Name<input name="name" autoComplete="name" minLength="2" maxLength="80" required /></label>
    <label>Email<input type="email" name="email" autoComplete="email" maxLength="254" required /></label>
    <label>Phone<input type="tel" name="phone" autoComplete="tel" maxLength="24" required /></label>
    <label>What can we help with?<select name="category" defaultValue="membership" required><option value="membership">Membership</option><option value="training">Training and coaching</option><option value="general">General question</option><option value="support">Member support</option></select></label>
    <label>Message<textarea name="message" minLength="10" maxLength="2000" rows="5" required /></label>
    <div className="honeypot" aria-hidden="true"><label>Website<input name="website" tabIndex="-1" autoComplete="off" /></label></div>
    <button className="button button-orange button-large" type="submit" disabled={status.busy}>{status.busy ? 'Sending…' : 'Send inquiry'} <ArrowRight size={17} /></button>
    {status.message && <p role={status.error ? 'alert' : 'status'} className={status.error ? 'form-error' : 'form-success'}>{status.message}</p>}
  </form><aside className="contact-details"><div className="section-kicker">FITZONE / CLUB DETAILS</div><h2>COME AS YOU ARE.</h2><p>Official club contact details and operating hours will appear here once configured by the FitZone team.</p>{import.meta.env.VITE_FITZONE_PHONE && <p><strong>Phone</strong><br /><a href={`tel:${import.meta.env.VITE_FITZONE_PHONE}`}>{import.meta.env.VITE_FITZONE_PHONE}</a></p>}{import.meta.env.VITE_FITZONE_EMAIL && <p><strong>Email</strong><br /><a href={`mailto:${import.meta.env.VITE_FITZONE_EMAIL}`}>{import.meta.env.VITE_FITZONE_EMAIL}</a></p>}{import.meta.env.VITE_FITZONE_ADDRESS && <p><strong>Address</strong><br />{import.meta.env.VITE_FITZONE_ADDRESS}</p>}{import.meta.env.VITE_FITZONE_HOURS && <p><strong>Hours</strong><br />{import.meta.env.VITE_FITZONE_HOURS}</p>}{import.meta.env.VITE_FITZONE_MAP_URL && <a className="arrow-link" href={import.meta.env.VITE_FITZONE_MAP_URL} target="_blank" rel="noreferrer">Open FitZone map <ArrowUpRight size={16} /></a>}</aside></div></main>
}
