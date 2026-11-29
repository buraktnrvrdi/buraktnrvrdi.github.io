import { readRoute, routePath } from './routes.js'

const english = {
  'Bilgisayarlar': 'Computers',
  'Yazıcılar': 'Printers',
  'Kullanıcılar': 'Users',
  'Genel bakış': 'Overview',
  'Stoklar': 'Inventory',
  'Stok hareketleri': 'Stock movements',
  'Raporlar': 'Reports',
  'Cihaz': 'Device',
  'Kategori': 'Category',
  'Durum': 'Status',
  'Ürün': 'Product',
  'Stok': 'Stock',
  'Klipster video yükleme ekranı': 'Klipster upload screen',
  'Klipster fiyatlandırma ekranı': 'Klipster pricing screen',
  'Alsancak Yedek Parça mağaza görseli': 'Alsancak Yedek Parça store imagery',
  'Pektaş Yapı banyo koleksiyonu': 'Pektaş Yapı bathroom collection',
  'Lojistik Demo rota haritası': 'Logistics demo route map',

  'Gizlilik politikası': 'Privacy policy',
  'Özet': 'Summary',
  'Kapsam': 'Scope',
  'İhtiyaç': 'Challenge',
  'Uygulama': 'Solution',
  'Sonuç': 'Result',
  'Diğer projeler': 'See more projects',
  'Proje': 'Projects',
  'Deneyim': 'Work placements',
  'Geliştirme alanı': 'Development areas',
  'Proje görseli': 'Project visual',
  'Arayüz önizlemesi': 'Interface illustration',
  'Varlıklar': 'Assets',
  'Envanter': 'Inventory',
  'Cihazlar': 'Devices',
  'QR ile takip': 'QR tracking',
  'Gizlilik ve iletişim': 'Privacy and contact',
  'İletişim formu sayfa üzerinde mesaj göndermez. Girdiğiniz bilgiler, kendi e-posta uygulamanızda bir taslak oluşturmak için kullanılır.': 'The contact form does not send messages from the site. Your entries are used to open a draft in your email application.',
  'Sayfa, 3B sahneyi çalıştırmak ve yazı tiplerini göstermek için Spline ve Google Fonts üzerinden dosyalar yükler. Proje ve sosyal profil bağlantıları ilgili harici siteleri açar.': 'The site loads resources from Spline and Google Fonts to display the 3D scenes and typefaces. Project and social links open their respective external sites.',

  'Ana Sayfa': 'Home',
  'Projeler': 'Work',
  'Hakkımda': 'About',
  'İletişim': 'Contact',
  'Portfolyo': 'Portfolio',
  'Ana içeriğe geç': 'Skip to content',
  'Ana menü': 'Main navigation',
  'Menüyü aç': 'Open menu',
  'Menüyü kapat': 'Close menu',
  'Projeyi incele': 'See project',
  'Tüm projeler': 'All projects',
  'Sonraki proje': 'Next project',
  'Seçili projeler': 'Recent work',
  'Son projeler': 'Recent projects',
  'Web ve masaüstü uygulamalarından seçili çalışmalar.': 'Selected work across web and desktop applications.',
  'Teknolojiler': 'Technologies',
  'Siteyi aç': 'Visit website',
  'Kaynak kodu': 'Source code',
  'Video klipleme': 'Video clipping',
  'Envanter yönetimi': 'Inventory management',
  'Depo yönetimi': 'Warehouse management',
  'E-ticaret': 'E-commerce',
  'Lojistik': 'Logistics',
  'Masaüstü': 'Desktop',
  'Mobil': 'Mobile',
  'Full-stack yazılım': 'Full-stack software',
  'geliştirici.': 'developer.',
  'Full-stack geliştirici.': 'Full-stack developer.',
  'Web, masaüstü ve mobil uygulamaları': 'I build web, desktop and mobile',
  'uçtan uca geliştiriyorum.': 'applications end to end.',
  'Web, masaüstü ve mobil uygulamaları uçtan uca geliştiriyorum.': 'I build web, desktop and mobile applications end to end.',
  'Yeni mezun bir yazılım geliştiricisiyim.': 'I’m a recent graduate and software developer.',
  'Daha fazlası': 'Learn more',
  'Neler geliştiriyorum?': 'What I do',
  'Geliştirme alanları': 'Development areas',
  'Teknik beceriler': 'Technical skills',
  'Web uygulamaları ve e-ticaret siteleri geliştiriyorum.': 'I build web applications and e-commerce websites.',
  'Envanter ve depo yönetimi gibi günlük iş süreçleri için masaüstü uygulamaları geliştiriyorum.': 'I build desktop applications for day-to-day operations such as inventory and warehouse management.',
  'Mobil Teknolojileri eğitimimde edindiğim birikimle mobil uygulamalar geliştiriyorum.': 'I build mobile applications drawing on my studies in Mobile Technologies.',
  'Yazılım geliştirici': 'Software developer',
  'Web / Masaüstü / Mobil': 'Web / Desktop / Mobile',
  'Tekirdağ, Türkiye': 'Tekirdağ, Türkiye',
  'Birlikte çalışalım.': 'Let’s work together.',
  'İletişime geç': 'Get in touch',
  'Aklındaki projeyi ya da iş fırsatını konuşalım.': 'Let’s talk about your project or job opportunity.',
  'Yeni fırsatlara açığım — staj sonrası tam zamanlı roller ya da freelance projeler için ulaşabilirsin.': 'I’m open to full-time opportunities after my internship and to freelance projects.',
  'Ad soyad': 'Name',
  'Şirket': 'Company',
  'E-posta': 'Email',
  'Tahmini bütçe': 'Estimated budget',
  'Seçiniz': 'Select a range',
  '€2.500 altı': 'Under €2,500',
  '€10.000 üzeri': 'Over €10,000',
  'Nasıl yardımcı olabilirim?': 'How can I help?',
  'Form, mesaj taslağını e-posta uygulamanda açar.': 'This form opens a message draft in your email app.',
  'E-posta taslağı aç': 'Open email draft',
  'Portfolyo iletişim': 'Portfolio enquiry',
  'Bütçe': 'Budget',
  'Sayfa yükleniyor': 'Loading page',
}

const projectDescriptions = {
  klipster: '<strong>AI-powered</strong> video clipping SaaS that turns long videos into captioned vertical clips. Live at klipster.com.tr.',
  'bilgi-islem-app': '<strong>Desktop</strong> asset management for IT departments, with QR code tracking.',
  btsoftdepo: 'Warehouse management for factories, with barcode support and <strong>AI stock forecasting</strong>.',
  'alsancak-yedek-parca': 'Auto parts e-commerce with a <strong>vehicle finder</strong> by make, model and year.',
  'pektas-yapi': 'Building materials e-commerce with a <strong>real-time cost calculator</strong> tailored to the product.',
  'lojistik-demo': 'A <strong>demo website</strong> for logistics companies, with transport routes on a globe and air, sea and land freight services.',
}

const experienceDescriptions = {
  'Zinca Metal': 'IT support specialist responsible for IT processes in a factory environment.',
  'Çetin Group': 'IT intern working on inventory, support and internal tools.',
  'Trakya Üniversitesi': 'Graduated in Mobile Technologies.',
}

const base = import.meta.env.BASE_URL
export const { language, parameters } = readRoute(location.pathname, new URLSearchParams(location.search), base)

export const msg = text => language === 'en' ? english[text] ?? text : text
export const projectDescription = project => language === 'en' ? projectDescriptions[project.name] : project.desc
export const experienceDescription = row => language === 'en' ? experienceDescriptions[row.org] : row.desc
export const aboutDescription = original => language === 'en'
  ? 'I’m currently an IT intern at <strong>Çetin Group</strong>. I also build desktop, mobile and web projects and share them on <strong>GitHub</strong>.'
  : original

export function href(route = {}, locale = language) {
  return base + routePath(route, locale)
}
