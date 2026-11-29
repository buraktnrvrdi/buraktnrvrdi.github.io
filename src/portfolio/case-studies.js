const studies = {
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
