/* Everything the page says about the districts. To change a text, edit it here.
   models: names from js/models.js, in the same order as the texts and as PLACES in tools/build_map.py
   pop: [year, people] from the TÜİK address-based register */
export const PROVINCES={
  edirne:{name:'Edirne',tr:'Osmanlı başkentliği yapmış, iki sınır komşusu olan il.',en:'A former Ottoman capital, bordering both Greece and Bulgaria.'},
  kirklareli:{name:'Kırklareli',tr:'Istranca ormanları ve Karadeniz kıyısı.',en:'Strandzha forests and a Black Sea coast.'},
  tekirdag:{name:'Tekirdağ',tr:'İki denize kıyısı olan sanayi, tarım ve bağ ili.',en:'Industry, farmland and vineyards, with coasts on two seas.'}
};
export const DISTRICTS={
  "Edirne Merkez":{prov:"edirne",tint:"#d9795a",models:["selimiye","complex","gar","kirkpinar"],pop:[[2022,191470],[2025,200753]],
    tr:[
      "Osmanlı'nın eski başkenti. Tunca ve Meriç burada buluşuyor.",
      ["Selimiye Camii","Mimar Sinan'ın \"ustalık eserim\" dediği cami, UNESCO Dünya Mirası listesinde."],
      ["II. Bayezid Külliyesi","1488'de yapıldı. Hastalar burada müzik ve su sesiyle tedavi ediliyordu."],
      ["Karaağaç","Eski Edirne Garı ve Lozan Anıtı bu mahallede."],
      ["Kırkpınar","1361'e dayandırılan yağlı güreş geleneği, UNESCO Somut Olmayan Kültürel Miras listesinde."]],
    en:[
      "A former Ottoman capital, where the Tunca and Maritsa rivers meet.",
      ["Selimiye Mosque","The architect Sinan called it his masterpiece. It is on the UNESCO World Heritage List."],
      ["Bayezid II Complex","Built in 1488. Patients here were treated with music and the sound of water."],
      ["Karaağaç","The old Edirne railway station and the Lausanne Monument are in this quarter."],
      ["Kırkpınar","An oil-wrestling tradition dated to 1361, on the UNESCO list of intangible heritage."]]},
  "Keşan":{prov:"edirne",tint:"#eaa07c",models:["beach","mosque","forest"],pop:[[2022,83874],[2025,85259]],
    tr:[
      "Edirne'nin güneydeki ticaret merkezi. Saros Körfezi'ne kıyısı var.",
      ["Erikli","Saros Körfezi'nde mavi bayraklı kumsal."],
      ["Hersekzade Ahmet Paşa Camii","İlçenin öne çıkan Osmanlı yapısı."],
      ["Gökçetepe","Körfezin üstünde, çamların arasında tabiat parkı."]],
    en:[
      "The trading centre of southern Edirne, with a coast on the Gulf of Saros.",
      ["Erikli","A Blue Flag beach on the Gulf of Saros."],
      ["Hersekzade Ahmet Pasha Mosque","The best-known Ottoman building in the district."],
      ["Gökçetepe","A nature park among pines above the gulf."]]},
  "Uzunköprü":{prov:"edirne",tint:"#e58a6b",models:["longbridge","train","sunflower"],pop:[[2022,59351],[2025,59085]],
    tr:[
      "Adını Ergene üzerindeki taş köprüden alıyor.",
      ["Uzun Köprü","II. Murad döneminde, 1443'te tamamlandı. 174 kemerliydi ve ilk uzunluğu 1.392 metreydi."],
      ["Demiryolu","Yunanistan'a giden hat ilçeden geçiyor."],
      ["Ayçiçeği tarlaları","Ergene ovasının yaz rengi."]],
    en:[
      "Named after the stone bridge over the Ergene.",
      ["The Long Bridge","Finished in 1443 under Murad II. It had 174 arches and was first 1,392 metres long."],
      ["The railway","The line to Greece runs through the district."],
      ["Sunflower fields","The summer colour of the Ergene plain."]]},
  "İpsala":{prov:"edirne",tint:"#c98a78",models:["rice","gate","mosque"],pop:[[2022,26148],[2025,25278]],
    tr:[
      "Pirinciyle tanınan sınır ilçesi.",
      ["Çeltik ovası","Meriç kıyısındaki tarlalarda İpsala pirinci yetişiyor."],
      ["İpsala Sınır Kapısı","Yunanistan'a açılan karayolu kapısı."],
      ["Alaca Mustafa Paşa Camii","Tek kubbeli, tek minareli Osmanlı camisi."]],
    en:[
      "A border district known for its rice.",
      ["Rice plain","İpsala rice grows in the fields beside the Maritsa."],
      ["İpsala border gate","The road crossing into Greece."],
      ["Alaca Mustafa Pasha Mosque","An Ottoman mosque with one dome and one minaret."]]},
  "Havsa":{prov:"edirne",tint:"#f0b592",models:["complex","sunflower"],pop:[[2022,17969],[2025,17302]],
    tr:[
      "Edirne ile İstanbul arasındaki eski yolun durağı.",
      ["Sokullu Külliyesi","Sokullu Mehmet Paşa'nın yaptırdığı, Mimar Sinan'ın eseri olan yapı topluluğu."],
      ["Ayçiçeği tarlaları","İlçenin çevresini saran geniş ekili alanlar."]],
    en:[
      "A stop on the old road between Edirne and Istanbul.",
      ["Sokullu Complex","Commissioned by Sokullu Mehmed Pasha and designed by Sinan."],
      ["Sunflower fields","Wide fields all around the district."]]},
  "Meriç":{prov:"edirne",tint:"#d6745f",models:["melon","rice"],pop:[[2022,12841],[2025,12329]],
    tr:[
      "Adını batı sınırını çizen nehirden alıyor.",
      ["Meriç kara kavunu","İlçenin en bilinen ürünü. Yer fıstığı da yetişiyor."],
      ["Çeltik tarlaları","Nehir boyunca uzanan sulak tarlalar."]],
    en:[
      "Named after the river that draws its western border.",
      ["Meriç black melon","The best-known crop of the district. Peanuts grow here too."],
      ["Rice fields","Wet fields along the river."]]},
  "Enez":{prov:"edirne",tint:"#eec0a2",models:["castle","beach","gala"],pop:[[2022,10488],[2025,10399]],
    tr:[
      "Meriç'in Ege'ye döküldüğü köşe, antik Ainos.",
      ["Enez Kalesi","Defalarca onarılan kale. İçindeki Ayasofya, Fatih Camii adıyla da biliniyor."],
      ["Enez sahili","Ege'ye bakan uzun kumsal."],
      ["Gala Gölü","Göçmen kuşların uğradığı sulak alan ve millî park."]],
    en:[
      "The corner where the Maritsa meets the Aegean, ancient Ainos.",
      ["Enez Castle","A castle repaired many times. The Hagia Sophia inside it is also called the Fatih Mosque."],
      ["Enez beach","A long sandy beach on the Aegean."],
      ["Lake Gala","A wetland and national park visited by migrating birds."]]},
  "Süloğlu":{prov:"edirne",tint:"#df9f86",models:["dam","wheat"],pop:[[2022,6348],[2025,6101]],
    tr:[
      "Edirne'nin kuzeyinde küçük bir tarım ilçesi.",
      ["Süloğlu Barajı","Adını ilçeden alan baraj gölü."],
      ["Buğday tarlaları","Hafif tepelerin üzerindeki ekili alanlar."]],
    en:[
      "A small farming district north-east of Edirne.",
      ["Süloğlu Dam","A reservoir that takes its name from the district."],
      ["Wheat fields","Fields over gentle hills."]]},
  "Lalapaşa":{prov:"edirne",tint:"#c77d63",models:["dolmen","farm"],pop:[[2022,6225],[2025,5932]],
    tr:[
      "İlin nüfusu en az olan ilçesi, Bulgaristan sınırında.",
      ["Dolmenler","Büyük taş levhalardan kurulu tarih öncesi mezarlar."],
      ["Çiftlikler","Köylerde hayvancılık sürüyor."]],
    en:[
      "The least populous district of the province, on the Bulgarian border.",
      ["Dolmens","Prehistoric tombs built from large stone slabs."],
      ["Farms","Livestock farming goes on in the villages."]]},
  "Kırklareli Merkez":{prov:"kirklareli",tint:"#8dbb63",models:["complex","village","forest"],pop:[[2023,112323],[2024,114800],[2025,114710]],
    tr:[
      "Istrancaların eteğindeki il merkezi.",
      ["Hızırbey Külliyesi","1383'te yapılan cami, hamam ve arasta."],
      ["Aşağı Pınar","Neolitik köyün canlandırıldığı açık hava alanı."],
      ["Istranca ormanları","Kuzeyde, sınıra kadar uzanan ormanlar."]],
    en:[
      "The provincial capital at the foot of the Strandzha hills.",
      ["Hızırbey Complex","A mosque, bath and bazaar built in 1383."],
      ["Aşağı Pınar","An open-air site that brings a Neolithic village back to life."],
      ["Strandzha forests","Woods that run north to the border."]]},
  "Lüleburgaz":{prov:"kirklareli",tint:"#a8c96a",models:["mosque","factory","bridge"],pop:[[2023,155670],[2024,156648],[2025,157136]],
    tr:[
      "İlin en kalabalık ilçesi, il merkezinden de büyük.",
      ["Sokullu Külliyesi","1570 tarihli cami, hamam, medrese ve kervansaray."],
      ["Sanayi","Fabrikalar ilçeyi göç alan bir merkeze dönüştürdü."],
      ["Sokullu Köprüsü","Mimar Sinan'ın taş köprüsü."]],
    en:[
      "The most populous district of the province, larger than the capital itself.",
      ["Sokullu Complex","A mosque, bath, school and caravanserai from 1570."],
      ["Industry","Factories made the district a place people move to."],
      ["Sokullu Bridge","A stone bridge by the architect Sinan."]]},
  "Babaeski":{prov:"kirklareli",tint:"#bdd07a",models:["mosque","bridge","factory"],pop:[[2023,46595],[2024,46656],[2025,46355]],
    tr:[
      "Eski İstanbul yolunun üzerinde, ovanın ortasında.",
      ["Cedid Ali Paşa Camii","Mimar Sinan'ın 1560'larda yaptığı cami. \"Selimiye'nin minyatürü\" diye anılıyor."],
      ["Babaeski Köprüsü","1633'te, IV. Murad döneminde yapıldı."],
      ["Alpullu Şeker Fabrikası","1926'da üretime başlayan, Türkiye'nin ilk şeker fabrikalarından."]],
    en:[
      "On the old Istanbul road, in the middle of the plain.",
      ["Cedid Ali Pasha Mosque","Built by Sinan in the 1560s and often called a miniature Selimiye."],
      ["Babaeski Bridge","Built in 1633 under Murad IV."],
      ["Alpullu Sugar Factory","One of the first sugar factories in Turkey, opened in 1926."]]},
  "Vize":{prov:"kirklareli",tint:"#6fa95a",models:["basilica","theatre","cave","castle"],pop:[[2023,29466],[2024,29024],[2025,28769]],
    tr:[
      "Sakin Şehir (Cittaslow) ağının üyesi. Kıyıköy ile Karadeniz'e açılıyor.",
      ["Küçük Ayasofya","Bizans kilisesiyken camiye çevrilen yapı, Gazi Süleyman Paşa Camii adıyla da biliniyor."],
      ["Antik tiyatro","Roma döneminden kalan tiyatro."],
      ["Aya Nikola Manastırı","Kıyıköy'de kayaya oyulmuş manastır."],
      ["Vize Kalesi","Eski şehri çevreleyen surların kalıntıları."]],
    en:[
      "A member of the Cittaslow network of slow cities. It reaches the Black Sea at Kıyıköy.",
      ["Little Hagia Sophia","A Byzantine church turned into a mosque, also called the Gazi Süleyman Pasha Mosque."],
      ["Ancient theatre","A theatre left from Roman times."],
      ["St Nicholas Monastery","A monastery cut into the rock at Kıyıköy."],
      ["Vize Castle","Remains of the walls around the old town."]]},
  "Pınarhisar":{prov:"kirklareli",tint:"#7db25f",models:["castle","forest"],pop:[[2023,17738],[2024,17499],[2025,17694]],
    tr:[
      "Ova ile Istrancalar arasında, pınarlarıyla anılan ilçe.",
      ["Pınarhisar Kalesi","İlçeye adını veren hisarın kalıntıları."],
      ["Istranca yamaçları","Trakya'nın en yüksek tepeleri bu ilçe ile Demirköy arasında."]],
    en:[
      "Between the plain and the Strandzha hills, a district known for its springs.",
      ["Pınarhisar Castle","Remains of the fortress that gave the town its name."],
      ["Strandzha slopes","The highest hills of Thrace rise between here and Demirköy."]]},
  "Demirköy":{prov:"kirklareli",tint:"#4f9455",models:["cave","longoz","foundry","beach"],pop:[[2023,9656],[2024,8970],[2025,9364]],
    tr:[
      "Ormanın, mağaranın ve Karadeniz'in ilçesi.",
      ["Dupnisa Mağarası","Yaklaşık 3 km uzunluğunda. 2003'te ziyarete açıldı, yarasalar için kışın kapanıyor."],
      ["İğneada longozu","Suyun bastığı nadir ormanlardan, millî park."],
      ["Fatih Dökümhanesi","Osmanlı döneminden kalan demir dökümhanesi, Fatih Sultan Mehmet'le anılıyor."],
      ["İğneada sahili","Sınıra yakın uzun Karadeniz kumsalı."]],
    en:[
      "A district of forest, caves and the Black Sea.",
      ["Dupnisa Cave","About 3 km long. Open to visitors since 2003, and closed in winter for its bats."],
      ["İğneada floodplain forest","One of the rare woods that stand in water, and a national park."],
      ["Fatih Foundry","An Ottoman iron foundry linked with Mehmed the Conqueror."],
      ["İğneada beach","A long Black Sea beach near the border."]]},
  "Pehlivanköy":{prov:"kirklareli",tint:"#d2d98a",models:["fair","train"],pop:[[2023,3400],[2024,3278],[2025,3276]],
    tr:[
      "İlin en küçük ilçesi, ama panayırı bütün Trakya'yı topluyor.",
      ["Pavli Panayırı","1910'dan beri her sonbaharda kuruluyor. Gelenler römorklarda konaklıyor."],
      ["Pehlivanköy Garı","Eski Avrupa demiryolunun durağı."]],
    en:[
      "The smallest district of the province by area, with a fair that draws all of Thrace.",
      ["Pavli Fair","Held every autumn since 1910. Visitors stay overnight in farm trailers."],
      ["Pehlivanköy station","A stop on the old railway to Europe."]]},
  "Kofçaz":{prov:"kirklareli",tint:"#5da065",models:["village","dolmen"],pop:[[2023,2308],[2024,2156],[2025,2291]],
    tr:[
      "Trakya'nın nüfusu en az olan ilçesi, Istrancaların içinde.",
      ["Orman köyleri","Balkan köylerini andıran küçük yerleşimler."],
      ["Tümülüs ve dolmenler","İlçenin çevresine dağılmış eski mezarlar."]],
    en:[
      "The least populous district in Thrace, inside the Strandzha hills.",
      ["Forest villages","Small settlements that recall Balkan villages."],
      ["Tumuli and dolmens","Ancient tombs scattered around the district."]]},
  "Süleymanpaşa":{prov:"tekirdag",tint:"#f0b93a",models:["mosque","port","house","house2","kofte","cherry"],pop:[[2023,219230],[2024,223068],[2025,226582]],
    tr:[
      "İl merkezi. Liman, çarşı ve müzeler Marmara kıyısında yan yana.",
      ["Rüstem Paşa Camii","Mimar Sinan'ın 1500'lerin ortasında yaptığı, tek şerefeli minaresi olan cami."],
      ["Asyaport","2015'te açılan konteyner limanı."],
      ["Rákóczi Müzesi","Macar prensi II. Ferenc Rákóczi'nin sürgün yıllarını anlatan tarihi ev."],
      ["Namık Kemal Evi","Şairin 1840'ta doğduğu şehirde, onun anısına eski Tekirdağ evi biçiminde yapılan müze."],
      ["Tekirdağ köftesi","Coğrafi işaretli. Hazırlandıktan sonra 24 saat dinlendirilip kömür ateşinde pişiriliyor."],
      ["Kiraz Festivali","Her haziranda düzenleniyor. İlk kez 1962'de Kiraz Cümbüşü adıyla yapıldı."]],
    en:[
      "The provincial capital, with its port, bazaar and museums along the Marmara shore.",
      ["Rüstem Pasha Mosque","Built by the architect Sinan in the mid-1500s, with a single-balcony minaret."],
      ["Asyaport","A container port opened in 2015."],
      ["Rákóczi Museum","The house that tells of the exile of the Hungarian prince Ferenc Rákóczi II."],
      ["Namık Kemal House","A museum in the form of an old Tekirdağ house, for the poet born in the city in 1840."],
      ["Tekirdağ meatballs","A protected local product, rested for 24 hours and grilled over charcoal."],
      ["Cherry Festival","Held every June. It began in 1962 as the Cherry Revels."]]},
  "Çorlu":{prov:"tekirdag",tint:"#e8a94a",models:["mosque","airport","factory"],pop:[[2023,294020],[2024,300296],[2025,306939]],
    tr:[
      "İlin en kalabalık ilçesi ve sanayi merkezlerinden biri.",
      ["Süleymaniye Camii","Kanuni Sultan Süleyman döneminden, 1521 tarihli cami."],
      ["Çorlu Havalimanı","İlin havalimanı."],
      ["Deri sanayisi","Ergene havzasındaki deri sanayisi Çorlu'da toplanıyor."]],
    en:[
      "The most populous district and one of the industrial centres.",
      ["Süleymaniye Mosque","A mosque dated 1521, from the reign of Suleiman the Magnificent."],
      ["Çorlu Airport","The airport of the province."],
      ["Leather industry","Leather production in the Ergene basin gathers around Çorlu."]]},
  "Çerkezköy":{prov:"tekirdag",tint:"#e3c65a",models:["factory","train"],pop:[[2023,213243],[2024,218926],[2025,223975]],
    tr:[
      "İlin yüzölçümü en küçük ilçesi, ama nüfusta üçüncü. Fabrikalar ve demiryolu etrafında büyüdü.",
      ["Organize sanayi bölgesi","1970'lerde kuruldu. Tekstil, kimya, ilaç ve elektronik bir arada, bir bölümü Kapaklı sınırında."],
      ["Demiryolu","İstanbul'u Kapıkule üzerinden Avrupa'ya bağlayan hat ilçeden geçiyor."]],
    en:[
      "The smallest district of the province by area, yet third by population. It grew around factories and the railway.",
      ["Organised industrial zone","Founded in the 1970s. Textiles, chemicals, medicine and electronics, partly inside Kapaklı."],
      ["The railway","The line that links Istanbul to Europe through Kapıkule crosses the district."]]},
  "Kapaklı":{prov:"tekirdag",tint:"#d8b24a",models:["blocks","factory","lake"],pop:[[2023,142662],[2024,147610],[2025,152509]],
    tr:[
      "2012'deki yasayla Çerkezköy'den ayrılıp ilçe oldu. İlin en hızlı büyüyen yerlerinden.",
      ["Büyüyen şehir","Nüfusu 2024'ten 2025'e yaklaşık 4.900 kişi arttı."],
      ["Sanayi alanları","Kapaklı ve Veliköy organize sanayi bölgeleri bu tarafta."],
      ["Kazak Gölü","Yürüyüş yolları ve çardaklarıyla ilçenin dinlenme yeri."]],
    en:[
      "Split from Çerkezköy by a 2012 law. Among the fastest-growing places in the province.",
      ["A growing town","It gained about 4,900 people from 2024 to 2025."],
      ["Industrial areas","The Kapaklı and Veliköy industrial zones are on this side."],
      ["Kazak Lake","The place to unwind in the district, with walking paths and arbours."]]},
  "Ergene":{prov:"tekirdag",tint:"#e0cf6b",models:["bridge","factory","wheat"],pop:[[2023,68695],[2024,68526],[2025,68648]],
    tr:[
      "Adını içinden geçen nehirden alıyor. 2012'deki yasayla Çorlu'dan ayrılıp ilçe oldu.",
      ["Ergene Nehri","Istrancaların eteğinden doğup batıya akan, Trakya'nın ana akarsuyu."],
      ["Velimeşe OSB","Ergene havzasındaki organize sanayi bölgelerinden biri."],
      ["Buğday tarlaları","Fabrikaların arasında tarım da sürüyor."]],
    en:[
      "Named after the river that runs through it. Split from Çorlu by a 2012 law.",
      ["Ergene River","The main river of Thrace, rising below the Strandzha hills and flowing west."],
      ["Velimeşe industrial zone","One of the organised industrial zones of the Ergene basin."],
      ["Wheat fields","Farming goes on between the factories."]]},
  "Hayrabolu":{prov:"tekirdag",tint:"#f4d04e",models:["sunflower","dessert","wheat"],pop:[[2023,30930],[2024,30084],[2025,29706]],
    tr:[
      "Geniş ovaların ve ayçiçeğinin ilçesi. İlin nüfusu en az olan ilçesi.",
      ["Ayçiçeği tarlaları","Yazın ovayı sarıya boyayan, ilçenin simgesi olan ürün."],
      ["Hayrabolu tatlısı","İlçenin adını taşıyan, peynirli ve şerbetli tatlı."],
      ["Tahıl ovası","Ayçiçeğiyle dönüşümlü ekilen geniş buğday tarlaları."]],
    en:[
      "A district of wide plains and sunflowers, the least populous in the province.",
      ["Sunflower fields","The crop that turns the plain yellow in summer."],
      ["Hayrabolu dessert","A syrup-soaked cheese dessert that carries the name of the town."],
      ["Grain plain","Wide wheat fields, sown in turn with sunflowers."]]},
  "Malkara":{prov:"tekirdag",tint:"#cfa94e",models:["farm","wheat","cheese"],pop:[[2023,51406],[2024,50727],[2025,50123]],
    tr:[
      "İlin yüzölçümü en büyük ilçesi. 77 mahallesinin çoğu kırsalda.",
      ["Çiftlikler","Tarım ve hayvancılık günlük hayatın merkezinde."],
      ["Buğday tarlaları","Tepelerin arasında dalga dalga uzanan ekili alanlar."],
      ["Malkara eski kaşarı","2017'de tescillenen peynir, en az 90 gün olgunlaştırılıyor. Evliya Çelebi de Malkara'nın kaşarından söz ediyor."]],
    en:[
      "The largest district of the province by area. Most of its 77 neighbourhoods are rural.",
      ["Farms","Farming and livestock are at the centre of daily life."],
      ["Wheat fields","Fields that roll on between the hills."],
      ["Malkara aged kashar","A cheese protected since 2017 and matured for at least 90 days. The traveller Evliya Çelebi wrote of it."]]},
  "Marmaraereğlisi":{prov:"tekirdag",tint:"#e8ab7a",models:["theatre","light","villas"],pop:[[2023,31191],[2024,32104],[2025,33623]],
    tr:[
      "Antik Perinthos'un üzerine kurulu sahil ilçesi. Yazlıklarıyla biliniyor.",
      ["Perinthos tiyatrosu","Kazı başkanına göre Trakya'nın en büyük antik tiyatrosu."],
      ["Fransız deniz feneri","1861'de yapılan sekizgen çelik fener, denizden 53 m yüksekte."],
      ["Yazlıklar","İstanbul'a yakınlığı sayesinde uzun zamandır yazlık evlerin gözdesi."]],
    en:[
      "A seaside district on top of ancient Perinthos, known for its summer houses.",
      ["Perinthos theatre","The largest ancient theatre in Thrace, according to the head of the dig."],
      ["French lighthouse","An octagonal steel lighthouse from 1861, 53 m above the sea."],
      ["Summer houses","Close to Istanbul, it has long been a favourite place for summer homes."]]},
  "Muratlı":{prov:"tekirdag",tint:"#c9b04f",models:["train","bridge","sunflower"],pop:[[2023,30411],[2024,30455],[2025,30410]],
    tr:[
      "Demiryolu ve tarım ilçesi, Ergene ovasının ortasında.",
      ["Muratlı istasyonu","İstanbul ile sınır arasındaki demiryolunun duraklarından."],
      ["İki suyun buluşması","Çorlu Deresi, Ergene'ye Muratlı'nın hemen kuzeyinde karışıyor."],
      ["Ayçiçeği tarlaları","Trakya ovasının sarı yazı Muratlı'da da sürüyor."]],
    en:[
      "A railway and farming district in the middle of the Ergene plain.",
      ["Muratlı station","One of the stops on the railway between Istanbul and the border."],
      ["Where two rivers meet","The Çorlu stream joins the Ergene just north of Muratlı."],
      ["Sunflower fields","The yellow summer of the Thracian plain goes on here too."]]},
  "Saray":{prov:"tekirdag",tint:"#dcc05a",models:["forest","beach","cave","buffalo"],pop:[[2023,51224],[2024,51275],[2025,51468]],
    tr:[
      "İlin Karadeniz'e açılan tek ilçesi. Kuzeyi Istranca ormanlarıyla kaplı.",
      ["Istranca ormanları","Kuzey yamaçlar daha çok yağış aldığı için kayın ormanlarıyla kaplı."],
      ["Kastro","Çamlıköy adıyla da bilinen, Karadeniz kıyısındaki kumsal ve kamp alanı."],
      ["Güngörmez Mağarası","Yakınındaki Güneşkaya ile birlikte tarih öncesi izler taşıyan mağara."],
      ["Manda yoğurdu","Saray, manda yoğurduyla da tanınıyor."]],
    en:[
      "The only district on the Black Sea. Its north is covered by the Strandzha forests.",
      ["Strandzha forests","The northern slopes get more rain, so beech forests cover them."],
      ["Kastro","A beach and camping area on the Black Sea, also called Çamlıköy."],
      ["Güngörmez Cave","With nearby Güneşkaya, a cave that holds traces of prehistory."],
      ["Buffalo yoghurt","Saray is also known for yoghurt made from water buffalo milk."]]},
  "Şarköy":{prov:"tekirdag",tint:"#c79a6a",models:["vines","light","glider","olive"],pop:[[2023,34047],[2024,34091],[2025,34458]],
    tr:[
      "Bağların, uzun kumsalların ve Ganos Dağı'nın ilçesi.",
      ["Mürefte bağları","Üzüm bağları ve şarapçılığıyla tanınan sahil."],
      ["Hora Feneri","1861'de Fransa'dan getirilen malzemeyle yapılan demir fener."],
      ["Uçmakdere","Ganos'un denize indiği yamaçlarda yamaç paraşütü yapılıyor."],
      ["Zeytinlikler","Şarköy'ün zeytini ve zeytinyağı yörenin öne çıkan ürünlerinden."]],
    en:[
      "A district of vineyards, long beaches and Mount Ganos.",
      ["Mürefte vineyards","A stretch of coast known for its grapes and wine."],
      ["Hora Lighthouse","An iron lighthouse from 1861, built with material brought from France."],
      ["Uçmakdere","People paraglide from the slopes where Ganos drops to the sea."],
      ["Olive groves","Olives and olive oil are among the best-known products of Şarköy."]]},
};
