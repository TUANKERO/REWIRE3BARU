# REWIRE 3: Petualangan di Dunia Lain

RPG open world 2D bergaya pixel art, lanjutan REWIRE 1 & 2. Setelah mengalahkan alien Vorrath, ketujuh sahabat tersedot lingkaran sihir ke **Benua Arcadia**: dunia fantasi dengan tujuh kerajaan, naga, akademi sihir & pedang, guild, dan perebutan wilayah.

Dibuat dengan **Phaser 3 + Vite**, dibungkus jadi aplikasi Android dengan **Capacitor**.

**made by FvLL**

---

## 1. Menjalankan game dari awal (Windows + VSCode)

Yang dibutuhkan (sekali saja): **Node.js** versi 20 atau lebih baru (https://nodejs.org) dan **VSCode**.

1. Ekstrak `rewire-3.zip` ke folder biasa, misalnya `Documents`.
   - Hati-hati, jangan sampai foldernya jadi bertingkat `rewire-3\rewire-3`. File `package.json` harus ada **langsung** di dalam folder yang kamu buka.
2. Buka VSCode → **File → Open Folder** → pilih folder `rewire-3`.
3. Buka terminal (**Terminal → New Terminal**), lalu jalankan:

```bash
npm install
npm run dev
```

4. Buka alamat yang muncul (biasanya **http://localhost:5173**) di browser. Selesai!

**Hari berikutnya** cukup buka foldernya lagi di VSCode dan jalankan `npm run dev` saja (`npm install` hanya sekali).

Kalau muncul error `ENOENT ... package.json`, berarti terminal belum berada di folder yang benar. Ketik `dir`: harus terlihat `package.json`. Kalau tidak, masuk dulu dengan `cd rewire-3`.

---

## 2. Membuat APK (tanpa Android Studio, lewat GitHub)

1. Buat repository baru di GitHub, misalnya **`rewire-3`** (kosong, tanpa README).
2. Di terminal VSCode (folder `rewire-3`):

```bash
git init
git add .
git commit -m "REWIRE 3"
git branch -M main
git remote add origin https://github.com/TUANKERO/rewire-3.git
git push -u origin main
```

3. Buka tab **Actions** di GitHub, lalu tunggu proses **Build APK REWIRE 3** selesai (sekitar 5–8 menit).
4. Buka tab **Releases** dan download **REWIRE3.apk**. Instal di HP (izinkan "Instal dari sumber tidak dikenal").

Setiap kali kamu `git push` perubahan baru, APK baru dibuat otomatis.

**Layar penuh di HP:** APK REWIRE 3 menyembunyikan status bar (jam, baterai) dan tombol navigasi, sehingga tombol game tidak tertutup lagi. Geser dari tepi layar untuk memunculkan status bar sebentar. Kalau tombol masih terlalu mepet ke pinggir (misalnya karena poni/kamera HP), buka **MENU → ATUR → Jarak aman tepi layar** dan naikkan ke Besar atau Sangat Besar.

---

## 3. Cara bermain

| Aksi | HP | Keyboard |
|---|---|---|
| Jalan | Joystick (sentuh & geser di kiri layar) | W A S D / panah |
| Serang | Tombol **SERANG** (tahan = serang terus) | F / J |
| Skill 1–4 | 4 tombol bulat di sekitar SERANG | 1 2 3 4 |
| Bicara / buka / masuk | Tombol **AKSI** (labelnya berubah: BICARA, BUKA, dll.) | E / Spasi |
| Ganti karakter | Ketuk potret di kiri atas | Q |
| Ramuan cepat | Tombol ramuan | R |
| Tunggangi naga (rahasia) | Tombol **NAGA** | G |
| Menu besar | **☰ MENU** | TAB (peta: M) |

- **Naik/turun lantai:** injak tangga (di Gedung Utama Akademi: Lantai 1 → 2 → 3 → Atap).
- **Berlayar:** dekati dermaga berjangkar ⚓ lalu tekan **BERLAYAR**. Di laut, gerakkan kapal dengan joystick. Dekat dermaga lain, tekan **BERLABUH**.
- **Masuk bangunan:** jalan saja ke pintu (setiap bangunan punya papan nama). **Keluar:** injak keset merah di bawah ruangan.
- **Tutup panel:** tombol **✕ TUTUP** besar di bawah, atau ketuk di luar panel.
- **Panah emas** di layar dan **titik emas** di minimap menunjuk tujuan misi yang sedang **DILACAK**. Ketuk kotak misi di kiri atas untuk mengganti misi yang dilacak (utama, sampingan, warga, guild).

---

## 4. Fitur REWIRE 3

- **Benua Arcadia, 460 x 330 tile** (dua kali lebih luas dari versi sebelumnya), berisi **7 kerajaan, Lembah Naga, dan 6 wilayah baru**, masing-masing dengan cutscene penemuan:
  - **Solaria:** kerajaan kita, Raja Baik Aldric, Akademi Kerajaan, Guild Petualang.
  - **Elvaria:** hutan elf, Pohon Dunia.
  - **Frostheim:** salju, kurcaci, Gua Kristal.
  - **Draknor:** gunung api, Raja Jahat Malgrave.
  - **Hinomoto:** sakura, samurai, Kuil Rubah.
  - **Morgana:** rawa ungu, Ratu Penyihir Morgath & Rhea.
  - **Azura:** gurun, pelabuhan, Piramida Pasir.
  - **Lembah Naga:** tanah liar, perkemahan petualang.
  - **Akademi Kerajaan (wilayah sendiri):** gerbang, menara jam, lapangan latihan, Lapangan Latihan Mana dengan 8 Kuil Elemen, Perpustakaan Besar, kantin, aula, asrama putra & putri, dan **Gedung Utama 3 lantai + atap** (kelas A–D, ruang musik, ruang dewan murid, ruang kepala sekolah).
  - **Taman Raya:** danau dan jembatan, labirin pagar, panggung musik, penjual es krim.
  - **Gurun Luas:** karavan pedagang, oasis, reruntuhan kuno + ruang bawah tanah, dermaga gurun.
  - **Hutan Raya:** hutan lebat, sungai, pondok pemburu, gua tua.
  - **Tundra Salju Abadi:** danau beku, patung es, pondok pertapa es.
  - **Lautan Biru:** dijelajahi dengan kapal **Bintang Fajar** (buka lewat **Kapten Jago** di pelabuhan Azura). Ada 4 pulau: Pulau Penyu, Pulau Harta (gua bajak laut), Pulau Mercusuar, Pulau Kerang.
- **70 ruangan yang bisa dimasuki:** istana, penginapan, toko, rumah warga, kuil, guild, dojo, 4 lantai akademi, perpustakaan, kantin, aula, asrama, dan 7 dungeon.
- **Persentase eksplorasi per wilayah** seperti Genshin: area yang dijelajahi + peti harta (186 peti) + batu teleportasi. Lihat di minimap dan **MENU → KOLEKSI / PETA**. Peta punya kabut yang terbuka saat kamu menjelajah.
- **Batu Teleportasi** di setiap kota. Setelah diaktifkan, kamu bisa teleport dari **MENU → PETA**.
- **8 karakter, HP masing-masing.** Karakter yang HP-nya habis **gugur** dan tidak bisa dipakai, sampai dihidupkan dengan skill **Kebangkitan (Erine)** atau **Ramuan Pembangkit** (toko sihir, atau gratis 1/hari dari pendeta kuil).
- **Akademi Kerajaan:** belajar **SIHIR** (Prof. Selene, minigame menggambar rune), **PEDANG** (Guru Garret, minigame duel tangkis), atau **keduanya**. Ada juga perpustakaan (1 buku/hari).
  - **Sistem kelas:** Murid → Penyihir / Ksatria Pedang / **Ksatria Sihir** (jika belajar keduanya), dengan bonus statistik.
  - **Lapangan Latihan Mana (Prof. Rowena):** berdiri di lingkaran sihir untuk latihan mana (minigame ritme). Setiap latihan menaikkan **MP maksimal secara permanen** (1x/hari per karakter, maks 20 kali).
  - **8 Kuil Elemen:** API, LISTRIK, AIR, ANGIN, TANAH, ES, CAHAYA, BAYANGAN. Setiap latihan menaikkan afinitas elemen (maks Lv 5, serangan sihir +1 per level) dan membuka sihir baru di **Lv 1, 3, dan 5** (contoh: Peluru Air → Gelombang Pasang → Pusaran Air).
  - **60+ skill:** api, es, petir, angin, bumi, cahaya, racun, bayangan, pita; ada juga skill dari guru di kerajaan lain. **Semakin banyak belajar, semakin banyak skill.** Atur 4 skill di tombol lewat **MENU → SKILL**.
- **Jalan Hidup (dipilih di AKHIR CERITA):** setelah ending utama, Raja Aldric memintamu memilih: Pahlawan, Petualang, Rakyat Biasa, Penjahat Licik (bisa mencopet), atau Raja (pajak benteng 2,5x + Titah). Setiap pilihan punya bonus dan misi khusus. Bisa diganti lewat Raja Aldric (100 koin).
- **Perebutan wilayah:** 6 benteng dikuasai Draknor. Rebut lewat pertempuran gelombang, lalu dapatkan pajak harian.
- **Guild:** daftar & dirikan guild sendiri, ambil **misi buruan harian** dari papan di setiap alun-alun, naik rank **F → S**, rekrut warga akrab (♥4+), pilih **rekan** yang ikut bertarung, dan kirim **ekspedisi**.
- **132 NPC:** ngobrol, beri hadiah (ada barang favorit), ajak main minigame, ajak gabung guild, misi warga harian, dan gosip antarwarga. 37 misi sampingan (12 di wilayah baru).
- **Kencan (harem) sampai MENIKAH:** 26 NPC perempuan untuk Giri dan 14 NPC laki-laki untuk Hana (selalu beda gender). Ada 3 tahap kencan. Setelah menjadi kekasih dan cerita tamat, **lamar dengan Cincin Bintang** (hati 10/10). Hanya boleh **satu pasangan**. Ada cutscene pernikahan, lalu pasangan memberi bekal & memulihkan tim setiap hari.
- **Giri ♥ Hana:** 6 kencan spesial (cari penanda hati, sore–malam). Setelah tamat, Giri juga bisa melamar Hana di Akademi.
- **Rhea yang tergila-gila pada Giri:** Rhea muncul tiba-tiba di wilayah Akademi (sekali sehari) dengan tingkah obsesif, sering bersaing dengan Hana.
- **2 adegan KEJAR-KEJARAN:** Rhea mengejar Giri dengan sihir **tali**, **bedcover satin**, dan **hipnotis kecantikan**.
  - **Festival Akademi:** kalau terkena, lepaskan diri: tali = tekan LEPAS cepat, bedcover = geliat ◀ ▶ bergantian, hipnotis = ketuk hati. Capai gerbang untuk lolos.
  - **Pesta Kemenangan:** tidak ada cara lolos. Giri terhipnotis, tergulung bedcover, terikat tali, lalu dibawa ke kamar Rhea (adegan lucu). Setelah itu hanya 6 karakter bisa dimainkan sampai Giri diselamatkan.
- **Musuh beragam:** slime, goblin, tengkorak & tengkorak pemanah, cyclops, ogre, kadal terbang, serigala es, cacing pasir, kelelawar, roh, imp, dan pasukan berzirah Draknor.
- **Pertarungan boss:** Naga Merah Ignis, Raja Malgrave, dan Ratu Penyihir Morgath (dengan gangguan Rhea!), plus mini-boss di setiap dungeon.
- **Minigame baru:** gambar rune, duel pedang, panahan, ritme lagu, memasak, meracik ramuan, kartu 21, mencopet/buka kunci, kuis, dan masih banyak lagi.
- **Misi rahasia** (petunjuknya hanya dari obrolan warga): *Tujuh Mahkota Kuno*, *Telur yang Ditinggalkan*, *Pedang dalam Batu*. Petunjuk yang terdengar tercatat di **MENU → MISI → ??? RAHASIA**.
- **12 easter egg:** Rickroll di dalam game, hantu jumpscare, foto meme, kotak TikTok **@FvLLNetw**, truk isekai, kucing yang bisa bicara, dan lainnya.
- **3 ending:**
  1. **Tujuh Mahkota, Satu Cahaya** (ending utama): semua hidup sejahtera, Rhea bergabung, bersambung ke REWIRE 4.
  2. **Perang Abadi** (ending buruk).
  3. **Lingkaran Waktu** (ending rahasia).

---

## 5. Petunjuk cerita (spoiler ringan)

1. **Bab 1:** kalahkan goblin di padang → Istana Solaria → kereta kuda ke wilayah Akademi → masuk Gedung Utama → ikuti 2 pelajaran → ujian duel → Festival Akademi (kabur dari Rhea!).
2. **Bab 2:** rebut **Benteng Fajar**, lalu kumpulkan **4 Segel Kerajaan** dari Elvaria, Frostheim, Azura, dan Hinomoto (setiap penguasa memberi tugas).
3. **Bab 3:** bawa segel ke Raja Aldric → kalahkan **Naga Ignis** di Gerbang Draknor (utara Hinomoto) → serbu **Benteng Hitam**.
4. **Bab 4:** pesta kemenangan... Rhea mengejar Giri lagi, dan kali ini Giri diculik! Hana menjadi pemeran utama → pelajari 2 skill baru → hancurkan **3 menara penyihir** di Morgana → selamatkan Giri.

**Penting untuk ending terbaik:** dekatilah **Rhea** di Akademi (ngobrol & beri hadiah tiap hari). Setelah Giri diculik, cari **kenangan Rhea** di Morgana. **Ikatan Rhea minimal 5** dibutuhkan untuk menyadarkannya.

**Setelah tamat:** pilih Jalan Hidup, lamar orang yang kau cintai, jelajahi Lautan Biru, dan kuasai 8 elemen.

**Ending rahasia:** kumpulkan **7 Mahkota Kuno** setelah ending utama, lalu bawa ke altar kuno.

---

## 6. Mode debug (untuk belajar)

Buka `http://localhost:5173/?debug`, lalu tekan F12 → Console:

```js
__state.gold = 9999            // koin
__state.heroes.giri.lvl = 20   // level
__state.flags.main             // langkah misi utama
```

---

## 7. Struktur folder

```
rewire-3/
├─ index.html
├─ package.json
├─ capacitor.config.json        (com.rewire.game3, "REWIRE 3")
├─ android-extra/MainActivity.java   (layar penuh di APK)
├─ .github/workflows/build-apk.yml   (build APK otomatis)
├─ public/assets/               (gambar, musik, efek suara)
└─ src/
   ├─ main.js, state.js, combat.js, fx.js, audio.js, explore.js
   ├─ data/      (peta, karakter, skill, barang, misi, kencan, easter egg)
   ├─ world/     (logika cerita, monster, gosip)
   ├─ ui/        (panel menu, toko, guild)
   └─ scenes/    (Boot, Title, Intro, World, UI, Boss, MiniGame, cutscene, Ending...)
```
