export interface ReadingBoxCard {
  id: string;
  anchorWord: string;
  lines: string[];
}

export interface ReadingPyramid {
  id: string;
  title: string;
  lines: string[];
}

export interface LetterFluencyPack {
  letter: string;
  boxes: ReadingBoxCard[];
  pyramids: ReadingPyramid[];
}

export interface NumberLessonItem {
  value: number;
  word: string;
  syllables: string;
  spokenText: string;
  sliceColor: string;
  exampleLabel: string;
}

// 1) Exact worksheet pack inspired by A-N-E-T-İ-L boxed mini reading sheet
export const ANETIL_WORKSHEET_BOXES: ReadingBoxCard[] = [
  {
    id: 'anetil-inat',
    anchorWord: 'İNAT',
    lines: ['İnat', 'İnan, inat.', 'Tan, inat.', 'İnan, tan.', 'Tan, inat.'],
  },
  {
    id: 'anetil-nine',
    anchorWord: 'NİNE',
    lines: ['Nine, nane.', 'Nine, tane.', 'Nine, anten.', 'Nine, inat.', 'Nine, tan.'],
  },
  {
    id: 'anetil-anten',
    anchorWord: 'ANTEN',
    lines: ['Anten', 'Tan, anten.', 'Tan, anteni.', 'Anten, tan.', 'Tan, anteni itti.'],
  },
  {
    id: 'anetil-anne',
    anchorWord: 'ANNE',
    lines: ['Anne, nane.', 'Anne, tane.', 'Anne, anten.', 'Anne, tan.', 'Anne, inat.'],
  },
  {
    id: 'anetil-tane',
    anchorWord: 'TANE',
    lines: ['Tane.', 'Nane, tane.', 'Tane, nane.', 'Tan, tane.', 'Tane, tan.'],
  },
];

// 2) Exact expanding diamond pyramids inspired by "l" Sesi Hızlı Okuma Metinleri
export const L_SOUND_PYRAMIDS: ReadingPyramid[] = [
  {
    id: 'l-ali',
    title: 'Ali ve Lila Lale',
    lines: ['Ali', 'Ali al.', 'Ali lale al.', 'Ali lila lale al.', 'Ali lale al.', 'Ali al.', 'Ali'],
  },
  {
    id: 'l-nail',
    title: 'Nail ve Atlet',
    lines: ['Nail', 'Nail al.', 'Nail atlet al.', 'Nail elli atlet al.', 'Nail atlet al.', 'Nail al.', 'Nail'],
  },
  {
    id: 'l-ela',
    title: 'Ela ve Tel',
    lines: ['Ela', 'Ela al.', 'Ela tel al.', 'Ela tel ile nal al.', 'Ela tel al.', 'Ela al.', 'Ela'],
  },
  {
    id: 'l-lale',
    title: 'Lale ve Ela',
    lines: ['Lale', 'Lale elle.', 'Lale ata elle.', 'Lale ile Ela ata elle.', 'Lale ata elle.', 'Lale elle.', 'Lale'],
  },
];

// 3) Full 29-letter fast-reading fluency data (boxed cards + diamond pyramids)
export const LETTER_FLUENCY_DATA: Record<string, LetterFluencyPack> = {
  A: {
    letter: 'A',
    boxes: [ANETIL_WORKSHEET_BOXES[3], ANETIL_WORKSHEET_BOXES[4]],
    pyramids: [
      {
        id: 'p-a-1',
        title: 'Ada ve Ata',
        lines: ['Ada', 'Ada al.', 'Ada ata bin.', 'Ada ile Ata elma al.', 'Ada ata bin.', 'Ada al.', 'Ada'],
      },
      {
        id: 'p-a-2',
        title: 'Arı ve Ay',
        lines: ['Arı', 'Arı uç.', 'Arı bala uç.', 'Sarı arı tatlı bala uç.', 'Arı bala uç.', 'Arı uç.', 'Arı'],
      },
    ],
  },
  B: {
    letter: 'B',
    boxes: [
      { id: 'b-baba', anchorWord: 'BABA', lines: ['Baba', 'Baba al.', 'Baba bal al.', 'Baba bak, bal.', 'Baba, bal al.'] },
      { id: 'b-balik', anchorWord: 'BALIK', lines: ['Balık', 'Mavi balık.', 'Balık yüz.', 'Büyük mavi balık.', 'Bak, balık.'] },
    ],
    pyramids: [
      {
        id: 'p-b-1',
        title: 'Bal ve Bebek',
        lines: ['Bal', 'Bal al.', 'Bala bal al.', 'Baba tatlı bal al.', 'Bala bal al.', 'Bal al.', 'Bal'],
      },
    ],
  },
  C: {
    letter: 'C',
    boxes: [
      { id: 'c-cam', anchorWord: 'CAM', lines: ['Cam', 'Cem, cam.', 'Cam açık.', 'Can, cama bak.', 'Cem, camı sil.'] },
      { id: 'c-ceviz', anchorWord: 'CEVİZ', lines: ['Ceviz', 'Can, ceviz.', 'Bir ceviz al.', 'Cemile ceviz al.', 'Ceviz tatlı.'] },
    ],
    pyramids: [
      {
        id: 'p-c-1',
        title: 'Can ve Civciv',
        lines: ['Can', 'Can bak.', 'Can civciv gör.', 'Can sarı civciv gör.', 'Can civciv gör.', 'Can bak.', 'Can'],
      },
    ],
  },
  Ç: {
    letter: 'Ç',
    boxes: [
      { id: 'ch-cicek', anchorWord: 'ÇİÇEK', lines: ['Çiçek', 'Çilek al.', 'Mor çiçek.', 'Çiçek kokla.', 'Anne, çiçek!'] },
      { id: 'ch-canta', anchorWord: 'ÇANTA', lines: ['Çanta', 'Mavi çanta.', 'Çantayı aç.', 'Çanta dolu.', 'Çanta al.'] },
    ],
    pyramids: [
      {
        id: 'p-ch-1',
        title: 'Çilek Sepeti',
        lines: ['Çilek', 'Çilek al.', 'Tatlı çilek al.', 'Mihra tatlı çilek al.', 'Tatlı çilek al.', 'Çilek al.', 'Çilek'],
      },
    ],
  },
  D: {
    letter: 'D',
    boxes: [
      { id: 'd-dede', anchorWord: 'DEDE', lines: ['Dede', 'Dede, dal.', 'Dede dut al.', 'Dede, dondurma.', 'Dede gel.'] },
      { id: 'd-dere', anchorWord: 'DERE', lines: ['Dere', 'Derenin sesi.', 'Dere akar.', 'Dede derede.', 'Temiz dere.'] },
    ],
    pyramids: [
      {
        id: 'p-d-1',
        title: 'Dede ve Dut',
        lines: ['Dede', 'Dede al.', 'Dede dut al.', 'Dede daldan dut al.', 'Dede dut al.', 'Dede al.', 'Dede'],
      },
    ],
  },
  E: {
    letter: 'E',
    boxes: [ANETIL_WORKSHEET_BOXES[1], ANETIL_WORKSHEET_BOXES[3]],
    pyramids: [
      L_SOUND_PYRAMIDS[2],
      {
        id: 'p-e-2',
        title: 'Elma ve Ekmek',
        lines: ['Elma', 'Elma al.', 'Ela elma al.', 'Ela taze elma al.', 'Ela elma al.', 'Elma al.', 'Elma'],
      },
    ],
  },
  F: {
    letter: 'F',
    boxes: [
      { id: 'f-fil', anchorWord: 'FİL', lines: ['Fil', 'Büyük fil.', 'Fil su iç.', 'Fil yürü.', 'Sevimli fil.'] },
      { id: 'f-fener', anchorWord: 'FENER', lines: ['Fener', 'Fener yak.', 'Işıklı fener.', 'Faruk, fener al.', 'Parlak fener.'] },
    ],
    pyramids: [
      {
        id: 'p-f-1',
        title: 'Fırça ve Fil',
        lines: ['Fil', 'Fil bak.', 'Fil fındık al.', 'Minik fil fındık al.', 'Fil fındık al.', 'Fil bak.', 'Fil'],
      },
    ],
  },
  G: {
    letter: 'G',
    boxes: [
      { id: 'g-gemi', anchorWord: 'GEMİ', lines: ['Gemi', 'Gemi geldi.', 'Mavi gemi.', 'Gemi yüzer.', 'Büyük gemi.'] },
      { id: 'g-gul', anchorWord: 'GÜL', lines: ['Gül', 'Kırmızı gül.', 'Gül kokar.', 'Gül suladım.', 'Güzel gül.'] },
    ],
    pyramids: [
      {
        id: 'p-g-1',
        title: 'Güneş ve Gül',
        lines: ['Gül', 'Gül al.', 'Gülüm gül al.', 'Güneşli günde gül al.', 'Gülüm gül al.', 'Gül al.', 'Gül'],
      },
    ],
  },
  Ğ: {
    letter: 'Ğ',
    boxes: [
      { id: 'gh-dag', anchorWord: 'DAĞ', lines: ['Dağ', 'Yüce dağ.', 'Dağda ağaç.', 'Dağda kar.', 'Yeşil dağ.'] },
      { id: 'gh-yagmur', anchorWord: 'YAĞMUR', lines: ['Yağmur', 'Yağmur yağ.', 'Bağda yağmur.', 'Ağaç ıslan.', 'Güzel yağmur.'] },
    ],
    pyramids: [
      {
        id: 'p-gh-1',
        title: 'Bağ ve Dağ',
        lines: ['Bağ', 'Bağa git.', 'Bağda ağaç gör.', 'Dağdaki bağda ağaç gör.', 'Bağda ağaç gör.', 'Bağa git.', 'Bağ'],
      },
    ],
  },
  H: {
    letter: 'H',
    boxes: [
      { id: 'h-hali', anchorWord: 'HALI', lines: ['Halı', 'Renkli halı.', 'Halıyı ser.', 'Halıda oyna.', 'Temiz halı.'] },
      { id: 'h-havuc', anchorWord: 'HAVUÇ', lines: ['Havuç', 'Turuncu havuç.', 'Havuç ye.', 'Hira havuç al.', 'Taze havuç.'] },
    ],
    pyramids: [
      {
        id: 'p-h-1',
        title: 'Hira ve Hilal',
        lines: ['Hira', 'Hira bak.', 'Hira hilal gör.', 'Hira parlak hilal gör.', 'Hira hilal gör.', 'Hira bak.', 'Hira'],
      },
    ],
  },
  I: {
    letter: 'I',
    boxes: [
      { id: 'i-isik', anchorWord: 'IŞIK', lines: ['Işık', 'Işık yak.', 'Sarı ışık.', 'Işık parla.', 'Aydınlık ışık.'] },
      { id: 'i-irmak', anchorWord: 'IRMAK', lines: ['Irmak', 'Irmak akar.', 'Ilık ırmak.', 'Irmakta balık.', 'Serin ırmak.'] },
    ],
    pyramids: [
      {
        id: 'p-i-1',
        title: 'Işık ve Irmak',
        lines: ['Işık', 'Işık yan.', 'Irmakta ışık yan.', 'Gece ırmakta ışık yan.', 'Irmakta ışık yan.', 'Işık yan.', 'Işık'],
      },
    ],
  },
  İ: {
    letter: 'İ',
    boxes: [ANETIL_WORKSHEET_BOXES[0], ANETIL_WORKSHEET_BOXES[1]],
    pyramids: [
      {
        id: 'p-ii-1',
        title: 'İnci ve İnek',
        lines: ['İnci', 'İnci al.', 'İnci incir al.', 'İnci iki incir al.', 'İnci incir al.', 'İnci al.', 'İnci'],
      },
    ],
  },
  J: {
    letter: 'J',
    boxes: [
      { id: 'j-jale', anchorWord: 'JALE', lines: ['Jale', 'Jale gel.', 'Jale jöle al.', 'Jale, ruj.', 'Jale gül.'] },
      { id: 'j-jet', anchorWord: 'JET', lines: ['Jet', 'Hızlı jet.', 'Jet uç.', 'Gökte jet.', 'Jale jet gör.'] },
    ],
    pyramids: [
      {
        id: 'p-j-1',
        title: 'Jale ve Jet',
        lines: ['Jale', 'Jale bak.', 'Jale jet gör.', 'Jale gökte jet gör.', 'Jale jet gör.', 'Jale bak.', 'Jale'],
      },
    ],
  },
  K: {
    letter: 'K',
    boxes: [
      { id: 'k-kedi', anchorWord: 'KEDİ', lines: ['Kedi', 'Minik kedi.', 'Kedi süt iç.', 'Kedi koş.', 'Tatlı kedi.'] },
      { id: 'k-kek', anchorWord: 'KEK', lines: ['Kek', 'Kakaolu kek.', 'Kek ye.', 'Kamil kek al.', 'Sıcak kek.'] },
    ],
    pyramids: [
      {
        id: 'p-k-1',
        title: 'Kedi ve Kitap',
        lines: ['Kedi', 'Kedi al.', 'Kedi kale gör.', 'Küçük kedi kale gör.', 'Kedi kale gör.', 'Kedi al.', 'Kedi'],
      },
    ],
  },
  L: {
    letter: 'L',
    boxes: [ANETIL_WORKSHEET_BOXES[1], ANETIL_WORKSHEET_BOXES[3]],
    pyramids: L_SOUND_PYRAMIDS,
  },
  M: {
    letter: 'M',
    boxes: [
      { id: 'm-mihra', anchorWord: 'MİHRA', lines: ['Mihra', 'Mihra gel.', 'Mihra muz al.', 'Mihra masal oku.', 'Aferin Mihra.'] },
      { id: 'm-masa', anchorWord: 'MASA', lines: ['Masa', 'Masa sil.', 'Masada muz.', 'Meryem, masa.', 'Temiz masa.'] },
    ],
    pyramids: [
      {
        id: 'p-m-1',
        title: 'Mihra ve Meryem',
        lines: ['Mihra', 'Mihra al.', 'Mihra muz al.', 'Mihra ile Meryem muz al.', 'Mihra muz al.', 'Mihra al.', 'Mihra'],
      },
      {
        id: 'p-m-2',
        title: 'Mum ve Masal',
        lines: ['Masal', 'Masal oku.', 'Anne masal oku.', 'Meryem ile masal oku.', 'Anne masal oku.', 'Masal oku.', 'Masal'],
      },
    ],
  },
  N: {
    letter: 'N',
    boxes: [ANETIL_WORKSHEET_BOXES[0], ANETIL_WORKSHEET_BOXES[2]],
    pyramids: [
      L_SOUND_PYRAMIDS[1],
      {
        id: 'p-n-2',
        title: 'Nane ve Nar',
        lines: ['Nar', 'Nar al.', 'Nine nar al.', 'Nine iki nar al.', 'Nine nar al.', 'Nar al.', 'Nar'],
      },
    ],
  },
  O: {
    letter: 'O',
    boxes: [
      { id: 'o-okul', anchorWord: 'OKUL', lines: ['Okul', 'Okul aç.', 'Okula git.', 'Okulda oyun.', 'Güzel okul.'] },
      { id: 'o-oyun', anchorWord: 'OYUN', lines: ['Oyun', 'Oyun kur.', 'Oda temiz.', 'Oya oyun oynar.', 'Neşeli oyun.'] },
    ],
    pyramids: [
      {
        id: 'p-o-1',
        title: 'Oya ve Okul',
        lines: ['Oya', 'Oya gel.', 'Oya okula gel.', 'Oya neşeyle okula gel.', 'Oya okula gel.', 'Oya gel.', 'Oya'],
      },
    ],
  },
  Ö: {
    letter: 'Ö',
    boxes: [
      { id: 'oe-ordek', anchorWord: 'ÖRDEK', lines: ['Ördek', 'Sarı ördek.', 'Ördek yüz.', 'Öykü, ördek.', 'Şirin ördek.'] },
      { id: 'oe-odev', anchorWord: 'ÖDEV', lines: ['Ödev', 'Ödev yap.', 'Önce ödev.', 'Ömer ödev yap.', 'Aferin Ömer.'] },
    ],
    pyramids: [
      {
        id: 'p-oe-1',
        title: 'Öykü ve Ördek',
        lines: ['Öykü', 'Öykü bak.', 'Öykü ördek gör.', 'Öykü sarı ördek gör.', 'Öykü ördek gör.', 'Öykü bak.', 'Öykü'],
      },
    ],
  },
  P: {
    letter: 'P',
    boxes: [
      { id: 'p-park', anchorWord: 'PARK', lines: ['Park', 'Parka git.', 'Parkta salıncak.', 'Pınar, parka.', 'Eğlenceli park.'] },
      { id: 'p-pap', anchorWord: 'PAPATYA', lines: ['Papatya', 'Beyaz papatya.', 'Papatya topla.', 'Pelin papatya.', 'Güzel papatya.'] },
    ],
    pyramids: [
      {
        id: 'p-p-1',
        title: 'Pelin ve Portakal',
        lines: ['Pelin', 'Pelin al.', 'Pelin portakal al.', 'Pelin tatlı portakal al.', 'Pelin portakal al.', 'Pelin al.', 'Pelin'],
      },
    ],
  },
  R: {
    letter: 'R',
    boxes: [
      { id: 'r-renk', anchorWord: 'RENK', lines: ['Renk', 'Sarı renk.', 'Resim çiz.', 'Renkli resim.', 'Harika renk.'] },
      { id: 'r-roket', anchorWord: 'ROKET', lines: ['Roket', 'Hızlı roket.', 'Roket uç.', 'Rana roket çiz.', 'Yüksek roket.'] },
    ],
    pyramids: [
      {
        id: 'p-r-1',
        title: 'Rana ve Resim',
        lines: ['Rana', 'Rana çiz.', 'Rana resim çiz.', 'Rana renkli resim çiz.', 'Rana resim çiz.', 'Rana çiz.', 'Rana'],
      },
    ],
  },
  S: {
    letter: 'S',
    boxes: [
      { id: 's-su', anchorWord: 'SU', lines: ['Su', 'Su iç.', 'Serin su.', 'Sema su iç.', 'Temiz su.'] },
      { id: 's-sari', anchorWord: 'SARI', lines: ['Sarı', 'Sarı saat.', 'Sarı çiçek.', 'Salih, sarı.', 'Parlak sarı.'] },
    ],
    pyramids: [
      {
        id: 'p-s-1',
        title: 'Sema ve Saat',
        lines: ['Sema', 'Sema al.', 'Sema saat al.', 'Sema sarı saat al.', 'Sema saat al.', 'Sema al.', 'Sema'],
      },
    ],
  },
  Ş: {
    letter: 'Ş',
    boxes: [
      { id: 'sh-sarki', anchorWord: 'ŞARKI', lines: ['Şarkı', 'Şarkı söyle.', 'Neşeli şarkı.', 'Şule şarkı aç.', 'Tatlı şarkı.'] },
      { id: 'sh-seker', anchorWord: 'ŞEKER', lines: ['Şeker', 'Şemsiye al.', 'Şapka tak.', 'Şafak, şapka.', 'Kırmızı şapka.'] },
    ],
    pyramids: [
      {
        id: 'p-sh-1',
        title: 'Şule ve Şapka',
        lines: ['Şule', 'Şule tak.', 'Şule şapka tak.', 'Şule pembe şapka tak.', 'Şule şapka tak.', 'Şule tak.', 'Şule'],
      },
    ],
  },
  T: {
    letter: 'T',
    boxes: [ANETIL_WORKSHEET_BOXES[4], ANETIL_WORKSHEET_BOXES[2]],
    pyramids: [
      {
        id: 'p-t-1',
        title: 'Top ve Tarık',
        lines: ['Top', 'Top at.', 'Tarık top at.', 'Tarık mavi top at.', 'Tarık top at.', 'Top at.', 'Top'],
      },
    ],
  },
  U: {
    letter: 'U',
    boxes: [
      { id: 'u-ucak', anchorWord: 'UÇAK', lines: ['Uçak', 'Uçak uç.', 'Beyaz uçak.', 'Umut uçak gör.', 'Yüksek uçak.'] },
      { id: 'u-uyku', anchorWord: 'UYKU', lines: ['Uyku', 'Uyku vakti.', 'Tatlı uyu.', 'Uğur uyku.', 'Güzel uyku.'] },
    ],
    pyramids: [
      {
        id: 'p-u-1',
        title: 'Umut ve Uçurtma',
        lines: ['Umut', 'Umut uçur.', 'Umut uçurtma uçur.', 'Umut mavi uçurtma uçur.', 'Umut uçurtma uçur.', 'Umut uçur.', 'Umut'],
      },
    ],
  },
  Ü: {
    letter: 'Ü',
    boxes: [
      { id: 'uu-uzum', anchorWord: 'ÜZÜM', lines: ['Üzüm', 'Üzüm ye.', 'Tatlı üzüm.', 'Ümit üzüm al.', 'Mor üzüm.'] },
      { id: 'uu-utku', anchorWord: 'ÜÇ', lines: ['Üç', 'Üç yıldız.', 'Üç elma.', 'Üç kuş uç.', 'Üç say.'] },
    ],
    pyramids: [
      {
        id: 'p-uu-1',
        title: 'Ümit ve Üzüm',
        lines: ['Ümit', 'Ümit al.', 'Ümit üzüm al.', 'Ümit tatlı üzüm al.', 'Ümit üzüm al.', 'Ümit al.', 'Ümit'],
      },
    ],
  },
  V: {
    letter: 'V',
    boxes: [
      { id: 'v-vazo', anchorWord: 'VAZO', lines: ['Vazo', 'Mavi vazo.', 'Vazoda gül.', 'Veli vazo al.', 'Şık vazo.'] },
      { id: 'v-valiz', anchorWord: 'VALİZ', lines: ['Valiz', 'Valiz aç.', 'Valiz hazır.', 'Vildan valiz al.', 'Küçük valiz.'] },
    ],
    pyramids: [
      {
        id: 'p-v-1',
        title: 'Veli ve Vazo',
        lines: ['Veli', 'Veli bak.', 'Veli vazo al.', 'Veli mavi vazo al.', 'Veli vazo al.', 'Veli bak.', 'Veli'],
      },
    ],
  },
  Y: {
    letter: 'Y',
    boxes: [
      { id: 'y-yildiz', anchorWord: 'YILDIZ', lines: ['Yıldız', 'Parlak yıldız.', 'Yıldız say.', 'Yusuf yıldız gör.', 'Altın yıldız.'] },
      { id: 'y-yaprak', anchorWord: 'YAPRAK', lines: ['Yaprak', 'Yeşil yaprak.', 'Yaprak uç.', 'Yelda yaprak çiz.', 'Sarı yaprak.'] },
    ],
    pyramids: [
      {
        id: 'p-y-1',
        title: 'Yıldız ve Yastık',
        lines: ['Yıldız', 'Yıldız say.', 'Mihra yıldız say.', 'Mihra parlak yıldız say.', 'Mihra yıldız say.', 'Yıldız say.', 'Yıldız'],
      },
    ],
  },
  Z: {
    letter: 'Z',
    boxes: [
      { id: 'z-zeytin', anchorWord: 'ZEYTİN', lines: ['Zeytin', 'Zeytin ye.', 'Siyah zeytin.', 'Zeynep zeytin al.', 'Taze zeytin.'] },
      { id: 'z-zil', anchorWord: 'ZİL', lines: ['Zil', 'Zil çal.', 'Okul zili.', 'Zehra zil çal.', 'Neşeli zil.'] },
    ],
    pyramids: [
      {
        id: 'p-z-1',
        title: 'Zeynep ve Zürafa',
        lines: ['Zeynep', 'Zeynep bak.', 'Zeynep zürafa gör.', 'Zeynep uzun zürafa gör.', 'Zeynep zürafa gör.', 'Zeynep bak.', 'Zeynep'],
      },
    ],
  },
};

export const NUMBERS_1_TO_20: NumberLessonItem[] = [
  { value: 1, word: 'BİR', syllables: 'BİR', spokenText: 'Bir. B i r.', sliceColor: '#E11D48', exampleLabel: '1 güneş' },
  { value: 2, word: 'İKİ', syllables: 'İ · Kİ', spokenText: 'İki.', sliceColor: '#F59E0B', exampleLabel: '2 göz' },
  { value: 3, word: 'ÜÇ', syllables: 'ÜÇ', spokenText: 'Üç.', sliceColor: '#0F766E', exampleLabel: '3 balon' },
  { value: 4, word: 'DÖRT', syllables: 'DÖRT', spokenText: 'Dört.', sliceColor: '#0284C7', exampleLabel: '4 yaprak' },
  { value: 5, word: 'BEŞ', syllables: 'BEŞ', spokenText: 'Beş.', sliceColor: '#9333EA', exampleLabel: '5 parmak' },
  { value: 6, word: 'ALTI', syllables: 'AL · TI', spokenText: 'Altı.', sliceColor: '#EA580C', exampleLabel: '6 çiçek' },
  { value: 7, word: 'YEDİ', syllables: 'YE · Dİ', spokenText: 'Yedi.', sliceColor: '#16A34A', exampleLabel: '7 gün' },
  { value: 8, word: 'SEKİZ', syllables: 'SE · KİZ', spokenText: 'Sekiz.', sliceColor: '#C94C5F', exampleLabel: '8 yıldız' },
  { value: 9, word: 'DOKUZ', syllables: 'DO · KUZ', spokenText: 'Dokuz.', sliceColor: '#4F46E5', exampleLabel: '9 kalp' },
  { value: 10, word: 'ON', syllables: 'ON', spokenText: 'On.', sliceColor: '#0D9488', exampleLabel: '10 parmak' },
  { value: 11, word: 'ON BİR', syllables: 'ON · BİR', spokenText: 'On bir.', sliceColor: '#E11D48', exampleLabel: '11 elma' },
  { value: 12, word: 'ON İKİ', syllables: 'ON · İ · Kİ', spokenText: 'On iki.', sliceColor: '#F59E0B', exampleLabel: '12 ay' },
  { value: 13, word: 'ON ÜÇ', syllables: 'ON · ÜÇ', spokenText: 'On üç.', sliceColor: '#0F766E', exampleLabel: '13 kuş' },
  { value: 14, word: 'ON DÖRT', syllables: 'ON · DÖRT', spokenText: 'On dört.', sliceColor: '#0284C7', exampleLabel: '14 boncuk' },
  { value: 15, word: 'ON BEŞ', syllables: 'ON · BEŞ', spokenText: 'On beş.', sliceColor: '#9333EA', exampleLabel: '15 kiraz' },
  { value: 16, word: 'ON ALTI', syllables: 'ON · AL · TI', spokenText: 'On altı.', sliceColor: '#EA580C', exampleLabel: '16 kare' },
  { value: 17, word: 'ON YEDİ', syllables: 'ON · YE · Dİ', spokenText: 'On yedi.', sliceColor: '#16A34A', exampleLabel: '17 fındık' },
  { value: 18, word: 'ON SEKİZ', syllables: 'ON · SE · KİZ', spokenText: 'On sekiz.', sliceColor: '#C94C5F', exampleLabel: '18 yaprak' },
  { value: 19, word: 'ON DOKUZ', syllables: 'ON · DO · KUZ', spokenText: 'On dokuz.', sliceColor: '#4F46E5', exampleLabel: '19 damla' },
  { value: 20, word: 'YİRMİ', syllables: 'YİR · Mİ', spokenText: 'Yirmi.', sliceColor: '#0D9488', exampleLabel: '20 yıldız' },
];
