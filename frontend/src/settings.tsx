import { ArrowUpRight, BriefcaseBusiness, Camera, Check, ChevronDown, Clock, Globe, KeyRound, Mail, MapPin, Phone, Scale, Shield, Upload, UserRound } from 'lucide-react'
import { LayoutGroup, motion, useReducedMotion } from 'motion/react'
import type { LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { profilePhotoUrl, request } from './api'
import type { Account, PortalRole } from './api'
import { useCitizenSession } from './citizen-session'
import { ProfileCompleteness, SettingsAvatar, SettingsCard, SettingsToggle } from './components/settings-ui/presentation'
import { useResource } from './resources'
import { useSession } from './session'
import { PageHeading, ResourceState } from './ui'
import { VerificationStatus } from './portal'
import { ActionFeedback, useAction } from './workbench/common'
import './components/settings-ui/styles.css'
import './components/settings-ui/advocate.css'

type Profile = {
  account: Account; phone: string; language: string; location: string; practice: string;
  experience: number | null; introduction: string; has_image: boolean;
  enrolment_number: string | null; bar_council: string | null;
}
type Session = { current: boolean; expires_at: string }
const path = '/account/'
const readProfile = (signal: AbortSignal) => request<Profile>(path + 'profile', 'GET', undefined, signal)
const readSessions = (signal: AbortSignal) => request<Session[]>(path + 'sessions', 'GET', undefined, signal)
const primary = 'button button-primary w-fit'
const small = 'button button-outline button-small'

function SettingsIcon({ icon: Icon }: { icon: LucideIcon }) {
  return <span className="settings-section-icon" aria-hidden="true"><Icon size={19} /></span>
}

function FieldDecor({ icon: Icon, children, select = false }: { icon: LucideIcon; children: ReactNode; select?: boolean }) {
  return <span className="settings-field-decoration"><Icon size={17} aria-hidden="true" />{children}
    {select && <ChevronDown className="advocate-field-chevron" size={16} aria-hidden="true" />}
  </span>
}

function SettingsChoice({ children, label }: { children: ReactNode; label: string }) {
  return <label className="advocate-settings-choice">{children}<span><Check size={14} aria-hidden="true" />{label}</span></label>
}

function ProfileForm({ value, role, onSaved }: { value: Profile; role: PortalRole; onSaved: (value: Profile) => void }) {
  const [name, setName] = useState(value.account.name)
  const [email, setEmail] = useState(value.account.email)
  const [enrolment, setEnrolment] = useState(value.enrolment_number ?? '')
  const [council, setCouncil] = useState(value.bar_council ?? '')
  const action = useAction()
  const professional = role === 'advocate'
  const sensitive = email.trim().toLowerCase() !== value.account.email ||
    (professional && (name.trim() !== value.account.name || enrolment.trim() !== value.enrolment_number || council.trim() !== value.bar_council))

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const fields = Object.fromEntries(data)
    if (professional) fields.experience = String(fields.experience ?? '')
    void action.run(async () => {
      const next = await request<Profile>(path + 'profile', 'PUT', {
        ...fields, ...(professional ? { experience: fields.experience === '' ? null : Number(fields.experience) } : {}),
      })
      onSaved(next)
    }, 'Profile changes saved.')
  }

  return <section className="panel detail-panel">
    {value.account.verification_reason && <p>{value.account.verification_reason}</p>}
    <ActionFeedback action={action} />
    <form className="form-stack" onSubmit={save}>
      <div className="form-columns">
        <label>Full name<FieldDecor icon={UserRound}><input name="name" autoComplete="name" value={name} onChange={e => setName(e.target.value)} required maxLength={100} /></FieldDecor></label>
        <label className={professional ? 'advocate-profile-email' : undefined}>Email address<FieldDecor icon={Mail}><input name="email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required maxLength={254} /></FieldDecor></label>
        <label>Phone number <span className="optional-label">Optional</span><FieldDecor icon={Phone}><input name="phone" type="tel" autoComplete="tel" defaultValue={value.phone} maxLength={35} /></FieldDecor></label>
        {professional ? <label>Preferred language<FieldDecor icon={Globe} select><select name="language" defaultValue={value.language}>
          <option value="auto">Use conversation language</option><option value="en">English</option><option value="hi">Hindi</option>
          <option value="mr">Marathi</option><option value="hinglish">Hinglish</option>
        </select></FieldDecor></label> : null}
        <label>{professional ? 'Professional address' : 'Location'}<FieldDecor icon={MapPin}><input name="location" autoComplete={professional ? 'street-address' : 'address-level2'}
          defaultValue={value.location} maxLength={300} /></FieldDecor></label>
        {professional && <>
          <label>Bar Council<FieldDecor icon={Scale}><input name="bar_council" value={council} onChange={e => setCouncil(e.target.value)} required minLength={2} maxLength={120} /></FieldDecor></label>
          <label>Enrolment number<FieldDecor icon={Shield}><input name="enrolment_number" value={enrolment} onChange={e => setEnrolment(e.target.value)} required minLength={3} maxLength={80} /></FieldDecor></label>
          <label>Years of experience<FieldDecor icon={Clock}><input name="experience" type="number" min={0} max={80} defaultValue={value.experience ?? ''} /></FieldDecor></label>
          <label className="col-span-full">Areas of practice<FieldDecor icon={BriefcaseBusiness}><input name="practice" defaultValue={value.practice} maxLength={250} /></FieldDecor></label>
          <label className="col-span-full">Professional introduction<textarea name="introduction" rows={3} defaultValue={value.introduction} maxLength={1500} /></label>
        </>}
      </div>
      {sensitive && <>
        <label>Current password<input name="current_password" type="password" autoComplete="current-password" required maxLength={128} /></label>
        <p className="muted">{professional ? 'Changes to your name, email or enrolment details return your profile to manual review. Shared cases are unavailable during review.' :
          'Changing your login email signs out other sessions.'}</p>
      </>}
      <button className={primary} disabled={action.busy}>Save profile changes</button>
    </form>
  </section>
}

function Photo({ value, citizen = false }: { value: Profile; citizen?: boolean }) {
  const { account, setAccount } = useSession()
  const [image, setImage] = useState(value.has_image)
  const [file, setFile] = useState<File>()
  const [revision, setRevision] = useState(0)
  const action = useAction()
  const savedUrl = image ? account?.profile_image_url || profilePhotoUrl(value.account.id) : undefined
  function updateSessionPhoto(imageUrl?: string) {
    setAccount(current => current?.id === value.account.id
      ? { ...current, has_image: Boolean(imageUrl), profile_image_url: imageUrl } : current)
  }
  const input = <input key={revision} id={citizen ? undefined : 'advocate-profile-image'} type="file" accept="image/jpeg,image/png"
    className={citizen ? undefined : 'sr-only'}
    aria-labelledby={citizen ? undefined : 'advocate-profile-image-title'}
    aria-describedby={citizen ? undefined : 'advocate-profile-image-hint'} onChange={event => setFile(event.target.files?.[0])} />
  return <section className="panel detail-panel">
    {citizen && <h2>Profile image</h2>}<ActionFeedback action={action} />
    <form className="form-stack" onSubmit={event => {
      event.preventDefault()
      if (file) void action.run(async () => {
        await request(path + 'photo', 'PUT', file)
        setImage(true); setFile(undefined); setRevision(previous => previous + 1)
        updateSessionPhoto(profilePhotoUrl(crypto.randomUUID()))
      }, 'Profile image saved.')
    }}>
      {citizen ? <label className="settings-photo-picker">
        <SettingsAvatar name={value.account.name} file={file} savedUrl={savedUrl} />
        <span className="settings-file"><Upload size={18} aria-hidden="true" />{input}</span>
        <span className="settings-photo-hint">Choose a JPG or PNG up to 2 MB</span>
      </label> : <div className="settings-photo-picker">
        <label htmlFor="advocate-profile-image" className="advocate-photo-trigger">
          <SettingsAvatar name={value.account.name} file={file} savedUrl={savedUrl} />
        </label>
        <span className="advocate-photo-caption" id="advocate-profile-image-title">Profile image</span>
        <label className="settings-file">{input}
          <span className="advocate-upload-button" aria-hidden="true"><Upload size={16} />Choose File</span>
          <span className="advocate-upload-name" aria-hidden="true" title={file?.name}>{file?.name ?? 'No file chosen'}</span>
        </label>
        <span className="settings-photo-hint" id="advocate-profile-image-hint">Choose a JPG or PNG up to 2 MB</span>
      </div>}
      <div className="phase-actions">
        <button className={small} disabled={!file || action.busy}>Save profile image</button>
        {image && <button type="button" className={small} disabled={action.busy} onClick={() => void action.run(async () => {
          await request(path + 'photo', 'DELETE'); setImage(false)
          updateSessionPhoto()
        }, 'Profile image removed.')}>Remove image</button>}
      </div>
    </form>
    {citizen ? <ProfileCompleteness percent={[value.account.name, value.account.email, value.phone, value.location].filter(field => field.trim()).length * 25} />
      : <ProfileCompleteness ring percent={[
        value.account.name, value.account.email, value.phone, value.language, value.location, value.practice,
        value.enrolment_number, value.bar_council, value.introduction, value.experience,
      ].filter(field => field !== null && String(field).trim() !== '').length * 10} />}
  </section>
}

function Security({ revision, citizen = false }: { revision: number; citizen?: boolean }) {
  const sessions = useResource(readSessions)
  const password = useAction()
  const revoke = useAction()
  const [confirmation, setConfirmation] = useState('')
  const [replacement, setReplacement] = useState('')
  function change(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    if (confirmation !== replacement) return
    void password.run(async () => {
      await request(path + 'password', 'PUT', { current_password: data.get('current_password'), new_password: replacement })
      form.reset(); setConfirmation(''); setReplacement(''); sessions.retry()
    }, 'Password changed. Other sessions were signed out.')
  }
  return <section className="panel detail-panel">
    <h2><SettingsIcon icon={KeyRound} />Account security</h2><ActionFeedback action={password} />
    <form className="form-stack" onSubmit={change}>
      <label>Current password<input name="current_password" type="password" autoComplete="current-password" required maxLength={128} /></label>
      <div className="form-columns">
        <label>New password<input type="password" autoComplete="new-password" minLength={12} maxLength={128} required
          value={replacement} onChange={event => setReplacement(event.target.value)} /></label>
        <label>Confirm new password<input type="password" autoComplete="new-password" minLength={12} maxLength={128} required
          value={confirmation} onChange={event => setConfirmation(event.target.value)} /></label>
      </div>
      {confirmation && replacement !== confirmation && <p role="status">The new passwords must match.</p>}
      <button className={primary} disabled={password.busy || confirmation !== replacement}>Change password</button>
    </form>
    <div className={citizen ? 'workspace-editor' : 'workspace-editor advocate-settings-sessions'} key={revision}><h3>Active sessions</h3><ActionFeedback action={revoke} />
      {!sessions.data ? <ResourceState label="active sessions" error={sessions.error} retry={sessions.retry} /> :
        <ul className="professional-list">{sessions.data.map((item, index) => <li key={item.expires_at + index}>
          {item.current ? 'This session' : 'Other session'} · Expires {new Date(item.expires_at).toLocaleString()}
        </li>)}</ul>}
      <button className={small} disabled={revoke.busy || !sessions.data?.some(item => !item.current)}
        onClick={() => void revoke.run(async () => {
          await request(path + 'sessions/others', 'DELETE'); sessions.setData(items => items?.filter(item => item.current))
        }, 'Other sessions signed out.')}>Sign out from other sessions</button>
    </div>
  </section>
}

function CitizenPreferences({ value, update }: { value: Profile; update: (value: Profile) => void }) {
  const { largeText, setLargeText } = useCitizenSession()
  const action = useAction()
  return <section className="settings-preferences" id="settings-preferences"><h2><SettingsIcon icon={Globe} />Language and accessibility</h2>
    <form className="form-stack" onSubmit={event => {
      event.preventDefault()
      const language = new FormData(event.currentTarget).get('language')
      void action.run(async () => update(await request<Profile>(path + 'profile/language', 'PUT', { language })), 'Language preference saved.')
    }}>
      <ActionFeedback action={action} />
      <label>Legal Aid conversation language<select name="language" defaultValue={value.language}>
        <option value="auto">Use conversation language</option><option value="en">English</option><option value="hi">Hindi</option>
        <option value="mr">Marathi</option><option value="hinglish">Hinglish</option>
      </select></label>
      <button className={small} disabled={action.busy} type="submit">Save language</button>
    </form>
    <label className="check-row cit-text-setting"><input className="sr-only" type="checkbox" checked={largeText}
      onChange={event => setLargeText(event.target.checked)} /> Larger text on this device<SettingsToggle checked={largeText} /></label>
  </section>
}

type ProfessionalDetails = { jurisdiction: string; practice_areas: string[]; expertise: string[]; languages: string[];
  qualifications: string[]; accepts_requests: boolean; contact_preference: 'platform' | 'ask_after_acceptance' }
type ProfessionalSettings = { profile: ProfessionalDetails; practice_options: Record<string, string>; languages: string[]; review: string; reason: string; verification_material: boolean }
const loadProfessional = (signal: AbortSignal) => request<ProfessionalSettings>('/account/professional-profile', 'GET', undefined, signal)

function ProfessionalPreferences() {
  const resource = useResource(loadProfessional)
  const action = useAction()
  const verification = useAction()
  const { setAccount } = useSession()
  const value = resource.data
  return <section className="panel detail-panel" id="settings-practice"><h2><SettingsIcon icon={BriefcaseBusiness} />Practice and consultation availability</h2>
    {!value ? <ResourceState label="professional practice settings" error={resource.error} retry={resource.retry} /> :
      <form className="form-stack workspace-editor" onSubmit={event => {
        event.preventDefault()
        const fields = new FormData(event.currentTarget)
        const lines = (key: string) => String(fields.get(key)).split('\n').map(item => item.trim()).filter(Boolean)
        void action.run(async () => resource.setData(await request<ProfessionalSettings>('/account/professional-profile', 'PUT', {
          jurisdiction: fields.get('jurisdiction'), practice_areas: fields.getAll('area'), expertise: lines('expertise'),
          qualifications: lines('qualifications'), languages: fields.getAll('spoken'), accepts_requests: fields.has('available'), contact_preference: fields.get('contact'),
        })), 'Professional settings saved.')
      }}><ActionFeedback action={action} />
        <p className="settings-info">These are your declarations. LegalCase-AI records account review separately.</p>
        {value.reason && <p role="status">Administrator review · {value.review.replaceAll('_', ' ')}. {value.reason}</p>}
        <div className="form-columns"><label>Practice jurisdiction<input name="jurisdiction" maxLength={120} defaultValue={value.profile.jurisdiction} /></label>
          <label>Contact preference<select name="contact" defaultValue={value.profile.contact_preference}><option value="platform">Use case messages</option>
            <option value="ask_after_acceptance">Ask me after acceptance</option></select></label></div>
        <fieldset className="workspace-options"><legend>Practice areas</legend>{Object.entries(value.practice_options).map(([id, text]) =>
          <SettingsChoice key={id} label={text}><input className="sr-only" type="checkbox" name="area" value={id} defaultChecked={value.profile.practice_areas.includes(id)} /></SettingsChoice>)}</fieldset>
        <div className="form-columns"><label>Areas of expertise, one per line<textarea name="expertise" rows={3} maxLength={1200} defaultValue={value.profile.expertise.join('\n')} /></label>
          <label>Qualifications, one per line<textarea name="qualifications" rows={3} maxLength={800} defaultValue={value.profile.qualifications.join('\n')} /></label></div>
        <fieldset className="workspace-options"><legend>Languages</legend>{value.languages.map(item => <SettingsChoice key={item} label={item}>
          <input className="sr-only" type="checkbox" name="spoken" value={item} defaultChecked={value.profile.languages.includes(item)} />
        </SettingsChoice>)}</fieldset>
        <label className="check-row advocate-settings-toggle"><input className="sr-only" type="checkbox" name="available" defaultChecked={value.profile.accepts_requests} />
          Accept new connection requests<span className="settings-toggle" aria-hidden="true"><span /></span></label>
        <button type="submit" className={primary} disabled={action.busy}>Save professional settings</button>
      </form>}
    {value && <details className="professional-source advocate-settings-material"><summary>Verification material<ChevronDown size={17} aria-hidden="true" /></summary>
      <p>Submit a PDF or image up to 2 MB for administrator review. It is available only to administrators and submitting a new record returns the account to pending verification.</p>
      <form className="form-stack" onSubmit={event => {
        event.preventDefault()
        const file = new FormData(event.currentTarget).get('verification')
        if (!(file instanceof File) || !file.size) return
        void verification.run(async () => {
          await request('/account/professional-profile/verification-material?' + new URLSearchParams({ name: file.name }), 'PUT', file)
          setAccount((await request<Profile>('/account/profile')).account); resource.retry()
        }, 'Verification record submitted.')
      }}><ActionFeedback action={verification} /><label>Verification record<input type="file" name="verification" accept=".pdf,.png,.jpg,.jpeg" required /></label>
        {value.verification_material && <p>A verification record is on file.</p>}
        <button className={small} type="submit" disabled={verification.busy}>Submit for administrator review</button></form>
    </details>}
  </section>
}

const professionalSections = [
  ['settings-profile', 'Professional profile', UserRound],
  ['settings-photo', 'Profile image', Camera],
  ['settings-practice', 'Practice and availability', BriefcaseBusiness],
  ['settings-security', 'Password and sessions', KeyRound],
  ['settings-privacy', 'Privacy and case access', Shield],
] as const

function ProfessionalSettingsNav({ ready }: { ready: boolean }) {
  const [active, setActive] = useState('settings-profile')
  const nav = useRef<HTMLElement>(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (!ready) return
    const sections = nav.current?.parentElement?.querySelectorAll<HTMLElement>('[id^="settings-"]')
    if (!sections?.length) return
    const update = () => {
      let current = sections[0].id
      const anchor = [...sections].find(section => '#' + section.id === window.location.hash)
      const anchorTop = anchor?.getBoundingClientRect().top
      const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      const readingLine = window.matchMedia('(min-width: 1024px)').matches ? 120 : 144
      for (const section of sections) {
        const top = section.getBoundingClientRect().top
        if (top > readingLine) break
        if (section.id === 'settings-photo' && (anchor?.id !== section.id || top - 128 > 2)) continue
        current = section.id
      }
      if (atBottom) current = anchor && anchorTop !== undefined && anchorTop >= 0 && anchorTop < window.innerHeight
        ? anchor.id : sections[sections.length - 1].id
      setActive(current)
    }
    const observer = new IntersectionObserver(update, { rootMargin: '-120px 0px -55% 0px' })
    sections.forEach(section => observer.observe(section))
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('hashchange', update)
    update()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('hashchange', update)
    }
  }, [ready])

  return <nav ref={nav} aria-label="Professional settings sections" className="settings-jumps">
    <LayoutGroup id="advocate-settings">
      {professionalSections.map(([id, label, Icon], index) => <motion.a key={id} href={'#' + id} className="text-link"
        aria-current={active === id ? 'location' : undefined}
        initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, delay: index * 0.05 }}>
        {active === id && <motion.span aria-hidden="true" layoutId={reduceMotion ? undefined : 'professional-settings-pill'}
          className="settings-nav-pill" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
        <Icon size={17} aria-hidden="true" />{label}
      </motion.a>)}
    </LayoutGroup>
  </nav>
}

const citizenSections = [
  { id: 'settings-profile', label: 'Personal profile', icon: UserRound },
  { id: 'settings-preferences', label: 'Language and accessibility', icon: Globe },
  { id: 'settings-privacy', label: 'Privacy and case access', icon: Shield },
  { id: 'settings-security', label: 'Password and sessions', icon: KeyRound },
]

function CitizenSettingsNav({ ready }: { ready: boolean }) {
  const nav = useRef<HTMLElement>(null)
  const [active, setActive] = useState(citizenSections[0].id)
  const reducedMotion = useReducedMotion()
  useEffect(() => {
    if (!ready) return
    const sections = citizenSections.flatMap(({ id }) => {
      const target = nav.current?.parentElement?.querySelector<HTMLElement>('#' + id)
      return target ? [target] : []
    })
    const update = () => {
      const top = (nav.current?.getBoundingClientRect().height ?? 0) + 96
      const line = window.matchMedia('(min-width: 1024px)').matches ? 120 : top
      const reached = sections.filter(section => section.getBoundingClientRect().top <= line)
      const nearest = reached.at(-1)
      const linked = sections.find(section => '#' + section.id === window.location.hash)
      const linkedTop = linked?.getBoundingClientRect().top
      const nearEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      const tied = linkedTop !== undefined && nearest && Math.abs(linkedTop - nearest.getBoundingClientRect().top) < 2
      const atLinkedAnchor = linkedTop !== undefined && linkedTop >= 0 && (tied || (nearEnd && linkedTop < window.innerHeight))
      setActive((atLinkedAnchor ? linked : nearEnd ? sections.at(-1) : nearest)?.id ?? citizenSections[0].id)
    }
    const observer = new IntersectionObserver(update, { rootMargin: '-110px 0px -35% 0px' })
    sections.forEach(section => observer.observe(section))
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('hashchange', update)
    update()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('hashchange', update)
    }
  }, [ready])
  return <nav ref={nav} className="settings-jumps" aria-label="Settings sections">
    <LayoutGroup id="citizen-settings">
      {citizenSections.map(({ id, label, icon: Icon }, index) => <motion.a key={id} className="text-link" href={'#' + id}
        initial={reducedMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, delay: index * 0.05 }} aria-current={active === id ? 'location' : undefined}>
        {active === id && <motion.span className="settings-nav-pill" aria-hidden="true"
          layoutId={reducedMotion ? undefined : 'active-section'} transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
        <Icon size={17} aria-hidden="true" />{label}
      </motion.a>)}
    </LayoutGroup>
  </nav>
}

export function SettingsPage({ role }: { role: PortalRole }) {
  const resource = useResource(readProfile)
  const { setAccount } = useSession()
  const [revision, setRevision] = useState(0)
  const value = resource.data
  const saveProfile = (next: Profile) => {
    if (next.account.email !== value?.account.email) setRevision(previous => previous + 1)
    resource.setData(next); setAccount(next.account)
  }
  if (role === 'citizen') return <div className="citizen-settings">
    <PageHeading title="Settings" />
    <div className="settings-layout">
      <CitizenSettingsNav ready={Boolean(value)} />
      {!value ? <ResourceState label="account settings" error={resource.error} retry={resource.retry} /> :
        <div className="settings-content">
          <SettingsCard order={0} className="settings-profile-card">
            <section id="settings-profile">
              <h2><SettingsIcon icon={UserRound} />Personal profile</h2>
              <div className="settings-profile-grid">
                <div id="settings-photo"><Photo value={value} citizen /></div>
                <ProfileForm value={value} role={role} onSaved={saveProfile} />
              </div>
            </section>
          </SettingsCard>
          <div className="settings-middle">
            <SettingsCard order={1}><CitizenPreferences value={value} update={resource.setData} /></SettingsCard>
            <SettingsCard order={2}>
              <section className="settings-privacy" id="settings-privacy">
                <h2><SettingsIcon icon={Shield} />Privacy and case access</h2>
                <p className="settings-info">Case documents and settings stay in this installation. Optional external AI is limited to approved fictional inputs in development.</p>
                <Link className={small} to="/citizen/find-advocate">Manage connected advocates and sharing</Link>
                <p className="muted">Revoking an invitation ends future access. Copies already downloaded remain outside the app.</p>
                <Link className="text-link" to={'/' + role + '/cases'}>Manage your case records<ArrowUpRight size={16} aria-hidden="true" /></Link>
              </section>
            </SettingsCard>
          </div>
          <SettingsCard order={3} className="settings-security"><div id="settings-security"><Security key={revision} revision={revision} citizen /></div></SettingsCard>
        </div>}
    </div>
  </div>
  return <div className="advocate-settings">
    <PageHeading title="Settings" />
    <div className="settings-layout">
      <ProfessionalSettingsNav ready={Boolean(value)} />
      {!value ? <ResourceState label="account settings" error={resource.error} retry={resource.retry} /> :
        <div className="settings-content">
          <SettingsCard order={0}>
            <section id="settings-profile">
              <div className="advocate-profile-title">
                <h2><SettingsIcon icon={UserRound} />Professional profile</h2>
                <span className="advocate-settings-verification"><VerificationStatus verified={value.account.verification_status === 'verified'}
                  rejected={value.account.verification_status === 'rejected'} /></span>
              </div>
              <div className="settings-profile-grid">
                <div id="settings-photo"><Photo value={value} /></div>
                <ProfileForm value={value} role={role} onSaved={saveProfile} />
              </div>
            </section>
          </SettingsCard>
          <SettingsCard order={1}><ProfessionalPreferences /></SettingsCard>
          <SettingsCard order={2} className="settings-security"><div id="settings-security"><Security key={revision} revision={revision} /></div></SettingsCard>
          <SettingsCard order={3}>
            <section className="settings-privacy" id="settings-privacy">
              <h2><SettingsIcon icon={Shield} />Privacy and case access</h2>
              <p className="settings-info">Case documents and settings stay in this installation. Optional external AI is limited to approved fictional inputs in development.</p>
              <Link className={small} to="/advocate/client-requests">Review shared case access</Link>
              <p className="muted">Case owners choose which information to share. Your professional assessments remain private unless you explicitly share an observation.</p>
              <Link className="text-link" to={'/' + role + '/cases'}>Manage your case records<ArrowUpRight size={16} aria-hidden="true" /></Link>
            </section>
          </SettingsCard>
        </div>}
    </div>
  </div>
}
