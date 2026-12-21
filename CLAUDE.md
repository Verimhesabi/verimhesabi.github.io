# Verim Hesabı web sitesi (GitHub Pages)

Site adresi: https://verimhesabi.github.io/

- Her hesaplayıcı kendi klasöründe durur: `<konu>/index.html` (ör. `tavuk/`, `sut-inegi/`, `bildircin/`).
- Yeni bir hesaplayıcı eklendiğinde ana sayfadaki (`index.html`) "Kâr-zarar hesaplayıcılar" listesine bir kart eklenir.
- Her hesaplayıcının altında ana sayfaya dönen "Diğer hesaplayıcılar" bağlantısı, YouTube ve WhatsApp kanalı bağlantıları bulunur.
- Paylaşılan link ana sayfadır; insanlar istedikleri hesaplayıcıyı oradan seçer.
- `istatistik/` hesaplayıcı değildir, listeye eklenmez.
- Her sayfada WhatsApp önizlemesi için og: etiketleri bulunur (başlık, açıklama, `medya/onizleme-v3.png`). Yeni hesaplayıcı eklenince bu etiketler de eklenir; ana sayfa listesi değişirse önizleme resmindeki hesaplayıcı adları da güncellenir ve resim yeni bir dosya adıyla kaydedilir (WhatsApp eski resmi hafızada tutar).
- Yeni hesaplayıcılar ortak motoru kullanır: `ortak/hesap.css` ve `ortak/hesap.js`. Sayfa yalnızca `window.VH` içinde modelleri (alanlar + calc) tanımlar; örnekler: `besi-danasi/`, `koyun/`, `kaz/`. Model `perYear` döndürürse sayfada "Köyde asgari ücret için kaç ...?" kutusu çıkar.
- `asgari-ucret/` sayfası bütün hayvanları yan yana karşılaştırır; yeni bir hayvan hesaplayıcısı eklenince oraya da bir satır eklenir.
- Ana sayfadaki sıra: önce asgari ücret karşılaştırması, sonra hayvan hesaplayıcıları.
