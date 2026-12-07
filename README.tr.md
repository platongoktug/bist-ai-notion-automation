# BIST AI Notion Otomasyonu

[English](README.md) · **Türkçe**

Borsa İstanbul (BIST) hisselerini ve piyasa haberlerini takip edip her şeyi Notion'a yazan, kendi bilgisayarında çalışan bir otomasyon sistemi. Docker içinde **n8n** ile çalışır, verileri **yerel bir dil modeliyle (Ollama üzerinden Qwen)** yorumlar ve **Notion**'ı hem pano hem kontrol paneli olarak kullanır.

Ücretli API ya da bulut yapay zekâsı yok: piyasa verileri açık kaynaklardan gelir, model senin makinende çalışır.

> ⚠️ Bu proje öğrenme ve karar destek amaçlıdır. Yatırım tavsiyesi, al-sat sinyali veya hedef fiyat **vermez**.

## Ne yapıyor?

| Workflow | Tetikleyici | Ne olur |
|---|---|---|
| **Hisse Temel Analiz → Notion** | 6 saatte bir | Notion'da *Analiz Talebi = ✓* ve *Analiz Durumu = Bekliyor* olan satırları alır; TradingView'dan fiyat, piyasa değeri, F/K, PD/DD, FD/FAVÖK, ROE ve net kâr marjını çeker; kural tabanlı puan (0–100) ve risk seviyesi hesaplar; Qwen'den yapılandırılmış JSON ile kısa ve ihtiyatlı bir yorum ister, doğrular ve Notion'a geri yazar. |
| **BIST Fiyat Alarmı → Notion** | Saatte bir | İzlenen her hissenin son fiyatını alt/üst alarm seviyeleriyle karşılaştırır ve *Fiyat Sinyali*'ni günceller (Normal / Alt Alarm / Üst Alarm). |
| **Borsa Haber Takibi → Notion** | RSS, saatlik | Borsa İstanbul, BIST 100, KAP, SPK ve TCMB başlıklarını Google News'ten çeker; Notion'daki kayıtlarla karşılaştırıp yalnızca yenileri ekler. |
| **Investing Hisse Haberleri → Notion** | RSS, saatlik | Investing.com hisse haberleri; kaydetmeden önce Qwen kısa özet ve önem derecesi yazar. |
| **Haber Takibi → Notion** | RSS, saatlik | Genel yapay zekâ haberlerini aynı haber veritabanına ekler. |
| **n8n Hata Bildirimi → Notion** | Hata tetikleyici | Herhangi bir workflow hata verirse Notion'da görev açar; sistem sessizce bozulmaz. |

## Mimari

```
 TradingView scanner ─┐                         ┌─> Notion: Hisse Temel Analiz
 Google News / RSS ───┼──> n8n (Docker) ──┬─────┼─> Notion: Gündem (haberler)
                      │                   │     └─> Notion: Görevler (hatalar)
                      │                   ▼
                      │        Bilgisayardaki Ollama (qwen3.5:4b)
                      │        http://host.docker.internal:11434
```

Tasarım tercihleri:

- **Puan kurallarla, yorum yapay zekâyla.** Temel analiz puanı ve risk seviyesi Code node'undaki sabit kurallardan gelir. Qwen yalnızca yorumu yazar ve puanı değiştirmeden döndürmesi istenir; böylece sayılar tekrarlanabilir kalır.
- **Yapılandırılmış çıktı.** Ollama'nın `format` JSON şeması ve ardından doğrulama adımı; model geçersiz çıktı verirse Notion'a çöp yazmak yerine hata verir.
- **Kontrol paneli Notion.** Analiz istemek için bir kutucuğu işaretlemen yeterli; durum *Bekliyor → Veri Toplanıyor → Tamamlandı* şeklinde ilerler.
- **Hatalar kayıt altında.** Ayrı bir hata workflow'u, hataları Notion'a görev olarak düşer.

## Kullanılan teknolojiler

n8n · Docker · Ollama · Qwen 3.5 (4B, Q4_K_M) · Notion API · TradingView scanner · RSS · JavaScript

## Kurulum

**Gerekenler:** Docker Desktop, [Ollama](https://ollama.com), bir Notion hesabı.

1. **Modeli indir**
   ```bash
   ollama pull qwen3.5:4b
   ```
2. **n8n'i başlat**
   ```bash
   cp .env.example .env      # N8N_ENCRYPTION_KEY değerini doldur
   docker compose up -d
   ```
   http://localhost:5678 adresini açıp sahip hesabını oluştur.
3. [docs/notion-schema.md](docs/notion-schema.md) dosyasındaki **Notion veritabanlarını oluştur** ve bir Notion entegrasyonuyla paylaş ([nasıl yapılır](https://developers.notion.com/docs/create-a-notion-integration)).
4. **Workflow'ları içe aktar**
   ```bash
   docker exec n8n n8n import:workflow --separate --input=/workflows
   ```
5. n8n'de bir **Notion API** credential'ı ekle; her workflow'daki Notion node'larında bu credential'ı ve kendi veritabanlarını seç (`YOUR_NOTION_DATABASE_ID` yazan yerler).
6. Workflow'ları aktif et.

## Klasör yapısı

```
workflows/            dışa aktarılmış n8n workflow'ları (credential ve ID'ler temizlendi)
docs/notion-schema.md workflow'ların beklediği Notion alanları
docker-compose.yml    bilgisayardaki Ollama'ya erişebilen n8n servisi
.env.example          ortam değişkenleri
```

## Yol haritası

- Temel analize KAP'tan resmî bilanço verilerini eklemek
- Göreli değerleme için sektör ortalamaları
- Notion'da haftalık özet sayfası

## Lisans

MIT — bkz. [LICENSE](LICENSE).
