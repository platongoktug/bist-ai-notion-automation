# BIST AI Notion Otomasyonu

[English](README.md) · **Türkçe**

Borsa İstanbul (BIST) hisselerini, kişisel portföyü ve piyasa haberlerini takip edip her şeyi Notion'a yazan, kendi bilgisayarında çalışan bir otomasyon sistemi. Docker içinde **n8n** ile çalışır, yorumlar için **yerel bir dil modeli (Ollama üzerinden Qwen 3.5 9B)** kullanır ve **Notion**'ı hem pano hem kontrol paneli olarak kullanır.

Ücretli API ya da bulut yapay zekâsı yok: piyasa verileri açık kaynaklardan gelir, model senin makinende çalışır.

> ⚠️ Bu proje öğrenme ve karar destek amaçlıdır. Yatırım tavsiyesi, al-sat sinyali veya hedef fiyat **vermez**.

## Ne yapıyor?

| Workflow | Zamanlama | Ne olur |
|---|---|---|
| **Hisse Temel Analiz** | 6 saatte bir | Notion'da işaretlediğin her hisse için değerleme, kârlılık, RSI ve 50/200 günlük ortalamaları çeker; F/K, PD/DD ve ROE'yi **sektör medyanlarıyla** karşılaştırır; kural tabanlı puan (0–100) ve risk seviyesi hesaplar; Qwen'den ihtiyatlı ve yapılandırılmış bir yorum ister, doğrular, Notion'a yazar ve bir **X paylaşım taslağı** kaydeder. Hata olursa satır takılı kalmaz; durum `Hata` olur ve sebebi yazılır. |
| **BIST Fiyat Alarmı** | Hafta içi 10:05–18:05, saatlik | İzlenen tüm hisseler için tek istek; fiyat, RSI ve sinyali günceller, alarm sayfasını **yalnızca sinyal değiştiğinde** açar. |
| **Gün Sonu Raporu** | Hafta içi 18:30 | Günün kapanışını **Fiyat Geçmişi**'ne yazar, **Portföy**'de kâr/zarar ve ağırlıkları günceller, alarmlar, tamamlanan analizler, haberler ve Qwen özetiyle bir **Günlük Özet** sayfası oluşturur. |
| **Borsa Haber Takibi** | RSS, saatlik | Borsa İstanbul, BIST 100, KAP, SPK, TCMB başlıkları; bağlantıya göre tekrarları eler. |
| **Investing Hisse Haberleri** | RSS, saatlik | Investing.com hisse haberleri; doğrulanmış Qwen özeti, etki ve önem derecesiyle. |
| **Haber Takibi** | RSS, saatlik | Genel yapay zekâ haberleri. |
| **n8n Hata Bildirimi** | Hata tetikleyici | Hata veren her workflow Notion'da görev olarak açılır. |

## Mimari

```
 TradingView scanner ─┐                               ┌─> Hisse Temel Analiz ─┐
 Google News / RSS ───┼──> n8n (Docker) ─────┬────────┼─> Fiyat Geçmişi      │
                      │                      │        ├─> Portföy             ├─ Notion
                      │                      ▼        ├─> Günlük Özet         │
                      │   Bilgisayardaki Ollama (qwen3.5:9b) ├─> X Taslakları  │
                      │   host.docker.internal:11434    └─> Gündem, Görevler ┘
```

Tasarım tercihleri:

- **Sayılar kurallardan, cümleler modelden.** Puan, risk, sektör medyanları ve portföy hesapları model çağrılmadan *önce* Code node'larında hesaplanır; Qwen bunları yalnızca açıklar, değiştiremez.
- **Yapılandırılmış ve doğrulanmış çıktı.** Ollama'nın JSON şeması ve ardından doğrulama adımı. Analizde geçersiz yanıt satırı `Hata` yapar; haberlerde haber yine kaydedilir, yalnızca özetsiz.
- **Kontrol paneli Notion.** Analiz için *Analiz Talebi*'ni, takip için *İzleme Aktif*'i işaretle; portföy için *Portföy* tablosuna satır ekle.
- **Sessiz alarmlar.** Alarm, sinyal her değiştiğinde bir kez ve yalnızca seans saatlerinde gelir.
- **Hiçbir şey sessizce bozulmaz.** Tüm zamanlanmış workflow'lar hata workflow'una bağlı.

## Kullanılan teknolojiler

n8n 2.35 · Docker · Ollama · Qwen 3.5 9B · Notion API · TradingView scanner · RSS · JavaScript · PowerShell

## Kurulum

**Gerekenler:** Docker Desktop, [Ollama](https://ollama.com), bir Notion hesabı. 9B model için ~8 GB VRAM'li bir ekran kartı yeterli (4B model de çalışır).

1. Modeli indir: `ollama pull qwen3.5:9b`
2. n8n'i başlat: `docker compose up -d`, ardından http://localhost:5678 adresinde sahip hesabını oluştur.
3. [docs/notion-schema.md](docs/notion-schema.md) dosyasındaki Notion veritabanlarını oluştur ve bir Notion entegrasyonuyla paylaş ([nasıl yapılır](https://developers.notion.com/docs/create-a-notion-integration)).
4. `workflows/*.json` içindeki `YOUR_..._ID` yer tutucularını kendi veritabanı ID'lerinle değiştir (eşleşme tablosu şema dosyasında), sonra içe aktar:
   ```bash
   docker exec n8n n8n import:workflow --separate --input=/workflows
   ```
5. n8n'de bir **Notion API** credential'ı ekle, Notion kullanan her Notion/HTTP node'unda seç, *n8n Hata Bildirimi*'ni hata workflow'u olarak ayarla ve workflow'ları aktif et.

## Bakım

```powershell
scripts\backup.ps1            # n8n_data volume'ünü ~/Backups/n8n'e yedekler (son 8'i tutar)
scripts\export-workflows.ps1  # n8n'den dışa aktarır ve temizleyip ./workflows'a yazar
```

`export-workflows.ps1` credential'ları, e-postaları ve Notion ID'lerini temizler (ID'lerini git'e girmeyen `notion-ids.local.json` dosyasında yer tutuculara eşle); kişisel bir şey kalırsa işlemi durdurur.

## Ajan skill'i (n8n gerekmez)

[`skill/`](skill/) klasörü yapay zekâ kodlama ajanları (Claude Code, Codex, Cursor…) için
bağımsız bir sürüm: BIST veya ABD hisse kodunu yazarsın; TradingView, Yahoo Finance,
İş Yatırım, KAP ve SEC EDGAR'dan kaynaklı bir özet ve şeffaf, kural tabanlı bir puan çıkar.
Yalnızca Python standart kütüphanesi; Docker, yerel model veya Notion gerekmez.

```bash
python3 skill/scripts/snapshot.py THYAO --format md --lang tr
python3 skill/scripts/snapshot.py --market us AAPL --format md
python3 skill/scripts/snapshot.py --index BIST30 --sort pe --format md --lang tr   # endeks taraması
python3 skill/scripts/snapshot.py --watchlist listem.txt --format csv --out liste.csv
python3 skill/scripts/snapshot.py THYAO --track --changes 7 --format md --lang tr  # zaman içinde takip
python3 skill/scripts/snapshot.py THYAO AAPL --format html --out rapor.html        # grafikli rapor
```

Ayrıca: yıllık karşılaştırmalı ve son 12 ay (TTM) toplamlı çeyreklik veriler, izleme listesi,
BIST endeks taraması (bileşenler Borsa İstanbul'un açık dosyasından), çalıştırmalar arası
değişim takibi ve grafikli HTML rapor. Ayrıntılar: [skill/README.md](skill/README.md).

## Klasör yapısı

```
workflows/            temizlenmiş n8n workflow'ları
docs/notion-schema.md Notion veritabanları ve alanları
scripts/              yedekleme, dışa aktarma ve temizleme betikleri
docker-compose.yml    sürümü sabitlenmiş, Ollama'ya erişebilen n8n servisi
skill/                BIST + ABD özetleri için bağımsız ajan skill'i (SKILL.md)
```

## Yol haritası

- Skill'in bilanço verilerini (İş Yatırım / KAP) n8n temel analiz adımında kullanmak
- Fiyat geçmişinden grafikler
- İsteğe bağlı Telegram bildirimleri

## Lisans

MIT — bkz. [LICENSE](LICENSE).
