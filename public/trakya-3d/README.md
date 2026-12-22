# Trakya 3D

Edirne, Kırklareli ve Tekirdağ'ın 28 ilçesi, gerçek arazi üzerinde 3 boyutlu ve etkileşimli.

An interactive 3D map of Turkish Thrace: 28 districts on real terrain, 84 landmark models, population view, night view and an automatic tour. Turkish and English.

**Canlı / Live:** https://buraktnrvrdi.github.io/trakya-3d/

## Çalıştırma

Derleme adımı yok. Klasörde bir yerel sunucu açmak yeterli:

```
python3 -m http.server 8000
```

Sonra http://localhost:8000 adresini açın. (`index.html` dosyasına çift tıklamak çalışmaz, tarayıcı harita verisini okuyamaz.)

## Dosyalar

| Dosya | İçerik |
| --- | --- |
| `js/content.js` | İlçe metinleri, nüfus, renk ve hangi modelin gösterileceği |
| `js/ui-text.js` | Arayüz metinleri (TR/EN) |
| `js/models.js` | 3D modeller, hepsi kodla çiziliyor |
| `js/app.js` | Arazi, kamera, tıklama, panel |
| `data/map.json` | Sınırlar, yükseklik, nehir, yol, demiryolu, yerleşim |
| `tools/build_map.py` | `map.json` dosyasını kaynak verilerden üretir |

## Bağlantılar

Adresin sonu görünümü açar: `#edirne`, `#kesan`, `#luleburgaz`.

## Veri kaynakları

- İlçe sınırları: geoBoundaries, © OpenStreetMap katkıcıları (ODbL)
- Yükselti: Terrain Tiles (Mapzen; SRTM, GMTED2010, ETOPO1)
- Yol ve demiryolu: Natural Earth
- Yerleşimler: GeoNames (CC BY)
- Nüfus: TÜİK ADNKS
- 3D kütüphanesi: three.js r128 (MIT)

Alan, en yüksek nokta ve akarsular bu verilerden hesaplandı, resmî değerlerden biraz farklı olabilir.
