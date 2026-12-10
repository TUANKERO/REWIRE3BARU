// Kencan REWIRE 3. Hanya bisa dengan lawan jenis (Giri <-> NPC perempuan, Hana <-> NPC laki-laki).
// Setiap NPC kencan punya gaya bicara & latar. Tiga tahap kencan: hati 3, 6, 9 (tahap 3 = pengakuan).
export const DATE_NPC = {
  ines: { style: 'tsundere', bg: 'academy', topic: 'patroli koridor akademi di malam hari', fav: 'buku' },
  dante: { style: 'heboh', bg: 'academy', topic: 'duel tanding di lapangan akademi', fav: 'daging' },
  aurelia: { style: 'puitis', bg: 'academy', topic: 'konser kecil di ruang musik', fav: 'kalung' },
  yuki: { style: 'dingin', bg: 'snow', topic: 'membuat patung es bersama', fav: 'onigiri' },
  leon: { style: 'ksatria', bg: 'academy', topic: 'seribu ayunan pedang di pagi hari', fav: 'roti' },
  mei: { style: 'cerdas', bg: 'academy', topic: 'membaca buku di Perpustakaan Besar', fav: 'buku' },
  sera: { style: 'tegas', bg: 'meadow', topic: 'lomba memanah di lapangan', fav: 'pita' },
  vivian: { style: 'genit', bg: 'stars', topic: 'melihat bintang dari atap akademi', fav: 'kalung' },
  bella: { style: 'ceria', bg: 'meadow', topic: 'makan es krim di tepi danau Taman Raya', fav: 'coklat' },
  oliver: { style: 'puitis', bg: 'meadow', topic: 'konser di panggung Taman Raya', fav: 'anggur' },
  samira: { style: 'genit', bg: 'camp', topic: 'menari di bawah bulan gurun', fav: 'sutra' },
  rami: { style: 'heboh', bg: 'camp', topic: 'berburu harta di reruntuhan gurun', fav: 'peta' },
  robin: { style: 'kalem', bg: 'forest', topic: 'menjelajah Hutan Raya', fav: 'bulu' },
  willow: { style: 'lembut', bg: 'forest', topic: 'kunang-kunang di hutan', fav: 'bunga' },
  ingrid: { style: 'heboh', bg: 'snow', topic: 'ekspedisi aurora di Tundra Utara', fav: 'peta' },
  marina: { style: 'ceria', bg: 'beach', topic: 'berenang bersama penyu di pulau', fav: 'mutiara' },
  emma: { style: 'lembut', bg: 'castle', topic: 'mencoba gaun pesta buatannya', fav: 'sutra' },
  liriel: { style: 'puitis', bg: 'forest', topic: 'lagu elf di bawah bulan purnama', fav: 'bunga' },
  tova: { style: 'tegas', bg: 'snow', topic: 'berburu di padang salju', fav: 'bulu' },
  aisha: { style: 'ceria', bg: 'beach', topic: 'berlayar dengan kapal Bintang Fajar', fav: 'kalung' },
  hiro: { style: 'kalem', bg: 'sakura', topic: 'menulis kaligrafi di bawah sakura', fav: 'teh' },
  momiji: { style: 'ceria', bg: 'sakura', topic: 'tarian kipas di festival lampion', fav: 'pita' },
  luca: { style: 'puitis', bg: 'stars', topic: 'membaca puisi di tepi rawa berkabut', fav: 'buku' },
  lumina: { style: 'lembut', bg: 'castle', topic: 'bintang di atas menara istana', fav: 'kalung' },
  aria: { style: 'tegas', bg: 'meadow', topic: 'latihan pedang saat matahari terbenam', fav: 'kue' },
  celeste: { style: 'tsundere', bg: 'academy', topic: 'belajar bersama di perpustakaan', fav: 'pita' },
  lilia: { style: 'ceria', bg: 'tavern', topic: 'resep baru di dapur kedai', fav: 'bunga' },
  mira: { style: 'heboh', bg: 'meadow', topic: 'mencari tempat ledakan terindah', fav: 'coklat' },
  sylvia: { style: 'dingin', bg: 'forest', topic: 'berburu kunang-kunang di hutan', fav: 'kalung' },
  freya: { style: 'tegas', bg: 'snow', topic: 'melihat aurora dari tebing salju', fav: 'kristal' },
  zara: { style: 'genit', bg: 'beach', topic: 'pasar malam di pelabuhan', fav: 'cincin' },
  sakura: { style: 'lembut', bg: 'sakura', topic: 'festival lampion di bawah pohon sakura', fav: 'bunga' },
  elara: { style: 'ceria', bg: 'camp', topic: 'api unggun di Lembah Naga', fav: 'buku' },
  alden: { style: 'ksatria', bg: 'castle', topic: 'dansa di aula istana', fav: 'teh' },
  lucian: { style: 'cerdas', bg: 'academy', topic: 'catur di menara akademi', fav: 'buku' },
  elric: { style: 'puitis', bg: 'forest', topic: 'membaca bintang dari dahan Pohon Dunia', fav: 'buku' },
  bjorn: { style: 'konyol', bg: 'snow', topic: 'perang bola salju', fav: 'daging' },
  rafael: { style: 'genit', bg: 'beach', topic: 'berlayar saat senja', fav: 'anggur' },
  kenji: { style: 'kalem', bg: 'sakura', topic: 'berjalan di jalan setapak kuil', fav: 'teh' },
  orion: { style: 'puitis', bg: 'camp', topic: 'lagu di bawah bintang', fav: 'bunga' },
};

const OPEN = {
  lembut: ['Terima kasih sudah datang... aku senang sekali.', 'Aku menyiapkan tempat ini khusus untuk kita.'],
  tegas: ['Kau terlambat dua menit. ...Tapi aku memaafkanmu.', 'Jangan salah paham. Ini bukan kencan. ...Mungkin sedikit.'],
  tsundere: ['B-bukan berarti aku menunggumu, ya!', 'Hmph. Kau beruntung aku punya waktu luang.'],
  ceria: ['Yaaay! Kau datang!', 'Aku sudah tidak sabar dari tadi pagi!'],
  heboh: ['TUAN PAHLAWAN! Hari ini akan jadi hari yang MELEDAK!', 'Eh, maksudku... hari yang indah. Hehe.'],
  dingin: ['...Kau datang. Bagus.', 'Hutan ini tenang. Sepertimu.'],
  genit: ['Wah, kau berdandan untukku?', 'Malam ini, hanya ada kita berdua~'],
  ksatria: ['Nona, izinkan aku menemanimu malam ini.', 'Gaunmu... maksudku, kau terlihat cantik.'],
  cerdas: ['Kemungkinan kau datang: 97%. Aku benar.', 'Mari kita mulai, Nona.'],
  puitis: ['Bintang pun iri melihatmu malam ini.', 'Aku menulis bait baru... tentangmu.'],
  konyol: ['HAHA! Kau datang! Bjorn senang!', 'Aku membawa... eh, aku lupa membawa apa.'],
  kalem: ['Angin musim semi membawamu ke sini.', 'Mari berjalan pelan-pelan.'],
};

// tiga tahap kencan
export function dateScript(id, npcName, level, leadName) {
  const d = DATE_NPC[id];
  const st = d.style;
  const op = OPEN[st] || OPEN.lembut;
  const q = [
    { q: `${npcName}: "Menurutmu, apa yang paling indah dari ${d.topic}?"`, a: ['Kebersamaan kita di sini.', 'Pemandangannya, tentu saja.', 'Makanannya. Aku lapar.'], best: 0, ok: 1 },
    { q: `${npcName}: "Kalau suatu hari kau kembali ke duniamu... kau akan mengingatku?"`, a: ['Setiap hari. Aku janji.', 'Mungkin... kalau aku tidak lupa.', 'Tentu! Kau unik sekali.'], best: 0, ok: 2 },
    { q: `${npcName}: "Aku... menyukaimu. Bagaimana denganmu, ${leadName}?"`, a: ['Aku juga menyukaimu.', 'Kita teman baik, kan?', 'Boleh aku pikirkan dulu?'], best: 0, ok: 2 },
  ][level - 1];
  const inter = ['petals', 'stars', 'hands'][level - 1];
  return {
    bg: d.bg,
    intro: [op[0], op[1]],
    question: q,
    interactive: inter,
    outro: level === 3
      ? [`${npcName}: "Mulai hari ini, aku milikmu. ...Jangan tertawa!"`, `(${npcName} sekarang menjadi kekasihmu ♥)`]
      : [`${npcName}: "Hari ini menyenangkan. Kapan-kapan lagi, ya?"`],
  };
}

// kencan spesial Giri & Hana (kisah utama berlanjut)
export const HANA_DATES = [
  { id: 'hd1', bg: 'meadow', title: 'Padang Bunga Solaria', where: 'S', lines: ['Hana: "Giri... dunia ini cantik sekali, ya. Seperti di game yang dulu kau mainkan."', 'Giri: "Bedanya, di sini aku punya kamu."', 'Hana: "...Gombal. Tapi aku suka."'], q: { q: 'Hana: "Kalau kita tidak bisa pulang ke Bumi, bagaimana?"', a: ['Selama sama kamu, di mana pun rumahku.', 'Kita PASTI pulang!', 'Aku buka bengkel di sini saja.'], best: 0, ok: 1 }, inter: 'petals' },
  { id: 'hd2', bg: 'forest', title: 'Di Bawah Pohon Dunia', where: 'E', lines: ['Hana: "Kata Tetua Oakheart, pohon ini mengingat semua cinta di Arcadia."', 'Giri: "Berarti dia ingat kita juga, dong."', 'Hana: "Hehe... kita ukir nama kita di batunya?"'], q: { q: 'Hana: "Murid pindahan berambut pink itu... dia sering memandangimu."', a: ['Hatiku cuma untukmu, Hana.', 'Rhea? Dia cuma teman sekelas.', 'Masa sih? Aku tidak sadar.'], best: 0, ok: 1 }, inter: 'stars' },
  { id: 'hd3', bg: 'snow', title: 'Aurora Frostheim', where: 'F', lines: ['Hana: "Aurora! Giri, lihat! Warnanya hijau dan ungu!"', 'Giri: "Kamu kedinginan. Sini, pakai syalku."', 'Hana: "...Hangat."'], q: { q: 'Hana: "Rumus untuk menghitung seberapa sayang aku padamu... tidak ada jawabannya."', a: ['Karena tak terhingga.', 'Coba hitung pakai kalkulator.', 'Nol koma lima?'], best: 0, ok: 1 }, inter: 'stars' },
  { id: 'hd4', bg: 'beach', title: 'Senja Azura', where: 'A', lines: ['Hana: "Ombaknya mengingatkanku pada pantai di tahun 2089."', 'Giri: "Waktu kita menyelamatkan Bumi dari alien."', 'Hana: "Sekarang dari naga dan penyihir. Hidup kita aneh, ya."'], q: { q: 'Hana: "Janji kau tidak akan pernah meninggalkanku?"', a: ['Janji. Seberapa jauh pun, aku kembali.', 'Kecuali kalau diculik, hehe.', 'Tergantung.'], best: 0, ok: 1 }, inter: 'hands' },
  { id: 'hd6', bg: 'stars', title: 'Bintang dari Atap Akademi', where: 'C', lines: ['Hana: "Dari atap akademi, seluruh kampus kelihatan. Menara jam, lapangan, asrama..."', 'Giri: "Dan Rhea yang sembunyi di balik cerobong asap."', 'Rhea (dari jauh): "Aku TIDAK sembunyi! ...Aku cuma kebetulan lewat!"', 'Hana: "Hehe... biarkan saja. Malam ini kau milikku, Giri."'], q: { q: 'Hana: "Kalau Rhea menggulungmu dengan bedcover lagi... kau mau aku selamatkan?"', a: ['Selalu. Kau penyelamatku, Hana.', 'Asal kuenya enak, santai saja.', 'Aku bisa kabur sendiri!'], best: 0, ok: 2 }, inter: 'stars' },
  { id: 'hd5', bg: 'sakura', title: 'Festival Lampion Hinomoto', where: 'H', lines: ['Hana: "Kita tulis permohonan di lampion!"', 'Giri: "Permohonanku... semoga kita selalu bersama."', 'Hana: "Itu juga permohonanku."'], q: { q: 'Hana: "Giri... aku mencintaimu."', a: ['Aku juga mencintaimu, Hana.', 'Aku tahu. Aku memang keren.', '...Hah? Apa?'], best: 0, ok: 1 }, inter: 'hands' },
];

// kencan lucu dengan Rhea (setelah Rhea bergabung, hanya Giri)
export const RHEA_DATES = [
  { id: 'rd1', bg: 'castle', title: 'Piknik Rhea', lines: ['Rhea: "Giri! Aku membuat bekal! ...Tidak ada racunnya, sungguh!"', 'Giri: "Kenapa harus bilang tidak ada racunnya..."', 'Rhea: "Hehe. Aku juga membawa bedcover baru. Untuk piknik! Bukan untuk menggulungmu!"'], q: { q: 'Rhea: "Kau sudah memaafkanku karena menculikmu?"', a: ['Sudah. Kau sudah berubah, Rhea.', 'Belum. Masih trauma lihat bedcover.', 'Tergantung bekalnya enak atau tidak.'], best: 0, ok: 2 }, inter: 'petals' },
  { id: 'rd2', bg: 'stars', title: 'Bintang Kertas', lines: ['Rhea: "Aku membuat seribu bintang kertas. Katanya kalau seribu, permohonan terkabul."', 'Giri: "Apa permohonanmu?"', 'Rhea: "Rahasia! ...Tapi kau pasti tahu."'], q: { q: 'Rhea: "Aku tahu kau dan Hana saling mencintai. Boleh aku tetap di sisimu... sebagai teman?"', a: ['Tentu. Kau keluarga kami sekarang.', 'Asal tidak ada gulung-menggulung lagi.', 'Hmm...'], best: 0, ok: 1 }, inter: 'stars' },
];
