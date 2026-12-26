import { LETTER_DEEP_DATA, TURKISH_PHONICS_MAP } from '../data/expandedContent';

const TR_VOWELS = new Set(['A', 'E', 'I', 'İ', 'O', 'Ö', 'U', 'Ü']);

export function cleanWord(raw: string): string {
  return raw.replace(/[^a-zA-ZçğıöşüÇĞİÖŞÜ]/g, '');
}

export function extractWordsFromLine(line: string): string[] {
  return line
    .split(/\s+/)
    .map(cleanWord)
    .filter((w) => w.length > 0);
}

/**
 * Accurate Turkish vowel-based syllabifier (for 1-4+ syllable words).
 * Examples: LALE -> ['LA', 'LE'], ANTEN -> ['AN', 'TEN'], ANTENİ -> ['AN', 'TE', 'Nİ'],
 * PAPATYA -> ['PA', 'PAT', 'YA'], İNAT -> ['İ', 'NAT'], PORTAKAL -> ['POR', 'TA', 'KAL']
 */
export function splitTurkishSyllables(rawWord: string): string[] {
  const word = cleanWord(rawWord).toLocaleUpperCase('tr-TR');
  if (!word) return [];

  const chars = Array.from(word);
  const vowelIndices: number[] = [];
  for (let i = 0; i < chars.length; i += 1) {
    if (TR_VOWELS.has(chars[i])) vowelIndices.push(i);
  }
  if (vowelIndices.length <= 1) return [word];

  // Work backwards placing each syllable split right before the consonant preceding each vowel
  const starts: number[] = [0];
  for (let k = 1; k < vowelIndices.length; k += 1) {
    const prevV = vowelIndices[k - 1];
    const currV = vowelIndices[k];
    const consonantsBetween = currV - prevV - 1;
    // Standard Turkish rule: if >=1 consonant between vowels, the LAST consonant starts the new syllable
    const splitAt = consonantsBetween >= 1 ? currV - 1 : currV;
    starts.push(splitAt);
  }

  const syllables: string[] = [];
  for (let i = 0; i < starts.length; i += 1) {
    const start = starts[i];
    const end = i + 1 < starts.length ? starts[i + 1] : chars.length;
    syllables.push(chars.slice(start, end).join(''));
  }
  return syllables;
}

export interface WordAnalysisStage {
  stageNumber: 1 | 2 | 3 | 4;
  title: string;
  subtitle: string;
  chunks: { text: string; spoken: string }[];
  fullSpoken: string;
}

/**
 * Builds the exact 4-stage progressive analysis requested:
 * 1) Tek Harf (with true Turkish phonics like L -> "lı")
 * 2) 2 Hece / 2'li Birleştirme
 * 3) 3 Hece / 3'lü Birleştirme
 * 4) 4 Hece / Tam Kelime Okuma
 */
export function buildFourStageAnalysis(rawWord: string): {
  word: string;
  syllables: string[];
  stages: WordAnalysisStage[];
} {
  const word = cleanWord(rawWord).toLocaleUpperCase('tr-TR');
  const chars = Array.from(word);
  const syllables = splitTurkishSyllables(word);

  // Stage 1: Single letters with phonics blending sound
  const stage1Chunks = chars.map((ch) => {
    const info = TURKISH_PHONICS_MAP[ch];
    const spoken = info ? info.blendPrompt : ch.toLocaleLowerCase('tr-TR');
    return { text: ch, spoken };
  });

  // Helper to build progressive prefix chunks up to N syllables/groups
  const stage2Chunks: { text: string; spoken: string }[] = [];
  if (syllables.length >= 2) {
    syllables.slice(0, 2).forEach((s) =>
      stage2Chunks.push({ text: s, spoken: s.toLocaleLowerCase('tr-TR') })
    );
  } else {
    // For single-syllable words (e.g., AL, TEL, NAL), build 2-letter pairs!
    for (let i = 0; i < chars.length; i += 2) {
      const pair = chars.slice(i, i + 2).join('');
      stage2Chunks.push({ text: pair, spoken: pair.toLocaleLowerCase('tr-TR') });
    }
  }

  const stage3Chunks: { text: string; spoken: string }[] = [];
  if (syllables.length >= 3) {
    syllables.slice(0, 3).forEach((s) =>
      stage3Chunks.push({ text: s, spoken: s.toLocaleLowerCase('tr-TR') })
    );
  } else if (syllables.length === 2) {
    // Show first syllable, second syllable, and combined 2-syllable word as 3rd step
    stage3Chunks.push(
      { text: syllables[0], spoken: syllables[0].toLocaleLowerCase('tr-TR') },
      { text: syllables[1], spoken: syllables[1].toLocaleLowerCase('tr-TR') },
      { text: word, spoken: word.toLocaleLowerCase('tr-TR') }
    );
  } else {
    // Single-syllable progressive buildup (e.g., T -> TE -> TEL)
    chars.slice(0, 3).forEach((_, idx) => {
      const part = chars.slice(0, idx + 1).join('');
      stage3Chunks.push({ text: part, spoken: part.toLocaleLowerCase('tr-TR') });
    });
  }

  const stage4Chunks: { text: string; spoken: string }[] = [];
  if (syllables.length >= 4) {
    syllables.slice(0, 4).forEach((s) =>
      stage4Chunks.push({ text: s, spoken: s.toLocaleLowerCase('tr-TR') })
    );
    if (syllables.length > 4) {
      stage4Chunks.push({ text: word, spoken: word.toLocaleLowerCase('tr-TR') });
    }
  } else {
    stage4Chunks.push({ text: word, spoken: word.toLocaleLowerCase('tr-TR') });
  }

  const stages: WordAnalysisStage[] = [
    {
      stageNumber: 1,
      title: '1. Tek Harf',
      subtitle: 'Her harfin tek tek birleştirme sesi',
      chunks: stage1Chunks,
      fullSpoken: stage1Chunks.map((c) => c.spoken).join(', '),
    },
    {
      stageNumber: 2,
      title: syllables.length >= 2 ? '2. İki Hece' : '2. İkili Grup',
      subtitle: syllables.length >= 2 ? 'İlk 2 heceyi birleştir' : '2 harfi yan yana oku',
      chunks: stage2Chunks,
      fullSpoken: stage2Chunks.map((c) => c.spoken).join(' ... '),
    },
    {
      stageNumber: 3,
      title: syllables.length >= 3 ? '3. Üç Hece' : '3. Üçlü Akış',
      subtitle: syllables.length >= 3 ? '3 heceyi birlikte oku' : 'Hecelerden kelimeye geçiş',
      chunks: stage3Chunks,
      fullSpoken: stage3Chunks.map((c) => c.spoken).join(' ... '),
    },
    {
      stageNumber: 4,
      title: syllables.length >= 4 ? '4. Dört Hece' : '4. Tam Kelime',
      subtitle: 'Net ve akıcı bütün kelime',
      chunks: stage4Chunks,
      fullSpoken: word.toLocaleLowerCase('tr-TR'),
    },
  ];

  return { word, syllables, stages };
}

// Huge Turkish word bank so EVERY single letter gets 20 varied Ses Avı questions!
const MASTER_TURKISH_WORDS: string[] = [
  'Arı', 'Ay', 'Ayı', 'Araba', 'Armut', 'Aslan', 'At', 'Anne', 'Ağaç', 'Ayakkabı', 'Anahtar', 'Ateş',
  'Baba', 'Bal', 'Balık', 'Balon', 'Bebek', 'Bardak', 'Bulut', 'Biber', 'Bayrak', 'Böcek', 'Bahçe', 'Buz',
  'Cam', 'Ceviz', 'Civciv', 'Ceket', 'Cadde', 'Cüzdan', 'Cuma', 'Ceylan', 'Cep',
  'Çiçek', 'Çilek', 'Çanta', 'Çorba', 'Çay', 'Çocuk', 'Çatal', 'Çimen', 'Çizme', 'Çorap',
  'Dede', 'Dut', 'Dere', 'Deniz', 'Dolap', 'Defter', 'Domates', 'Dondurma', 'Davul', 'Dalga', 'Dağ',
  'Elma', 'El', 'Ev', 'Ekmek', 'Etek', 'Eşek', 'Eşarp', 'Erik', 'Eller', 'Ela', 'Esen',
  'Fil', 'Fener', 'Fındık', 'Fırça', 'Fare', 'Fidan', 'Fincan', 'Fırın', 'Fok', 'Fıstık',
  'Gemi', 'Gül', 'Güneş', 'Göz', 'Gökyüzü', 'Geyik', 'Gitar', 'Göl', 'Gömlek', 'Gece',
  'Dağ', 'Bağ', 'Ağaç', 'Yağmur', 'Kağıt', 'Düğme', 'Işık', 'İğne', 'Soğan', 'Oğul', 'Kurbağa', 'Boğa', 'Yağ',
  'Halı', 'Havuç', 'Hilal', 'Horoz', 'Hava', 'Hırka', 'Harita', 'Hazine', 'Hamur', 'Hediye',
  'Işık', 'Irmak', 'Islak', 'Ispanak', 'Ilık', 'Isı', 'Izgara', 'Fırın', 'Kırmızı', 'Sarı', 'Balık', 'Kapı', 'Halı',
  'İnci', 'İnek', 'İncir', 'İp', 'İğne', 'İnat', 'İki', 'İsim', 'İz', 'İstasyon',
  'Jale', 'Jet', 'Jöle', 'Jaguar', 'Pijama', 'Garaj', 'Baraj', 'Plaj', 'Mesaj', 'Ruj', 'Jilet', 'Jandarma',
  'Kedi', 'Kek', 'Kale', 'Kapı', 'Kuş', 'Kitap', 'Kalem', 'Karpuz', 'Kavun', 'Kelebek', 'Kiraz', 'Köpek', 'Karınca', 'Koyun',
  'Lale', 'Limon', 'Lamba', 'Leylek', 'Lokma', 'Lila', 'Nal', 'Tel', 'Göl', 'Bal', 'Yol', 'Kol', 'Fil', 'Dal', 'Sal',
  'Mihra', 'Meryem', 'Muz', 'Masa', 'Mum', 'Masal', 'Maymun', 'Melek', 'Mavi', 'Martı', 'Mektup', 'Mor', 'Makas',
  'Nane', 'Nar', 'Nine', 'Nal', 'Nehir', 'Nokta', 'Noel', 'Anten', 'İnan', 'Tan', 'Tane', 'Nişan', 'Nazar', 'Numara',
  'Okul', 'Oyun', 'Oda', 'Ot', 'Oto', 'Otobüs', 'Orman', 'Odun', 'Oyuncak', 'Oklava', 'Olta',
  'Ördek', 'Ödev', 'Öykü', 'Örümcek', 'Öğretmen', 'Önlük', 'Gözlük', 'Söz', 'Börek', 'Köprü', 'Dört',
  'Park', 'Papatya', 'Portakal', 'Pencere', 'Pasta', 'Patates', 'Peynir', 'Perde', 'Pelerin', 'Pilot', 'Pijamalar',
  'Renk', 'Roket', 'Resim', 'Rüzgar', 'Rüya', 'Radyo', 'Robot', 'Rende', 'Reçel', 'Rakam',
  'Su', 'Saat', 'Sarı', 'Süt', 'Sepet', 'Salıncak', 'Soğan', 'Sinek', 'Sandalye', 'Sincap', 'Simit', 'Sofra',
  'Şarkı', 'Şapka', 'Şemsiye', 'Şeker', 'Şeftali', 'Şişe', 'Şelale', 'Şehir', 'Şubat', 'Şahin',
  'Top', 'Tane', 'Tel', 'Tarık', 'Tavşan', 'Tavuk', 'Tarak', 'Tencere', 'Terlik', 'Tren', 'Turuncu', 'Tuz', 'Tüy',
  'Uçak', 'Uyku', 'Uçurtma', 'Un', 'Uzay', 'Uğur', 'Usta', 'Uzun', 'Umut', 'Uydu',
  'Üzüm', 'Üç', 'Ülke', 'Ütü', 'Üst', 'Ümit', 'Gül', 'Büyük', 'Süt', 'Küp', 'Düğme', 'Tüy',
  'Vazo', 'Valiz', 'Vapuru', 'Vatan', 'Vişne', 'Voleybol', 'Kova', 'Ev', 'Mavi', 'Ceviz', 'Davul', 'Deve',
  'Yıldız', 'Yaprak', 'Yastık', 'Yol', 'Yılan', 'Yumurta', 'Yoğurt', 'Yüzük', 'Yunus', 'Yorgan', 'Yaz', 'Yeşil',
  'Zeytin', 'Zil', 'Zürafa', 'Zaman', 'Zarf', 'Zambak', 'Zencefil', 'Zincir', 'Zebra', 'Muz', 'Deniz', 'Buz', 'Kız',
];

export interface SesAviQuestion {
  index: number;
  correctWord: string;
  positionLabel: 'başta' | 'ortada' | 'sonda';
  options: { word: string; isCorrect: boolean }[];
}

function getLetterPosition(word: string, upperLetter: string): 'başta' | 'ortada' | 'sonda' {
  const upper = word.toLocaleUpperCase('tr-TR');
  if (upper.startsWith(upperLetter)) return 'başta';
  if (upper.endsWith(upperLetter)) return 'sonda';
  return 'ortada';
}

function seededShuffle<T>(arr: T[], seed: number): T[] {
  const copy = [...arr];
  let s = seed;
  for (let i = copy.length - 1; i > 0; i -= 1) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generate20SesAviQuestions(rawLetter: string): SesAviQuestion[] {
  const upperLetter = rawLetter.toLocaleUpperCase('tr-TR');
  const seedBase = Array.from(upperLetter).reduce((acc, ch) => acc + ch.charCodeAt(0) * 97, 17);

  const deepExamples = (LETTER_DEEP_DATA[upperLetter]?.examples ?? []).map((e) => e.word);
  const uniqueAll = Array.from(new Set([...deepExamples, ...MASTER_TURKISH_WORDS]));

  const positives = uniqueAll.filter((w) => w.toLocaleUpperCase('tr-TR').includes(upperLetter));
  const negatives = uniqueAll.filter((w) => !w.toLocaleUpperCase('tr-TR').includes(upperLetter));

  // Ensure we always have 20 target questions (cycling positives gently if a rare letter like J has <20 words)
  const shuffledPos = seededShuffle(positives, seedBase);
  const shuffledNeg = seededShuffle(negatives, seedBase + 101);

  const questions: SesAviQuestion[] = [];
  for (let i = 0; i < 20; i += 1) {
    const correctWord = shuffledPos[i % Math.max(1, shuffledPos.length)] ?? rawLetter;
    const d1 = shuffledNeg[(i * 2) % Math.max(1, shuffledNeg.length)] ?? 'Top';
    let d2 = shuffledNeg[(i * 2 + 1) % Math.max(1, shuffledNeg.length)] ?? 'Su';
    if (d2 === d1) d2 = shuffledNeg[(i * 2 + 5) % Math.max(1, shuffledNeg.length)] ?? 'Ev';

    const options = seededShuffle(
      [
        { word: correctWord, isCorrect: true },
        { word: d1, isCorrect: false },
        { word: d2, isCorrect: false },
      ],
      seedBase + i * 31
    );

    questions.push({
      index: i,
      correctWord,
      positionLabel: getLetterPosition(correctWord, upperLetter),
      options,
    });
  }

  return questions;
}
