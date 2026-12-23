// Mevcut sitedeki gerçek içerik. Metinler değiştirilmedi.
export const EMAIL = 'buraktanriverdicontact@gmail.com';
export const GITHUB = 'https://github.com/buraktnrvrdi';
export const LINKEDIN = 'https://www.linkedin.com/in/burak-tanriverdi-11b6a5377/';

export const NAME = 'Burak Tanrıverdi';

export const HERO = {
  role: ['full-stack geliştirici.'],
  meta: ['Tekirdağ, TR · UTC+3', 'Trakya Üniversitesi, 2026', 'Available for work'],
};

export const INTRO = {
  lead: ['Yeni ', 'mezun', ' bir yazılım geliştiricisiyim.'],
  rest:
    'Masaüstü, mobil ve web tarafında uçtan uca projeler geliştirip <strong>GitHub</strong>\'da paylaşıyorum.',
};

export const IDENTITY = [
  { key: 'OS', value: 'Human v1.0 (developer build)' },
  { key: 'Host', value: 'Tekirdağ, TR' },
  { key: 'Role', value: 'Full-stack + Mobile Developer' },
  { key: 'Uptime', value: 'Yeni mezun · 2026' },
  { key: 'Shell', value: 'bash, git, npm' },
  { key: 'Stack', value: 'Python, JS/TS, Kotlin, Flutter' },
  { key: 'Focus', value: 'Mobile & masaüstü uygulamalar' },
  { key: 'Status', value: 'available for select work' },
];

export const EXPERIENCE = {
  heading: ['Bugüne kadarki ', 'yol'],
  rows: [
    {
      time: '2025.06 - 2025.09',
      org: 'Zinca Metal',
      desc: 'Bilgi İşlem Sorumlusu — fabrika ortamında IT süreçlerinden sorumlu oldum.',
    },
    {
      time: '2026',
      org: 'Çetin Group',
      desc: 'IT Departmanı, Stajyer',
    },
    { time: '2026', org: 'Trakya Üniversitesi', desc: 'Mobil Teknolojileri — mezuniyet.' },
  ],
};

export const WORK = {
  heading: ['Things I built and ', 'shipped'],
  projects: [
    {
      name: 'ai-ops-demos',
      title: 'Operasyon Paneli (ai-ops-demos)',
      stars: 'live',
      desc: 'PDF evrakları ve gelen e-postaları yapay zekâyla işleyen, <strong>insan onaylı</strong> operasyon sistemi: RAG ile kaynaklı yanıt taslakları, prompt injection savunması, gerçek LLM ölçümü ve maliyet takibi.',
      tags: ['Python', 'FastAPI', 'n8n', 'RAG', 'Docker', { label: 'live', hot: true }],
      source: 'https://github.com/buraktnrvrdi/ai-ops-demos',
      demo: 'https://ai-ops-demos.onrender.com/',
    },
    {
      name: 'clickward',
      title: 'Clickward',
      stars: 'live',
      desc: 'Google reklamlarına gelen <strong>kötü niyetli tıklamaları</strong> nedenleriyle gösteren, engelleme kararını işletme sahibine bırakan takip sistemi ve yönetim paneli.',
      tags: ['Next.js', 'TypeScript', 'Supabase', 'Tailwind CSS', 'Google Ads Scripts', { label: 'live', hot: true }],
      source: 'https://github.com/buraktnrvrdi/clickward',
      sourceLabel: 'Proje tanıtımı',
      demo: null,
    },
    {
      name: 'dublestudio',
      title: 'duble (dijital stüdyo sitesi)',
      stars: 'live',
      desc: 'İşletmeler için web tasarım, mobil deneyim ve arama görünürlüğü sunan <strong>dijital stüdyo</strong> duble’nin web sitesi.',
      tags: ['JavaScript', 'WebGL', 'Netlify', { label: 'live', hot: true }],
      source: null,
      demo: 'https://dublestudios.netlify.app/',
    },
    {
      name: 'nemere',
      title: 'Nemere',
      stars: '1',
      desc: 'Bir kod deposunu kod, test ve dokümantasyon uzmanı <strong>yapay zekâ ajanlarına</strong> paralel inceleten, sonuçları koordinatörle birleştiren macOS uygulaması.',
      tags: ['Swift', 'SwiftUI', 'Claude Code', 'Codex CLI', { label: 'open source', hot: true }],
      source: 'https://github.com/buraktnrvrdi/nemere',
      demo: null,
    },
    {
      name: 'klipster',
      title: 'Klipster',
      stars: 'live',
      desc: '<strong>AI destekli</strong> video klipleme SaaS’ı — uzun videoları altyazılı dikey kliplere çevirir. klipster.com.tr’de canlı yayında.',
      tags: ['Next.js', 'FastAPI', 'Whisper', { label: 'live', hot: true }],
      source: null,
      demo: 'https://klipster.com.tr',
    },
    {
      name: 'randevu-botu',
      title: 'Randevu Botu',
      stars: 'live',
      desc: 'Kuaför ve berberler için WhatsApp üzerinden <strong>yapay zekâ ile randevu alan bot</strong> ve salon yönetim paneli.',
      tags: ['Next.js', 'Supabase', 'LLM', 'WhatsApp API', { label: 'live', hot: true }],
      source: 'https://github.com/buraktnrvrdi/Randevu-Botu',
      demo: 'https://otomasyon-five.vercel.app',
    },
    {
      name: 'slice-slide',
      title: 'Slice & Slide',
      stars: '1',
      desc: 'Kristalleri doğru oranlara böldüğün, 5 sezon ve 300 bölümlük <strong>iOS bulmaca oyunu</strong>.',
      tags: ['Swift', 'SwiftUI', 'Game Center', { label: 'open source', hot: true }],
      source: 'https://github.com/buraktnrvrdi/SliceSlide',
      demo: null,
    },
    {
      name: 'bilgi-islem-app',
      title: 'Bilgi İşlem',
      stars: '1',
      desc: 'IT departmanları için <strong>masaüstü</strong> envanter yönetimi, QR kod ile takip.',
      tags: ['Electron', 'SQLite', { label: 'open source', hot: true }],
      source: 'https://github.com/buraktnrvrdi/bilgi-islem-app',
      demo: null,
    },
    {
      name: 'btsoftdepo',
      title: 'Depo Yönetimi',
      stars: '1',
      desc: 'Fabrikalar için depo yönetimi, barkod desteği ve <strong>AI stok tahmini</strong>.',
      tags: ['Electron', 'AI', 'Excel', { label: 'open source', hot: true }],
      source: 'https://github.com/buraktnrvrdi/btsoftdepo',
      demo: null,
    },
    {
      name: 'alsancak-yedek-parca',
      title: 'Alsancak Yedek Parça',
      stars: 'live',
      desc: 'Marka/model/yıl bazlı <strong>araç bulma filtresi</strong> eklediğim oto yedek parça e-ticareti.',
      tags: ['Shopify', 'Liquid', 'JavaScript', { label: 'live', hot: true }],
      source: null,
      demo: 'https://www.xn--alsancakyedekpara-psb.com.tr/',
    },
    {
      name: 'duble-musteri-bulucu',
      title: 'duble Müşteri Bulucu',
      stars: '1',
      desc: 'Açık veri kaynaklarından işletmeleri bulup iletişim bilgilerini <strong>otomatik tamamlayan</strong> masaüstü müşteri bulma uygulaması.',
      tags: ['Electron', 'React', 'SQLite', { label: 'open source', hot: true }],
      source: 'https://github.com/buraktnrvrdi/duble-musteri-bulucu',
      demo: null,
    },
    {
      name: 'pektas-yapi',
      title: 'Pektaş Yapı',
      stars: 'live',
      desc: 'Yapı malzemeleri e-ticareti, ürüne göre <strong>anlık maliyet hesaplama</strong> aracı.',
      tags: ['Shopify', 'JavaScript', { label: 'live', hot: true }],
      source: null,
      demo: 'https://pektasyapi.com/',
    },
    {
      name: 'lojistik-demo',
      title: 'Lojistik Demo',
      stars: 'live',
      desc: 'Lojistik firmaları için <strong>demo web sitesi</strong> — dünya küresi üzerinde taşıma rotaları, hava, deniz ve kara yolu hizmetleri.',
      tags: ['Lojistik', { label: 'demo', hot: true }],
      source: null,
      demo: 'https://buraklojistiksite.netlify.app/',
    },
  ],
};

export const SKILLS = {
  heading: ['The ', 'tools', ' I reach for'],
  note: 'self-assessed, honest',
  rows: [
    { label: 'JavaScript', pct: 92 },
    { label: 'Python', pct: 85 },
    { label: 'Node.js', pct: 82 },
    { label: 'Electron', pct: 80 },
    { label: 'Flutter', pct: 78 },
    { label: 'Kotlin', pct: 75 },
    { label: 'SQL', pct: 80 },
    { label: 'Firebase', pct: 74 },
    { label: 'TypeScript' },
    { label: 'React' },
    { label: 'Next.js' },
    { label: 'Tailwind CSS' },
    { label: 'Supabase' },
    { label: 'PostgreSQL' },
    { label: 'SQLite' },
    { label: 'FastAPI' },
    { label: 'Swift' },
    { label: 'SwiftUI' },
    { label: 'React Native' },
    { label: 'Expo' },
    { label: 'Shopify' },
    { label: 'Three.js' },
    { label: 'n8n' },
    { label: 'Docker' },
    { label: 'Git' },
  ],
};

export const CONTACT = {
  heading: ["Let's build ", 'something', ' together.'],
  sub: 'Yeni fırsatlara açığım — tam zamanlı roller ya da freelance projeler için ulaşabilirsin.',
};

export const FOOTER = ['(c) 2026 Burak Tanrıverdi, built in the terminal, shipped fast', 'last commit: az önce, main branch'];

// Bölüm listesi (arayüz etiketleri, kısa ve tarafsız)
export const SECTIONS = [
  { id: 'top', label: 'Giriş' },
  { id: 'about', label: 'Hakkında' },
  { id: 'experience', label: 'Yol' },
  { id: 'work', label: 'İşler' },
  { id: 'stack', label: 'Araçlar' },
  { id: 'contact', label: 'İletişim' },
];

// Diğer arayüz metinleri
export const UI = {
  skip: 'Ana içeriğe geç',
  scroll: 'Kaydır',
  chapter: 'Bölüm',
  github: 'GitHub',
  toTop: 'Başa dön',
  email: 'E-posta',
  linkedin: 'LinkedIn',
  live: 'Canlı site',
  source: 'Kaynak',
  project: 'Proje',
  menu: 'Bölümler',
  close: 'Kapat',
  noWebgl: '3B sahne bu cihazda çalışmıyor; içerik aşağıda.',
  musicOn: 'Müziği kapat',
  musicOff: 'Müziği aç',
};
