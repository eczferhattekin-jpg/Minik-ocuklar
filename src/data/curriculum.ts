import type { BadgeDef, ChildId, ChildProfileMeta, StoryItem } from '../types/app';
import type { SongStep } from '../utils/audio';

export const CHILD_PROFILES: Record<ChildId, ChildProfileMeta> = {
  mihra: {
    id: 'mihra',
    name: 'Mihra',
    fullName: 'Mihra',
    age: 4,
    avatar: '/src/assets/images/avatar_mihra_1798279230411.jpg',
    themeColor: '#C94C5F',
    softBg: '#FDF0F2',
    borderColor: '#F2CDD3',
    welcomeHeadline: 'Hoş geldin Mihra!',
    welcomeMessage:
      'Bugün seninle birlikte renkli harfleri dinleyecek, 1’den 10’a kadar sayacak, tatlı masallar açacak ve resimler boyayacağız.',
    recommendedFocus: '4 yaş · Temel sesler, sayılar 1–10 ve eğlenceli eşleştirme',
  },
  meryem: {
    id: 'meryem',
    name: 'Meryem Hira',
    fullName: 'Meryem Hira',
    age: 5,
    avatar: '/src/assets/images/avatar_meryem_hira_1798279230604.jpg',
    themeColor: '#0F766E',
    softBg: '#EDF7F5',
    borderColor: '#B8DED8',
    welcomeHeadline: 'Hoş geldin Meryem Hira!',
    welcomeMessage:
      'Bugün hece birleştirmeye, mikrofonda telaffuz denemeye, İngilizce şarkılara ve Elifba’da harekeli okumalara hazır mısın?',
    recommendedFocus: '5 yaş · Hece birleştirme, sayılar 1–20, İngilizce ve Elifba',
  },
};

export const ILLUSTRATION_ASSETS = {
  heroGarden: '/src/assets/images/hero_welcome_garden_1798279232588.jpg',
  elifbaCrescent: '/src/assets/images/card_elifba_crescent_1798279231603.jpg',
  storiesBedtime: '/src/assets/images/card_stories_bedtime_1798279230599.jpg',
  englishMusic: '/src/assets/images/card_english_music_1798279231080.jpg',
};

export interface TurkishLetter {
  upper: string;
  lower: string;
  phonetic: string;
  exampleWord: string;
  syllables: string;
  tip: string;
  level: 4 | 5;
}

export const TURKISH_ALPHABET: TurkishLetter[] = [
  { upper: 'A', lower: 'a', phonetic: 'Aaa', exampleWord: 'Arı', syllables: 'A - rı', tip: 'Ağzını kocaman aç ve neşeyle “A” de.', level: 4 },
  { upper: 'B', lower: 'b', phonetic: 'Be', exampleWord: 'Balık', syllables: 'Ba - lık', tip: 'Dudaklarını yumuşakça birleştirip aç.', level: 4 },
  { upper: 'C', lower: 'c', phonetic: 'Ce', exampleWord: 'Ceviz', syllables: 'Ce - viz', tip: 'Dilinin ucunu damağına yaklaştır.', level: 5 },
  { upper: 'Ç', lower: 'ç', phonetic: 'Çe', exampleWord: 'Çiçek', syllables: 'Çi - çek', tip: 'Tren gibi “çuf çuf” derken çıkan ses.', level: 4 },
  { upper: 'D', lower: 'd', phonetic: 'De', exampleWord: 'Dede', syllables: 'De - de', tip: 'Dil ucu üst dişlerin arkasına dokunur.', level: 4 },
  { upper: 'E', lower: 'e', phonetic: 'Eee', exampleWord: 'Elma', syllables: 'El - ma', tip: 'Hafifçe gülümser gibi ağzını aç.', level: 4 },
  { upper: 'F', lower: 'f', phonetic: 'Fe', exampleWord: 'Fil', syllables: 'Fil', tip: 'Üst dişlerin alt dudağa değsin, üfle.', level: 5 },
  { upper: 'G', lower: 'g', phonetic: 'Ge', exampleWord: 'Güneş', syllables: 'Gü - neş', tip: 'Boğazından yumuşak bir “g” çıkar.', level: 4 },
  { upper: 'Ğ', lower: 'ğ', phonetic: 'Yumuşak Ge', exampleWord: 'Yağmur', syllables: 'Yağ - mur', tip: 'Önceki sesi tatlıca uzatır.', level: 5 },
  { upper: 'H', lower: 'h', phonetic: 'He', exampleWord: 'Havuç', syllables: 'Ha - vuç', tip: 'Avucunu ağzına tutup ılık nefes ver.', level: 4 },
  { upper: 'I', lower: 'ı', phonetic: 'Iıı', exampleWord: 'Işık', syllables: 'I - şık', tip: 'Dudakların düz dursun, “ı” de.', level: 5 },
  { upper: 'İ', lower: 'i', phonetic: 'İii', exampleWord: 'İnek', syllables: 'İ - nek', tip: 'Gülümseyerek ince bir “i” söyle.', level: 4 },
  { upper: 'J', lower: 'j', phonetic: 'Je', exampleWord: 'Jale', syllables: 'Ja - le', tip: 'Vızıldayan arı gibi yumuşak “j”.', level: 5 },
  { upper: 'K', lower: 'k', phonetic: 'Ke', exampleWord: 'Kedi', syllables: 'Ke - di', tip: 'Dil arkadan damağa kısa dokunur.', level: 4 },
  { upper: 'L', lower: 'l', phonetic: 'Le', exampleWord: 'Lale', syllables: 'La - le', tip: 'Dil ucunu yukarı kaldırıp söyle.', level: 4 },
  { upper: 'M', lower: 'm', phonetic: 'Me', exampleWord: 'Mihra', syllables: 'Mih - ra', tip: 'Dudakların kapalıyken “mmm” diye mırıldan.', level: 4 },
  { upper: 'N', lower: 'n', phonetic: 'Ne', exampleWord: 'Nar', syllables: 'Nar', tip: 'Dil yukarıda, ses burnundan gelir.', level: 4 },
  { upper: 'O', lower: 'o', phonetic: 'Ooo', exampleWord: 'Okul', syllables: 'O - kul', tip: 'Dudaklarını büyük bir yuvarlak yap.', level: 4 },
  { upper: 'Ö', lower: 'ö', phonetic: 'Ööö', exampleWord: 'Ördek', syllables: 'Ör - dek', tip: 'Dudakların yuvarlak ama biraz daha küçük.', level: 5 },
  { upper: 'P', lower: 'p', phonetic: 'Pe', exampleWord: 'Papatya', syllables: 'Pa - pat - ya', tip: 'Dudaklarını hafifçe patlatır gibi aç.', level: 4 },
  { upper: 'R', lower: 'r', phonetic: 'Re', exampleWord: 'Renk', syllables: 'Renk', tip: 'Dil ucu hafifçe titrer.', level: 5 },
  { upper: 'S', lower: 's', phonetic: 'Se', exampleWord: 'Süt', syllables: 'Süt', tip: 'Kısık bir rüzgar gibi “sss” üfle.', level: 4 },
  { upper: 'Ş', lower: 'ş', phonetic: 'Şe', exampleWord: 'Şemsiye', syllables: 'Şem - si - ye', tip: '“Şşş” derken dudakları öne uzat.', level: 5 },
  { upper: 'T', lower: 't', phonetic: 'Te', exampleWord: 'Tavşan', syllables: 'Tav - şan', tip: 'Saat gibi “tik tak” sesi.', level: 4 },
  { upper: 'U', lower: 'u', phonetic: 'Uuu', exampleWord: 'Uçak', syllables: 'U - çak', tip: 'Dudaklarını öne doğru büz.', level: 4 },
  { upper: 'Ü', lower: 'ü', phonetic: 'Üüü', exampleWord: 'Üzüm', syllables: 'Ü - züm', tip: 'Islık çalar gibi ince yuvarlak.', level: 5 },
  { upper: 'V', lower: 'v', phonetic: 'Ve', exampleWord: 'Vazo', syllables: 'Va - zo', tip: 'Üst dişlerin alt dudağa titresin.', level: 5 },
  { upper: 'Y', lower: 'y', phonetic: 'Ye', exampleWord: 'Yıldız', syllables: 'Yıl - dız', tip: 'Yumuşakça “ye” diye söyle.', level: 4 },
  { upper: 'Z', lower: 'z', phonetic: 'Ze', exampleWord: 'Zürafa', syllables: 'Zü - ra - fa', tip: 'Küçük arı gibi “zzz” de.', level: 5 },
];

export interface SyllableWord {
  id: string;
  word: string;
  syllables: string[];
  letters: string[];
  meaningHint: string;
  minAge: 4 | 5;
}

export const SYLLABLE_WORDS: SyllableWord[] = [
  { id: 'el', word: 'EL', syllables: ['EL'], letters: ['E', 'L'], meaningHint: 'Elimizle çizim yapar ve sarılırız.', minAge: 4 },
  { id: 'al', word: 'AL', syllables: ['AL'], letters: ['A', 'L'], meaningHint: 'Kırmızının eski ve güzel adı.', minAge: 4 },
  { id: 'anne', word: 'ANNE', syllables: ['AN', 'NE'], letters: ['A', 'N', 'N', 'E'], meaningHint: 'Bizi en çok seven kahramanımız.', minAge: 4 },
  { id: 'baba', word: 'BABA', syllables: ['BA', 'BA'], letters: ['B', 'A', 'B', 'A'], meaningHint: 'Sıcacık kollarıyla bizi koruyan kişi.', minAge: 4 },
  { id: 'elma', word: 'ELMA', syllables: ['EL', 'MA'], letters: ['E', 'L', 'M', 'A'], meaningHint: 'Kütür kütür kırmızı veya yeşil meyve.', minAge: 4 },
  { id: 'kedi', word: 'KEDİ', syllables: ['KE', 'Dİ'], letters: ['K', 'E', 'D', 'İ'], meaningHint: 'Miyavlayan yumuşak dostumuz.', minAge: 4 },
  { id: 'mihra', word: 'MİHRA', syllables: ['MİH', 'RA'], letters: ['M', 'İ', 'H', 'R', 'A'], meaningHint: '4 yaşındaki neşeli kaşifimizin adı!', minAge: 4 },
  { id: 'lale', word: 'LALE', syllables: ['LA', 'LE'], letters: ['L', 'A', 'L', 'E'], meaningHint: 'Baharda açan zarif çiçek.', minAge: 4 },
  { id: 'meryem', word: 'MERYEM', syllables: ['MER', 'YEM'], letters: ['M', 'E', 'R', 'Y', 'E', 'M'], meaningHint: '5 yaşındaki meraklı kaşifimizin adı!', minAge: 5 },
  { id: 'hira', word: 'HİRA', syllables: ['Hİ', 'RA'], letters: ['H', 'İ', 'R', 'A'], meaningHint: 'Çok güzel ve özel bir isim.', minAge: 5 },
  { id: 'kalem', word: 'KALEM', syllables: ['KA', 'LEM'], letters: ['K', 'A', 'L', 'E', 'M'], meaningHint: 'Yazı yazıp resim çizdiğimiz araç.', minAge: 5 },
  { id: 'kitap', word: 'KİTAP', syllables: ['Kİ', 'TAP'], letters: ['K', 'İ', 'T', 'A', 'P'], meaningHint: 'İçinde masallar yaşayan hazine.', minAge: 5 },
  { id: 'yildiz', word: 'YILDIZ', syllables: ['YIL', 'DIZ'], letters: ['Y', 'I', 'L', 'D', 'I', 'Z'], meaningHint: 'Gece gökyüzünde parlayan ışık.', minAge: 5 },
  { id: 'cicek', word: 'ÇİÇEK', syllables: ['Çİ', 'ÇEK'], letters: ['Ç', 'İ', 'Ç', 'E', 'K'], meaningHint: 'Güzel kokulu bahçe süsü.', minAge: 5 },
  { id: 'kelebek', word: 'KELEBEK', syllables: ['KE', 'LE', 'BEK'], letters: ['K', 'E', 'L', 'E', 'B', 'E', 'K'], meaningHint: 'Renkli kanatlarıyla uçan böcek.', minAge: 5 },
  { id: 'selam', word: 'SELAM', syllables: ['SE', 'LAM'], letters: ['S', 'E', 'L', 'A', 'M'], meaningHint: 'Karşılaştığımızda söylediğimiz güzel söz.', minAge: 5 },
];

export interface MiniQuizQuestion {
  id: string;
  question: string;
  category: 'kavram' | 'harf' | 'sayi';
  minAge: 4 | 5;
  visualPrompt?: string;
  options: { label: string; isCorrect: boolean }[];
  explanation: string;
}

export const MINI_QUIZ_QUESTIONS: MiniQuizQuestion[] = [
  {
    id: 'q1',
    question: 'Hangisi daha BÜYÜKTÜR?',
    category: 'kavram',
    minAge: 4,
    options: [
      { label: 'Karınca', isCorrect: false },
      { label: 'Fil', isCorrect: true },
      { label: 'Çilek', isCorrect: false },
    ],
    explanation: 'Fil kocaman kulaklı ve çok büyük bir hayvandır!',
  },
  {
    id: 'q2',
    question: 'Elma hangi sesle başlar?',
    category: 'harf',
    minAge: 4,
    options: [
      { label: 'A', isCorrect: false },
      { label: 'E', isCorrect: true },
      { label: 'O', isCorrect: false },
    ],
    explanation: 'El-ma kelimesi “E” sesi ile başlar.',
  },
  {
    id: 'q3',
    question: 'Gökyüzünde güneş ne zaman parlar?',
    category: 'kavram',
    minAge: 4,
    options: [
      { label: 'Gündüz', isCorrect: true },
      { label: 'Gece yarısı', isCorrect: false },
      { label: 'Uyku vakti', isCorrect: false },
    ],
    explanation: 'Güneş gündüz gökyüzünü aydınlatır ve ısıtır.',
  },
  {
    id: 'q4',
    question: '3 elma + 2 elma kaç elma eder?',
    category: 'sayi',
    minAge: 5,
    visualPrompt: '● ● ●   +   ● ●',
    options: [
      { label: '4', isCorrect: false },
      { label: '5', isCorrect: true },
      { label: '6', isCorrect: false },
    ],
    explanation: '3, 4, 5! Toplamda 5 elma eder.',
  },
  {
    id: 'q5',
    question: 'Mihra ismi hangi harf ile başlar?',
    category: 'harf',
    minAge: 4,
    options: [
      { label: 'M', isCorrect: true },
      { label: 'K', isCorrect: false },
      { label: 'B', isCorrect: false },
    ],
    explanation: 'Mihra ve Meryem Hira ikisi de “M” harfi ile başlar!',
  },
  {
    id: 'q6',
    question: 'Üçgenin kaç kenarı vardır?',
    category: 'kavram',
    minAge: 4,
    options: [
      { label: '2', isCorrect: false },
      { label: '3', isCorrect: true },
      { label: '4', isCorrect: false },
    ],
    explanation: 'Adı üstünde: üç-gen, tam 3 kenarı vardır.',
  },
  {
    id: 'q7',
    question: '6 sayısından hemen sonra hangi sayı gelir?',
    category: 'sayi',
    minAge: 5,
    options: [
      { label: '5', isCorrect: false },
      { label: '7', isCorrect: true },
      { label: '8', isCorrect: false },
    ],
    explanation: '5, 6 ve ardından 7 gelir!',
  },
  {
    id: 'q8',
    question: 'Çiçekler hangi mevsimde en çok açar?',
    category: 'kavram',
    minAge: 5,
    options: [
      { label: 'Kış', isCorrect: false },
      { label: 'İlkbahar', isCorrect: true },
      { label: 'Gece', isCorrect: false },
    ],
    explanation: 'İlkbaharda havalar ısınır ve çiçekler neşeyle açar.',
  },
];

export interface EnglishCard {
  id: string;
  word: string;
  turkish: string;
  pronunciation: string;
  category: 'Renkler' | 'Hayvanlar' | 'Sayılar' | 'Meyveler' | 'Selamlaşma';
  sentenceEn: string;
  sentenceTr: string;
  minAge: 4 | 5;
  swatch?: string;
}

export const ENGLISH_CARDS: EnglishCard[] = [
  { id: 'red', word: 'Red', turkish: 'Kırmızı', pronunciation: 'red', category: 'Renkler', sentenceEn: 'This apple is red.', sentenceTr: 'Bu elma kırmızıdır.', minAge: 4, swatch: '#DC2626' },
  { id: 'blue', word: 'Blue', turkish: 'Mavi', pronunciation: 'bluu', category: 'Renkler', sentenceEn: 'The sky is blue.', sentenceTr: 'Gökyüzü mavidir.', minAge: 4, swatch: '#0284C7' },
  { id: 'yellow', word: 'Yellow', turkish: 'Sarı', pronunciation: 'yel-ou', category: 'Renkler', sentenceEn: 'The sun is yellow.', sentenceTr: 'Güneş sarıdır.', minAge: 4, swatch: '#EAB308' },
  { id: 'green', word: 'Green', turkish: 'Yeşil', pronunciation: 'griin', category: 'Renkler', sentenceEn: 'The leaf is green.', sentenceTr: 'Yaprak yeşildir.', minAge: 4, swatch: '#16A34A' },
  { id: 'cat', word: 'Cat', turkish: 'Kedi', pronunciation: 'ket', category: 'Hayvanlar', sentenceEn: 'The cat says meow.', sentenceTr: 'Kedi miyav der.', minAge: 4 },
  { id: 'bird', word: 'Bird', turkish: 'Kuş', pronunciation: 'börd', category: 'Hayvanlar', sentenceEn: 'A little bird sings.', sentenceTr: 'Küçük bir kuş şarkı söylüyor.', minAge: 4 },
  { id: 'rabbit', word: 'Rabbit', turkish: 'Tavşan', pronunciation: 'reb-it', category: 'Hayvanlar', sentenceEn: 'The rabbit loves carrots.', sentenceTr: 'Tavşan havucu sever.', minAge: 4 },
  { id: 'butterfly', word: 'Butterfly', turkish: 'Kelebek', pronunciation: 'bat-ır-flay', category: 'Hayvanlar', sentenceEn: 'Look at the butterfly!', sentenceTr: 'Kelebeğe bak!', minAge: 5 },
  { id: 'one', word: 'One', turkish: 'Bir (1)', pronunciation: 'van', category: 'Sayılar', sentenceEn: 'One smiling sun.', sentenceTr: 'Bir gülümseyen güneş.', minAge: 4 },
  { id: 'two', word: 'Two', turkish: 'İki (2)', pronunciation: 'tuu', category: 'Sayılar', sentenceEn: 'Two happy sisters.', sentenceTr: 'İki mutlu kız kardeş.', minAge: 4 },
  { id: 'five', word: 'Five', turkish: 'Beş (5)', pronunciation: 'fayv', category: 'Sayılar', sentenceEn: 'Five bright stars.', sentenceTr: 'Beş parlak yıldız.', minAge: 5 },
  { id: 'apple', word: 'Apple', turkish: 'Elma', pronunciation: 'ep-ıl', category: 'Meyveler', sentenceEn: 'I eat a sweet apple.', sentenceTr: 'Tatlı bir elma yiyorum.', minAge: 4 },
  { id: 'banana', word: 'Banana', turkish: 'Muz', pronunciation: 'ba-na-na', category: 'Meyveler', sentenceEn: 'Yellow banana!', sentenceTr: 'Sarı muz!', minAge: 4 },
  { id: 'strawberry', word: 'Strawberry', turkish: 'Çilek', pronunciation: 'stro-be-ri', category: 'Meyveler', sentenceEn: 'Strawberry is delicious.', sentenceTr: 'Çilek çok lezzetlidir.', minAge: 5 },
  { id: 'hello', word: 'Hello', turkish: 'Merhaba', pronunciation: 'he-lou', category: 'Selamlaşma', sentenceEn: 'Hello, my friend!', sentenceTr: 'Merhaba arkadaşım!', minAge: 4 },
  { id: 'thankyou', word: 'Thank you', turkish: 'Teşekkür ederim', pronunciation: 'tenk yuu', category: 'Selamlaşma', sentenceEn: 'Thank you very much.', sentenceTr: 'Çok teşekkür ederim.', minAge: 4 },
  { id: 'goodmorning', word: 'Good morning', turkish: 'Günaydın', pronunciation: 'gud mor-ning', category: 'Selamlaşma', sentenceEn: 'Good morning, Mihra!', sentenceTr: 'Günaydın Mihra!', minAge: 5 },
  { id: 'please', word: 'Please', turkish: 'Lütfen', pronunciation: 'pliiz', category: 'Selamlaşma', sentenceEn: 'Water, please.', sentenceTr: 'Su lütfen.', minAge: 5 },
];

export interface EnglishSong {
  id: string;
  title: string;
  subtitle: string;
  minAge: 4 | 5;
  steps: SongStep[];
}

export const ENGLISH_SONGS: EnglishSong[] = [
  {
    id: 'twinkle',
    title: 'Twinkle Twinkle Little Star',
    subtitle: 'Yıldız Şarkısı · Yavaş ritim ve nota takibi',
    minAge: 4,
    steps: [
      { lyric: 'Twin-kle', turkishHint: 'Parla', freq: 261.63, durationMs: 480 },
      { lyric: 'twin-kle', turkishHint: 'parla', freq: 261.63, durationMs: 480 },
      { lyric: 'lit-tle', turkishHint: 'küçük', freq: 392.0, durationMs: 480 },
      { lyric: 'star,', turkishHint: 'yıldız', freq: 392.0, durationMs: 520 },
      { lyric: 'How I', turkishHint: 'Nasıl', freq: 440.0, durationMs: 480 },
      { lyric: 'won-der', turkishHint: 'merak ederim', freq: 440.0, durationMs: 480 },
      { lyric: 'what you', turkishHint: 'ne olduğunu', freq: 392.0, durationMs: 850 },
      { lyric: 'Up a-bove', turkishHint: 'Yukarıda', freq: 349.23, durationMs: 520 },
      { lyric: 'the world', turkishHint: 'dünyanın', freq: 349.23, durationMs: 520 },
      { lyric: 'so high,', turkishHint: 'çok yüksekte', freq: 329.63, durationMs: 550 },
      { lyric: 'Like a', turkishHint: 'Bir', freq: 293.66, durationMs: 480 },
      { lyric: 'dia-mond', turkishHint: 'elmas gibi', freq: 293.66, durationMs: 520 },
      { lyric: 'in the sky!', turkishHint: 'gökyüzünde!', freq: 261.63, durationMs: 900 },
    ],
  },
  {
    id: 'colors',
    title: 'Colors & Counting Song',
    subtitle: 'Renkler ve 1-5 Sayıları · Neşeli tempo',
    minAge: 4,
    steps: [
      { lyric: 'One, Red!', turkishHint: 'Bir, Kırmızı', freq: 293.66, durationMs: 560 },
      { lyric: 'Two, Blue!', turkishHint: 'İki, Mavi', freq: 329.63, durationMs: 560 },
      { lyric: 'Three, Yellow!', turkishHint: 'Üç, Sarı', freq: 392.0, durationMs: 560 },
      { lyric: 'Four, Green!', turkishHint: 'Dört, Yeşil', freq: 440.0, durationMs: 560 },
      { lyric: 'Five, Smile!', turkishHint: 'Beş, Gülümse', freq: 523.25, durationMs: 800 },
      { lyric: 'Sing with me,', turkishHint: 'Benimle söyle', freq: 440.0, durationMs: 520 },
      { lyric: 'Clap your hands,', turkishHint: 'Ellerini çırp', freq: 392.0, durationMs: 520 },
      { lyric: 'Happy day!', turkishHint: 'Mutlu gün!', freq: 523.25, durationMs: 900 },
    ],
  },
  {
    id: 'abc',
    title: 'ABC Melody Starter',
    subtitle: 'İlk İngilizce Harfler · Meryem Hira & Mihra',
    minAge: 5,
    steps: [
      { lyric: 'A - B', turkishHint: 'Ey - Bi', freq: 261.63, durationMs: 520 },
      { lyric: 'C - D', turkishHint: 'Si - Di', freq: 392.0, durationMs: 520 },
      { lyric: 'E - F - G', turkishHint: 'İ - Ef - Ci', freq: 440.0, durationMs: 750 },
      { lyric: 'H - I', turkishHint: 'Eyç - Ay', freq: 349.23, durationMs: 520 },
      { lyric: 'J - K', turkishHint: 'Cey - Key', freq: 329.63, durationMs: 520 },
      { lyric: 'L - M - N - O - P', turkishHint: 'El Em En O Pi', freq: 293.66, durationMs: 900 },
      { lyric: 'Great job!', turkishHint: 'Harika iş!', freq: 523.25, durationMs: 800 },
    ],
  },
];

export interface ElifbaLetter {
  id: string;
  arabic: string;
  name: string;
  latin: string;
  fetha: string;
  fethaRead: string;
  kesra: string;
  kesraRead: string;
  damme: string;
  dammeRead: string;
  tip: string;
  soundType: 'ince' | 'kalin' | 'peltek';
  group: number;
}

export const ELIFBA_LETTERS: ElifbaLetter[] = [
  { id: 'elif', arabic: 'ا', name: 'Elif', latin: 'A / E', fetha: 'أَ', fethaRead: 'E', kesra: 'إِ', kesraRead: 'İ', damme: 'أُ', dammeRead: 'Ü', tip: 'Düz bir çizgi gibi dimdik durur.', soundType: 'ince', group: 1 },
  { id: 'be', arabic: 'ب', name: 'Be', latin: 'B', fetha: 'بَ', fethaRead: 'Be', kesra: 'بِ', kesraRead: 'Bi', damme: 'بُ', dammeRead: 'Bü', tip: 'Altında tek bir nokta olan gülen kayık.', soundType: 'ince', group: 1 },
  { id: 'te', arabic: 'ت', name: 'Te', latin: 'T', fetha: 'تَ', fethaRead: 'Te', kesra: 'تِ', kesraRead: 'Ti', damme: 'تُ', dammeRead: 'Tü', tip: 'İçinde iki göz gibi iki noktası var.', soundType: 'ince', group: 1 },
  { id: 'se_peltek', arabic: 'ث', name: 'Se (Peltek)', latin: 'S', fetha: 'ثَ', fethaRead: 'Se', kesra: 'ثِ', kesraRead: 'Si', damme: 'ثُ', dammeRead: 'Sü', tip: 'Dil ucu ön dişlerin arasına hafifçe değer, üç noktalı.', soundType: 'peltek', group: 1 },
  { id: 'cim', arabic: 'ج', name: 'Cim', latin: 'C', fetha: 'جَ', fethaRead: 'Ce', kesra: 'جِ', kesraRead: 'Ci', damme: 'جُ', dammeRead: 'Cü', tip: 'Karnında tek bir incisi var.', soundType: 'ince', group: 2 },
  { id: 'ha_ince', arabic: 'ح', name: 'Ha (İnce)', latin: 'H', fetha: 'حَ', fethaRead: 'Ha', kesra: 'حِ', kesraRead: 'Hi', damme: 'حُ', dammeRead: 'Hü', tip: 'Noktasız, boğazdan yumuşak ve temiz bir ses.', soundType: 'ince', group: 2 },
  { id: 'hi_kalin', arabic: 'خ', name: 'Hı (Kalın)', latin: 'H', fetha: 'خَ', fethaRead: 'Ha', kesra: 'خِ', kesraRead: 'Hi', damme: 'خُ', dammeRead: 'Hu', tip: 'Tepesinde bir nokta var, hafif kalın söylenir.', soundType: 'kalin', group: 2 },
  { id: 'dal', arabic: 'د', name: 'Dal', latin: 'D', fetha: 'دَ', fethaRead: 'De', kesra: 'دِ', kesraRead: 'Di', damme: 'دُ', dammeRead: 'Dü', tip: 'Noktasız ve minik bir dal gibi.', soundType: 'ince', group: 2 },
  { id: 'zel', arabic: 'ذ', name: 'Zel (Peltek)', latin: 'Z', fetha: 'ذَ', fethaRead: 'Ze', kesra: 'ذِ', kesraRead: 'Zi', damme: 'ذُ', dammeRead: 'Zü', tip: 'Üzerinde nokta var, dil ucu peltek söylenir.', soundType: 'peltek', group: 3 },
  { id: 'ra', arabic: 'ر', name: 'Ra', latin: 'R', fetha: 'رَ', fethaRead: 'Ra', kesra: 'رِ', kesraRead: 'Ri', damme: 'رُ', dammeRead: 'Ru', tip: 'Kaydırak gibi kayan noktasız harf.', soundType: 'kalin', group: 3 },
  { id: 'ze', arabic: 'ز', name: 'Ze', latin: 'Z', fetha: 'زَ', fethaRead: 'Ze', kesra: 'زِ', kesraRead: 'Zi', damme: 'زُ', dammeRead: 'Zü', tip: 'Ra harfine benzer ama tepesinde şapkası (noktası) var.', soundType: 'ince', group: 3 },
  { id: 'sin', arabic: 'س', name: 'Sin', latin: 'S', fetha: 'سَ', fethaRead: 'Se', kesra: 'سِ', kesraRead: 'Si', damme: 'سُ', dammeRead: 'Sü', tip: 'Tarak gibi üç dişi olan noktasız harf.', soundType: 'ince', group: 3 },
  { id: 'sin_uc', arabic: 'ش', name: 'Şın', latin: 'Ş', fetha: 'شَ', fethaRead: 'Şe', kesra: 'شِ', kesraRead: 'Şi', damme: 'شُ', dammeRead: 'Şü', tip: 'Üç diş ve üstünde üç yıldız gibi nokta.', soundType: 'ince', group: 4 },
  { id: 'sad', arabic: 'ص', name: 'Sad', latin: 'S', fetha: 'صَ', fethaRead: 'Sa', kesra: 'صِ', kesraRead: 'Sı', damme: 'صُ', dammeRead: 'Su', tip: 'Kalın ve tok bir “S” sesi.', soundType: 'kalin', group: 4 },
  { id: 'dad', arabic: 'ض', name: 'Dad', latin: 'D', fetha: 'ضَ', fethaRead: 'Da', kesra: 'ضِ', kesraRead: 'Dı', damme: 'ضُ', dammeRead: 'Du', tip: 'Sad harfine benzer, üstünde tek nokta vardır.', soundType: 'kalin', group: 4 },
  { id: 'ti', arabic: 'ط', name: 'Tı', latin: 'T', fetha: 'طَ', fethaRead: 'Ta', kesra: 'طِ', kesraRead: 'Tı', damme: 'طُ', dammeRead: 'Tu', tip: 'Kalın ve güçlü bir “T” harfi.', soundType: 'kalin', group: 4 },
  { id: 'zi', arabic: 'ظ', name: 'Zı (Peltek)', latin: 'Z', fetha: 'ظَ', fethaRead: 'Za', kesra: 'ظِ', kesraRead: 'Zı', damme: 'ظُ', dammeRead: 'Zu', tip: 'Üstünde noktası olan kalın peltek harf.', soundType: 'peltek', group: 5 },
  { id: 'ayn', arabic: 'ع', name: 'Ayn', latin: 'A', fetha: 'عَ', fethaRead: 'A', kesra: 'عِ', kesraRead: 'I', damme: 'عُ', dammeRead: 'U', tip: 'Boğazın ortasından derin ve güzel çıkar.', soundType: 'ince', group: 5 },
  { id: 'gayn', arabic: 'غ', name: 'Gayn', latin: 'G / Ğ', fetha: 'غَ', fethaRead: 'Ga', kesra: 'غِ', kesraRead: 'Gı', damme: 'غُ', dammeRead: 'Gu', tip: 'Ayn harfinin noktalı kalın kardeşi.', soundType: 'kalin', group: 5 },
  { id: 'fe', arabic: 'ف', name: 'Fe', latin: 'F', fetha: 'فَ', fethaRead: 'Fe', kesra: 'فِ', kesraRead: 'Fi', damme: 'فُ', dammeRead: 'Fü', tip: 'Başında tek nokta olan ince harf.', soundType: 'ince', group: 5 },
  { id: 'kaf', arabic: 'ق', name: 'Kaf', latin: 'K', fetha: 'قَ', fethaRead: 'Ka', kesra: 'قِ', kesraRead: 'Kı', damme: 'قُ', dammeRead: 'Ku', tip: 'İki noktalı ve kalın bir “K” sesi.', soundType: 'kalin', group: 6 },
  { id: 'kef', arabic: 'ك', name: 'Kef', latin: 'K', fetha: 'كَ', fethaRead: 'Ke', kesra: 'كِ', kesraRead: 'Ki', damme: 'كُ', dammeRead: 'Kü', tip: 'İnce ve gülümseyen bir “K” sesi.', soundType: 'ince', group: 6 },
  { id: 'lam', arabic: 'ل', name: 'Lam', latin: 'L', fetha: 'لَ', fethaRead: 'Le', kesra: 'لِ', kesraRead: 'Li', damme: 'لُ', dammeRead: 'Lü', tip: 'Şemsiye sapına benzeyen ince “L” harfi.', soundType: 'ince', group: 6 },
  { id: 'mim', arabic: 'م', name: 'Mim', latin: 'M', fetha: 'مَ', fethaRead: 'Me', kesra: 'مِ', kesraRead: 'Mi', damme: 'مُ', dammeRead: 'Mü', tip: 'Mihra ve Meryem’in ilk harfi!', soundType: 'ince', group: 6 },
  { id: 'nun', arabic: 'ن', name: 'Nun', latin: 'N', fetha: 'نَ', fethaRead: 'Ne', kesra: 'نِ', kesraRead: 'Ni', damme: 'نُ', dammeRead: 'Nü', tip: 'İçinde tek nokta olan derin kase.', soundType: 'ince', group: 7 },
  { id: 'vav', arabic: 'و', name: 'Vav', latin: 'V', fetha: 'وَ', fethaRead: 'Ve', kesra: 'وِ', kesraRead: 'Vi', damme: 'وُ', dammeRead: 'Vü', tip: 'Dudaklar öne büzülerek okunur.', soundType: 'ince', group: 7 },
  { id: 'he', arabic: 'ه', name: 'He', latin: 'H', fetha: 'هَ', fethaRead: 'He', kesra: 'هِ', kesraRead: 'Hi', damme: 'هُ', dammeRead: 'Hü', tip: 'Yumuşacık nefes gibi bir “H”.', soundType: 'ince', group: 7 },
  { id: 'ye', arabic: 'ي', name: 'Ye', latin: 'Y', fetha: 'يَ', fethaRead: 'Ye', kesra: 'يِ', kesraRead: 'Yi', damme: 'يُ', dammeRead: 'Yü', tip: 'Alfabenin son harfi, altında iki nokta var.', soundType: 'ince', group: 7 },
];

export const ELIFBA_JOINED_WORDS = [
  { id: 'ebe', arabic: 'أَبَ', read: 'E - BE', full: 'Ebe', meaning: 'Elif (Üstün) + Be (Üstün)' },
  { id: 'kete', arabic: 'كَتَبَ', read: 'KE - TE - BE', full: 'Ketebe', meaning: 'Yazdı anlamındadır.' },
  { id: 'raha', arabic: 'فَرَحَ', read: 'FE - RA - HA', full: 'Feraha', meaning: 'Sevindi anlamındadır.' },
  { id: 'alime', arabic: 'عَلِمَ', read: 'A - Lİ - ME', full: 'Alime', meaning: 'Bildi, öğrendi anlamındadır.' },
  { id: 'selime', arabic: 'سَلِمَ', read: 'SE - Lİ - ME', full: 'Selime', meaning: 'Selamet buldu, huzurlu oldu.' },
  { id: 'hamide', arabic: 'حَمِدَ', read: 'HA - Mİ - DE', full: 'Hamide', meaning: 'Şükretti, hamd etti.' },
];

export const INITIAL_STORIES: StoryItem[] = [
  {
    id: 'story-selam',
    title: 'Sihirli Kelime: Esselamü Aleyküm',
    category: 'adab',
    forChild: 'both',
    readMinutes: 2,
    moral: 'Selamlaşmak kalpleri ısıtır ve sevgiyi büyütür.',
    paragraphs: [
      'Güneşli bir sabah, Mihra ve ablası Meryem Hira bahçedeki papatyalara bakmaya çıktılar. Bahçe kapısının önünde komşuları Fatma Teyze sulama kabıyla çiçekleri suluyordu.',
      'Meryem Hira kardeşinin elini tuttu ve gülümseyerek “Esselamü Aleyküm Fatma Teyze!” dedi. Küçük Mihra da neşeyle el sallayıp “Günaydın!” diye seslendi.',
      'Fatma Teyze’nin gözleri parladı: “Ve aleyküm selam güzel çocuklarım! Selamınız bana çiçeklerden bile güzel bir neşe getirdi,” dedi.',
      'O gün iki kardeş anladı ki selam vermek, karşımızdakine “Seni seviyorum ve sana barış diliyorum” demenin en tatlı yoludur.',
    ],
  },
  {
    id: 'story-paylasmak',
    title: 'Minik Çilek Sepeti',
    category: 'adab',
    forChild: 'mihra',
    readMinutes: 2,
    moral: 'Paylaştığımız her güzellik iki kat mutlu eder.',
    paragraphs: [
      'Mihra’nın elinde kırmızı, mis kokulu çileklerle dolu küçük bir sepet vardı. Bahçedeki salıncakta otururken ablası Meryem Hira’nın da yanında olduğunu gördü.',
      'İçinden önce hepsini tek başına yemek geçti ama sonra annesinin sözünü hatırladı: “Paylaşılan çilekler daha tatlı olur.”',
      'Mihra sepeti uzattı: “Abla, yarısını seninle paylaşabilir miyim?” Meryem Hira kocaman sarıldı ve “Teşekkür ederim canım kardeşim!” dedi.',
      'İki kardeş salıncakta sallanıp çileklerini yerken güldüler. Gerçekten de o çilekler dünyanın en tatlı çilekleriydi!',
    ],
  },
  {
    id: 'story-sofra',
    title: 'Neşeli Sofra Adabı',
    category: 'adab',
    forChild: 'meryem',
    readMinutes: 3,
    moral: 'Yemeğe besmele ile başlar, sonunda şükrederiz.',
    paragraphs: [
      'Akşam olunca mutfaktan sıcacık çorba kokusu geldi. Meryem Hira hemen ellerini sabunla yıkadı, Mihra da tabureye çıkıp ellerini tertemiz yaptı.',
      'Masaya oturduklarında Meryem Hira gülümseyerek “Besmele çekmeyi unutmayalım Mihra!” dedi. İkisi birden “Bismillahirrahmanirrahim” dediler.',
      'Yemeklerini yavaşça ve tabaklarından dökmeden yediler. Su isterken “Lütfen suyumu uzatabilir misin?” diye kibarca konuştular.',
      'Yemek bitince “Ellerine sağlık anneciğim, Elhamdülillah!” dediler. Sofra adabına uyan minik kaşifler o akşam altın yıldız kazandılar!',
    ],
  },
  {
    id: 'story-yildiz-orman',
    title: 'Uyku Öncesi Yıldız Toplayan Tavşan',
    category: 'masal',
    forChild: 'both',
    readMinutes: 3,
    moral: 'Geceleri güzel dualarla uyumak tatlı rüyalar getirir.',
    paragraphs: [
      'Uzak, yemyeşil bir tepede Pamuk adında bembeyaz bir tavşan yaşarmış. Her akşam penceresinden gökyüzüne bakar ve parlayan yıldızları sayarmış.',
      'Bir gece bilge baykuş ona şöyle demiş: “Pamuk, her güzel sözün gökyüzünde yeni bir yıldız yakar. Bugün kime teşekkür ettin?”',
      'Pamuk düşünmüş: “Anneme teşekkür ettim, arkadaşıma yardım ettim ve oyuncaklarımı topladım!” O an gökyüzünde üç altın yıldız pırıl pırıl parlamış.',
      'Pamuk sıcacık yorganının altına girmiş, gözlerini kapatmış ve Mihra ile Meryem Hira gibi huzurlu bir uykuya dalmış. İyi geceler minik kaşifler!',
    ],
  },
  {
    id: 'story-bulut',
    title: 'Utangaç Bulut ve Gökkuşağı',
    category: 'masal',
    forChild: 'mihra',
    readMinutes: 2,
    moral: 'Her çocuğun kendine özgü harika bir yeteneği vardır.',
    paragraphs: [
      'Gökyüzünde minik ve yumuşacık bir bulut yaşarmış. Büyük bulutlar gibi kocaman olmadığı için biraz çekinirmiş.',
      'Bir gün bahçedeki papatyalar susayınca minik bulut cesaretini toplamış ve tatlı, ince bir yağmur damlatmış.',
      'Güneş de ona gülümseyince gökyüzünde kırmızı, sarı, yeşil ve mavi renkli kocaman bir gökkuşağı belirmiş!',
      'Mihra pencereden bakıp el çırpmış: “Bak abla, ne güzel bir gökkuşağı!” Minik bulut küçücük de olsa çok güzel bir iş başardığını anlamış.',
    ],
  },
];

export const BADGE_DEFINITIONS: BadgeDef[] = [
  {
    id: 'first-star',
    title: 'İlk Yıldız',
    description: 'İlk aktiviteni tamamlayıp yıldız kazandın.',
    iconName: 'star',
    check: (p) => p.stars >= 1,
    progressText: (p) => (p.stars >= 1 ? 'Kazanıldı' : '1 yıldız gerekli'),
  },
  {
    id: 'elifba-explorer',
    title: 'Elifba Kaşifi',
    description: 'En az 5 Kur’an harfini inceledin veya oyunda bildin.',
    iconName: 'moon',
    check: (p) => p.learnedElifbaLetters.length >= 5,
    progressText: (p) => `${Math.min(p.learnedElifbaLetters.length, 5)}/5 harf`,
  },
  {
    id: 'syllable-master',
    title: 'Hece Ustası',
    description: '3 kelimenin hece birleşimini tamamladın.',
    iconName: 'book',
    check: (p) => p.completedSyllableWords.length >= 3,
    progressText: (p) => `${Math.min(p.completedSyllableWords.length, 3)}/3 kelime`,
  },
  {
    id: 'english-star',
    title: 'İngilizce Yıldızı',
    description: '4 İngilizce kelime kartını keşfettin.',
    iconName: 'music',
    check: (p) => p.learnedEnglishWords.length >= 4,
    progressText: (p) => `${Math.min(p.learnedEnglishWords.length, 4)}/4 kelime`,
  },
  {
    id: 'little-artist',
    title: 'Küçük Ressam',
    description: 'Atölyede bir resim çizip galeriye kaydettin.',
    iconName: 'palette',
    check: (p) => p.drawings.length >= 1,
    progressText: (p) => `${Math.min(p.drawings.length, 1)}/1 resim`,
  },
  {
    id: 'story-listener',
    title: 'Masal Dostu',
    description: '2 masal veya adabı muaşeret hikayesi dinledin.',
    iconName: 'heart',
    check: (p) => p.storiesListened.length >= 2,
    progressText: (p) => `${Math.min(p.storiesListened.length, 2)}/2 hikaye`,
  },
  {
    id: 'pronunciation-hero',
    title: 'Telaffuz Kahramanı',
    description: 'Mikrofon ile telaffuz denemesi yaptın.',
    iconName: 'mic',
    check: (p) => p.pronunciationChecks >= 1,
    progressText: (p) => `${Math.min(p.pronunciationChecks, 1)}/1 deneme`,
  },
  {
    id: 'quiz-champ',
    title: 'Bilgi Şampiyonu',
    description: '3 mini testi başarıyla tamamladın.',
    iconName: 'award',
    check: (p) => p.completedQuizzes >= 3,
    progressText: (p) => `${Math.min(p.completedQuizzes, 3)}/3 test`,
  },
];
