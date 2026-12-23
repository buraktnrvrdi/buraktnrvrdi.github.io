import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './fonts.css'
import { CONTACT, EMAIL, EXPERIENCE, GITHUB, INTRO, LINKEDIN, NAME, SKILLS, WORK } from '../data.js'
import Backdrop from './Backdrop.jsx'
import Chat from './Chat.jsx'
import { aboutDescription, experienceDescription, href, language, msg, parameters, projectDescription } from './language.js'
import { caseStudy } from './case-studies.js'
import './style.css'

const projectDetails = {
  clickward: ['Clickward', 'Web', 'Reklam koruması'],
  klipster: ['Klipster', 'Web', 'Yapay zekâ · Video'],
  'randevu-botu': ['Randevu Botu', 'Otomasyon', 'Yapay zekâ · Otomasyon'],
  'ai-ops-demos': ['Operasyon Paneli', 'Otomasyon', 'Yapay zekâ · Otomasyon'],
  'duble-musteri-bulucu': ['duble Müşteri Bulucu', 'Masaüstü', 'Otomasyon'],
  'slice-slide': ['Slice & Slide', 'Mobil', 'Mobil oyun'],
  dublestudio: ['duble', 'Web', 'Dijital stüdyo'],
  nemere: ['Nemere', 'Masaüstü', 'Yapay zekâ · Geliştirici aracı'],
  'bilgi-islem-app': ['Bilgi İşlem', 'Masaüstü', 'Envanter yönetimi'],
  btsoftdepo: ['Depo Yönetimi', 'Masaüstü', 'Yapay zekâ · Depo yönetimi'],
  'alsancak-yedek-parca': ['Alsancak Yedek Parça', 'Web', 'E-ticaret'],
  'pektas-yapi': ['Pektaş Yapı', 'Web', 'E-ticaret'],
  'lojistik-demo': ['Lojistik Demo', 'Web', 'Lojistik'],
}

// Every cover is a looping 3D video inside the same framed window (or phone) on a tinted backdrop.
const phoneCovers = new Set(['slice-slide'])
const coverHosts = {
  klipster: 'klipster.com.tr',
  dublestudio: 'dublestudios.netlify.app',
  'randevu-botu': 'otomasyon-five.vercel.app',
  'ai-ops-demos': 'ai-ops-demos.onrender.com',
  'alsancak-yedek-parca': 'alsancakyedekparça.com.tr',
  'pektas-yapi': 'pektasyapi.com',
  'lojistik-demo': 'buraklojistiksite.netlify.app',
}

const projectGallery = {
  clickward: [
    ['clickward-overview.jpg', 'Clickward genel bakış ekranı'],
    ['clickward-keywords.jpg', 'Clickward anahtar kelime raporu'],
  ],
  klipster: [
    ['klipster-upload.jpg', 'Klipster video yükleme ekranı'],
    ['klipster-pricing.jpg', 'Klipster fiyatlandırma ekranı'],
  ],
  'alsancak-yedek-parca': [['alsancak-catalog.jpg', 'Alsancak Yedek Parça mağaza görseli']],
  'pektas-yapi': [['pektas-bathroom.jpg', 'Pektaş Yapı banyo koleksiyonu']],
  'randevu-botu': [['randevu-list.jpg', 'Randevu Botu salon paneli']],
  'ai-ops-demos': [['aiops-mail.jpg', 'Operasyon Paneli e-posta ve yanıt taslağı']],
  'duble-musteri-bulucu': [['duble-saved.jpg', 'duble Müşteri Bulucu kayıtlı işletmeler']],
  'slice-slide': [['slice-banner.jpg', 'Slice & Slide oyun ekranları']],
  dublestudio: [['dublestudio-home.jpg', 'duble ana sayfası']],
  nemere: [['nemere-live.jpg', 'Nemere canlı ajan haritası']],
  'lojistik-demo': [['logistics-map.jpg', 'Lojistik Demo rota haritası']],
}

const assetBase = import.meta.env.BASE_URL + 'fragment/'

function DesktopIllustration({ project, mode = 'main' }) {
  const inventory = project.name === 'bilgi-islem-app'
  const title = projectDetails[project.name][0]
  const tabs = inventory ? ['Bilgisayarlar', 'Yazıcılar', 'Kullanıcılar', 'Envanter'] : ['Genel bakış', 'Stoklar', 'Stok hareketleri', 'Raporlar']
  const heading = mode === 'main' ? tabs[0] : inventory ? 'QR ile takip' : 'Stok hareketleri'
  const columns = inventory ? ['Cihaz', 'Kategori', 'Durum'] : ['Ürün', 'Kategori', 'Stok']
  return <div className={`inventory-illustration ${inventory ? 'inventory-app' : 'warehouse-app'}`} aria-hidden="true">
    <span className="inventory-toolbar">{title}</span>
    <span className="inventory-sidebar">{tabs.map(tab => <span key={tab}>{msg(tab)}</span>)}</span>
    <span className="inventory-table">
      <strong>{msg(heading)}</strong>
      {inventory && mode === 'detail' ? <span className="qr-preview" /> : <>
        <span className="inventory-columns">{columns.map(column => <span key={column}>{msg(column)}</span>)}</span>
        <i /><i /><i />
      </>}
    </span>
  </div>
}

const coverBase = import.meta.env.BASE_URL + 'covers/cover-'
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

// Looping 3D cover video (rendered by tools/covers). Plays only while on screen.
function CoverVideo({ name }) {
  const video = useRef(null)
  useEffect(() => {
    const element = video.current
    if (!element || reducedMotion) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) element.play().catch(() => {})
      else element.pause()
    }, { threshold: 0.2 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return <video ref={video} className="cover-video" src={coverBase + name + '.mp4'} poster={coverBase + name + '.jpg'} muted loop playsInline preload="none" disablePictureInPicture />
}

function ProjectCover({ project, className = '' }) {
  const phone = phoneCovers.has(project.name)
  const host = coverHosts[project.name] || projectDetails[project.name][0]
  return <div className={`project-art ${className}`} aria-hidden="true">
    <span className={`cover-frame ${phone ? 'cover-phone' : 'cover-window'}`}>
      {!phone && <span className="cover-bar"><i /><i /><i /><span>{host}</span></span>}
      <span className="cover-screen"><CoverVideo name={project.name} /></span>
    </span>
  </div>
}

function ProjectGallery({ project, after }) {
  const gallery = projectGallery[project.name]
  if (gallery) {
    const offset = after === 'challenge' ? 0 : 1
    const images = gallery.slice(offset, offset + 1)
    if (!images.length) return null

    return <div className="case-media">
      <div className="wrap case-gallery">
        {images.map(([file, description]) => <img key={file} src={assetBase + file} alt={msg(description)} loading="lazy" />)}
      </div>
    </div>
  }

  const mode = after === 'challenge' ? 'detail' : 'main'
  if (project.name === 'bilgi-islem-app' && mode === 'main') return null
  return <div className="case-media">
    <div className="wrap case-gallery">
      <figure className="project-art case-illustration">
        <DesktopIllustration project={project} mode={mode} />
        <figcaption>{msg('Arayüz önizlemesi')}</figcaption>
      </figure>
    </div>
  </div>
}

// Card headlines: name first, then what the project actually is.
const projectHeadlines = {
  clickward: ['Clickward: reklam bütçesini kötü niyetli tıklamalardan koruyan takip paneli', 'Clickward: a dashboard that protects ad budgets from malicious clicks'],
  'slice-slide': ['Slice & Slide: kristalleri doğru oranlara böldüğün iOS bulmaca oyunu', 'Slice & Slide: an iOS puzzle game about slicing crystals into exact proportions'],
  dublestudio: ['duble: işletmelere web ve mobil hizmet sunan dijital stüdyonun sitesi', 'duble: the website of a digital studio building web and mobile for businesses'],
  nemere: ['Nemere: kodunu birden fazla yapay zekâ ajanına inceleten macOS uygulaması', 'Nemere: a macOS app that has several AI agents review your code'],
  klipster: ['Klipster: uzun videoları yapay zekâyla altyazılı dikey kliplere çeviren SaaS', 'Klipster: a SaaS that turns long videos into captioned vertical clips with AI'],
  'randevu-botu': ['Randevu Botu: WhatsApp üzerinden otomatik randevu alan yapay zekâ botu', 'Randevu Botu: an AI bot that books appointments over WhatsApp'],
  'ai-ops-demos': ['Operasyon Paneli: evrak ve e-postaları yapay zekâyla işleyen, insan onaylı otomasyon', 'Operations Panel: human-approved AI automation for documents and email'],
  'bilgi-islem-app': ['Bilgi İşlem: IT ekipleri için QR kodlu cihaz ve envanter takip uygulaması', 'Bilgi İşlem: QR-based device and inventory tracking for IT teams'],
  btsoftdepo: ['Depo Yönetimi: barkodlu stok takibi ve yapay zekâ ile stok tahmini yapan masaüstü uygulaması', 'Warehouse app: barcode stock tracking with AI demand forecasting'],
  'alsancak-yedek-parca': ['Alsancak Yedek Parça: araca uygun parçayı bulduran oto yedek parça mağazası', 'Alsancak Yedek Parça: an auto parts store that finds parts for your vehicle'],
  'duble-musteri-bulucu': ['duble Müşteri Bulucu: açık veriden işletme bulup iletişim bilgilerini toplayan masaüstü uygulaması', 'duble Lead Finder: a desktop app that finds businesses from open data and collects contacts'],
  'pektas-yapi': ['Pektaş Yapı: ürüne göre anlık maliyet hesaplayan yapı malzemesi mağazası', 'Pektaş Yapı: a building materials store with instant cost estimates'],
  'lojistik-demo': ['Lojistik Demo: taşıma rotalarını 3B dünya üzerinde gösteren lojistik sitesi', 'Logistics Demo: a logistics site that shows routes on a 3D globe'],
}

// Projects whose card button opens the live demo instead of the case study.
const demoCards = new Set(['ai-ops-demos'])

function Project({ project }) {
  const field = projectDetails[project.name][2]
  const live = demoCards.has(project.name) && project.demo
  return <article className="project" data-project={project.name}>
    <div className="project-card">
      <ProjectCover project={project} />
      <span className="project-caption">
        <span className="project-category">{msg(field)}</span>
        <a className="project-title project-link" href={href({ proje: project.name })}>{projectHeadlines[project.name][language === 'en' ? 1 : 0]}</a>
        {live
          ? <a className="project-action button project-demo" href={project.demo} target="_blank" rel="noreferrer"><RollingText>{msg('Canlı demo')} ↗</RollingText></a>
          : <span className="project-action button" aria-hidden="true"><RollingText>{msg('Projeyi incele')}</RollingText></span>}
      </span>
    </div>
  </article>
}

function ProjectPage({ project }) {
  const [title, category, field] = projectDetails[project.name]
  const next = WORK.projects[(WORK.projects.indexOf(project) + 1) % WORK.projects.length]
  const [challenge, solution, result] = caseStudy(project, language)
  return <>
    <Header active="projeler" />
    <main id="main" className="case-study" data-project={project.name}>
      <section className="wrap project-page">
        <p className="project-kind">{msg(field)}</p>
        <h1>{title}</h1>
        <div className="project-overview">
          <div>
            <p className="label">{msg('Özet')}</p>
            <p className="project-lead" dangerouslySetInnerHTML={{ __html: projectDescription(project) }} />
          </div>
          <div>
            <p className="label">{msg('Kapsam')}</p>
            <ul className="tags" aria-label={msg('Teknolojiler')}>
              <li>{msg(category)}</li>
              {project.tags.filter(tag => typeof tag === 'string').map(tag => <li key={tag}>{tag}</li>)}
            </ul>
          </div>
        </div>
      </section>
      <div className="case-media"><div className="wrap"><ProjectCover project={project} className="project-page-art" /></div></div>
      <section className="wrap case-copy">
        <h2>{msg(challenge[0])}</h2><p>{challenge[1]}</p>
      </section>
      <ProjectGallery project={project} after="challenge" />
      <section className="wrap case-copy">
        <h2>{msg(solution[0])}</h2><p>{solution[1]}</p>
      </section>
      <ProjectGallery project={project} after="solution" />
      <section className="wrap case-copy">
        <h2>{msg(result[0])}</h2>
        <div>
          <p>{result[1]}</p>
          <a className="button" href={project.demo || project.source}><RollingText>{msg(project.demo ? (demoCards.has(project.name) ? 'Canlı demo' : 'Siteyi aç') : project.sourceLabel || 'Kaynak kodu')}</RollingText></a>
        </div>
      </section>
      <section className="section wrap next-project">
        <h2>{msg('Diğer projeler')}</h2>
        <Project project={next} />
        <a className="button" href={pageHref('projeler')}><RollingText>{msg('Tüm projeler')}</RollingText></a>
      </section>
    </main>
    <Footer />
  </>
}

const disciplines = [
  { name: 'Web', desc: 'Web uygulamaları ve e-ticaret siteleri geliştiriyorum.', tools: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Node.js', 'Tailwind CSS', 'Supabase', 'Shopify', 'Liquid', 'Three.js'] },
  { name: 'Masaüstü', desc: 'Envanter ve depo yönetimi gibi günlük iş süreçleri için masaüstü uygulamaları geliştiriyorum.', tools: ['Electron', 'React', 'SQLite', 'Python'] },
  { name: 'Mobil', desc: 'Mobil Teknolojileri eğitimimde edindiğim birikimle mobil uygulamalar geliştiriyorum.', tools: ['Swift', 'SwiftUI', 'React Native', 'Expo', 'Kotlin', 'Flutter', 'Firebase', 'Supabase'] },
  { name: 'Otomasyon', desc: 'Yapay zekâ destekli botlar ve iş akışlarıyla randevu, e-posta ve evrak gibi tekrar eden işleri otomatikleştiriyorum.', tools: ['n8n', 'Python', 'FastAPI', 'Whisper', 'Claude API', 'Gemini API', 'Groq', 'WhatsApp API', 'Docker'] },
]

const links = [['top', 'Ana Sayfa'], ['projeler', 'Projeler'], ['hakkimda', 'Hakkımda'], ['iletisim', 'İletişim']]

const pageHref = id => href(id === 'top' ? {} : { sayfa: id })

function RollingText({ children }) {
  return <span className="rolling"><span>{children}</span><span aria-hidden="true">{children}</span></span>
}

function Header({ active = 'top' }) {
  const [menu, setMenu] = useState(false)
  const menuButton = useRef(null)
  useEffect(() => {
    if (!menu) return
    function dismiss(event) {
      if (event.key !== 'Escape') return
      setMenu(false)
      menuButton.current.focus()
    }
    const viewport = matchMedia('(max-width: 809px)')
    const background = document.querySelectorAll('main, .site-footer, .skip')
    const updateBackground = () => background.forEach(element => { element.inert = viewport.matches })
    updateBackground()
    window.addEventListener('keydown', dismiss)
    viewport.addEventListener('change', updateBackground)
    return () => {
      background.forEach(element => { element.inert = false })
      window.removeEventListener('keydown', dismiss)
      viewport.removeEventListener('change', updateBackground)
    }
  }, [menu])

  return <>
    <a className="skip" href="#main">{msg('Ana içeriğe geç')}</a>
    <header className={`site-header ${menu ? 'menu-open' : ''}`}>
      <a className="brand" href={href()} onClick={() => setMenu(false)}><span className="brand-symbol" aria-hidden="true" />{NAME}</a>
      <a className="language-switch" href={href(parameters, language === 'tr' ? 'en' : 'tr')} aria-label={language === 'tr' ? 'Read in English' : 'Türkçe oku'}>
        <span data-active={language === 'tr'}>TR</span><span data-active={language === 'en'}>EN</span>
      </a>
      <button ref={menuButton} className="menu-toggle" aria-label={msg(menu ? 'Menüyü kapat' : 'Menüyü aç')} type="button" aria-controls="navigation" aria-expanded={menu} onClick={() => setMenu(!menu)}><span className="menu-lines" aria-hidden="true"><i /><i /><i /></span></button>
      <nav id="navigation" className={menu ? 'open' : ''} aria-label={msg('Ana menü')}>
        {links.map(([id, title]) => <a key={id} href={pageHref(id)} aria-current={active === id ? 'page' : undefined} onClick={() => setMenu(false)}><RollingText>{msg(title)}</RollingText></a>)}
        <div className="mobile-menu-contact">
          <p>{NAME}<br />{msg('Tekirdağ, Türkiye')}</p>
          <p>{msg('İletişim')}<br /><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
        </div>
      </nav>
    </header>
  </>
}

function Footer() {
  return <footer className="wrap site-footer">
    <div className="footer-main">
      <a className="brand" href={href()}><span className="brand-symbol" aria-hidden="true" />{NAME}</a>
      <p>{NAME}<br />{msg('Tekirdağ, Türkiye')}</p>
      <p>{msg('İletişim')}<br /><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
    </div>
    <div className="footer-bottom"><span>© 2026 {NAME}</span><div><a href={GITHUB}>GitHub</a><a href={LINKEDIN}>LinkedIn</a><a href={pageHref('gizlilik')}>{msg('Gizlilik politikası')}</a></div></div>
  </footer>
}

function Experience() {
  return <ol className="experience">{[...EXPERIENCE.rows].reverse().map(row => <li key={row.org}>
    <p className="label">{row.time}</p><h3>{row.org}</h3><p>{experienceDescription(row)}</p>
  </li>)}</ol>
}

const FEATURED = 7
function ProjectList({ featured = false }) {
  const projects = featured ? WORK.projects.slice(0, FEATURED) : WORK.projects
  return <div className="project-track">
    {projects.map(project => <Project key={project.name} project={project} />)}
  </div>
}

const stats = [
  [WORK.projects.length, 'Proje'],
  [EXPERIENCE.rows.filter(row => row.org !== 'Trakya Üniversitesi').length, 'Deneyim'],
  [disciplines.length, 'Geliştirme alanı'],
]

function Stats() {
  const list = useRef(null)
  const [progress, setProgress] = useState(1)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    setProgress(0)
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      const start = performance.now()
      const tick = now => {
        const fraction = Math.min(1, (now - start) / 950)
        setProgress(1 - (1 - fraction) ** 3)
        if (fraction < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }, { threshold: .4 })
    observer.observe(list.current)
    return () => { observer.disconnect(); cancelAnimationFrame(frame) }
  }, [])

  return <dl className="home-stats" ref={list}>
    {stats.map(([value, label]) => <div key={label}>
      <dt>{msg(label)}</dt><dd><span aria-hidden="true">{Math.round(value * progress)}</span><span className="sr-only">{value}</span></dd>
    </div>)}
  </dl>
}

function LoadingScreen() {
  const [visible, setVisible] = useState(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    try { return sessionStorage.getItem('portfolio-intro') !== 'seen' } catch { return true }
  })
  useEffect(() => {
    if (!visible) return
    const timer = setTimeout(() => {
      try { sessionStorage.setItem('portfolio-intro', 'seen') } catch {}
      setVisible(false)
    }, 900)
    return () => clearTimeout(timer)
  }, [visible])
  return visible && <div className="page-loading" role="status">
    <span className="brand-symbol" aria-hidden="true" /><span>{msg('Sayfa yükleniyor')}</span>
  </div>
}

function Portfolio() {
  const [discipline, setDiscipline] = useState(0)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('revealed')
        observer.unobserve(entry.target)
      }
    }, { threshold: .12 })
    document.querySelectorAll('.section').forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  return <>
    <Header />
    <LoadingScreen />
    <main id="main" className="portfolio-home">
      <Backdrop />
      <section className="hero" id="top" aria-labelledby="name">
        <div className="wrap hero-copy">
          <h1 id="name"><span>Burak Tanrıverdi.</span><span>{msg('Full-stack yazılım')}</span><span>{msg('geliştirici.')}</span></h1>
          <div className="hero-bottom">
            <p>{msg('Web, masaüstü ve mobil uygulamaları')}<br className="wide-only" />{' '}{msg('uçtan uca geliştiriyorum.')}</p>
            <a className="button" href={pageHref('iletisim')}><RollingText>{msg('İletişime geç')}</RollingText></a>
          </div>
        </div>
      </section>

      <section className="wrap section about" id="hakkimda" aria-labelledby="about-heading">
        <h2 id="about-heading">{msg('Hakkımda')}</h2>
        <div className="home-bio">
          <p>{msg(INTRO.lead.join(''))}</p>
          <p dangerouslySetInnerHTML={{ __html: aboutDescription(INTRO.rest) }} />
        </div>
        <a className="inline-link" href={pageHref('hakkimda')}><RollingText>{msg('Daha fazlası')}</RollingText></a>
        <Stats />
      </section>

      <section className="wrap section services" aria-labelledby="services-heading">
        <h2 id="services-heading">{msg('Neler geliştiriyorum?')}</h2>
        <div className="discipline-grid">
          <div className="disciplines" role="group" aria-label={msg('Geliştirme alanları')}>
            {disciplines.map(({ name }, index) => <button type="button" key={name} aria-pressed={index === discipline} onClick={() => setDiscipline(index)}>{msg(name)}</button>)}
          </div>
          <div key={discipline} className="discipline-copy" aria-live="polite">
            <p>{msg(disciplines[discipline].desc)}</p>
            <ul className="tags">{disciplines[discipline].tools.map(tool => <li key={tool}>{tool}</li>)}</ul>
          </div>
        </div>
        <div className="mobile-disciplines">
          {disciplines.map(({ name, desc, tools }) => <article key={name}>
            <h3>{msg(name)}</h3><p>{msg(desc)}</p>
            <ul className="tags">{tools.map(tool => <li key={tool}>{tool}</li>)}</ul>
          </article>)}
        </div>
        <a className="inline-link" href={pageHref('hakkimda')}><RollingText>{msg('Daha fazlası')}</RollingText></a>
      </section>

      <section className="wrap section" id="projeler" aria-labelledby="projects-heading">
        <h2 id="projects-heading">{msg('Seçili projeler')}</h2>
        <ProjectList featured />
        <div className="projects-more">
          <p className="label">{FEATURED} / {WORK.projects.length} {msg('proje gösteriliyor')}</p>
          <a className="button" href={pageHref('projeler')}><RollingText>{msg('Tüm projeleri gör')} →</RollingText></a>
        </div>
      </section>

      <section className="wrap section contact" id="iletisim" aria-labelledby="contact-heading">
        <h2 id="contact-heading">{msg('Birlikte çalışalım.')}</h2>
        <p className="contact-summary">{msg('Aklındaki projeyi ya da iş fırsatını konuşalım.')}</p>
        <p className="contact-availability">{msg(CONTACT.sub)}</p>
        <a className="button" href={pageHref('iletisim')}><RollingText>{msg('İletişime geç')}</RollingText></a>
      </section>
    </main>
    <Footer />
  </>
}

function WorkPage() {
  return <>
    <Header active="projeler" />
    <main id="main" className="wrap subpage work-page">
      <p className="label">{msg('Projeler')}</p>
      <h1>{msg('Son projeler')}</h1>
      <p className="subpage-summary">{msg('Web, masaüstü, mobil ve yapay zekâ otomasyonlarından seçili çalışmalar.')}</p>
      <ProjectList />
    </main>
    <Footer />
  </>
}

function AboutPage() {
  return <>
    <Header active="hakkimda" />
    <main id="main" className="wrap">
      <section className="subpage about-page-heading">
        <p className="label">{msg('Hakkımda')}</p>
        <h1>Burak Tanrıverdi.<br />{msg('Full-stack geliştirici.')}</h1>
        <p className="subpage-summary">{msg('Web, masaüstü ve mobil uygulamaları uçtan uca geliştiriyorum.')}</p>
        <ul className="about-meta"><li>{msg('Yazılım geliştirici')}</li><li>{msg('Web / Masaüstü / Mobil / Otomasyon')}</li><li>{msg('Tekirdağ, Türkiye')}</li></ul>
      </section>
      <section className="section about-biography">
        <h2>{msg('Hakkımda')}</h2>
        <div>
          <p className="large">{msg(INTRO.lead.join(''))}</p>
          <p dangerouslySetInnerHTML={{ __html: aboutDescription(INTRO.rest) }} />
          <Experience />
        </div>
      </section>
      <section className="section about-disciplines">
        <h2>{msg('Neler geliştiriyorum?')}</h2>
        {disciplines.map(({ name, desc, tools }) => <article key={name}>
          <h3>{msg(name)}</h3><p>{msg(desc)}</p>
          <ul className="tags">{tools.map(tool => <li key={tool}>{tool}</li>)}</ul>
        </article>)}
        <ul className="tags stack" aria-label={msg('Teknik beceriler')}>{SKILLS.rows.map(skill => <li key={skill.label}>{skill.label}</li>)}</ul>
      </section>
    </main>
    <Footer />
  </>
}

function ContactPage() {
  function prepareEmail(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const company = data.get('company')
    const subject = msg('Portfolyo iletişim') + ' · ' + data.get('name')
    const body = [data.get('message'), '', msg('Ad soyad') + ': ' + data.get('name'), msg('E-posta') + ': ' + data.get('email'), company && msg('Şirket') + ': ' + company, data.get('budget') && msg('Bütçe') + ': ' + data.get('budget')].filter(value => value !== null && value !== false).join('\n')
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  return <>
    <Header active="iletisim" />
    <main id="main" className="wrap">
      <section className="subpage contact-page-heading">
        <Backdrop scene="contact" className="contact-scene" />
        <div className="contact-page-intro">
          <p className="label">{msg('İletişim')}</p>
          <p className="contact-page-title">{msg('Birlikte çalışalım.')}</p>
          <p className="subpage-summary">{msg('Aklındaki projeyi ya da iş fırsatını konuşalım.')}</p>
          <div className="availability"><span className="availability-dot" aria-hidden="true" /><p>{msg(CONTACT.sub)}</p></div>
        </div>
      </section>
      <section className="section contact-form-section">
        <h1>{msg('İletişime geç')}</h1>
        <form className="contact-form" onSubmit={prepareEmail}>
          <label>{msg('Ad soyad')}<input name="name" autoComplete="name" required /></label>
          <label>{msg('Şirket')}<input name="company" autoComplete="organization" /></label>
          <label>{msg('E-posta')}<input type="email" name="email" autoComplete="email" required /></label>
          <label>{msg('Tahmini bütçe')}<select name="budget" defaultValue=""><option value="">{msg('Seçiniz')}</option><option>{msg('€2.500 altı')}</option><option>€2.500 – €5.000</option><option>€5.000 – €7.500</option><option>€7.500 – €10.000</option><option>{msg('€10.000 üzeri')}</option></select></label>
          <label className="form-wide">{msg('Nasıl yardımcı olabilirim?')}<textarea name="message" rows={5} required /></label>
          <p className="form-wide">{msg('Form, mesaj taslağını e-posta uygulamanda açar.')} <a href={pageHref('gizlilik')}>{msg('Gizlilik politikası')}</a></p>
          <button className="button" type="submit"><RollingText>{msg('E-posta taslağı aç')}</RollingText></button>
        </form>
        <p className="contact-email"><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
      </section>
    </main>
    <Footer />
  </>
}

function PrivacyPage() {
  return <>
    <Header />
    <main id="main" className="wrap subpage privacy-page">
      <h1>{msg('Gizlilik politikası')}</h1>
      <div className="subpage-summary">
        <p>{msg('İletişim formu sayfa üzerinde mesaj göndermez. Girdiğiniz bilgiler, kendi e-posta uygulamanızda bir taslak oluşturmak için kullanılır.')}</p>
        <p>{msg('“Burak’a sor” asistanına yazdığın mesajlar, yanıt üretilmesi için Groq yapay zekâ servisine gönderilir ve sohbet geçmişi yalnızca bu tarayıcı oturumunda tutulur. Bu alana kişisel bilgi yazma.')}</p>
        <p>{msg('Sayfa, 3B sahneyi çalıştırmak ve yazı tiplerini göstermek için Spline ve Google Fonts üzerinden dosyalar yükler. Proje ve sosyal profil bağlantıları ilgili harici siteleri açar.')}</p>
        <p><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
      </div>
    </main>
    <Footer />
  </>
}

const project = WORK.projects.find(item => item.name === parameters.proje)
const pages = {
  projeler: ['Projeler', WorkPage],
  hakkimda: ['Hakkımda', AboutPage],
  iletisim: ['İletişim', ContactPage],
  gizlilik: ['Gizlilik politikası', PrivacyPage],
}
const [title, Page] = Object.hasOwn(pages, parameters.sayfa) ? pages[parameters.sayfa] : ['Portfolyo', Portfolio]
document.documentElement.lang = language
document.title = (project ? projectDetails[project.name][0] : msg(title)) + ' | ' + NAME
createRoot(document.getElementById('root')).render(<>{project ? <ProjectPage project={project} /> : <Page />}<Chat /></>)
