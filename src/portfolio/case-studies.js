const studies = {
  clickward: [
    ['Müşterilerinin çoğu Google reklamlarından gelen bir oto kurtarma işletmesinde her tıklama para yazıyor. Müşteri olmayan birinin tekrar tekrar tıklaması bütçeyi eritiyor, aceleyle engellemek ise gerçek müşteriyi kaybettirebiliyor.', 'A towing company gets most of its customers from Google Ads, and every click costs money. Repeated clicks from someone who is not a customer drain the budget, while blocking too eagerly can cost a real one.'],
    ['Siteye eklenen küçük bir betik ziyaretleri kaydediyor. Sistem birkaç işareti birlikte değerlendirip şüpheli olanları nedenleriyle listeliyor, arama ya da WhatsApp düğmesine basmış olanlar için “müşteri olabilir” uyarısı veriyor. Onaylanan IP’leri Google Ads’in hariç tutma listesine aktaran bir betik de var.', 'A small script on the site records visits. The system weighs several signals together, lists suspicious visits with the reasons, and warns that someone “may be a customer” if they tapped the call or WhatsApp button. A script can also copy approved IPs to the Google Ads exclusion list.'],
    ['İşletme sahibi kimin aradığını, hangi anahtar kelimenin müşteri getirdiğini ve o an sitede kimin olduğunu tek panelden görüyor. Kaynak kodu kapalı; ekran görüntüleri örnek veriyle hazırlandı.', 'The owner sees who called, which keywords bring customers and who is on the site right now, all in one dashboard. The source code is private, and the screenshots use sample data.'],
  ],
  nemere: [
    ['Bir kod deposunu tek bir yapay zekâ oturumuyla incelemek; kod, test ve dokümantasyon arasındaki çelişkileri gözden kaçırabiliyor.', 'Reviewing a repository in a single AI session can miss conflicts between code, tests and documentation.'],
    ['Nemere, kod, test kapsamı ve dokümantasyon uzmanlarını Codex ya da Claude Code ile paralel çalıştırıyor; koordinatör raporları birleştirip çelişkileri kanıtlarıyla işaretliyor. Oturumlar, araç çağrıları ve rapor devri SwiftUI ile çizilen canlı bir haritada izleniyor.', 'Nemere runs code, test-coverage and documentation specialists in parallel through Codex or Claude Code; a coordinator merges their reports and flags conflicts with evidence. Sessions, tool calls and hand-offs are shown on a live map drawn in SwiftUI.'],
    ['Tek tıkla başlayan inceleme, birleşik bir rapor ve JSON olarak dışa aktarılabilen olay kaydıyla bitiyor; hesap gerektirmeyen bir demo modu da var.', 'A one-click review ends in a merged report and an event log you can export as JSON, with a demo mode that needs no account.'],
  ],
  dublestudio: [
    ['Türkiye’deki işletmelere web ve mobil hizmet sunan bir dijital stüdyonun, işini ilk saniyede anlatan bir vitrine ihtiyacı vardı.', 'A digital studio serving businesses in Türkiye needed a showcase that explains its work in the first second.'],
    ['Site, 3B metal küp ve hareketli efektlerle “Tek dokunuş. Duble etki.” mesajını öne çıkarıyor; hizmetler, işler, süreç ve ücretsiz demo talebi tek akışta sunuluyor.', 'The site leads with the “One touch. Double impact.” message using a 3D metal cube and motion effects, and presents services, work, process and a free demo request in one flow.'],
    ['Ziyaretçiler hizmetleri inceleyip doğrudan ücretsiz demo isteyebiliyor; site Netlify üzerinde yayında.', 'Visitors can explore the services and request a free demo directly; the site is live on Netlify.'],
  ],
  'randevu-botu': [
    ['Kuaför ve berber salonları gün boyu telefon ve mesajla gelen randevu taleplerini elle yönetiyor.', 'Hair salons and barbers handle booking requests by phone and message all day.'],
    ['Müşteriler salonun WhatsApp numarasına yazıyor; yapay zekâ destekli bot boş saatleri gösterip randevuyu Supabase’e kaydediyor. Salon, hizmetleri ve çalışma saatlerini panelden yönetiyor.', 'Customers message the salon on WhatsApp; an AI-powered bot shows free slots and saves the booking to Supabase. The salon manages services and hours from a dashboard.'],
    ['Randevu alma, iptal ve takvim takibi salon sahibinin müdahalesine gerek kalmadan otomatik ilerliyor.', 'Booking, cancellation and calendar tracking run automatically without the owner stepping in.'],
  ],
  'ai-ops-demos': [
    ['Dış ticaret ekipleri her gün onlarca fatura, packing list ve e-postayı elle okuyup sisteme giriyor.', 'Trade teams read dozens of invoices, packing lists and emails by hand every day.'],
    ['PDF’lerden alanlar yapay zekâyla çıkarılıp kurallarla doğrulanıyor; n8n ajanı gelen kutusunu tarayıp her e-postayı sınıflandırıyor ve yanıt taslağı hazırlıyor. Hiçbir e-posta insan onayı olmadan gönderilmiyor.', 'Fields are extracted from PDFs with AI and checked with rules; an n8n agent scans the inbox, classifies each email and drafts a reply. Nothing is sent without human approval.'],
    ['Sentetik veriyle yapılan testte kusurlu belgelerin tamamı incelemeye düştü, belgelerin yarısından fazlası insan eli değmeden onaylandı.', 'In a synthetic-data test every faulty document was flagged for review and over half were approved without manual work.'],
  ],
  'duble-musteri-bulucu': [
    ['Küçük işletmelere ulaşmak isteyenler potansiyel müşteri listesini elle araştırarak hazırlıyor.', 'People who sell to small businesses build their lead lists by hand.'],
    ['Uygulama sektör ve konuma göre OpenStreetMap verisinden işletmeleri buluyor, web sitelerinden iletişim bilgilerini otomatik tamamlıyor ve kayıtları SQLite’ta tutuyor.', 'The app finds businesses by sector and location from OpenStreetMap, fills in contact details from their websites and stores records in SQLite.'],
    ['Saatler süren liste hazırlığı birkaç tıklamalık bir aramaya dönüşüyor ve satış süreci aynı uygulamadan takip ediliyor.', 'Hours of list building become a quick search, and the sales pipeline is tracked in the same app.'],
  ],
  'slice-slide': [
    ['Kısa oturumlarda oynanabilen ama düşündüren bir mobil bulmaca oyunu tasarlamak istedim.', 'I wanted a mobile puzzle game that works in short sessions but still makes you think.'],
    ['Oyuncu parmağıyla kristalleri hedef oranlara göre kesiyor; her sezon yeni bir mekanik, kodla üretilen müzik ve efektler getiriyor.', 'Players slice crystals into target proportions; each season adds a new mechanic, with music and effects generated in code.'],
    ['5 sezon, 300 bölüm, günlük meydan okuma ve Game Center sıralamalarıyla Türkçe ve İngilizce oynanabiliyor.', '5 seasons, 300 levels, a daily challenge and Game Center leaderboards, playable in Turkish and English.'],
  ],
  klipster: [
    ['Uzun bir videodan kısa, dikey klipler hazırlarken video kesme ve altyazı oluşturma ayrı işler haline gelebiliyor.', 'Cutting short vertical clips from a long video and preparing captions can become separate tasks.'],
    ['Klipster, video işleme akışını FastAPI ile birleştiriyor ve Whisper ile altyazı üretiyor.', 'Klipster combines its video workflow with FastAPI and uses Whisper to generate captions.'],
    ['Uzun videolardan altyazılı dikey klipler üreten uygulama klipster.com.tr üzerinden kullanılabiliyor.', 'The tool creates captioned vertical clips from long videos and is available at klipster.com.tr.'],
  ],
  'bilgi-islem-app': [
    ['IT ekipleri, cihaz envanterine ve cihazların kayıtlarına tek yerden ulaşmak istiyor.', 'IT teams need a central view of their devices and asset records.'],
    ['Masaüstü uygulaması envanter verilerini SQLite’ta saklıyor ve cihazları QR kodlarıyla takip ediyor.', 'The desktop app stores inventory records in SQLite and tracks devices with QR codes.'],
    ['Cihaz kayıtları ve QR ile takip aynı araçta bir araya geliyor.', 'Device records and QR tracking are available in one tool.'],
  ],
  btsoftdepo: [
    ['Depo ekipleri stok girişlerini kaydetmek ve stok durumunu görmek için bir araca ihtiyaç duyuyor.', 'Warehouse teams need a tool for recording stock movements and checking inventory.'],
    ['Masaüstü uygulaması barkod desteği, Excel işlemleri ve yapay zekâ destekli stok tahminini bir araya getiriyor.', 'The desktop app combines barcode support, Excel workflows and AI-assisted stock forecasting.'],
    ['Stok takibi ve tahmin aynı masaüstü uygulamasından yapılabiliyor.', 'Teams can track inventory and view forecasts from the same desktop application.'],
  ],
  'alsancak-yedek-parca': [
    ['Müşterilerin oto yedek parça kataloğunda araçlarına uygun ürünleri bulması gerekiyor.', 'Customers need to find compatible parts in the catalogue.'],
    ['Shopify mağazasına marka, model ve üretim yılına göre çalışan bir araç filtresi ekledim.', 'I added a make, model and year filter to the Shopify store.'],
    ['Alışveriş yapanlar kataloğu kendi araçlarına göre daraltabiliyor.', 'Shoppers can narrow the catalogue to fit their vehicle.'],
  ],
  'pektas-yapi': [
    ['Yapı malzemesi alışverişinde toplam tutar, seçilen ürüne ve ihtiyaç duyulan miktara bağlı.', 'The total cost of building materials depends on the selected product and needed quantity.'],
    ['Shopify mağazasına seçilen ürüne göre tutarı güncelleyen bir hesaplama aracı ekledim.', 'I added a calculator to the Shopify store that updates the total for the selected product.'],
    ['Müşteriler seçtikleri ürünün maliyetini alışveriş sırasında görebiliyor.', 'Customers can see the cost of their selection while shopping.'],
  ],
  'lojistik-demo': [
    ['Bir lojistik sitesi hem taşıma türlerini hem de rotaları anlaşılır şekilde göstermeli.', 'A logistics site needs to explain transport modes and show their routes.'],
    ['Demo, hava, deniz ve kara yolu hizmetlerini etkileşimli bir dünya küresiyle sunuyor.', 'The demo presents air, sea and road freight services with an interactive globe.'],
    ['Ziyaretçiler hizmetleri tek sayfada inceleyip rotaları küre üzerinde görebiliyor.', 'Visitors can explore the services on one page and view routes on the globe.'],
  ],
}

export function caseStudy(project, language) {
  const label = ['İhtiyaç', 'Uygulama', 'Sonuç']
  return studies[project.name].map((copy, index) => [label[index], copy[language === 'en' ? 1 : 0]])
}
