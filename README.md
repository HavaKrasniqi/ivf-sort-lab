# IVF Sort Lab

Quick Sort ve Merge Sort algoritmalarını sentetik IVF laboratuvarı kayıtları üzerinde görselleştiren eğitim projesi.

## Çalıştırma

`index.html` dosyasını tarayıcıda açın. Kurulum veya sunucu gerekmez.

1. Kayıt sayısını ve başlangıç düzenini seçip **Yeni veri oluştur** düğmesine basın.
2. Quick Sort veya Merge Sort animasyonunu başlatın. **İkisini sırayla çalıştır** aynı başlangıç listesini iki algoritmaya sırayla verir.
3. Duraklatma, sonraki adım ve hız ayarlarını kullanın.
4. İki algoritmayı sırayla çalıştırınca sonuç raporu otomatik oluşturulur. Alternatif olarak veri boyutunu seçip **Ölçümü başlat** düğmesine basın.

## Sıralama

Her kayıt bir kimlik ve rastgele üretilen eğitim puanı içerir. Puan azalan, eşit puanda kimlik artan sırada kullanılır. Quick Sort orta konumdaki pivot ile üç yönlü bölümleme yapar. Merge Sort listeyi ikiye böler ve sıralı parçaları birleştirir.

Animasyon karşılaştırmaları ve listeye yazmaları gösterir. Quick Sort takasında iki liste yazması sayılır. Merge Sort için ana listeye yapılan yazmalar sayılır, yardımcı diziye yazmalar bu sayıya dahil edilmez.

## Ölçüm

İki algoritma aynı verinin ayrı kopyalarında çalışır. Her biri bir ısınma çalıştırması ve beş ölçüm alır. Ekranda beş sürenin ortancası gösterilir. Ölçüm animasyon içermez, veri kopyalama ve sayaç maliyetlerini içerir. Tarayıcı ve cihaz sonuçları etkileyebilir. Büyük veri boyutları algoritma deneyi içindir, gerçek klinik kapasitesini temsil etmez.

## Kapsam

Bu proje yalnızca sentetik verilerle çalışır. Puanlar klinik ölçütlerden türetilmez. Sistem embriyo seçimi, tanı veya gebelik başarısı tahmini yapmaz.

## Dosyalar

- `index.html` — arayüz
- `styles.css` — görünüm
- `lab.css` — laboratuvar görünümü ve sonuç raporu
- `algorithms.js` — sıralama uygulamaları ve sayaçlar
- `app.js` — animasyon ve ölçüm akışı
