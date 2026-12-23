// Kamus barang. Menambah barang baru cukup menambah satu baris di sini, lalu jalankan npm test.
// Nomor UN dan kelas dicocokkan dengan tabel 49 CFR 172.101 (eCFR). Beberapa barang diatur sedikit
// berbeda di IMDG Code, jadi hasilnya tetap harus dicek ke IMDG Code terbaru dan lembar keselamatan (SDS).
export const VERSI_KAMUS = '2026-12-23';

export const KELAS = {
  1: 'Bahan peledak', 2.1: 'Gas mudah terbakar', 2.2: 'Gas bertekanan', 2.3: 'Gas beracun',
  3: 'Cairan mudah terbakar', 4.1: 'Padatan mudah terbakar', 4.2: 'Bisa terbakar sendiri',
  4.3: 'Berbahaya bila kena air', 5.1: 'Pengoksidasi', 5.2: 'Peroksida organik', 6.1: 'Beracun',
  6.2: 'Bahan menular', 7: 'Radioaktif', 8: 'Korosif', 9: 'Bahaya lain',
};

const SDS = 'Ada lembar keselamatan (SDS) atau nomor UN-nya?';
const b3 = (kelas, un, nama, istilah, tanya) => ({ status: 'b3', kelas: String(kelas), un, nama, istilah: istilah.split('|'), tanya: tanya ?? 'Berapa jumlah dan jenis kemasannya? Tertutup rapat dan berdiri tegak?' });
const tanya = (nama, istilah, pertanyaan) => ({ status: 'tanya', nama, istilah: istilah.split('|'), tanya: pertanyaan });

export const KAMUS = [
  // Kelas 1
  b3(1, null, 'Kembang api dan petasan', 'kembang api|petasan|sparkler|flash powder|mercon|fireworks|firework|firecracker|pyrotechnic|ammo|gunpowder|cartridge ammunition'),
  b3(1, null, 'Amunisi dan bahan peledak', 'amunisi|peluru|detonator|dinamit|bahan peledak|mesiu|bubuk mesiu|explosive|explosives|ammunition|ledak|anfo|sumbu ledak|tnt|selongsong|airsoft|senapan angin|gas airgun|dynamite'),
  b3(1, null, 'Suar atau sinyal darurat', 'suar|flare|smoke signal|red hand flare|parachute signal'),
  // Kelas 2
  b3(2.1, '1075', 'LPG', 'lpg|elpiji|gas canister|gas cylinder|camping gas|cooking gas|gas melon|gas elpiji|bright gas|bluegaz|blue gaz|tabung gas|gas 3 kg|gas 12 kg|gas 3kg|gas 12kg|gas 5 5 kg|butana|butane|propana|propane|gas portable|gas kaleng|hi cook', 'Berapa tabung? Isi atau kosong? Tabung kosong yang belum dibersihkan tetap menyimpan sisa gas.'),
  b3(2.1, '1001', 'Asetilena', 'asetilena|asetilen|asetilin|c2h2|oxy acetylene|acetylene|acetylen|acetelin|gas karbit'),
  b3(2.1, '1049', 'Hidrogen', 'hidrogen|hydrogen'),
  b3(2.1, '1057', 'Korek api gas', 'korek api gas|korek gas|korek|mancis|lighter|lighters|pemantik|refill korek|isi ulang korek', 'Korek gas atau korek kayu? Berapa banyak dan bagaimana kemasannya?'),
  b3(2.1, '1950', 'Aerosol atau semprotan', 'aerosol|aerosols|rexona spray|force magic|axe spray|spray|semprotan|pengharum ruangan spray|foam pu|pu foam|cat kaleng semprot|carburetor cleaner|karburator cleaner|brake cleaner|penetrating oil|stella spray|glade|hit aerosol|gas air mata|pilox|pylox|cat semprot|spray paint|hair spray|hairspray|semprotan nyamuk|obat nyamuk semprot|baygon|wd 40|wd40|deodoran semprot|chain lube|carb cleaner|contact cleaner|parfum semprot|body spray|spray can'),
  b3(2.2, '1072', 'Oksigen bertekanan', 'oksigen|oxygen|tabung o2|gas o2'),
  b3(2.2, '1066', 'Nitrogen bertekanan', 'nitrogen|tabung n2|nitrogen cair'),
  b3(2.2, null, 'Gas bertekanan lain', 'argon|helium|compressed air|industrial gas|scuba tank|co2 cylinder|n2o|whipped cream charger|tabung whip|gas tertawa|sf6|tabung co2|gas co2|karbon dioksida|gas industri|compressed gas|tabung selam|gas mulia'),
  b3(2.2, '1044', 'Alat pemadam api', 'apar|alat pemadam|tabung pemadam|pemadam api|fire extinguisher|racun api'),
  b3(2.2, null, 'Gas pendingin', 'freon|refrigerant|r134a|r410a|r32|r22|r404a|gas ac', 'Tipe freonnya apa? Beberapa tipe, seperti R32, mudah terbakar.'),
  b3(2.3, null, 'Klorin atau gas beracun', 'gas klorin|gas chlorine|chlorine gas|klor cair|sulfur dioksida|gas beracun|toxic gas'),
  b3('2.3', '1005', 'Amonia', 'amonia|amoniak|ammonia', 'Amonia gas atau larutan? Larutannya bisa masuk kelas 8.'),
  // Kelas 3
  b3(3, '1203', 'Bensin', 'bensin|pertalite|bensol|bensin campur|premium campuran|pertamax|premium ron|gasoline|petrol|mogas|bbm|bahan bakar|bahan bakar minyak|avgas'),
  b3(3, '1202', 'Solar atau diesel', 'solar|diesel|biosolar|bio solar|dexlite|pertamina dex|diesel fuel|gas oil|hsd|b35|b40|minyak bakar|mfo'),
  b3(3, '1223', 'Minyak tanah atau avtur', 'minyak tanah|minyak lampu|jet fuel|jet a1|paraffin oil|kerosin|kerosene|avtur|mitan'),
  b3(3, '1263', 'Tiner', 'tiner|thinner|tinner|pengencer cat|minyak cat'),
  b3(3, '1263', 'Cat berbahan pelarut', 'cat minyak|cat besi|oil based paint|solvent based paint|enamel paint|lacquer|paint thinner|wood varnish|cat kayu|cat duco|cat mobil|cat epoxy|pernis|varnish|vernis|politur|melamin cair|cat kapal|wood stain|dempul'),
  b3(3, '1170', 'Alkohol, etanol, atau spiritus', 'alkohol|etanol|c2h5oh|alkohol swab|ethanol|alcohol|spiritus|spirtus|hand sanitizer|sanitizer|antis|methylated spirit|bioetanol'),
  b3(3, '1230', 'Metanol', 'metanol|methanol|ch3oh'),
  b3(3, '1219', 'Isopropanol', 'isopropanol|isopropil|isopropyl|ipa 99|cairan ipa'),
  b3(3, '1090', 'Aseton', 'aseton|acetone|nail polish remover|pembersih kutek|kutek|cat kuku|nail polish|nail varnish'),
  b3(3, '1294', 'Toluena', 'toluena|toluene|toluen'),
  b3(3, '1307', 'Xilena', 'xilena|xylene|xylenes|xilen'),
  b3(3, '1300', 'Terpentin', 'terpentin|turpentine|minyak terpentin|white spirit'),
  b3(3, '1133', 'Lem mudah terbakar', 'lem aibon|aibon|semen karet|rubber cement|lem kontak|lem kuning|lem fox kuning|lem castol|castol|lem ban|lem sepatu|lem pvc|lem pipa|contact adhesive|neoprene glue'),
  b3(3, '1266', 'Parfum', 'parfum|perfume|minyak wangi|bibit parfum|bibit minyak wangi|cologne|eau de toilette|farfum'),
  b3(3, '1866', 'Resin', 'resin|poliester resin|polyester resin|fiberglass resin'),
  b3(3, '1210', 'Tinta cetak', 'tinta cetak|tinta sablon|printing ink|tinta solvent'),
  b3(3, '3065', 'Minuman beralkohol', 'minuman keras|miras|alcoholic beverage|alcoholic drink|spirits|wine spirit|soju|sake|rum|gin|brandy|cognac|tequila|anggur orang tua|minuman beralkohol|arak|tuak|ciu|vodka|whisky|whiskey|sopi|liquor|anggur merah', 'Berapa kadar alkohol dan isi per botolnya? Kadar rendah bisa dikecualikan.'),
  b3(3, '1267', 'Minyak mentah atau kondensat', 'minyak mentah|crude oil|kondensat|condensate|lantung'),
  b3(3, '1993', 'Cairan mudah terbakar', 'cairan mudah terbakar|flammable liquid|fire starter|flammable solid|white gas|zippo|zippo fluid|lighter fluid|minyak zippo|flammable liquids|mudah terbakar|mudah menyala|flammable|inflammable|solvent|pelarut'),
  // Kelas 4
  b3(4.1, '1944', 'Korek api kayu', 'korek kayu|korek api kayu|korek api|matches|safety matches|geretan'),
  b3(4.1, '1350', 'Belerang', 'belerang|sulfur|sulphur|serbuk belerang'),
  b3(4.1, '1334', 'Kapur barus (naftalena)', 'naftalena|naphthalene|mothball|naftalen|kapur barus|kamper', 'Bahan aktifnya naftalena atau bukan? Lihat kemasannya.'),
  b3(4.2, '1361', 'Arang', 'arang|briket|charcoal|briquette|briquettes|karbon aktif|arang batok|arang tempurung', 'Kapan selesai dibakar? Sudah dingin, kering, dan diberi celah udara?'),
  b3(4.2, '1363', 'Kopra', 'kopra|copra', 'Sudah kering? Bagaimana ventilasi dan suhu tumpukannya?'),
  b3(4.2, '1374', 'Tepung ikan', 'tepung ikan|fish meal|fishmeal', 'Sudah diberi antioksidan? Berapa suhu dan kadar airnya?'),
  b3(4.2, '1386', 'Bungkil', 'bungkil|seed cake|bungkil kelapa|bungkil sawit', 'Berapa kadar minyak dan airnya?'),
  b3(4.2, '1364', 'Kapas atau kain berminyak', 'majun|kain berminyak|oily rag|cotton waste|lap berminyak|limbah kapas|majun bekas'),
  b3(4.3, '1402', 'Karbit', 'karbit|carbide|kalsium karbida|calcium carbide', 'Kemasannya kedap air? Karbit yang kena air menghasilkan gas mudah terbakar.'),
  b3(4.3, null, 'Serbuk logam', 'bubuk aluminium|serbuk aluminium|bubuk magnesium|serbuk magnesium|serbuk seng|aluminium powder|zinc dust|bron'),
  // Kelas 5
  b3(5.1, null, 'Pupuk nitrat', 'amonium nitrat|ammonium nitrate|nh4no3|kalsium amonium nitrat|nano3|kno3|kalium nitrat|potassium nitrate|sodium nitrat|natrium nitrat|sendawa|pupuk nitrat|calcium nitrate|kalsium nitrat|kalinitra', 'Berapa kadar nitratnya? Minta SDS dan pisahkan dari bahan bakar.'),
  b3(5.1, '1748', 'Kaporit', 'kaporit|calcium hypochlorite|pool shock|oxidizer|oxidiser|oxidizing|pengoksidasi|oksidator|pool chlorine|pool chemical|bleaching powder|ca ocl 2|kalsium hipoklorit|chlorine powder|klorin|chlorine|obat kolam|klor|tcca'),
  b3(5.1, '2014', 'Hidrogen peroksida', 'hidrogen peroksida|hydrogen peroxide|h2o2|perhidrol|peroksida', 'Berapa persen konsentrasinya?'),
  b3(5.1, '1490', 'Kalium permanganat', 'kalium permanganat|potassium permanganate|pk kristal'),
  b3(5.2, null, 'Peroksida organik atau katalis', 'katalis|hardener|epoxy kit|epoxy hardener|mekpo|mepoxe|peroksida organik|organic peroxide|catalyst'),
  // Kelas 6
  b3(6.1, null, 'Pestisida atau racun', 'pestisida|insektisida|ant killer|roach killer|toxic waste|weed killer|rat poison|rodenticide|fungicide|insect killer|mosquito killer|pembasmi|pembasmi kecoa|pembasmi serangga|umpan tikus|obat serangga|kapur serangga|kapur anti serangga|kapur ajaib|fosfin|phosphine|aluminium fosfida|obat bius ikan|decis|furadan|obat rayap|anti rayap|akarisida|moluskisida|rodentisida|herbisida|fungisida|pesticide|insecticide|herbicide|racun|racun tikus|racun rumput|gramoxone|paraquat|roundup|obat hama|obat rumput|obat nyamuk cair|obat nyamuk elektrik|toxic|beracun|poison|potas|sianida|cyanide|arsenik|fumigan', 'Apa merek dan bahan aktifnya? Pisahkan dari bahan pangan.'),
  b3(6.2, '3291', 'Limbah atau sampel medis', 'limbah medis|limbah infeksius|blood sample|infectious substance|biohazard|sampel darah|medical waste|spesimen|jarum suntik bekas'),
  // Kelas 7
  b3(7, null, 'Bahan radioaktif', 'radioaktif|radioactive|cobalt 60|isotop|uranium|iridium 192|cesium'),
  // Kelas 8
  b3(8, '2794', 'Aki basah', 'aki basah|accu basah|car battery|car batteries|lead acid battery|lead acid batteries|used battery|used batteries|aki bekas|accu bekas|acid battery|lead acid|battery acid|wet battery', 'Terminalnya sudah ditutup dan akinya berdiri tegak? Ada yang bocor?'),
  b3(8, '2796', 'Air aki', 'air aki|accu zuur|air zuur|zuur|air accu|cairan aki', 'Air aki zuur (asam) atau air suling biasa?'),
  b3(8, null, 'Aki', 'aki|accu|accumulator|aki kering|accu kering', 'Aki basah, kering, atau lithium? Terminalnya sudah ditutup?'),
  b3(8, null, 'Asam kuat', 'air keras|asam sulfat|sulfuric acid|sulphuric acid|battery fluid|muriatic acid|h2so4|hcl|asam klorida|hydrochloric acid|asam nitrat|nitric acid|hno3|asam fosfat|phosphoric acid|asam semut|formic acid|asam asetat|acetic acid|cuka karet|cuka getah|asam cuka|porstex|vixal|harpic|pembersih keramik', 'Asam apa dan berapa persen? Pisahkan dari kaporit dan pemutih.'),
  b3(8, null, 'Soda api', 'soda api|caustic soda|soda kaustik|soda caustic|naoh|natrium hidroksida|sodium hydroxide|koh|kalium hidroksida|kostik|caustic'),
  b3(8, '1791', 'Pemutih', 'pemutih|bayclin|bleaching liquid|naocl|hipoklorit|hypochlorite|bleach|sodium hipoklorit|so klin pemutih|proclin', 'Berapa persen klorin aktifnya? Pisahkan dari asam.'),
  b3(8, null, 'Bahan korosif', 'korosif|corrosive'),
  b3(8, '2809', 'Merkuri (air raksa)', 'merkuri|mercury|air raksa|raksa'),
  b3(8, null, 'Formalin', 'formalin|formaldehyde|formaldehida'),
  // Kelas 9
  b3(9, null, 'Baterai lithium', 'baterai lithium|baterai litium|lithium|litium|power bank|powerbank|lithium battery|lifepo4|li ion|baterai sepeda listrik|baterai motor listrik|baterai drone', 'Baterainya lepas atau terpasang di alat? Ada yang rusak, kembung, atau bekas?'),
  b3(9, null, 'Kendaraan atau mesin', 'sepeda motor|motor listrik|second hand car|used car|used vehicle|motorcycle|motorbike|electric scooter|electric bike|ebike|outboard motor|generator set|mobil listrik|sepeda listrik|mobil bekas|motor bekas|skuter listrik|genset|generator|mesin tempel|chainsaw|mesin diesel|mesin bensin|hoverboard', 'Diangkut sebagai muatan? Tangkinya masih berisi, dan akinya sudah dilepas?'),
  b3(9, '1845', 'Es kering (dry ice)', 'dry ice|es kering|dryice|karbon dioksida padat', 'Ruangnya berventilasi? Es kering bisa menghabiskan oksigen di ruang tertutup.'),
  b3(9, null, 'Limbah B3', 'limbah b3|oli bekas|used oil|used engine oil|waste oil|hazardous material|dangerous good|minyak jelantah bekas|minyak kotor|hazardous waste|dangerous goods|barang berbahaya|hazchem|dg cargo|bahan berbahaya|b3|hazmat|hazardous|sludge|kemasan bekas b3', 'Apa isi sebenarnya? ' + SDS),
  b3(9, null, 'Aspal', 'aspal|asphalt|bitumen|aspal drum|aspal cair|ter', 'Diangkut panas atau dingin? Cair atau padat?'),
  b3(9, '3072', 'Alat keselamatan bertekanan', 'liferaft|life raft|airbag|air bag|jaket pelampung otomatis'),

  // Belum pasti B3, jadi harus ditanya
  tanya('Cat', 'cat|paint|cat tembok|cat air', 'Cat berbahan air atau pelarut? Kalau baunya menyengat atau perlu tiner, anggap mudah terbakar.'),
  tanya('Baterai', 'baterai|batere|dry cell|battery|batteries|batrei|batu baterai', 'Baterai jenis apa: kering biasa, lithium, atau aki?'),
  tanya('Elektronik', 'elektronik|electronic|cordless drill|power tool|notebook|mobile phone|cell phone|phone|computer|notebook computer|television|tv|toy car battery|e cigarette|electronics|hp|handphone|smartphone|laptop|tablet|gadget|drone|mainan remote|mainan rc|mainan baterai|jam tangan pintar|speaker bluetooth|speaker|cctv|lampu emergency|ups|inverter|panel surya|solar panel|solar cell|lampu tenaga surya|aksesoris hp|bor listrik|e bike', 'Ada baterai lithium di dalamnya? Baterai lepas atau terpasang?'),
  tanya('Rokok elektrik', 'vape|liquid vape|rokok elektrik|pod', 'Ada baterai lithium atau cairan mudah terbakar?'),
  tanya('Gas balon', 'gas balon', 'Helium atau hidrogen? Hidrogen mudah terbakar.'),
  tanya('Gas', 'gas|tabung', 'Gas apa? Tabungnya isi atau kosong?'),
  tanya('Kompor atau perlengkapan gas', 'kompor gas|kompor portable|regulator gas|selang gas', 'Tabung gasnya ikut diangkut?'),
  tanya('Minyak yang belum jelas', 'minyak|oli|oils|motor oil|engine oil|hydraulic oil|brake fluid|transmission oil|cpo|minyak kelapa sawit mentah|minyak sawit mentah|minyak sereh|minyak rem dot|pelumas|oli mesin|grease|gemuk|minyak rem|minyak atsiri|minyak nilam|minyak cengkeh|minyak kayu putih|minyak telon|essential oil|oil|lubricant', 'Minyak jenis apa? Berapa titik nyalanya menurut SDS?'),
  tanya('Lem', 'lem|glue|perekat|adhesive|sealant|lem kayu|lem fox|lem putih|lem besi|alteco|lem korea', 'Lem berbahan air atau pelarut?'),
  tanya('Pupuk', 'pupuk|fertilizer|tsp|sp36|phonska|kcl|urea|npk|za|pupuk kandang|pupuk organik|dolomit', 'Pupuk apa? Yang mengandung nitrat termasuk pengoksidasi.'),
  tanya('Bahan kimia yang belum jelas', 'bahan kimia|kimia|descaler|furniture polish|polish|lab reagent|reagent|sealer|drain cleaner|cleaning liquid|cleaning agent|cleaning supplies|disinfectant|acidic|powder unknown|mr muscle|super pell|domestos|cling|kiwi|biji plastik|bijih plastik|anti karat|penjernih air|boraks|bahan baku plastik|semir|semir sepatu|semir ban|soda|chemical|chemicals|cairan|liquid|fluid|cairan radiator|coolant|cuka|cuka makan|silikon|cairan kimia|zat kimia|larutan|bubuk|serbuk|powder|obat pertanian|bahan pembersih|cairan pembersih|pembersih|cleaner|detergen cair|karbol|wipol|desinfektan|disinfektan|pembersih lantai|water treatment|tawas|reagen|sampel', 'Apa nama bahannya? ' + SDS),
  tanya('Asam yang belum jelas', 'asam|acid', 'Asam apa dan berapa persen? Ada SDS-nya?'),
  tanya('Lilin atau getah', 'lilin|parafin|candle|paraffin|wax|damar|gondorukem|getah|getah karet|karet|rosin|kemenyan', 'Padat atau cair? Berapa titik nyalanya menurut SDS?'),
  tanya('Pewarna', 'pewarna|zat pewarna|dye|pigmen|pewarna tekstil|pewarna batik|naptol', 'Pewarna makanan atau kimia? Bubuk atau cairan? ' + SDS),
  tanya('Pengharum', 'air freshener|body lotion|lotion|deodorant|kispray|molto|downy|stella|minyak tawon|salonpas|freshcare|pengharum|pengharum ruangan|pewangi|pewangi laundry|minyak urut|balsem|minyak angin|minyak gosok', 'Berbentuk semprotan atau mengandung alkohol?'),
  tanya('Bahan kimia tanpa nama lengkap', 'potasium|potassium|kalium|natrium|sodium|kalsium klorida|fosfor|phosphorus|magnesium|seng oksida|silikon cair|gliserin', 'Tulis nama lengkap bahannya. ' + SDS),
  tanya('Bir atau minuman fermentasi', 'bir|beer|wine', 'Berapa kadar alkoholnya?'),
  tanya('Alat dengan bahan khusus', 'asbestos|asbestos sheet|asbes|detektor asap|smoke detector|lampu merkuri|limbah elektronik|kasur bekas|sofa bekas|alat pancing|tabung lampu', 'Ada baterai, bahan radioaktif, merkuri, atau bahan mudah terbakar?'),
  tanya('Limbah yang belum jelas', 'limbah|limbah cair|limbah padat|waste', 'Limbah apa, dan dari proses apa?'),
  tanya('Kosmetik', 'kosmetik|cosmetic|cosmetics|skincare|skin care|make up|makeup|salon|cat rambut|pewarna rambut|toner wajah', 'Ada parfum, aerosol, kuteks, atau cairan beralkohol?'),
  tanya('Obat dan alat kesehatan', 'vaccine|autan|insect repellent|mosquito repellent|medical supply|medical supplies|drug|pharmaceutical|soffell|lotion anti nyamuk|betadine|dettol|obat|obat obatan|medicine|farmasi|alkes|alat kesehatan|obat nyamuk|obat nyamuk bakar|infus|vaksin', 'Ada alkohol, aerosol, tabung oksigen, atau bahan beracun?'),
  tanya('Isi tidak jelas', 'campuran|barang campuran|returned goods|personal belonging|gift item|promotional material|misc item|general merchandise|assorted|assorted goods|various goods|various|consolidated cargo|consol|said to contain|stc|fak|freight all kinds|household goods|personal effect|sample|samples|commercial sample|unknown|campur|aneka|macam macam|paket|barang paket|ekspedisi|titipan|barang titipan|kelontong|sembako|dll|dan lain lain|lain lain|lainnya|dsb|etc|general cargo|gencar|mix|mixed|misc|sundries|serba serbi|pindahan|barang pindahan|barang rumah tangga|perabot rumah tangga|alat rumah tangga|household|personal effects|sesuai surat jalan|terlampir|barang dagangan|barang toko|barang bekas|rongsok|rongsokan|besi tua|besi bekas|scrap|oleh oleh|perlengkapan|peralatan|kebutuhan proyek|material proyek|alat proyek|alat bengkel|rahasia|barang pribadi|logistik', 'Sebutkan isinya satu per satu. Ada cairan, gas, baterai, semprotan, atau korek?'),
  tanya('Suku cadang', 'sparepart|spare part|spareparts|suku cadang|onderdil|sparepat|alat motor|alat mobil|part', 'Ada aki, airbag, oli, shock breaker, atau semprotan?'),
  tanya('Mesin', 'mesin|engine|machinery|machine|heavy equipment|compressor|air compressor|welding machine|alat las|mesin genset|kompresor|pompa air|mesin las|mesin potong rumput|alat berat|excavator|traktor|mesin cuci', 'Ada sisa bahan bakar, oli, atau aki?'),
  tanya('Kendaraan', 'motor|mobil|vehicle|car|truck unit|forklift|sepeda motor baru|kendaraan|unit mobil|unit motor', 'Diangkut sebagai muatan? Ada bahan bakar atau aki di dalamnya?'),
  tanya('Kulkas atau AC', 'kulkas|ac|refrigerator|fridge|lemari es|freezer|air conditioner|dispenser', 'Unit baru atau bekas? Gas pendinginnya jenis apa?'),
  tanya('Wadah yang belum jelas isinya', 'jerigen|jirigen|jrg|tbg|jrigen|jerigen kosong|drum|drum kosong|drum bekas|ibc|kempu|tangki|botol|kaleng|galon|jerry can', 'Isinya apa? Kalau kosong, bekas wadah apa dan sudah dibersihkan?'),
  tanya('Bahan yang bisa memanas atau mudah terbakar', 'kapuk|kapas|cotton|used tire|used tyre|scrap tire|wood pellets|jerami|sekam|sekam basah|serbuk gergaji|serbuk kayu|ban bekas|karet mentah|karet bekas|ampas kopi|serat|sabut kelapa|batu bara|batubara|coal|cocopeat|wood pellet|cangkang sawit|gabah basah|biomassa|styrofoam mentah|plastik bekas|kertas bekas|kardus bekas|goni', 'Kering atau basah? Terasa hangat atau berminyak? Beri jarak dari sumber panas.'),
  tanya('Kapur', 'kapur|kapur tohor|gamping|lime|kapur bangunan', 'Kapur tohor atau kapur padam? Kapur tohor memanas bila kena air.'),
  tanya('Tinta', 'tinta|ink|toner|toner printer|tinta printer', 'Berbahan air atau pelarut?'),
  tanya('Karbon atau logam olahan', 'karbon|carbon|ferrosilikon|dross|abu aluminium', 'Bentuknya apa, dan apakah bereaksi dengan air? ' + SDS),
];

// Frasa yang kebetulan memuat kata berbahaya, padahal barangnya bukan.
// Hanya kata di dalam frasa ini yang dikecualikan. "minyak goreng dan bensin" tetap ditandai karena bensinnya.
export const FRASA_BIASA = 'minyak goreng|cotton shirt|cotton fabric|cotton t shirt|cooking oil|vegetable oil|palm oil|olive oil|coconut oil|milk powder|cocoa powder|coffee powder|baby powder|chili powder|mineral water|drinking water|soap powder|baking powder|coconut milk|soft drink|orange juice|water bottle|plastic bottle|toy car|car seat cover|lime fruit|fresh lime|phone case|charcoal pencil|minyak sayur|minyak kelapa|minyak sawit|minyak zaitun|minyak wijen|minyak ikan|bakso mercon|ayam mercon|mie mercon|ceker mercon|tahu mercon|teh botol|kolang kaling|air minum gelas|lemari es batu|kecap asin botol|sirup botol|lilin mainan|karet gelang|karet penghapus|sandal karet|sepatu karet|ban karet gelang|beras premium|cat rambut kucing|kulit kerang|minyak bimoli|minyak tropical|minyak filma|minyak kita|minyakita|aqua galon|botol kecap|botol sirup|seblak mercon|kacang petasan|kacang mercon|kertas karbon|baja karbon|gula batu|gas station uniform|seragam pertamina|kaos kaki|asam jawa|asam kandis|asam gelugur|buah asam|permen asam|garam dapur|kapur tulis|kapur sirih|air mineral|air minum|air galon|galon air|air mineral galon|air mineral botol|botol minum|botol plastik|botol susu|galon kosong|kaleng susu|susu kaleng|sarden kaleng|ikan kaleng|makanan kaleng|minuman kaleng|kue kaleng|biskuit kaleng|kue kering|kerupuk|air zam zam|air zamzam|mesin jahit manual|kapas wajah|kapas kecantikan|es batu|es krim|bubuk kopi|kopi bubuk|susu bubuk|bubuk susu|coklat bubuk|cabe bubuk|cabai bubuk|lada bubuk|bubuk cabe|serbuk minuman|minuman serbuk|jamu serbuk|semen putih|tepung kanji|ban baru|ban luar|ban dalam|cat book|makanan kucing|cat food|pakan kucing|pasir kucing|korek kuping|buku ipa|asam manis|soda kue|baking soda|minuman soda|air soda|asam sitrat makanan|mangga asam|rasa asam|motor mainan|mobil mainan|mainan mobil|mainan motor|sabun colek|serat optik|kabel serat optik|barang pecah belah kaca|gelas kaca|tas laptop|tas motor|helm motor|jas hujan motor|jaket motor|cover motor|karpet mobil|sarung jok motor|casing hp|kursi salon|tangki air|tangki air plastik|tandon air|drum band|kaleng kerupuk|sagu ter|rak botol|serbuk teh'.split('|');

// Barang umum yang tidak punya tanda B3. Kata di luar kamus dan daftar ini dianggap "belum dikenal", bukan dianggap aman.
export const KATA_BIASA = new Set(`sardine chip soy black pepper green red blue live baby office copper hose garden net fishing kitchen knife knives dinner newspaper magazine floor spring raisin rice white brown sugar water wheat flour fresh vegetable frozen fish chicken egg noodle instant coffee bean tea milk salt cement steel bar rod roof tile plywood furniture wooden wood chair table cabinet shelf cloth clothes clothing garment shirt pants dress jacket shoe sandal book paper plastic toy doll banana fruit apple mango pineapple papaya watermelon coconut potato tomato onion garlic chili pepper cabbage carrot corn soybean peanut cassava animal feed livestock cow goat beef meat shrimp crab squid seafood dried biscuit cookie bread cake candy chocolate snack food beverage juice sauce ketchup soap shampoo toothpaste tissue diaper bag suitcase mattress pillow blanket towel curtain carpet textile fabric yarn leather ceramic glass mirror brick stone sand gravel marble iron metal pipe wire cable nail screw bolt hinge lock door window aluminum aluminium kitchenware plate cup spoon fork pan pot bucket broom basket rope tarpaulin seed seedling plant flower school uniform stationery pencil pen bicycle umbrella helmet jewelry canned cooked raw organic premium natural rinso daia attack sunlight deterjen detergen lifebuoy lux giv nuvo pepsodent sunsilk pantene clear aren gayo dieng polos tenun gambar pandan toraja mandheling arabika robusta kemiri lada merica pala ketumbar jinten rokok tembakau rajangan rice cooker magic com medan berastagi brebes jawa bali sumatra lampung padang bandung jakarta surabaya semarang bogor garut cirebon madura lombok makassar kalimantan sulawesi papua banten
rafinasi krosok kepok raja ambon cavendish naga harum manalagi gedong malang bangkok indomie sedap sarimi bimoli bango abc aqua sosro indomilk ultramilk dancow roma khong guan gresik holcim padang tonasa dynamix
oblong jeans boots jepit sekolah olahraga gamis kemeja daster kebaya jas mantel dasi ikat pinggang dompet payung ransel koper kulit sintetis katun rajut wol sutra poliester
jati mahoni meranti sengon log gelondongan hollow siku wf split cor koral abu urug bekisting wiremesh plafon talang wastafel kloset kran keran bak kamar mandi shower
dudukan tamu makan kerja lipat tidur belajar kantor gantung listrik kabel lampu led neon saklar stop kontak colokan fitting
kental parut mentah matang presto rebus goreng bakar panggang mendoan bacem kurban potong hidup betina jantan muda tua kupas iris cincang giling utuh kepala sirip sisik mujair gurame patin kakap kerapu tenggiri bawal teri lobster sotong rajungan
kebab lontong ketupat lemper bakpia dodol wajik onde gorengan sirup selai madu cincau agar jelly oatmeal sereal kurma kismis kecambah tauge brokoli selada sawi pakcoy seledri pare jengkol petai nangka sirsak markisa delima lemon stroberi blewah belimbing jambu kedondong sukun talas porang gandum havermut beras merah ketan sorgum
pot vas bingkai foto pigura jam dinding sprei keset gayung jemuran hanger gantungan tempat sampah tupperware rantang kukusan dandang ulekan cobek talenan parutan saringan corong
bola raket net matras bendera spanduk banner plakat piala stiker label lakban selotip amplop map spidol penghapus penggaris rautan lks a4 f4 folio
sd smp sma anak dewasa pria wanita bayi pabrik gudang sawah kebun nelayan petani
rak troli gerobak tangga dorong roda jala tambak kolam kandang gula pasir garam kecap saus sambal mie mi instan bihun tepung terigu tapioka maizena sagu susu keju mentega margarin telur teh kopi biji coklat cokelat kue roti biskuit wafer permen snack makanan minuman ringan nasi kotak catering
jeruk pisang apel mangga nanas semangka melon pepaya salak durian kelapa anggur alpukat manggis rambutan duku buah buahan sayur sayuran kol kubis wortel kentang tomat cabe cabai rawit keriting bawang merah putih bombay timun buncis kangkung bayam terong labu jahe kunyit lengkuas kencur sereh singkong ubi talas jagung pipil kedelai kacang hijau tanah gabah padi bibit benih bunga tanaman hias pohon parang sarang karang orang pisau cangkul arit sabit
sapi kerbau kambing domba babi ayam bebek itik ekor hewan ternak daging ikan segar beku asin udang vaname cumi kepiting kerang bandeng lele nila tongkol tuna rumput laut es potong fillet pakan dedak konsentrat sosis bakso nugget tahu tempe kucing persia anjing burung
semen besi beton baja ringan batu bata bataco hebel genteng keramik lantai granit marmer kaca lembaran cermin triplek plywood kayu papan balok bambu pipa pvc paku mur baut kawat seng galvalum gypsum pasir silika kerikil split jendela pintu aluminium kusen engsel gembok
pakaian baju kaos celana rok jaket jilbab hijab kerudung sarung mukena kain batik tekstil benang sepatu sandal kaki tas sekolah topi seragam handuk selimut seprei bantal guling kasur busa karpet tikar gorden aksesoris
buku tulis kertas hvs kardus karton pensil pulpen majalah koran
kursi rotan meja lemari rak sofa ranjang furniture furnitur mebel perabot plastik gelas piring mangkok sendok garpu panci wajan stainless ember baskom sapu ijuk pel sikat toples termos kipas angin sepeda mainan boneka tali terpal karung jaring pancing
sabun mandi batang shampo sampo odol pasta gigi popok pembalut tisu tissue
kosong baru bekas segel lokal impor premium super kualitas jadi butir celup curah manis asin pedas halus kasar besar kecil sedang panjang pendek warna hitam putih biru hijau merah kuning tiga roda pontianak kering`.split(/\s+/));

// Kata yang tidak menerangkan isi muatan: satuan, jumlah, kata sambung.
export const KATA_BANTU = new Set(`bag bags sack sacks carton cartons ctns case cases drums cans can piece pieces roll rolls ream crate crates bundle bundles set sets pair pairs kgs tons tonne liters litre gallon in new used based each made from by kg flake ekstrak extract krtn karungan kemasan mm2 mdl pk dot tahun thn kilo kilogram gram gr g ton kw kwintal kuintal liter ltr lt l ml kl m3 m2 m cm mm inch inci meter lembar lbr lusin kodi gros rim ikat rol roll gulung bh buah biji pcs pc set unit dus dos karton krtn ktn ctn box kotak peti koli colly coly ball bal bale karung krg sak zak pack pak bungkus bks sachet batang btg pail pallet palet kantong kampil pasang psg
dan dan/atau atau dgn dengan utk untuk di dari ke yang yg dlm dalam dalamnya ada serta isinya berisi merk merek tipe type ukuran jumlah jml qty total no nomor sekitar kurang lebih per tiap the of and with for untuk milik pt cv ud toko tk bukan non tanpa tidak x nya a b c isi barang muatan kiriman cargo kargo nama rit truk truck colt muat angkut kembali tujuan sisa stok`.split(/\s+/));

// Kata pada kepala surat jalan. Baris yang hanya berisi kata ini bukan barang.
export const KATA_FORMULIR = new Set(`surat jalan delivery order alamat pengirim penerima kepada tanggal tgl sopir supir pengemudi driver nopol polisi plat kendaraan telp hp telepon keterangan ket uraian deskripsi description satuan jenis kode halaman page tanda tangan ttd hormat kami diterima oleh disetujui manifest manifes daftar catatan invoice faktur item goods qty berat koli pelabuhan`.split(/\s+/));

// Nomor UN yang dikenali saat tertulis di manifes: nomor -> [kelas, nama].
export const DAFTAR_UN = Object.fromEntries(`1001:2.1:Asetilena|1002:2.2:Udara bertekanan|1005:2.3:Amonia|1011:2.1:Butana|1013:2.2:Karbon dioksida|1017:2.3:Klorin|1044:2.2:Alat pemadam api|1049:2.1:Hidrogen|1057:2.1:Korek gas|1066:2.2:Nitrogen|1070:2.2:Dinitrogen oksida|1072:2.2:Oksigen|1075:2.1:LPG|1079:2.3:Sulfur dioksida|1090:3:Aseton|1114:3:Benzena|1133:3:Lem|1139:3:Larutan pelapis|1170:3:Etanol|1173:3:Etil asetat|1198:3:Formaldehida|1202:3:Solar|1203:3:Bensin|1210:3:Tinta cetak|1219:3:Isopropanol|1223:3:Minyak tanah|1230:3:Metanol|1263:3:Cat atau tiner|1266:3:Parfum|1267:3:Minyak mentah|1268:3:Distilat minyak bumi|1294:3:Toluena|1299:3:Terpentin|1300:3:Pengganti terpentin|1307:3:Xilena|1309:4.1:Bubuk aluminium|1331:4.1:Korek api|1334:4.1:Naftalena|1350:4.1:Belerang|1361:4.2:Arang|1362:4.2:Karbon aktif|1363:4.2:Kopra|1364:4.2:Limbah kapas berminyak|1365:4.2:Kapas basah|1374:4.2:Tepung ikan|1384:4.2:Natrium ditionit|1386:4.2:Bungkil|1396:4.3:Bubuk aluminium|1397:4.3:Aluminium fosfida|1402:4.3:Karbit|1436:4.3:Serbuk seng|1486:5.1:Kalium nitrat|1490:5.1:Kalium permanganat|1498:5.1:Natrium nitrat|1689:6.1:Natrium sianida|1748:5.1:Kaporit|1789:8:Asam klorida|1791:8:Pemutih|1805:8:Asam fosfat|1813:8:Kalium hidroksida|1814:8:Larutan kalium hidroksida|1823:8:Soda api|1824:8:Larutan soda api|1830:8:Asam sulfat|1845:9:Es kering|1866:3:Resin|1942:5.1:Amonium nitrat|1944:4.1:Korek api|1950:2.1:Aerosol|1978:2.1:Propana|1987:3:Alkohol|1993:3:Cairan mudah terbakar|1999:3:Ter cair|2014:5.1:Hidrogen peroksida|2031:8:Asam nitrat|2067:5.1:Pupuk amonium nitrat|2209:8:Formalin|2211:9:Butiran polimer|2217:4.2:Bungkil|2468:5.1:TCCA|2672:8:Larutan amonia|2789:8:Asam asetat|2794:8:Aki basah|2796:8:Air aki|2800:8:Aki kering|2809:8:Merkuri|2814:6.2:Bahan menular|2902:6.1:Pestisida|2984:5.1:Hidrogen peroksida|3065:3:Minuman beralkohol|3072:9:Alat keselamatan|3077:9:Bahan berbahaya lingkungan padat|3082:9:Bahan berbahaya lingkungan cair|3090:9:Baterai lithium metal|3166:9:Kendaraan|3171:9:Kendaraan bertenaga baterai|3291:6.2:Limbah medis|3360:4.1:Serat nabati kering|3480:9:Baterai lithium ion|3481:9:Baterai lithium di alat|3528:3:Mesin berbahan bakar cair|3530:9:Mesin`.split('|').map((b) => { const [n, k, nama] = b.split(':'); return [n, [k, nama]]; }));

// Pangan, untuk peringatan bila satu truk dengan racun.
export const PANGAN = new Set('beras gula garam tepung susu telur kue roti biskuit permen makanan minuman nasi buah sayur sayuran jeruk pisang apel mangga kentang cabe cabai bawang jagung kedelai kacang ayam daging sapi ikan udang mie kopi teh kecap sembako pakan'.split(' '));
