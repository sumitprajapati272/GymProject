import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, CirclePlay, Clock3, Dumbbell, HeartPulse, MapPin, Phone, ShieldCheck, Sparkles, Star, Users, Waves, X } from 'lucide-react'
import { CheckoutButton } from './PublicPages.jsx'
import { api, apiError } from '../lib/api.js'
import { BUSINESS } from '../lib/business.js'
import { formatPlanPrice, scrollToSection, useSelectedPlan, usePlans } from '../lib/plans.js'

const programs = [
  ['Strength training', 'Progressive resistance, free weights, and thoughtful coaching.', Dumbbell],
  ['Weight training', 'Build practical confidence with a plan shaped around your level.', Dumbbell],
  ['Functional training', 'Move with control through strength, mobility, and conditioning.', Waves],
  ['Cardio training', 'Find a sustainable pace with endurance and low-impact options.', HeartPulse],
  ['Personal training', 'One-to-one guidance shaped around your goals and experience.', Users],
  ['HIIT', 'Coach-led intervals that scale to your current level.', HeartPulse],
  ["Women's training", 'A welcoming strength and conditioning environment.', Users],
  ['Fitness & conditioning', 'Build consistency, stamina, and a stronger foundation.', Sparkles],
]

const galleryItems = [
  { title: 'Strength floor', category: 'Training', image: 'image-strength' },
  { title: 'Conditioning space', category: 'Spaces', image: 'image-conditioning' },
  { title: 'Personal coaching', category: 'Coaching', image: 'image-coaching' },
]

const aboutServices = ['Weight Training', 'Yoga', 'Functional Training', 'Personal Coaching', 'Women’s Specialized Training', 'Injury Recovery']
const aboutStats = [['500+', 'Active Members'], ['10+', 'Expert Trainers'], ['5+', 'Years of Experience'], ['15+', 'Programs Offered']]

const faqs = [
  { category: 'Membership', question: 'Which membership plans are available?', answer: 'FitZone offers Basic, Pro, and Elite monthly memberships. Choose a plan in the Membership section and we will take you straight to the inquiry form with that plan selected.' },
  { category: 'Payments', question: 'When is my membership activated?', answer: 'Membership activation follows server-side verification of a successful Razorpay payment. An unverified or cancelled checkout does not activate a plan.' },
  { category: 'Facilities', question: 'Where can I find the club address and hours?', answer: 'FitZone is at Harbansh Nagar, Opp. Rapid Metro Pillar - 540, Meerut Road, Ghaziabad - 201001. We are open Monday to Saturday 5:00 AM – 10:00 PM and Sunday 7:00 AM – 12:00 PM.' },
  { category: 'Training', question: 'Can I start if I am new to training?', answer: 'Yes. Let the team know your experience and goals so they can help you choose an appropriate starting point. If you have a medical concern, check with a qualified clinician.' },
  { category: 'Registration', question: 'How do I create a member account?', answer: 'Choose Join FitZone to register. Your account lets you review membership options and access member features.' },
  { category: 'Support', question: 'How can I get help with an account or payment?', answer: 'Send a message through the contact form with the email associated with your account. Do not include passwords, card details, or other sensitive payment credentials.' },
]

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : false)
  useEffect(() => {
    if (!window.matchMedia) return undefined
    const media = window.matchMedia(query)
    const onChange = (event) => setMatches(event.matches)
    setMatches(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [query])
  return matches
}

// Muted, looping background clip. The poster is the fallback while loading, when autoplay is blocked, or with reduced motion.
// Playback pauses when the hero scrolls out of view or the tab is hidden to save battery and bandwidth.
function HeroVideo({ side, src, poster, play }) {
  const ref = useRef(null)
  useEffect(() => {
    const video = ref.current
    if (!video || !play) return undefined
    video.muted = true
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting && !document.hidden) video.play().catch(() => {}); else video.pause() }, { threshold: 0.1 })
    const onVisibility = () => { if (document.hidden) video.pause(); else if (video.getBoundingClientRect().bottom > 0) video.play().catch(() => {}) }
    observer.observe(video)
    document.addEventListener('visibilitychange', onVisibility)
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', onVisibility) }
  }, [play])
  return <div className={`hero-video hero-video-${side}`} style={{ backgroundImage: `url(${poster})` }} aria-hidden="true">
    <video ref={ref} muted loop playsInline autoPlay={play} preload={play ? 'auto' : 'none'} poster={poster} tabIndex={-1} disablePictureInPicture><source src={src} type="video/mp4" /></video>
  </div>
}

function HeroVideos() {
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const singleVideo = useMediaQuery('(max-width: 700px)')
  return <div className="hero-videos">
    <HeroVideo side="left" src="/videos/hero-left.mp4" poster="/videos/hero-left-poster.jpg" play={!reduceMotion} />
    {!singleVideo && <HeroVideo side="right" src="/videos/hero-right.mp4" poster="/videos/hero-right-poster.jpg" play={!reduceMotion} />}
  </div>
}

function SectionHeading({ kicker, title, copy }) {
  return <div className="section-heading"><div className="section-kicker">{kicker}</div><h2>{title}</h2>{copy && <p>{copy}</p>}</div>
}

function PlanCard({ plan, selected, onSelect }) {
  const featured = Boolean(plan.badge)
  return <article className={`plan-card${featured ? ' plan-featured' : ''}${selected ? ' plan-selected' : ''}`}>
    {featured && <div className="plan-ribbon"><Sparkles size={13} /> {plan.badge}</div>}
    <div className="plan-name">{plan.name.toUpperCase()}</div>
    <div className="plan-duration">{plan.description}</div>
    <div className="plan-price">₹{(plan.pricePaise / 100).toLocaleString('en-IN')}<span>{plan.durationInMonths === 1 ? '/month' : ` / ${plan.durationInMonths} months`}</span></div>
    <p className="plan-note">INR · billed {plan.durationInMonths === 1 ? 'monthly' : `every ${plan.durationInMonths} months`}</p>
    <div className="plan-divider" />
    <ul>
      {(plan.benefits || []).map((benefit) => <li key={benefit}><Check size={15} />{benefit}</li>)}
      {(plan.excludedBenefits || []).map((benefit) => <li className="plan-excluded" key={benefit}><X size={15} />{benefit}</li>)}
    </ul>
    <button type="button" className={`button ${featured ? 'button-orange' : 'button-outline'} plan-cta`} aria-label={`${featured ? 'Get started with' : 'Choose'} the ${plan.name} plan`} onClick={() => onSelect(plan.name)}>{featured ? 'Get Started' : 'Choose Plan'} <ArrowRight size={16} /></button>
  </article>
}

function HomePlans({ plans, isLoading, selectedName, onSelect }) {
  if (isLoading) return <div className="plans-unavailable" role="status">Loading current FitZone plans…</div>
  return <div className="plans-grid">{plans.map((plan) => <PlanCard key={plan.id || plan._id || plan.name} plan={plan} selected={plan.name === selectedName} onSelect={onSelect} />)}</div>
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const initialForm = { email: '', name: '', phone: '', rating: '', message: '', website: '' }

function validateContact(values) {
  const errors = {}
  if (values.name.trim().length < 2) errors.name = 'Please enter your full name.'
  if (!emailPattern.test(values.email.trim())) errors.email = 'Please enter a valid email address.'
  const digits = values.phone.replace(/\D/g, '')
  if (!values.phone.trim()) errors.phone = 'Phone number is required.'
  else if (!/^\+?[0-9][0-9\s-]{8,18}$/.test(values.phone.trim()) || digits.length < 10 || digits.length > 13) errors.phone = 'Enter a valid phone number (10–13 digits).'
  const message = values.message.trim()
  if (message && message.length < 10) errors.message = 'Please write at least 10 characters, or leave this blank.'
  return errors
}

function ContactForm({ plans, selectedName, onSelect }) {
  const [values, setValues] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState({ busy: false, message: '', error: false })
  const formRef = useRef(null)
  const selectedPlan = plans.find((plan) => plan.name === selectedName)
  const checkoutId = selectedPlan?.id || selectedPlan?._id

  function update(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
  }

  async function submit(event) {
    event.preventDefault()
    const found = validateContact(values)
    setErrors(found)
    if (Object.keys(found).length) {
      setStatus({ busy: false, message: 'Please fix the highlighted fields and try again.', error: true })
      formRef.current?.querySelector(`[name="${Object.keys(found)[0]}"]`)?.focus()
      return
    }
    setStatus({ busy: true, message: '', error: false })
    try {
      const payload = { name: values.name.trim(), email: values.email.trim(), phone: values.phone.trim(), message: values.message.trim(), category: selectedName ? 'membership' : 'general', membershipPlan: selectedName, website: values.website }
      if (values.rating) payload.rating = Number(values.rating)
      const response = await api.post('/contact', payload)
      setStatus({ busy: false, message: response.data.message || 'Thanks. Your inquiry has been sent to the FitZone team.', error: false })
      setValues(initialForm)
    } catch (error) {
      setStatus({ busy: false, message: apiError(error, 'Your message could not be sent. Please try again.'), error: true })
    }
  }

  const field = (name) => ({ name, value: values[name], onChange: update, 'aria-invalid': errors[name] ? 'true' : undefined, 'aria-describedby': errors[name] ? `${name}-error` : undefined })
  const fieldError = (name) => errors[name] && <span className="field-error" id={`${name}-error`} role="alert">{errors[name]}</span>

  return <form ref={formRef} className="form-card contact-form" onSubmit={submit} noValidate aria-labelledby="contact-form-title">
    <h3 id="contact-form-title" className="contact-form-title">Have an inquiry? Fill the form and we’ll get back to you.</h3>
    {selectedPlan && <div className="selected-plan-banner" role="status" aria-live="polite">
      <div><span className="section-kicker">SELECTED PLAN</span><p>You selected the <strong>{selectedPlan.name.toUpperCase()} Membership</strong> — {formatPlanPrice(selectedPlan)}.</p></div>
      <div className="selected-plan-actions">
        {checkoutId && <CheckoutButton plan={selectedPlan} label="Pay online now" outline />}
        <button type="button" className="table-action" onClick={() => onSelect('')}>Clear</button>
      </div>
    </div>}
    <label>Email Address <span className="required-mark" aria-hidden="true">*</span><input type="email" autoComplete="email" maxLength="254" placeholder="you@example.com" required {...field('email')} />{fieldError('email')}</label>
    <label>Full Name <span className="required-mark" aria-hidden="true">*</span><input autoComplete="name" maxLength="80" placeholder="Your full name" required {...field('name')} />{fieldError('name')}</label>
    <label>Phone Number <span className="required-mark" aria-hidden="true">*</span><input type="tel" autoComplete="tel" maxLength="24" placeholder="+91 98765 43210" required {...field('phone')} />{fieldError('phone')}</label>
    <label>Membership Plan <span className="quiet-note">(optional)</span><select name="membershipPlan" value={selectedName} onChange={(event) => onSelect(event.target.value)}><option value="">No plan selected</option>{plans.map((plan) => <option key={plan.name} value={plan.name}>{plan.name} — {formatPlanPrice(plan)}</option>)}</select></label>
    <fieldset className="rating-field"><legend>Overall Experience <span className="quiet-note">(optional, 1 = poor, 5 = excellent)</span></legend>
      <div className="rating-options" role="radiogroup" aria-label="Overall experience rating from 1 to 5">{[1, 2, 3, 4, 5].map((number) => <label key={number} className={Number(values.rating) >= number ? 'is-on' : ''}><input type="radio" name="rating" value={String(number)} checked={values.rating === String(number)} onChange={update} /><Star size={18} aria-hidden="true" /><span>{number}</span></label>)}</div>
    </fieldset>
    <label>Message / Inquiry <span className="quiet-note">(optional)</span><textarea maxLength="2000" rows="4" placeholder="Tell us about your goals or questions" {...field('message')} />{fieldError('message')}</label>
    <div className="honeypot" aria-hidden="true"><label>Website<input name="website" value={values.website} onChange={update} tabIndex="-1" autoComplete="off" /></label></div>
    <button className="button button-orange button-large" type="submit" disabled={status.busy}>{status.busy ? 'Sending…' : 'Submit inquiry'} <ArrowRight size={17} /></button>
    {status.message && <p role={status.error ? 'alert' : 'status'} className={status.error ? 'form-error' : 'form-success'}>{status.message}</p>}
  </form>
}

export function FitZoneLanding() {
  const [galleryCategory, setGalleryCategory] = useState('All')
  const [lightbox, setLightbox] = useState(null)
  const [faqCategory, setFaqCategory] = useState('All')
  const [video, setVideo] = useState(null)
  const visibleGallery = useMemo(() => galleryCategory === 'All' ? galleryItems : galleryItems.filter((item) => item.category === galleryCategory), [galleryCategory])
  const visibleFaqs = useMemo(() => faqCategory === 'All' ? faqs : faqs.filter((item) => item.category === faqCategory), [faqCategory])
  const { plans, isLoading: plansLoading } = usePlans()
  const [selectedName, selectPlan] = useSelectedPlan()
  const whatsapp = import.meta.env.VITE_FITZONE_WHATSAPP
  // Remember the chosen plan, then smoothly take the visitor to the Contact section (no page reload, no external redirect).
  function choosePlan(name) { selectPlan(name); scrollToSection('contact') }
  const categories = ['All', 'Training', 'Spaces', 'Coaching']
  const faqCategories = ['All', 'Membership', 'Payments', 'Facilities', 'Training', 'Registration', 'Support']
  const videoCards = [
    ['Strength foundations', 'Practical guidance for getting comfortable with the basics.', 'beginner strength training form'],
    ['Warm-up & mobility', 'A thoughtful warm-up before your next training session.', 'fitness warm up mobility'],
    ['Cardio pacing', 'Simple ways to find a sustainable effort level.', 'cardio pacing beginner workout'],
  ]
  return <main className="fitzone-home">
    <section className="hero hero-cinema" id="home" aria-labelledby="hero-title">
      <HeroVideos />
      <div className="hero-shade" />
      <div className="hero-content hero-center page-width">
        <div className="eyebrow hero-fade" style={{ '--d': '.05s' }}><span className="eyebrow-line" /> GHAZIABAD’S FITNESS DESTINATION <span className="eyebrow-line" /></div>
        <h1 id="hero-title">
          <b className="hero-line"><b className="hero-line-inner" style={{ '--i': 0 }}>TRAIN <em>HARD.</em></b></b>
          <b className="hero-line"><b className="hero-line-inner" style={{ '--i': 1 }}>BUILD STRONG.</b></b>
          <b className="hero-line"><b className="hero-line-inner" style={{ '--i': 2 }}>STAY <em>UNSTOPPABLE.</em></b></b>
        </h1>
        <p className="hero-copy hero-fade" style={{ '--d': '.75s' }}>Transform your fitness journey with expert coaching, modern equipment, and a community that pushes you beyond your limits. Your strongest version starts here.</p>
        <div className="hero-actions hero-fade" style={{ '--d': '.9s' }}><Link className="button button-orange button-large hero-cta" to="/register">JOIN FITZONE <ArrowRight size={18} /></Link><a className="button button-outline button-large hero-cta" href="#programs">EXPLORE PROGRAMS <ArrowDown size={16} /></a></div>
        <div className="hero-trust hero-fade" style={{ '--d': '1.05s' }} aria-label="FitZone at a glance"><span><strong>{aboutStats[0][0]}</strong> {aboutStats[0][1].toUpperCase()}</span><i aria-hidden="true" /><span><strong>{aboutStats[1][0]}</strong> {aboutStats[1][1].toUpperCase()}</span></div>
      </div>
      <a className="hero-scroll" href="#about" aria-label="Scroll to discover"><span /> SCROLL TO DISCOVER</a>
    </section>
    <section className="ticker" aria-label="Training philosophy"><div className="ticker-inner"><span>SHOW UP</span><i aria-hidden="true">✳</i><span>PUT IN THE WORK</span><i aria-hidden="true">✳</i><span>MOVE WITH PURPOSE</span><i aria-hidden="true">✳</i><span>SHOW UP</span></div></section>

    <section className="intro-section section-pad page-width" id="about"><div className="section-kicker">01 / THE FITZONE DIFFERENCE</div><div className="intro-grid"><h2>MORE THAN<br />A PLACE TO <span>TRAIN.</span></h2><div className="intro-text"><p>FitZone is a fitness destination in Ghaziabad, located on Meerut Road and serving people from RDC, Raj Nagar, Ghukna, and Harbansh Nagar. We focus on accessible fitness, professional coaching, modern equipment, and a welcoming environment.</p><ul className="about-services" aria-label="Fitness services">{aboutServices.map((service) => <li key={service}>{service}</li>)}</ul><a className="arrow-link" href="#programs">Explore how we train <ArrowUpRight size={17} /></a></div></div>
      <div className="stats-row verified-stats" id="stats" aria-label="FitZone at a glance">{aboutStats.map(([value, label]) => <div key={label}><strong>{value}</strong><p>{label.toUpperCase()}</p></div>)}</div>
      <div className="mission-grid"><article><span>OUR MISSION</span><h3>Make strength feel within reach.</h3><p>Provide clear guidance and a welcoming environment where everyone can build a lasting fitness habit.</p></article><article><span>OUR VISION</span><h3>Progress that fits real life.</h3><p>Help people build confidence, consistency, and a healthier relationship with movement.</p></article></div>
    </section>

    <section className="training-section section-pad" id="programs"><div className="page-width"><SectionHeading kicker="02 / FIND YOUR EDGE" title={<>ROOM TO <span>MOVE.</span></>} copy="Eight ways to build strength, find focus, and keep showing up." /><div className="program-grid home-program-grid">{programs.map(([title, text, Icon], index) => <article className="program-card reveal-card" key={title}><div className="program-card-top"><span>{String(index + 1).padStart(2, '0')} / PROGRAM</span><Icon size={22} aria-hidden="true" /></div><h3>{title}</h3><p>{text}</p><a className="program-arrow" href="#contact" aria-label={`Ask about ${title}`}><ArrowUpRight size={18} /></a></article>)}</div></div></section>

    <section className="videos-section section-pad page-width" id="videos"><SectionHeading kicker="03 / TRAINING IN MOTION" title={<>LEARN. MOVE. <span>REPEAT.</span></>} copy="Short, practical learning topics to support your next session. FitZone video links can be added when the club channel is configured." /><div className="video-grid">{videoCards.map(([title, description, query]) => <article className="video-card reveal-card" key={title}><button className="video-frame" type="button" onClick={() => setVideo({ title, query })} aria-label={`Open video resources for ${title}`}><span className="video-play"><CirclePlay size={36} /> PLAY</span></button><h3>{title}</h3><p>{description}</p><button className="arrow-link video-open" type="button" onClick={() => setVideo({ title, query })}>Explore video resources <ArrowUpRight size={16} /></button></article>)}</div></section>

    <section className="trainers-section section-pad" id="trainers"><div className="page-width"><SectionHeading kicker="04 / COACHING THAT CONNECTS" title={<>GOOD COACHING. <span>REAL SUPPORT.</span></>} copy="Meet the team behind your plan. Personal bios and credentials are only shown once verified by FitZone." /><div className="trainer-feature"><div className="trainer-photo" role="img" aria-label="Coach supporting an athlete during a training session" /><div className="trainer-copy"><div className="section-kicker">COACHING / PERSONAL & SMALL GROUP</div><h3>Training shaped around you.</h3><p>Work with a coach on fundamentals, progressions, and a pace that respects your experience. Ask the team about current availability and verified coach credentials.</p><a className="button button-outline" href="#contact">Enquire about coaching <ArrowRight size={16} /></a><p className="quiet-note">Individual staff profiles are not published until supplied and verified.</p></div></div></div></section>

    <section className="membership-section section-pad page-width" id="membership"><SectionHeading kicker="05 / YOUR NEXT CHAPTER" title={<>COMMIT TO <span>YOU.</span></>} copy="Pick the plan that fits your goals. Choose one and we’ll take you straight to the inquiry form." /><HomePlans plans={plans} isLoading={plansLoading} selectedName={selectedName} onSelect={choosePlan} /><p className="plans-note"><ShieldCheck size={15} /> Online payment uses FitZone’s secure Razorpay flow. Membership activation requires server verification.</p></section>

    <section className="gallery-section section-pad page-width" id="gallery"><SectionHeading kicker="06 / INSIDE FITZONE" title={<>SPACE TO <span>SHOW UP.</span></>} copy="A glimpse of the training experience. FitZone-specific photography can replace these illustrative images when provided." /><div className="gallery-filters" role="group" aria-label="Filter gallery images">{['All', 'Training', 'Spaces', 'Coaching'].map((category) => <button key={category} type="button" className={galleryCategory === category ? 'active' : ''} aria-pressed={galleryCategory === category} onClick={() => setGalleryCategory(category)}>{category}</button>)}</div><div className="gallery-grid home-gallery-grid">{visibleGallery.map((item) => <button type="button" className="gallery-card" key={item.title} onClick={() => setLightbox(item)} aria-label={`View ${item.title} photo`}><span className={`gallery-image ${item.image}`} role="img" aria-label={item.title} /><span className="gallery-caption">{item.title}<ArrowUpRight size={16} /></span></button>)}</div></section>

    <section className="transformations-section section-pad" id="transformations"><div className="page-width transformations-inner"><div className="section-kicker">07 / MEMBER JOURNEYS</div><h2>EVERY JOURNEY<br /><span>IS PERSONAL.</span></h2><p>Progress is individual. Member stories and transformation photos will only appear here with explicit permission and verified details.</p><div className="trust-note"><ShieldCheck size={20} /><span>No member results or health claims are presented without authorization and verification.</span></div></div></section>

    <section className="testimonials-section section-pad page-width" id="testimonials"><SectionHeading kicker="08 / MEMBER VOICES" title={<>GOOD WORK. <span>GOOD PEOPLE.</span></>} copy="We only publish reviews that are verified and shared with the member’s permission." /><div className="testimonial-empty"><Users size={28} /><h3>Member stories, with permission.</h3><p>Verified member testimonials have not been configured yet. We’d rather wait for real voices than invent a review.</p><a className="arrow-link" href="#contact">Share your experience with FitZone <ArrowUpRight size={16} /></a></div></section>

    <section className="faq-section section-pad page-width" id="faq"><SectionHeading kicker="09 / QUICK ANSWERS" title={<>GOOD TO <span>KNOW.</span></>} copy="Choose a topic or open a question for more detail." /><div className="faq-filters" role="group" aria-label="Filter frequently asked questions">{faqCategories.map((category) => <button key={category} type="button" className={faqCategory === category ? 'active' : ''} aria-pressed={faqCategory === category} onClick={() => setFaqCategory(category)}>{category}</button>)}</div><div className="faq-list">{visibleFaqs.map(({ category, question, answer }) => <details key={question}><summary>{question}<ChevronDown size={16} /></summary><p className="faq-category">{category}</p><p>{answer}</p></details>)}</div></section>

    <section className="contact-section section-pad" id="contact"><div className="page-width">
      <SectionHeading kicker="10 / GET IN TOUCH" title={<>GET IN <span>TOUCH</span> WITH US.</>} copy="Ready to start your fitness journey at FitZone? Visit us on Meerut Road near RDC, Raj Nagar & Ghukna, or reach out today." />
      <div className="contact-layout contact-layout-v2">
        <div className="contact-info-col">
          <article className="contact-info-card"><span className="contact-info-icon"><Phone size={20} aria-hidden="true" /></span><div><span className="section-kicker">CALL US</span>{BUSINESS.phones.map((item) => <a key={item.tel} href={`tel:${item.tel}`}>{item.label}</a>)}{whatsapp && <a href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">Message on WhatsApp</a>}</div></article>
          <article className="contact-info-card"><span className="contact-info-icon"><MapPin size={20} aria-hidden="true" /></span><div><span className="section-kicker">VISIT US</span><address>{BUSINESS.addressLines.map((line) => <span key={line}>{line}</span>)}</address><a href={BUSINESS.directionsUrl} target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={14} aria-hidden="true" /></a></div></article>
          <article className="contact-info-card"><span className="contact-info-icon"><Clock3 size={20} aria-hidden="true" /></span><div><span className="section-kicker">WORKING HOURS</span>{BUSINESS.hours.map(([days, time]) => <p key={days}><strong>{days}</strong><span>{time}</span></p>)}</div></article>
          <div className="contact-map"><iframe title="FitZone location on Google Maps" src={BUSINESS.mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen /><a className="contact-map-link" href={BUSINESS.mapUrl} target="_blank" rel="noreferrer">Open in Maps <ArrowUpRight size={13} aria-hidden="true" /></a><a className="button button-orange contact-map-directions" href={BUSINESS.directionsUrl} target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={15} aria-hidden="true" /></a></div>
        </div>
        <ContactForm plans={plans} selectedName={selectedName} onSelect={selectPlan} />
      </div>
    </div></section>

    <section className="location-section section-pad page-width" id="location"><div className="location-card"><div className="location-copy"><div className="section-kicker">11 / FIND FITZONE</div><h2>YOUR NEXT SESSION<br /><span>STARTS HERE.</span></h2><p><MapPin size={17} /> {BUSINESS.addressLines.join(' ')}</p>{BUSINESS.hours.map(([days, time]) => <p key={days}><Clock3 size={17} /> {days}: {time}</p>)}<p><Users size={17} /> <a href={`tel:${BUSINESS.phones[0].tel}`}>{BUSINESS.phones[0].label}</a></p><a className="button button-orange" href={BUSINESS.directionsUrl} target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={16} /></a></div><div className="location-visual" role="img" aria-label="Modern fitness training space"><span>FITZONE / YOUR TRAINING HOME</span></div></div></section>

    <section className="final-cta page-width"><div className="cta-box"><div><div className="section-kicker">THE FIRST REP IS YOURS</div><h2>YOUR MOVE.</h2><p>Come see what showing up can feel like.</p></div><Link className="button button-orange button-large" to="/register">Join FitZone <ArrowRight size={18} /></Link><div className="cta-watermark" aria-hidden="true">FZ</div></div></section>

    {lightbox && <div className="lightbox-backdrop" role="presentation" onClick={() => setLightbox(null)}><div className="lightbox-panel" role="dialog" aria-modal="true" aria-label={`${lightbox.title} image`} onClick={(event) => event.stopPropagation()}><button type="button" className="lightbox-close" onClick={() => setLightbox(null)} aria-label="Close image"><X size={20} /></button><div className={`lightbox-image ${lightbox.image}`} role="img" aria-label={lightbox.title} /><p>{lightbox.title}</p></div></div>}
    {video && <div className="lightbox-backdrop" role="presentation" onClick={() => setVideo(null)}><div className="video-resource-modal" role="dialog" aria-modal="true" aria-labelledby="video-resource-title" onClick={(event) => event.stopPropagation()}><button type="button" className="lightbox-close" onClick={() => setVideo(null)} aria-label="Close video resources"><X size={20} /></button><div className="section-kicker">FITZONE / LEARNING RESOURCES</div><h2 id="video-resource-title">{video.title}</h2><p>FitZone’s own video library is not configured yet. Browse public learning resources while the team prepares verified club videos.</p><a className="button button-orange" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(video.query)}`} target="_blank" rel="noreferrer">Browse video resources <ArrowUpRight size={16} /></a></div></div>}
  </main>
}
