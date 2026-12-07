# Notion databases / Notion veritabanları

Property names are in Turkish because the workflows reference them exactly. Create them with the same names and types, then share every database with your Notion integration.
Alan adları workflow'larda birebir geçtiği için Türkçedir; aynı ad ve türlerle oluştur ve her veritabanını Notion entegrasyonunla paylaş.

Placeholders in `workflows/*.json` → database:

| Placeholder | Database |
|---|---|
| `YOUR_HISSE_DATABASE_ID`, `YOUR_HISSE_DATA_SOURCE_ID` | Hisse Temel Analiz |
| `YOUR_GUNDEM_DATABASE_ID`, `YOUR_GUNDEM_DATA_SOURCE_ID` | Gündem |
| `YOUR_GOREVLER_DATA_SOURCE_ID` | Görevler |
| `YOUR_FIYAT_GECMISI_DATABASE_ID` | Fiyat Geçmişi |
| `YOUR_PORTFOY_DATABASE_ID` | Portföy |
| `YOUR_GUNLUK_OZET_DATABASE_ID` | Günlük Özet |
| `YOUR_X_TASLAKLARI_DATABASE_ID` | X Taslakları |

## Hisse Temel Analiz (stocks / hisseler)

Used by *Hisse Temel Analiz*, *BIST Fiyat Alarmı* and *Gün Sonu Raporu*.

| Property | Type | Notes |
|---|---|---|
| Hisse | Title | Ticker without prefix, e.g. `THYAO` |
| Analiz Talebi | Checkbox | Tick to request an analysis |
| Analiz Durumu | Status | `Bekliyor`, `Veri Toplanıyor`, `Tamamlandı`, `Hata` |
| Hata Mesajı | Text | Filled when an analysis fails |
| Şirket Adı | Text | |
| Sektör | Select | |
| Son Fiyat | Number | |
| Piyasa Değeri | Number | |
| F/K | Number | P/E |
| PD/DD | Number | P/B |
| FD/FAVÖK | Number | EV/EBITDA |
| ROE Yüzde | Number | |
| Net Kar Marjı Yüzde | Number | |
| RSI 14 | Number | |
| SMA 50 / SMA 200 | Number | Moving averages |
| Sektör F/K Medyan | Number | Sector median P/E |
| Sektör PD/DD Medyan | Number | |
| Sektör ROE Medyan | Number | |
| Sektör Hisse Sayısı | Number | Number of peers used |
| Para Birimi | Select | `TL` |
| Veri Ölçeği | Select | `Birim` |
| Veri Kaynağı | URL | |
| Veri Tarihi | Date | |
| Temel Analiz Puanı | Number | 0–100, rule-based |
| Risk Seviyesi | Select | `Düşük`, `Orta`, `Yüksek`, `Kritik` |
| YZ Değerlendirmesi | Text | Qwen commentary |
| Son Güncelleme | Date | |
| İzleme Aktif | Checkbox | Include in price checks and daily report |
| Alarm Altı / Alarm Üstü | Number | Lower / upper alert levels |
| Fiyat Sinyali | Select | `Normal`, `Alt Sınır`, `Üst Sınır` |
| Fiyat Kontrol Tarihi | Date | |

## Fiyat Geçmişi (price history)

| Property | Type |
|---|---|
| Kayıt | Title (`THYAO · 2026-12-08`) |
| Hisse Kodu | Text |
| Hisse | Relation → Hisse Temel Analiz |
| Tarih | Date |
| Kapanış, Değişim Yüzde, Hacim, RSI 14, SMA 50, SMA 200 | Number |

## Portföy (portfolio)

You fill in **Hisse, Adet, Alış Fiyatı, Alış Tarihi** and tick **Aktif**; the daily report fills the rest.

| Property | Type |
|---|---|
| Hisse | Title |
| Adet, Alış Fiyatı | Number |
| Alış Tarihi | Date |
| Aktif | Checkbox |
| Son Fiyat, Maliyet, Güncel Değer, Kâr Zarar | Number |
| Kâr Zarar Yüzde, Portföy Ağırlığı | Number (percent) |
| Son Güncelleme | Date |
| Not | Text |

## Günlük Özet (daily summary)

| Property | Type |
|---|---|
| Özet | Title |
| Tarih | Date |
| Alarm Sayısı, Önemli Haber Sayısı, Portföy Değeri | Number |
| Portföy Günlük Yüzde | Number (percent) |
| YZ Özeti | Text |

## X Taslakları (post drafts)

Drafts only — nothing is posted automatically.

| Property | Type |
|---|---|
| Başlık | Title |
| Metin | Text |
| Hisse Kodu | Text |
| Durum | Select: `Taslak`, `Hazır`, `Paylaşıldı`, `İptal` |
| Karakter | Number |
| Oluşturma | Date |

## Gündem (news / haberler)

| Property | Type | Notes |
|---|---|---|
| Haber | Title | Headline |
| Kaynak | URL | Article link, used for de-duplication |
| Yayın Tarihi | Date | |
| Kategori | Select | `Borsa`, `YZ` |
| Önem | Select | `Düşük`, `Orta`, `Yüksek` |
| Durum | Status | |
| YZ Özeti | Text | Qwen summary |

## Görevler (tasks)

Used by *n8n Hata Bildirimi*.

| Property | Type |
|---|---|
| Görev | Title |
| Durum | Status |
| Öncelik, Alan, Proje | Select |
| Tarih | Date |
