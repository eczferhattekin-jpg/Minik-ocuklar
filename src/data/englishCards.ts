export interface PictureEnglishCard {
  id: string;
  word: string;
  turkish: string;
  pronunciation: string;
  category:
    | 'Hayvanlar'
    | 'Meyve & Yiyecek'
    | 'Renkler & Şekiller'
    | 'Sayılar'
    | 'Doğa & Hava'
    | 'Ev & Oyuncaklar'
    | 'Aile & Selamlaşma';
  picture: string;
  bgTint: string;
  sentenceEn: string;
  sentenceTr: string;
  minAge: number;
  swatch?: string;
  countDots?: number;
}

export const ENGLISH_CATEGORY_ART: Record<string, string> = {
  Hayvanlar: '/src/assets/images/en_animals_storybook_1798280809221.jpg',
  'Meyve & Yiyecek': '/src/assets/images/en_fruits_storybook_1798280809358.jpg',
  'Renkler & Şekiller': '/src/assets/images/en_colors_shapes_storybook_1798280812881.jpg',
  Sayılar: '/src/assets/images/en_numbers_counting_storybook_1798280812689.jpg',
  'Doğa & Hava': '/src/assets/images/en_nature_storybook_1798280810408.jpg',
  'Ev & Oyuncaklar': '/src/assets/images/en_home_toys_storybook_1798280812085.jpg',
  'Aile & Selamlaşma': '/src/assets/images/hero_welcome_garden_1798279232588.jpg',
};

export const ENGLISH_PICTURE_CATEGORIES: ('Tümü' | PictureEnglishCard['category'])[] = [
  'Tümü',
  'Hayvanlar',
  'Meyve & Yiyecek',
  'Renkler & Şekiller',
  'Sayılar',
  'Doğa & Hava',
  'Ev & Oyuncaklar',
  'Aile & Selamlaşma',
];

export const ENGLISH_PICTURE_CARDS: PictureEnglishCard[] = [
  { id: 'cat', word: 'Cat', turkish: 'Kedi', pronunciation: 'ket', category: 'Hayvanlar', picture: '🐱', bgTint: '#FFF4E6', sentenceEn: 'The cat says meow.', sentenceTr: 'Kedi miyav der.', minAge: 4 },
  { id: 'dog', word: 'Dog', turkish: 'Köpek', pronunciation: 'dog', category: 'Hayvanlar', picture: '🐶', bgTint: '#FDF1E8', sentenceEn: 'The dog is happy.', sentenceTr: 'Köpek çok mutlu.', minAge: 4 },
  { id: 'bird', word: 'Bird', turkish: 'Kuş', pronunciation: 'börd', category: 'Hayvanlar', picture: '🐦', bgTint: '#EEF7FC', sentenceEn: 'A little bird sings.', sentenceTr: 'Küçük bir kuş şarkı söyler.', minAge: 4 },
  { id: 'fish', word: 'Fish', turkish: 'Balık', pronunciation: 'fiş', category: 'Hayvanlar', picture: '🐟', bgTint: '#EBF8FF', sentenceEn: 'The fish swims fast.', sentenceTr: 'Balık hızlı yüzer.', minAge: 4 },
  { id: 'rabbit', word: 'Rabbit', turkish: 'Tavşan', pronunciation: 'reb-it', category: 'Hayvanlar', picture: '🐰', bgTint: '#FDF0F2', sentenceEn: 'The rabbit loves carrots.', sentenceTr: 'Tavşan havucu sever.', minAge: 4 },
  { id: 'duck', word: 'Duck', turkish: 'Ördek', pronunciation: 'dak', category: 'Hayvanlar', picture: '🦆', bgTint: '#FEF9E7', sentenceEn: 'The duck swims in water.', sentenceTr: 'Ördek suda yüzer.', minAge: 4 },
  { id: 'butterfly', word: 'Butterfly', turkish: 'Kelebek', pronunciation: 'bat-ır-flay', category: 'Hayvanlar', picture: '🦋', bgTint: '#F3EEFC', sentenceEn: 'Look at the butterfly!', sentenceTr: 'Kelebeğe bak!', minAge: 4 },
  { id: 'bee', word: 'Bee', turkish: 'Arı', pronunciation: 'bii', category: 'Hayvanlar', picture: '🐝', bgTint: '#FEF6E4', sentenceEn: 'The bee makes honey.', sentenceTr: 'Arı tatlı bal yapar.', minAge: 4 },
  { id: 'lion', word: 'Lion', turkish: 'Aslan', pronunciation: 'lay-ın', category: 'Hayvanlar', picture: '🦁', bgTint: '#FFF3E0', sentenceEn: 'The lion is brave.', sentenceTr: 'Aslan cesurdur.', minAge: 5 },
  { id: 'bear', word: 'Bear', turkish: 'Ayı', pronunciation: 'ber', category: 'Hayvanlar', picture: '🐻', bgTint: '#F5EFE6', sentenceEn: 'The bear likes honey.', sentenceTr: 'Ayı balı sever.', minAge: 4 },
  { id: 'frog', word: 'Frog', turkish: 'Kurbağa', pronunciation: 'frog', category: 'Hayvanlar', picture: '🐸', bgTint: '#ECFDF3', sentenceEn: 'The green frog jumps.', sentenceTr: 'Yeşil kurbağa zıplar.', minAge: 5 },
  { id: 'elephant', word: 'Elephant', turkish: 'Fil', pronunciation: 'el-ı-fınt', category: 'Hayvanlar', picture: '🐘', bgTint: '#F1F5F9', sentenceEn: 'The elephant is big.', sentenceTr: 'Fil çok büyüktür.', minAge: 5 },

  { id: 'apple', word: 'Apple', turkish: 'Elma', pronunciation: 'ep-ıl', category: 'Meyve & Yiyecek', picture: '🍎', bgTint: '#FDF0F2', sentenceEn: 'I eat a sweet apple.', sentenceTr: 'Tatlı bir elma yiyorum.', minAge: 4 },
  { id: 'banana', word: 'Banana', turkish: 'Muz', pronunciation: 'ba-na-na', category: 'Meyve & Yiyecek', picture: '🍌', bgTint: '#FEF9E7', sentenceEn: 'This banana is yellow.', sentenceTr: 'Bu muz sarıdır.', minAge: 4 },
  { id: 'strawberry', word: 'Strawberry', turkish: 'Çilek', pronunciation: 'stro-be-ri', category: 'Meyve & Yiyecek', picture: '🍓', bgTint: '#FFF0F3', sentenceEn: 'Strawberry is yummy.', sentenceTr: 'Çilek çok lezzetlidir.', minAge: 4 },
  { id: 'grape', word: 'Grape', turkish: 'Üzüm', pronunciation: 'greyp', category: 'Meyve & Yiyecek', picture: '🍇', bgTint: '#F5F0FF', sentenceEn: 'Sweet purple grapes.', sentenceTr: 'Tatlı mor üzümler.', minAge: 4 },
  { id: 'orange_fruit', word: 'Orange', turkish: 'Portakal', pronunciation: 'or-ınc', category: 'Meyve & Yiyecek', picture: '🍊', bgTint: '#FFF4E6', sentenceEn: 'I drink orange juice.', sentenceTr: 'Portakal suyu içerim.', minAge: 4 },
  { id: 'watermelon', word: 'Watermelon', turkish: 'Karpuz', pronunciation: 'vo-tır-mel-ın', category: 'Meyve & Yiyecek', picture: '🍉', bgTint: '#ECFDF3', sentenceEn: 'Watermelon is cold and sweet.', sentenceTr: 'Karpuz serin ve tatlıdır.', minAge: 5 },
  { id: 'milk', word: 'Milk', turkish: 'Süt', pronunciation: 'milk', category: 'Meyve & Yiyecek', picture: '🥛', bgTint: '#F8FAFC', sentenceEn: 'I drink warm milk.', sentenceTr: 'Ilık süt içerim.', minAge: 4 },
  { id: 'bread', word: 'Bread', turkish: 'Ekmek', pronunciation: 'bred', category: 'Meyve & Yiyecek', picture: '🍞', bgTint: '#FEF6E4', sentenceEn: 'Fresh bread for breakfast.', sentenceTr: 'Kahvaltıda taze ekmek.', minAge: 4 },
  { id: 'egg', word: 'Egg', turkish: 'Yumurta', pronunciation: 'eg', category: 'Meyve & Yiyecek', picture: '🥚', bgTint: '#FFFBEB', sentenceEn: 'One egg in the morning.', sentenceTr: 'Sabah bir yumurta.', minAge: 4 },
  { id: 'honey', word: 'Honey', turkish: 'Bal', pronunciation: 'ha-ni', category: 'Meyve & Yiyecek', picture: '🍯', bgTint: '#FEF3C7', sentenceEn: 'Honey is sweet.', sentenceTr: 'Bal çok tatlıdır.', minAge: 5 },

  { id: 'red', word: 'Red', turkish: 'Kırmızı', pronunciation: 'red', category: 'Renkler & Şekiller', picture: '🎈', bgTint: '#FDF0F2', sentenceEn: 'This balloon is red.', sentenceTr: 'Bu balon kırmızıdır.', minAge: 4, swatch: '#DC2626' },
  { id: 'blue', word: 'Blue', turkish: 'Mavi', pronunciation: 'bluu', category: 'Renkler & Şekiller', picture: '🐳', bgTint: '#EEF7FC', sentenceEn: 'The sky is blue.', sentenceTr: 'Gökyüzü mavidir.', minAge: 4, swatch: '#0284C7' },
  { id: 'yellow', word: 'Yellow', turkish: 'Sarı', pronunciation: 'yel-ou', category: 'Renkler & Şekiller', picture: '🌻', bgTint: '#FEFCE8', sentenceEn: 'The sun is yellow.', sentenceTr: 'Güneş sarıdır.', minAge: 4, swatch: '#EAB308' },
  { id: 'green', word: 'Green', turkish: 'Yeşil', pronunciation: 'griin', category: 'Renkler & Şekiller', picture: '🍀', bgTint: '#ECFDF3', sentenceEn: 'The leaf is green.', sentenceTr: 'Yaprak yeşildir.', minAge: 4, swatch: '#16A34A' },
  { id: 'pink', word: 'Pink', turkish: 'Pembe', pronunciation: 'pink', category: 'Renkler & Şekiller', picture: '🌸', bgTint: '#FDF2F8', sentenceEn: 'Mihra likes pink flowers.', sentenceTr: 'Mihra pembe çiçekleri sever.', minAge: 4, swatch: '#EC4899' },
  { id: 'purple', word: 'Purple', turkish: 'Mor', pronunciation: 'pör-pıl', category: 'Renkler & Şekiller', picture: '🪻', bgTint: '#F5F3FF', sentenceEn: 'A pretty purple flower.', sentenceTr: 'Güzel mor bir çiçek.', minAge: 5, swatch: '#9333EA' },
  { id: 'orange_color', word: 'Orange', turkish: 'Turuncu', pronunciation: 'or-ınc', category: 'Renkler & Şekiller', picture: '🥕', bgTint: '#FFF7ED', sentenceEn: 'The carrot is orange.', sentenceTr: 'Havuç turuncudur.', minAge: 5, swatch: '#F97316' },
  { id: 'circle', word: 'Circle', turkish: 'Daire', pronunciation: 'sör-kıl', category: 'Renkler & Şekiller', picture: '⭕', bgTint: '#EEF7FC', sentenceEn: 'A round circle.', sentenceTr: 'Yuvarlak bir daire.', minAge: 4 },
  { id: 'star_shape', word: 'Star', turkish: 'Yıldız', pronunciation: 'star', category: 'Renkler & Şekiller', picture: '⭐', bgTint: '#FEF6E4', sentenceEn: 'A bright yellow star.', sentenceTr: 'Parlak sarı bir yıldız.', minAge: 4 },
  { id: 'heart_shape', word: 'Heart', turkish: 'Kalp', pronunciation: 'hart', category: 'Renkler & Şekiller', picture: '❤️', bgTint: '#FDF0F2', sentenceEn: 'I draw a big heart.', sentenceTr: 'Büyük bir kalp çiziyorum.', minAge: 4 },

  { id: 'one', word: 'One', turkish: 'Bir (1)', pronunciation: 'van', category: 'Sayılar', picture: '1️⃣', bgTint: '#FEF6E4', sentenceEn: 'One smiling sun.', sentenceTr: 'Bir gülümseyen güneş.', minAge: 4, countDots: 1 },
  { id: 'two', word: 'Two', turkish: 'İki (2)', pronunciation: 'tuu', category: 'Sayılar', picture: '2️⃣', bgTint: '#FDF0F2', sentenceEn: 'Two happy sisters.', sentenceTr: 'İki mutlu kız kardeş.', minAge: 4, countDots: 2 },
  { id: 'three', word: 'Three', turkish: 'Üç (3)', pronunciation: 'trii', category: 'Sayılar', picture: '3️⃣', bgTint: '#EDF7F5', sentenceEn: 'Three yellow ducks.', sentenceTr: 'Üç sarı ördek.', minAge: 4, countDots: 3 },
  { id: 'four', word: 'Four', turkish: 'Dört (4)', pronunciation: 'for', category: 'Sayılar', picture: '4️⃣', bgTint: '#EEF7FC', sentenceEn: 'Four little flowers.', sentenceTr: 'Dört küçük çiçek.', minAge: 4, countDots: 4 },
  { id: 'five', word: 'Five', turkish: 'Beş (5)', pronunciation: 'fayv', category: 'Sayılar', picture: '5️⃣', bgTint: '#F5F3FF', sentenceEn: 'Five bright stars.', sentenceTr: 'Beş parlak yıldız.', minAge: 4, countDots: 5 },
  { id: 'six', word: 'Six', turkish: 'Altı (6)', pronunciation: 'siks', category: 'Sayılar', picture: '6️⃣', bgTint: '#FFF7ED', sentenceEn: 'Six red cherries.', sentenceTr: 'Altı kırmızı kiraz.', minAge: 5, countDots: 6 },
  { id: 'seven', word: 'Seven', turkish: 'Yedi (7)', pronunciation: 'sev-ın', category: 'Sayılar', picture: '7️⃣', bgTint: '#ECFDF3', sentenceEn: 'Seven rainbow colors.', sentenceTr: 'Gökkuşağında yedi renk.', minAge: 5, countDots: 7 },
  { id: 'eight', word: 'Eight', turkish: 'Sekiz (8)', pronunciation: 'eyt', category: 'Sayılar', picture: '8️⃣', bgTint: '#EEF7FC', sentenceEn: 'Eight tiny ladybugs.', sentenceTr: 'Sekiz minik uğur böceği.', minAge: 5, countDots: 8 },
  { id: 'nine', word: 'Nine', turkish: 'Dokuz (9)', pronunciation: 'nayn', category: 'Sayılar', picture: '9️⃣', bgTint: '#FDF2F8', sentenceEn: 'Nine fluffy clouds.', sentenceTr: 'Dokuz yumuşak bulut.', minAge: 5, countDots: 9 },
  { id: 'ten', word: 'Ten', turkish: 'On (10)', pronunciation: 'ten', category: 'Sayılar', picture: '🔟', bgTint: '#FEF6E4', sentenceEn: 'Ten little fingers!', sentenceTr: 'On minik parmak!', minAge: 5, countDots: 10 },

  { id: 'sun', word: 'Sun', turkish: 'Güneş', pronunciation: 'san', category: 'Doğa & Hava', picture: '☀️', bgTint: '#FEF9E7', sentenceEn: 'The warm sun shines.', sentenceTr: 'Sıcak güneş parlıyor.', minAge: 4 },
  { id: 'moon', word: 'Moon', turkish: 'Ay', pronunciation: 'muun', category: 'Doğa & Hava', picture: '🌙', bgTint: '#EEF2FF', sentenceEn: 'Good night, silver moon.', sentenceTr: 'İyi geceler gümüş ay.', minAge: 4 },
  { id: 'cloud', word: 'Cloud', turkish: 'Bulut', pronunciation: 'klaud', category: 'Doğa & Hava', picture: '☁️', bgTint: '#F1F5F9', sentenceEn: 'A white fluffy cloud.', sentenceTr: 'Beyaz yumuşak bir bulut.', minAge: 4 },
  { id: 'rainbow', word: 'Rainbow', turkish: 'Gökkuşağı', pronunciation: 'reyn-bou', category: 'Doğa & Hava', picture: '🌈', bgTint: '#FDF2F8', sentenceEn: 'Look at the rainbow!', sentenceTr: 'Gökkuşağına bak!', minAge: 4 },
  { id: 'flower', word: 'Flower', turkish: 'Çiçek', pronunciation: 'fla-uır', category: 'Doğa & Hava', picture: '🌷', bgTint: '#FDF0F2', sentenceEn: 'I water the flower.', sentenceTr: 'Çiçeği suluyorum.', minAge: 4 },
  { id: 'tree', word: 'Tree', turkish: 'Ağaç', pronunciation: 'trii', category: 'Doğa & Hava', picture: '🌳', bgTint: '#ECFDF3', sentenceEn: 'Birds sit on the tree.', sentenceTr: 'Kuşlar ağaçta oturuyor.', minAge: 4 },
  { id: 'rain', word: 'Rain', turkish: 'Yağmur', pronunciation: 'reyn', category: 'Doğa & Hava', picture: '🌧️', bgTint: '#EEF7FC', sentenceEn: 'Gentle rain falls down.', sentenceTr: 'Yumuşak yağmur yağıyor.', minAge: 5 },
  { id: 'snow', word: 'Snow', turkish: 'Kar', pronunciation: 'snou', category: 'Doğa & Hava', picture: '❄️', bgTint: '#F0F9FF', sentenceEn: 'White snow is cold.', sentenceTr: 'Beyaz kar soğuktur.', minAge: 5 },

  { id: 'book', word: 'Book', turkish: 'Kitap', pronunciation: 'buk', category: 'Ev & Oyuncaklar', picture: '📚', bgTint: '#EEF7FC', sentenceEn: 'I read a picture book.', sentenceTr: 'Resimli kitap okuyorum.', minAge: 4 },
  { id: 'ball', word: 'Ball', turkish: 'Top', pronunciation: 'bol', category: 'Ev & Oyuncaklar', picture: '⚽', bgTint: '#ECFDF3', sentenceEn: 'Roll the ball to me!', sentenceTr: 'Topu bana yuvarla!', minAge: 4 },
  { id: 'car', word: 'Car', turkish: 'Araba', pronunciation: 'kar', category: 'Ev & Oyuncaklar', picture: '🚗', bgTint: '#FDF0F2', sentenceEn: 'My little red car.', sentenceTr: 'Küçük kırmızı arabam.', minAge: 4 },
  { id: 'train', word: 'Train', turkish: 'Tren', pronunciation: 'treyn', category: 'Ev & Oyuncaklar', picture: '🚂', bgTint: '#FEF6E4', sentenceEn: 'The train says choo-choo!', sentenceTr: 'Tren çuf çuf der!', minAge: 4 },
  { id: 'teddy', word: 'Teddy bear', turkish: 'Peluş ayı', pronunciation: 'te-di ber', category: 'Ev & Oyuncaklar', picture: '🧸', bgTint: '#F5EFE6', sentenceEn: 'I hug my teddy bear.', sentenceTr: 'Peluş ayıma sarılırım.', minAge: 4 },
  { id: 'chair', word: 'Chair', turkish: 'Sandalye', pronunciation: 'çer', category: 'Ev & Oyuncaklar', picture: '🪑', bgTint: '#FAF5EE', sentenceEn: 'Sit on the chair.', sentenceTr: 'Sandalyeye otur.', minAge: 5 },
  { id: 'bed', word: 'Bed', turkish: 'Yatak', pronunciation: 'bed', category: 'Ev & Oyuncaklar', picture: '🛏️', bgTint: '#F5F3FF', sentenceEn: 'Time to go to bed.', sentenceTr: 'Yatmaya gitme vakti.', minAge: 4 },
  { id: 'cup', word: 'Cup', turkish: 'Bardak', pronunciation: 'kap', category: 'Ev & Oyuncaklar', picture: '🥤', bgTint: '#EDF7F5', sentenceEn: 'A cup of water.', sentenceTr: 'Bir bardak su.', minAge: 4 },

  { id: 'hello', word: 'Hello', turkish: 'Merhaba', pronunciation: 'he-lou', category: 'Aile & Selamlaşma', picture: '👋', bgTint: '#FEF6E4', sentenceEn: 'Hello, my dear friend!', sentenceTr: 'Merhaba sevgili arkadaşım!', minAge: 4 },
  { id: 'thankyou', word: 'Thank you', turkish: 'Teşekkür ederim', pronunciation: 'tenk yuu', category: 'Aile & Selamlaşma', picture: '🙏', bgTint: '#EDF7F5', sentenceEn: 'Thank you very much.', sentenceTr: 'Çok teşekkür ederim.', minAge: 4 },
  { id: 'please', word: 'Please', turkish: 'Lütfen', pronunciation: 'pliiz', category: 'Aile & Selamlaşma', picture: '💛', bgTint: '#FEF9E7', sentenceEn: 'Water, please.', sentenceTr: 'Su lütfen.', minAge: 4 },
  { id: 'goodmorning', word: 'Good morning', turkish: 'Günaydın', pronunciation: 'gud mor-ning', category: 'Aile & Selamlaşma', picture: '🌅', bgTint: '#FFF4E6', sentenceEn: 'Good morning, Meryem Hira!', sentenceTr: 'Günaydın Meryem Hira!', minAge: 4 },
  { id: 'goodnight', word: 'Good night', turkish: 'İyi geceler', pronunciation: 'gud nayt', category: 'Aile & Selamlaşma', picture: '🌠', bgTint: '#EEF2FF', sentenceEn: 'Good night, sweet dreams.', sentenceTr: 'İyi geceler, tatlı rüyalar.', minAge: 4 },
  { id: 'mom', word: 'Mom', turkish: 'Anne', pronunciation: 'mam', category: 'Aile & Selamlaşma', picture: '👩', bgTint: '#FDF0F2', sentenceEn: 'I love you, Mom!', sentenceTr: 'Seni seviyorum anne!', minAge: 4 },
  { id: 'dad', word: 'Dad', turkish: 'Baba', pronunciation: 'ded', category: 'Aile & Selamlaşma', picture: '👨', bgTint: '#EEF7FC', sentenceEn: 'I love you, Dad!', sentenceTr: 'Seni seviyorum baba!', minAge: 4 },
  { id: 'sister', word: 'Sister', turkish: 'Kız kardeş', pronunciation: 'sis-tır', category: 'Aile & Selamlaşma', picture: '👧', bgTint: '#FDF2F8', sentenceEn: 'Mihra and Meryem Hira are sisters.', sentenceTr: 'Mihra ve Meryem Hira kız kardeştir.', minAge: 4 },
];
