# Notion databases / Notion veritabanları

Property names are in Turkish because the workflows reference them exactly. Create them with the same names and types.
Alan adları workflow'larda birebir geçtiği için Türkçedir; aynı ad ve türlerle oluştur.

## Hisse Temel Analiz (stocks / hisseler)

Used by *Hisse Temel Analiz → Notion* and *BIST Fiyat Alarmı → Notion*.

| Property | Type | Notes |
|---|---|---|
| Name (title) | Title | Ticker without prefix, e.g. `THYAO` |
| Analiz Talebi | Checkbox | Tick to request an analysis |
| Analiz Durumu | Status | `Bekliyor`, `Veri Toplanıyor`, `Tamamlandı` |
| Şirket Adı | Text | |
| Sektör | Select | |
| Son Fiyat | Number | |
| Piyasa Değeri | Number | |
| F/K | Number | P/E |
| FD/FAVÖK | Number | EV/EBITDA |
| ROE Yüzde | Number | |
| Net Kar Marjı Yüzde | Number | |
| Para Birimi | Select | `TL` |
| Veri Ölçeği | Select | `Birim` |
| Veri Kaynağı | URL | |
| Veri Tarihi | Date | |
| Temel Analiz Puanı | Number | 0–100, rule-based |
| Risk Seviyesi | Select | `Düşük`, `Orta`, `Yüksek`, `Kritik` |
| YZ Değerlendirmesi | Text | Qwen commentary |
| Son Güncelleme | Date | |
| İzleme Aktif | Checkbox | Include in hourly price check |
| Alarm Altı | Number | Lower alert level |
| Alarm Üstü | Number | Upper alert level |
| Fiyat Sinyali | Select | `Normal`, `Alt Alarm`, `Üst Alarm` |
| Fiyat Kontrol Tarihi | Date | |

## Gündem (news / haberler)

Used by the three RSS workflows.

| Property | Type | Notes |
|---|---|---|
| Name (title) | Title | Headline |
| Kaynak | URL | Article link, used for de-duplication |
| Yayın Tarihi | Date | |
| Kategori | Select | |
| Önem | Select | |
| Durum | Status | |
| YZ Özeti | Text | Qwen summary |

## Görevler (tasks / görevler)

Used by *n8n Hata Bildirimi → Notion*.

| Property | Type |
|---|---|
| Name (title) | Title |
| Durum | Status |
| Öncelik | Select |
| Alan | Select |
| Proje | Select |
| Tarih | Date |
