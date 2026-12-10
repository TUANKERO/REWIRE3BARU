import { NPC_BASE } from './generated.js';

// ---------------------------------------------------------------- 8 karakter yang bisa dimainkan
// weapon awal, statistik dasar, skill bawaan
export const HEROES = {
  giri: { name: 'Giri', gender: 'm', title: 'Teknomancer Rune', theme: 0xc0504d, hp: 120, mp: 55, atk: 12, mag: 11, def: 6, weapon: 'pedangBesi', innate: ['rune_ledak', 'rune_golem'], bio: 'Tinkerer serba bisa. Di Arcadia, ia ternyata punya kekuatan tersembunyi: "Inti Kronos" yang diincar Ratu Penyihir.' },
  hana: { name: 'Hana', gender: 'f', title: 'Astromancer', theme: 0x6c7bd6, hp: 95, mp: 85, atk: 7, mag: 14, def: 4, weapon: 'tongkatKayu', innate: ['bintang_jatuh', 'cahaya_bulan'], bio: 'Astronom & matematikawan, kekasih Giri. Saat Giri diculik, kekuatan tersembunyi "Bintang Fajar" bangkit di dalam dirinya.' },
  nadiya: { name: 'Nadiya', gender: 'f', title: 'Penyihir Rune', theme: 0x3fd47a, hp: 90, mp: 85, atk: 6, mag: 14, def: 4, weapon: 'tongkatKayu', innate: ['segel_rune', 'retas_mana'], bio: 'Hacker yang ternyata jenius membaca rune sihir.' },
  natanael: { name: 'Natanael', gender: 'm', title: 'Ksatria Baja', theme: 0xe0781f, hp: 165, mp: 35, atk: 15, mag: 5, def: 10, weapon: 'paluBumi', innate: ['hantam_perisai', 'benteng_baja'], bio: 'Mekanik kuat. Di Arcadia menjadi tank andalan tim.' },
  fiony: { name: 'Fiony', gender: 'f', title: 'Penyihir Petir', theme: 0xf07fa8, hp: 95, mp: 80, atk: 7, mag: 15, def: 4, weapon: 'tongkatKayu', innate: ['petir_berantai', 'badai_listrik'], bio: 'Ahli energi. Listrik + sihir = petir yang dahsyat.' },
  erine: { name: 'Erine', gender: 'f', title: 'Pendeta Penyembuh', theme: 0xe05d8c, hp: 100, mp: 95, atk: 6, mag: 12, def: 5, weapon: 'tongkatKayu', innate: ['penyembuhan', 'kebangkitan'], bio: 'Dokter tim. Satu-satunya yang bisa menghidupkan teman yang gugur dengan skill Kebangkitan.' },
  bayu: { name: 'Bayu', gender: 'm', title: 'Bard Diplomat', theme: 0xd9a441, hp: 110, mp: 65, atk: 10, mag: 10, def: 6, weapon: 'busurElf', innate: ['lagu_semangat', 'lagu_tidur'], bio: 'Sejarawan & diplomat. Lagunya bisa menyemangati tim atau menidurkan musuh.' },
  rhea: { name: 'Rhea', gender: 'f', title: 'Ksatria Pita', theme: 0xff4a7a, hp: 140, mp: 60, atk: 16, mag: 12, def: 8, weapon: 'pedangPita', innate: ['gulung_bedcover', 'tebasan_pita'], bio: 'Putri Ratu Penyihir. Ahli pedang dengan pita sihir. Masih jatuh cinta pada Giri.' },
};
export const HERO_ORDER = ['giri', 'hana', 'nadiya', 'natanael', 'fiony', 'erine', 'bayu', 'rhea'];
export const SPRITE_ID = { hana: 'hana' };

// ---------------------------------------------------------------- NPC: info tambahan
// likes = hadiah favorit, game = minigame "Ajak Main", lines = obrolan
const I = (likes, game, lines, extra = {}) => ({ likes, game, lines, ...extra });
export const NPC_INFO = {
  aldric: I(['anggur', 'buku'], 'quiz', ['Selamat datang, para pahlawan dari dunia lain. Anggaplah Solaria rumah kalian.', 'Ramalan kuno berkata: "tujuh bintang jatuh dari langit asing akan menyatukan tujuh mahkota."', 'Draknor makin berani. Aku butuh kalian, tapi belajarlah dulu di Akademi.'], { royal: true }),
  lumina: I(['bunga', 'kalung', 'buku'], 'rhythm', ['Aku jarang keluar istana... ceritakan tentang duniamu!', 'Ayahanda terlalu khawatir. Aku juga bisa sihir penyembuh, lho.', 'Di duniamu ada "es krim"? Kedengarannya ajaib.'], { royal: true }),
  alden: I(['pedangBesi', 'buku', 'teh'], 'duel', ['Hormatku, nona. Pedangku siap melindungi Solaria.', 'Ayahanda memintaku belajar diplomasi, padahal aku lebih suka berlatih pedang.', 'Kalau kau butuh lawan tanding, panggil saja aku.'], { royal: true }),
  aria: I(['daging', 'pedangBesi', 'kue'], 'duel', ['Disiplin adalah pedang pertama seorang ksatria.', 'Patroli perbatasan makin sering diserang goblin.', 'Jangan bilang siapa-siapa... aku suka kue manis.']),
  magnus: I(['buku', 'gulungan', 'teh'], 'quiz', ['Ilmu tanpa hati hanyalah api yang membakar pemiliknya.', 'Akademi menerima siapa pun yang mau belajar. Sihir, pedang, atau keduanya!', 'Perpustakaan kami punya buku sihir kuno. Bacalah satu per hari.'], { teacher: 'magic' }),
  selene: I(['kristal', 'buku', 'teh'], 'rune', ['Sihir itu seperti menggambar: setiap rune punya alur.', 'Siap untuk pelajaran sihir hari ini?', 'Rhea, murid pindahan itu... bakatnya luar biasa, tapi matanya selalu kesepian.'], { teacher: 'magic' }),
  garret: I(['daging', 'bijih', 'pedangBesi'], 'duel', ['Pedang bukan soal kuat, tapi soal waktu yang tepat!', 'Kuda-kuda! Lagi! Bagus!', 'Satu pelajaran per hari. Otot juga perlu istirahat.'], { teacher: 'sword' }),
  celeste: I(['bunga', 'kue', 'pita'], 'cards', ['Hmph, jangan kira aku kalah darimu di ujian!', 'Ayahku seorang Duke, tapi aku ingin dikenal karena kemampuanku sendiri.', '...Terima kasih sudah menolongku kemarin. B-bukan berarti aku senang!']),
  lucian: I(['buku', 'teh', 'anggur'], 'cards', ['Strategi adalah segalanya, Nona.', 'Aku juara catur akademi tiga tahun berturut-turut.', 'Kau berbeda dari bangsawan lain. Menarik.']),
  mina: I(['kue', 'bunga', 'coklat'], 'reaction', ['Selamat datang di Guild Petualang! Mau daftar?', 'Papan pengumuman ada di setiap alun-alun kota. Ambil misi buruan di sana!', 'Rank guild naik kalau poin guild kalian cukup. Semangat!'], { guild: true }),
  bruno: I(['daging', 'anggur'], 'cards', ['Kamar hangat dan sup panas! Tidur di sini memulihkan tenaga.', 'Kotak musik di pojok itu... kata orang terkutuk. Hahaha!', 'Mau main kartu 21? Taruhannya koin kecil saja.'], { innkeeper: true }),
  lilia: I(['bunga', 'kue', 'kalung'], 'cook', ['Pesanan apa hari ini, Tuan Pahlawan?', 'Aku sedang belajar resep baru. Mau mencicipi?', 'Kalau malam, langit Solaria indah sekali dari jendela kedai.']),
  dorn: I(['bijih', 'kayu'], 'mash', ['Butuh senjata? Atau mau kutempa senjatamu jadi lebih kuat?', 'Bijih besi dan koin. Itu saja yang kubutuhkan.', 'Pedang api itu buatan terbaikku!'], { smith: true }),
  ophelia: I(['jamur', 'herbal', 'kristal'], 'brew', ['Ramuan, gulungan, kristal... semua ada!', 'Ramuan Pembangkit bisa menghidupkan teman yang gugur. Mahal, tapi berharga.', 'Bawa herbal, aku ajari cara meracik ramuan.'], { brewer: true }),
  theo: I(['bunga', 'roti'], 'quiz', ['Cahaya selalu menyertai mereka yang berbuat baik.', 'Kalau persediaan Ramuan Pembangkit habis, kuil bisa memberi satu berkah setiap hari.', 'Berdoalah sebelum bertempur.'], { priest: true }),
  hugo: I(['roti', 'daging'], 'catch', ['Gandum tahun ini bagus, kalau goblin tidak mencurinya.', 'Mau bantu panen? Hehe, bercanda.', 'Dulu aku petualang, sampai lututku kena panah.']),
  marta: I(['kue', 'bunga'], 'cook', ['Roti hangat! Baru keluar dari oven!', 'Cucuku Pip suka menjual koran gosip.', 'Dulu suamiku penjaga reruntuhan kuno di barat laut.']),
  mira: I(['coklat', 'kue', 'kristal'], 'reaction', ['Namaku Mira! Penyihir LEDAKAN terhebat!', 'Aku cuma bisa merapal satu ledakan sehari... setelah itu aku pingsan.', 'Ledakan adalah seni! EKSPLOSI!']),
  pip: I(['kue', 'coklat'], 'catch', ['Koran! Koran! Pahlawan dari langit jadi murid Akademi!', 'Aku tahu SEMUA gosip kota ini.', 'Kakak mau tahu rahasia? Bayar satu kue!']),
  rosa: I(['bunga', 'herbal'], 'memory', ['Bunga segar untuk orang tersayang?', 'Bunga matahari Solaria selalu menghadap istana.', 'Aku pernah melihat kilauan emas di dekat danau timur laut...']),
  elowen: I(['bunga', 'herbal', 'mutiara'], 'quiz', ['Hutan berbisik tentang kedatangan kalian.', 'Elvaria tidak suka perang, tapi Draknor membakar perbatasan kami.', 'Pohon Dunia di barat laut adalah jantung kerajaan kami.'], { royal: true }),
  sylvia: I(['bulu', 'herbal', 'kalung'], 'archery', ['Anak panahku tidak pernah meleset.', 'Kalau kita cukup akrab, aku akan mengajarimu Hujan Panah Cahaya.', 'Manusia dari dunia lain... kalian berbau aneh. Bau "kopi"?']),
  elric: I(['bulu', 'buku', 'teh'], 'archery', ['Nona, apakah di duniamu ada bintang yang sama?', 'Aku menjaga hutan ini sejak 200 tahun lalu. Itu muda untuk elf.', 'Kau ingin berlatih memanah bersamaku?']),
  fenwick: I(['jamur', 'herbal'], 'brew', ['Akar, daun, dan tanah. Semua bicara padaku.', 'Druid tidak bertarung kecuali hutan terancam.', 'Kuil Druid membuka pintunya untukmu.'], { priest: true }),
  ivy: I(['herbal', 'jamur', 'bunga'], 'brew', ['Ramuan herbal Elvaria paling murni!', 'Jamur ungu dari Morgana sangat langka.', 'Mau belajar meracik?'], { brewer: true }),
  thalia: I(['mutiara', 'sutra'], 'cards', ['Busur elf asli! Ringan dan tajam!', 'Tawar-menawar? Elf tidak suka tawar-menawar.', 'Untukmu, ada diskon kecil.'], { smith: true }),
  faelan: I(['daging', 'bulu'], 'archery', ['Wyvern hijau sering terbang di atas hutan.', 'Hati-hati, Benteng Lumut dikuasai Draknor.', 'Kau cukup cepat untuk ukuran manusia.']),
  oakheart: I(['herbal', 'teh'], 'quiz', ['Pohon Dunia sudah hidup sepuluh ribu tahun...', 'Ia mengingat tujuh pahlawan yang datang sebelum kalian.', 'Tujuh mahkota... tujuh bintang... semua terhubung.']),
  pixie: I(['bunga', 'kue', 'coklat'], 'catch', ['Hihihi! Manusia besar!', 'Aku tahu tempat rahasia, tapi aku tidak mau bilang! Hihi!', 'Kalau kamu memberiku kue, mungkin aku mau bercerita.']),
  haldor: I(['anggur', 'bijih', 'daging'], 'mash', ['HAH! Pahlawan kecil dari langit!', 'Gua Kristal penuh Cyclops sekarang. Usir mereka dan kalian dapat segel kami.', 'Bir hangat adalah sahabat terbaik di musim dingin.'], { royal: true }),
  freya: I(['kristal', 'bulu', 'kalung'], 'duel', ['Valkyrie melindungi yang lemah.', 'Akan kuajari Zirah Es jika kau layak.', 'Salju itu indah dan kejam pada saat yang sama.']),
  bjorn: I(['daging', 'anggur', 'bijih'], 'mash', ['Ksatria es tidak takut dingin!', 'Nona, maukah kau melihat aurora bersamaku?', 'Aku bisa mengangkat dua cyclops sekaligus! ...Satu. Mungkin.']),
  gunnar: I(['bijih', 'kristal'], 'mash', ['Kapak kurcaci! Palu kurcaci! Semua tahan seribu tahun!', 'Bawakan aku bijih dan kutempa senjatamu.', 'Hmph. Lumayan untuk tangan manusia.'], { smith: true }),
  helga: I(['sup', 'daging'], 'cook', ['Masuk, masuk! Di luar dingin sekali!', 'Sup hangat Helga bisa menghidupkan orang mati! ...Bercanda.', 'Tidurlah di sini, ranjangnya pakai bulu serigala es.'], { innkeeper: true }),
  sigrid: I(['kulit', 'taring'], 'archery', ['Serigala es berburu berkelompok. Jangan sendirian.', 'Kulit serigala bisa kau jual mahal.', 'Aku pernah melihat cahaya emas di tebing timur laut, dekat perbatasan Draknor.']),
  eirik: I(['anggur', 'buku'], 'rhythm', ['Akan kunyanyikan kisah tujuh pahlawan!', 'Setiap kisah besar dimulai dengan langkah kecil.', 'Mau bernyanyi bersamaku?']),
  yrsa: I(['sup', 'ikan'], 'cook', ['Sup hangat! Lima koin semangkuk!', 'Ibuku Helga yang punya penginapan.', 'Musim dingin di sini delapan bulan setahun.'], { shopFood: true }),
  rashid: I(['mutiara', 'anggur', 'kalung'], 'cards', ['Selamat datang di Azura, permata padang pasir.', 'Piramida Pasir dipenuhi monster. Bersihkan, dan segel Azura milikmu.', 'Perdagangan adalah darah kerajaan ini.'], { royal: true }),
  zara: I(['mutiara', 'kalung', 'cincin'], 'cards', ['Permata, sutra, rempah! Semua asli!', 'Hatiku seperti permata, sulit didapat tapi berkilau.', 'Kau pembeli yang menarik, Tuan.'], { smith: true }),
  rafael: I(['ikan', 'anggur', 'peta'], 'rhythm', ['Laut adalah rumahku, kapal adalah kekasihku!', 'Ajari aku lagu duniamu, akan kuajari Gelombang Pasang.', 'Nona, maukah kau berlayar bersamaku saat senja?']),
  bahri: I(['ikan', 'roti'], 'fishing', ['Ikan hari ini besar-besar!', 'Mau mancing? Pinjam pancinganku.', 'Kucing oren di pelabuhan itu aneh. Dia bisa bicara!']),
  layla: I(['sutra', 'bunga'], 'rhythm', ['Tarian Azura menceritakan ombak dan pasir.', 'Mau menari bersamaku?', 'Di ujung barat pantai, ada batu yang berkilau saat air surut...']),
  coral: I(['peta', 'mutiara'], 'quiz', ['Bintang adalah kompas para pelaut.', 'Kapten Rafael ceroboh tapi baik hati.', 'Peta Arcadia milikku paling lengkap.']),
  kassim: I(['daging', 'roti'], 'reaction', ['Berhenti! ...Oh, pahlawan. Silakan lewat.', 'Gurun di timur berbahaya saat malam.', 'Cacing pasir bisa sepanjang kapal!']),
  finn: I(['ikan', 'kue'], 'fishing', ['Suatu hari aku jadi kapten sendiri!', 'Layla bilang dia lihat kilauan di pantai barat. Aku tidak percaya, hehe.', 'Mau lomba lempar batu?']),
  hayato: I(['teh', 'buku', 'anggur'], 'quiz', ['Kehormatan lebih berharga dari nyawa.', 'Kalahkan Kenji dalam duel, dan aku percaya kekuatan kalian.', 'Kuil Rubah di timur laut menyimpan roh penjaga kami.'], { royal: true }),
  sakura: I(['bunga', 'teh', 'kalung'], 'memory', ['Selamat datang di Kuil Sakura.', 'Bunga sakura gugur untuk mekar kembali.', 'Maukah kau berjalan di bawah pohon sakura bersamaku malam ini?'], { priest: true }),
  kenji: I(['teh', 'onigiri'], 'duel', ['Pedangku hanya terhunus untuk yang layak.', 'Kalahkan aku, dan akan kuajari Iaido Kilat.', 'Nona, gerakanmu indah. Seperti kelopak sakura.']),
  kaede: I(['onigiri', 'kue'], 'reaction', ['...', '(Ninja itu melirikmu, lalu menghilang... eh, dia masih di situ.)', 'Di pojok tenggara Hinomoto, ada sesuatu yang berkilau. Jangan bilang aku yang memberitahu.']),
  ume: I(['teh', 'kue'], 'cook', ['Upacara teh menenangkan hati.', 'Duduklah, nak. Teh hijau Hinomoto terbaik di Arcadia.', 'Ryokan ini sudah berdiri tiga ratus tahun.'], { innkeeper: true }),
  tetsuo: I(['bijih', 'kristal'], 'mash', ['Katana adalah jiwa samurai.', 'Katana Sakura buatanku setajam angin musim semi.', 'Bawa bijih, kutempa senjatamu.'], { smith: true }),
  kitsu: I(['onigiri', 'kue', 'bunga'], 'guess', ['Fufufu... manusia dari bintang lain.', 'Aku roh rubah berumur seribu tahun. Jangan tanya usiaku lagi.', 'Tebak berapa ekor yang kumiliki?']),
  ryu: I(['teh', 'roti'], 'guess', ['Ketenangan adalah kekuatan.', 'Kaede selalu mengawasi dari atap.', 'Aku pernah berziarah ke tujuh kerajaan.']),
  malgrave: I([], null, ['Hmph. Serangga dari dunia lain.'], { enemy: true }),
  vex: I([], null, ['Tidak ada yang melewati gerbang ini tanpa izin Raja Malgrave!'], { enemy: true }),
  grak: I(['roti', 'daging'], 'mash', ['Raja Malgrave memaksa kami menambang siang malam...', 'Terima kasih sudah membebaskan kota kami.', 'Nyx sedang merencanakan sesuatu yang besar.']),
  nyx: I(['kunci', 'kue'], 'reaction', ['Pemberontakan Draknor siap membantu kalian.', 'Malgrave kabur lewat portal hitam. Dia pasti kembali.', 'Pojok timur laut Draknor... ada cahaya aneh di sana.']),
  elda: I(['herbal', 'roti'], 'brew', ['Obat sederhana untuk rakyat sederhana.', 'Kami tidak punya banyak, tapi kami berbagi.', 'Terima kasih, pahlawan.'], { brewer: true }),
  silas: I(['koin', 'anggur'], 'cards', ['Psst... barang langka, harga spesial.', 'Kau terlihat seperti orang yang suka... jalan pintas.', 'Main kartu? Aku jarang kalah.'], { smith: true }),
  morgath: I([], null, ['Inti Kronos di dalam tubuh anak itu... akan menjadi milik kami.'], { enemy: true }),
  rhea_npc: I(['pita', 'kue', 'bunga', 'coklat'], 'cards', ['...Giri. Namamu Giri, kan? Hehe.', 'Ibu bilang aku harus dekat denganmu. Tapi... aku memang ingin dekat denganmu.', 'Di Morgana tidak ada yang mau berteman denganku. Di sini... kau mau?']),
  wren: I(['jamur', 'kristal'], 'brew', ['Aku murid penyihir, bukan penyihir jahat!', 'Ratu Morgath dulu baik... sebelum suaminya tiada.', 'Rhea sering menangis sendirian di menara.'], { brewer: true }),
  corvin: I(['pedangBesi', 'anggur'], 'duel', ['Kutukan ini mengikatku pada kastil Morgana.', 'Jika kau mengalahkan Ratu, mungkin aku bebas.', 'Pedangku masih tajam walau hatiku tumpul.']),
  hex: I(['jamur', 'tulang'], 'brew', ['Ramuan katak! Ramuan cinta! ...Bercanda, ramuan cinta ilegal.', 'Hihihi, mau mencoba ramuan aneh?', 'Pak Mort bilang di pojok barat laut Morgana ada mahkota tua. Dia kebanyakan minum.']),
  mort: I(['roti', 'anggur'], 'memory', ['Makam ini lebih ramai dari kota. Hehe.', 'Jangan masuk Makam Tua tanpa cahaya.', 'Hex bilang aku pikun! Aku ingat jelas ada kilauan emas di pojok barat laut!']),
  ravenna: I(['teh', 'kristal'], 'guess', ['Kartu tarot berkata... kau akan bertemu takdirmu.', 'Seorang gadis berpita merah... hatinya terikat lebih kuat dari tali mana pun.', 'Ramalanku tidak pernah salah. Kecuali kemarin.']),
  draco: I(['daging', 'sisik'], 'mash', ['Naga bukan monster. Mereka hanya... kesepian.', 'Ada telur naga di Sarang Naga, ditinggal induknya. Kasihan.', 'Raungan Naga! Akan kuajarkan kalau kau berani.']),
  orion: I(['anggur', 'buku', 'bunga'], 'rhythm', ['Lagu-laguku terdengar sampai tujuh kerajaan!', 'Nona, bolehkah lagu berikutnya untukmu?', 'Aku punya satu lagu terlarang... yang tak akan pernah mengecewakanmu.']),
  kenta: I(['onigiri', 'roti'], 'type', ['Kalian juga dari Bumi?! AKHIRNYA!', 'Aku tertabrak truk waktu mau beli mi instan, terus bangun di sini. Klasik.', 'Truk itu... ikut ter-isekai juga. Lihat di sana. Ngeri.']),
  gorm: I(['daging', 'anggur'], 'mash', ['GORM KUAT! GORM SUKA DAGING!', 'Gorm pernah melawan naga. Naga menang. Gorm lari.', 'Elara pintar. Gorm tidak. Tim seimbang!']),
  elara: I(['buku', 'kristal', 'kalung'], 'rune', ['Party kami cuma dua orang. Gorm dan aku.', 'Sihir es-ku lumayan, mau berlatih?', 'Hmm, kau dari dunia lain? Ceritakan lebih banyak!']),
  tina: I(['koin', 'roti'], 'cards', ['Pedagang keliling! Barang dari tujuh kerajaan!', 'Harga spesial untuk petualang!', 'Gerobakku bisa ke mana saja. Kecuali Morgana. Seram.'], { smith: true }),
  // ---------------- Akademi Kerajaan
  rowena: I(['kristal', 'buku', 'teh'], 'rune', ['Mana itu seperti sungai: makin sering dialiri, makin lebar alirannya.', 'Delapan kuil elemen mengelilingi lingkaran latihan. Kunjungi setiap hari!', 'Api, Listrik, Air, Angin, Tanah, Es, Cahaya, Bayangan. Kuasai semuanya, Nak.'], { teacher: 'element' }),
  baltus: I(['daging', 'roti'], 'mash', ['Gerbang Akademi Kerajaan! Murid baru, tunjukkan surat penerimaan.', 'Dulu aku ksatria. Lututku kena panah... jadi sekarang jaga gerbang.', 'Lapangan latihan di sebelah timur, asrama di selatan.']),
  nana: I(['bunga', 'teh'], 'cook', ['Makan dulu, Nak! Belajar dengan perut kosong itu bahaya.', 'Roti melon hari ini spesial. Rhea tadi beli tiga... katanya untuk "seseorang".', 'Kantin buka dari pagi sampai malam.'], { shopFood: true }),
  oswin: I(['buku', 'teh'], 'quiz', ['Ssst! Perpustakaan Besar butuh ketenangan.', 'Ada 12.000 buku di sini. Tiga di antaranya terkutuk. Jangan tanya yang mana.', 'Buku sihir bisa kau baca sekali sehari.']),
  ines: I(['buku', 'teh', 'pita'], 'quiz', ['Ketua Dewan Murid, Ines. Peraturan nomor satu: dilarang berlari di koridor!', 'Kau murid dari dunia lain itu? ...Jangan bikin masalah, ya.', 'Rhea dari kelas C menempelkan foto seseorang di lokernya. Banyak sekali. Aku khawatir.']),
  dante: I(['pedangBesi', 'daging'], 'duel', ['Hei, anak dunia lain! Ayo duel! Kalau kalah, traktir aku!', 'Aku akan jadi pendekar pedang terbaik Arcadia. Lihat saja.', 'Kau lumayan juga... tapi aku belum kalah!']),
  aurelia: I(['bunga', 'kalung', 'anggur'], 'rhythm', ['Suaraku untuk para bintang... dan untukmu juga, kalau kau mau mendengar.', 'Ruang musik di lantai tiga. Datanglah saat senja.', 'Ayahku duke, tapi aku hanya ingin bernyanyi.']),
  felix: I(['kue', 'coklat'], 'rps', ['Psst... aku menaruh katak di laci guru. Jangan bilang-bilang!', 'Mau tahu rahasia? Ada jalan ke atap lewat tangga lantai tiga.', 'Ada lagu aneh yang terus terngiang di kepalaku... "never gonna..." apa, ya?']),
  yuki: I(['onigiri', 'teh', 'kristal'], 'memory', ['Aku Yuki, dari Hinomoto. Es itu... tenang, seperti aku.', 'Mau belajar sihir es? Kuil Es di lapangan latihan cocok untukmu.', 'Dingin? Maaf, mana-ku suka bocor kalau gugup.']),
  leon: I(['pedangBesi', 'roti'], 'duel', ['Ksatria muda Leon! Suatu hari aku akan masuk pasukan Kapten Aria!', 'Latihan seribu ayunan setiap pagi. Mau ikut?', 'Lapangan akademi luas sekali, bisa lari keliling sepuluh kali.']),
  mei: I(['buku', 'teh', 'kue'], 'quiz', ['A-ah! Maaf, aku sedang membaca teori mana tingkat tujuh.', 'Perpustakaan Besar adalah tempat favoritku.', 'Kau dari dunia lain? Boleh aku wawancara? Untuk riset!']),
  raffa: I(['kue', 'coklat'], 'guess', ['Gosip terbaru! Rhea katanya menulis nama Giri seratus kali di bukunya!', 'Kepsek Magnus ternyata takut kucing. Sumber terpercaya.', 'Kalau mau tahu apa pun di akademi, tanya Raffa!']),
  clara: I(['kristal', 'daging'], 'rune', ['Api! Api itu indah! ...Maaf, tadi aku membakar alis Felix.', 'Kuil Api di lapangan latihan adalah rumah keduaku.', 'Sihir api butuh semangat. Semangatmu cukup panas?']),
  tobias: I(['roti', 'bunga'], 'fishing', ['Aku dari desa kecil. Akademi ini besar sekali, aku sering tersesat.', 'Taman akademi mengingatkanku pada kebun ibuku.', 'Kalau sudah lulus, aku mau pulang membangun desa.']),
  sera: I(['bulu', 'kayu', 'pita'], 'archery', ['Panahku tidak pernah meleset. Ya... hampir tidak pernah.', 'Mau lomba memanah di lapangan? Yang kalah traktir es krim Bella.', 'Mata yang tajam, hati yang tenang. Itu kunci memanah.']),
  gwen: I(['teh', 'kue'], 'memory', ['Asrama putri! Laki-laki dilarang masuk lewat jam delapan!', 'Kamar Rhea penuh pita dan bedcover satin merah... anak itu aneh sekali.', 'Jaga kebersihan kamar, ya.']),
  hector: I(['daging', 'anggur'], 'mash', ['Asrama putra. Lampu padam jam sepuluh, mengerti?', 'Kemarin ada pita merah bercahaya di jendela kamar Giri. Siapa yang menaruhnya, ya?', 'Mau adu panco? Aku belum pernah kalah.']),
  vivian: I(['kalung', 'bunga', 'coklat'], 'rhythm', ['Kyaa~ Kau kenal aku, kan? Idola akademi, Vivian!', 'Atap akademi pemandangannya paling cantik saat malam.', 'Penggemarku banyak, tapi yang benar-benar mengerti aku... belum ada.']),
  kai: I(['daging', 'onigiri'], 'mash', ['Tangan kosong adalah senjata terkuat! Hyaaa!', 'Push-up seratus kali, ayo!', 'Lapangan akademi tempat terbaik untuk berkeringat.']),
  pak_jam: I(['teh', 'roti'], 'timing', ['Menara jam ini tidak pernah terlambat satu detik pun dalam seratus tahun.', 'Dari atap akademi kau bisa melihat seluruh kampus.', 'Tik... tok... waktu adalah sihir paling tua.']),
  // ---------------- Taman Raya
  flora: I(['bunga', 'herbal'], 'memory', ['Taman Raya adalah taman terbesar di Arcadia!', 'Labirin pagar itu... ada hadiah di tengahnya, kata orang.', 'Bunga di sini bermekaran sepanjang tahun berkat sihir alam.']),
  marco: I(['anggur', 'sutra', 'roti'], 'guess', ['Danau ini sudah kulukis seratus kali. Masih belum sempurna.', 'Mau kulukis? Diam di situ... jangan bergerak... tiga jam saja.', 'Senja di Taman Raya: warna terbaik di dunia.']),
  bella: I(['kue', 'coklat', 'bunga'], 'catch', ['Es krim! Es krim! Rasa stroberi, cokelat, dan... rasa naga!', 'Hihi, kau pelanggan favoritku hari ini.', 'Panggung taman sering ada konser. Ayo nonton bareng!'], { shopFood: true }),
  oliver: I(['anggur', 'buku'], 'rhythm', ['♪ Di bawah langit Arcadia, aku bernyanyi untukmu... ♪', 'Panggung taman adalah duniaku.', 'Lagu baru? Aku butuh inspirasi... mungkin kau?']),
  iris: I(['roti', 'teh'], 'fireflies', ['Burung-burung ini teman lamaku, Nak.', 'Dulu aku juga murid Akademi. Ah, masa muda...', 'Kalau kau tenang, burung akan hinggap di tanganmu.']),
  timo: I(['kue', 'pita'], 'catch', ['Layang-layangku tersangkut lagi! Huhu...', 'Kalau angin kencang, layanganku bisa terbang sampai awan!', 'Kakak keren! Ajari aku sihir angin!']),
  // ---------------- Gurun Luas
  khalid: I(['daging', 'teh', 'koin'], 'cards', ['Selamat datang di karavan, musafir! Air dan bayangan untuk semua.', 'Gurun Luas menyimpan reruntuhan kerajaan kuno. Hati-hati cacing pasir!', 'Pedagang sejati menghitung bintang, bukan koin.']),
  samira: I(['kalung', 'sutra', 'bunga'], 'rhythm', ['Tarian gurun menceritakan pasir, angin, dan cinta.', 'Mau menari bersamaku di bawah bulan?', 'Malam di gurun dingin... tapi api unggun karavan hangat.']),
  omar: I(['roti', 'koin'], 'guess', ['Unta! Unta paling cepat di Arcadia! Murah!', 'Unta ini namanya Sultan. Dia suka meludah.', 'Oasis di gurun airnya paling segar.']),
  zahra: I(['kristal', 'mutiara'], 'cards', ['Pasir berbisik padaku... kulihat seorang gadis berambut pink mengejarmu.', 'Takdirmu terikat... dengan tali. Aneh sekali.', 'Mau kubacakan nasibmu? Lima koin saja.']),
  rami: I(['peta', 'koin', 'daging'], 'lockpick', ['Reruntuhan gurun penuh harta! Dan jebakan. Banyak jebakan.', 'Aku pernah menemukan mahkota emas. Ternyata cuma kaleng.', 'Ruang bawah tanah reruntuhan... ikut aku kalau berani!']),
  // ---------------- Hutan Raya
  robin: I(['bulu', 'kayu', 'daging'], 'archery', ['Hutan Raya dijaga busurku. Jangan ganggu rusa-rusanya.', 'Sungai di hutan ini mengalir sampai ke laut.', 'Ada gua tua di hutan ini. Bahkan aku jarang masuk.']),
  willow: I(['bunga', 'herbal', 'jamur'], 'fireflies', ['Pohon-pohon di sini bisa bicara... kalau kau sabar mendengar.', 'Aku druid muda. Sihirku dari akar dan daun.', 'Kunang-kunang di hutan ini muncul tiap malam. Cantik, kan?']),
  bruk: I(['daging', 'kayu'], 'mash', ['Tebang satu, tanam dua. Itu aturan penebang hutan!', 'Lenganku sekuat batang pohon ek.', 'Kayu Hutan Raya terbaik untuk kapal. Kapal Jago juga dari sini!']),
  fern: I(['herbal', 'jamur'], 'memory', ['Herbal ini bisa menyembuhkan demam. Yang itu... bikin tertawa terus.', 'Jangan makan jamur ungu. Percayalah.', 'Kalau kau bawa herbal, aku senang sekali.']),
  hans: I(['daging', 'anggur'], 'archery', ['Dulu aku berburu wyvern. Sekarang cukup kelinci.', 'Pondokku hangat. Mampir kalau kedinginan.', 'Di malam hari, mata serigala hutan bersinar. Hati-hati.']),
  // ---------------- Tundra Utara
  ingrid: I(['daging', 'peta', 'teh'], 'reaction', ['Tundra Utara belum pernah dipetakan penuh. Itu tugasku!', 'Aurora di sini lebih terang dari di Frostheim.', 'Mau ikut ekspedisi? Bawa mantel tebal.']),
  sven: I(['ikan', 'roti'], 'fishing', ['Memancing di danau beku: lubangi esnya, sabar menunggu.', 'Ikan es rasanya manis. Mau coba?', 'Kemarin aku menangkap ikan sebesar beruang. Sungguh!']),
  bjarke: I(['bijih', 'kristal'], 'sequence', ['Patung es ini kupahat tiga hari tiga malam.', 'Mau kupahat wajahmu? Pasti dingin hasilnya. Hehe.', 'Es yang bagus itu jernih seperti kaca.']),
  astrid: I(['kristal', 'buku', 'teh'], 'rune', ['Pertapa es, Astrid. Sudah dua puluh tahun aku di sini.', 'Sihir es sejati lahir dari hati yang tenang.', 'Muridku dulu, Yuki, kini belajar di Akademi.']),
  // ---------------- Lautan Biru
  jago: I(['daging', 'anggur', 'peta'], 'fishing', ['Arr! Kapten Jago, nakhoda kapal Bintang Fajar!', 'Lautan Biru punya empat pulau. Naik kapal dari dermaga mana saja!', 'Kapalku tercepat di Arcadia. Layarnya bergambar bintang fajar!'], { ship: true }),
  marina: I(['mutiara', 'bunga', 'ikan'], 'fishing', ['Pulau Penyu adalah rumahku. Penyu-penyu di sini temanku.', 'Ombak hari ini tenang. Mau berenang?', 'Kata orang, ada harta karun di Pulau Harta. Itu bukan cuma nama, lho!']),
  tom: I(['anggur', 'ikan'], 'cards', ['Empat puluh tahun di laut, Nak. Aku sudah lihat kraken tiga kali.', 'Pulau Harta punya gua tua... penuh tengkorak bajak laut.', 'Mau main kartu? Taruhannya kerang.']),
  lily: I(['bunga', 'kue'], 'catch', ['Toko pulau! Ramuan, makanan, dan suvenir kerang!', 'Pelaut sering mampir. Kau pelanggan pertamaku hari ini!', 'Mercusuar di Pulau Mercusuar bisa melihat sampai ujung dunia.'], { shopFood: true }),
  mercu: I(['teh', 'roti'], 'timing', ['Mercusuar ini menjaga kapal dari karang sejak zaman raja pertama.', 'Malam hari, cahayanya terlihat dari Azura.', 'Sendirian di sini? Tidak, aku punya lampu ini.']),
  kerang: I(['mutiara', 'kalung'], 'memory', ['Mutiara! Mutiara terbaik dari dasar laut.', 'Satu dari seribu kerang berisi mutiara pelangi.', 'Bawa mutiara padaku, aku senang sekali.']),
  // ---------------- warga tambahan kerajaan
  gerald: I(['daging', 'roti'], 'duel', ['Prajurit Gerald melapor! Kota aman terkendali.', 'Kapten Aria galak, tapi adil.', 'Jalan ke Akademi? Ke timur laut, ikuti papan arah.']),
  emma: I(['sutra', 'pita', 'bunga'], 'sequence', ['Gaun pesta untuk festival? Aku penjahit terbaik Solaria!', 'Kain satin merah sedang laris. Ada murid akademi borong semua!', 'Ukur dulu badanmu... diam ya.']),
  liriel: I(['bunga', 'anggur', 'buku'], 'rhythm', ['Lagu elf mengingat semua kisah cinta di Arcadia.', 'Suaraku bisa membuat bunga mekar. Mau dengar?', 'Elvaria indah saat bulan purnama.']),
  galen: I(['kayu', 'teh'], 'sequence', ['Kayu Pohon Dunia hanya boleh dipahat dengan izin tetua.', 'Ukiran ini... wajah seorang pahlawan. Mungkin kau?', 'Sabar adalah alat pahat terbaik.']),
  karl: I(['bijih', 'anggur'], 'mash', ['Tambang Frostheim penuh kristal biru!', 'Kurcaci tidak pendek. Kalian saja yang terlalu tinggi.', 'Gali, gali, gali! Ho!']),
  tova: I(['bulu', 'daging', 'pita'], 'archery', ['Memanah di salju butuh jari yang tidak beku.', 'Serigala es takut pada panahku.', 'Mau berburu bersama? Aku tunggu di gerbang.']),
  yusuf: I(['sutra', 'koin'], 'sequence', ['Karpet ini terbang? Belum. Tapi motifnya indah!', 'Satu karpet butuh satu tahun menenun.', 'Azura terkenal dengan karpet dan rempahnya.']),
  aisha: I(['kalung', 'mutiara', 'kue'], 'cards', ['Ayahku saudagar rempah. Aku lebih suka petualangan.', 'Kapal Bintang Fajar? Aku ingin ikut berlayar!', 'Kayu manis, cengkih, pala... aroma Azura.']),
  hiro: I(['buku', 'teh'], 'type', ['Kaligrafi adalah tarian kuas di atas kertas.', 'Kutuliskan namamu dengan tinta emas?', 'Hinomoto tenang saat sakura berguguran.']),
  momiji: I(['bunga', 'onigiri', 'pita'], 'rhythm', ['Tarian kipas! Lihat, daun momiji berguguran mengikuti gerakanku.', 'Festival lampion bulan depan. Mau datang bersamaku?', 'Kenji-sensei terlalu serius. Sesekali harus menari!']),
  darius: I(['bijih', 'daging'], 'mash', ['Tidak semua orang Draknor setia pada Malgrave.', 'Kutempa pedang untuk pemberontak. Ssst.', 'Suatu hari Draknor akan bebas.']),
  vera: I(['herbal', 'teh'], 'memory', ['Aku merawat warga yang terluka oleh prajurit Malgrave.', 'Herbal dari Hutan Raya sangat membantu.', 'Terima kasih sudah datang ke Draknor.']),
  luca: I(['buku', 'anggur', 'bunga'], 'type', ['Rawa ini puitis... gelap, misterius, sedikit bau.', 'Puisiku tentang penyihir yang jatuh cinta. Mau dengar?', 'Ratu Morgath dan putrinya... kisah cinta yang rumit.']),
  belladonna: I(['jamur', 'herbal'], 'memory', ['Bunga ini cantik... dan beracun. Seperti sebagian orang.', 'Jangan sentuh kebunku tanpa sarung tangan.', 'Rhea dulu sering kemari. Dia menanam mawar merah... untuk seseorang.']),
};
// penyesuaian rumah NPC (supaya pasangan penggosip berdekatan)
export const HOME_OVERRIDE = { finn: 'plaza2', kaede: 'plaza2', grak: 'plaza2', mort: 'plaza2' };

export const NPCS = {};
Object.entries(NPC_BASE).forEach(([id, b]) => {
  NPCS[id] = { id, ...b, home: HOME_OVERRIDE[id] || b.home, ...(NPC_INFO[id] || { likes: [], game: 'rps', lines: ['Halo!'] }) };
});
// sprite NPC (Rhea sebagai NPC memakai seragam akademi)
export function npcTexture(id) {
  if (id === 'rhea_npc') return 'rhea_akademi';
  return id;
}
export function npcName(id) {
  if (HEROES[id]) return HEROES[id].name;
  return NPCS[id]?.name || id;
}
