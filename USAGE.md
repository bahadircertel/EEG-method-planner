# Kullanım / Usage

1. **Amaç:** Araştırma temasını seçin. İsterseniz analiz hedefini ve ilgili elektrot çiftini belirleyin.
2. **Deney:** Görevi, karşılaştırma desenini, sunum ortamını, postürü ve EEG'nin hangi evrede analiz edileceğini belirtin. Bilmediğiniz alanları açık bırakın.
3. **Veri:** Ham sinyal, kanal özellikleri veya üretici indislerinden hangisine erişebileceğinizi belirleyin. Yazılım ve çalışma ortamı tercihlerinizi ekleyebilirsiniz.
4. **Cihaz:** Cihaz ailesi örneklerini ve nominal model profillerini karşılaştırın. Gerekli kanallar, montaj ve veri dışa aktarımı için açık koşulları okuyun.
5. **Analiz:** Arşivdeki yazılım, özellik, model, çıktı ve özbildirim anımlarını inceleyin. Matris hücreleri ilgili kaynak kesişimini açar.
6. **Plan:** Hedef çıktı, kanal kapsamı, platform seçenekleri ve doğrulama koşullarını kaynaklarıyla değerlendirin. JSON planı ve CSV kaynak listesini indirin; isterseniz Yazdır ile PDF oluşturun.

## İlk deneme

Yeni planda 370 rapor görünür. Aydınlatma/renk/pencere/açıklık teması 85 rapor getirir. Frontal alfa asimetrisi hedefi ve F3/F4 çiftini belirlemek, kaynak kümesini otomatik daraltmadan kanal koşullarını gösterir. Yürüme seçimi tek başına yeterli değildir; EEG'nin görev sırasında mı, ayrı evrede mi analiz edileceği de belirtilir.

## Sonuçları okuma

- Yüzdeleri paydalarıyla okuyun. Bir rapor birden fazla tema veya yöntem koduna sahip olabilir.
- Raporlanmayan bir özellik, uygulanmadı anlamına gelmez.
- Ayrıntılı yöntem anımları arşivden türetilmiş ön kodlardır. Kaynak penceresindeki bağlamı kontrol edin.
- Cihaz ailesi sıklığı ile belirli bir modelin teknik özelliklerini ayrı değerlendirin.
- Model özellikleri güncel ürün nesli, lisans ve veri aktarımı açısından ayrıca doğrulanmalıdır.
- Örneklem medyanı önerilen katılımcı sayısı değildir.
- Sıfır eşleşmede alternatif filtreler görünür; uygulama seçimlerinizi kendiliğinden değiştirmez.

## English summary

The six steps are aim, experiment, data access, device, analysis and plan. Leave unknown fields open, inspect source contexts and read every percentage with its denominator. Export the plan and matched bibliography to retain the exact selections. Technical conditions require verification in the intended experiment. The tool does not clean EEG, train classifiers or calculate a study's required sample size.
