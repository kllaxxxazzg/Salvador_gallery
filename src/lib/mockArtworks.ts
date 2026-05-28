export type ArtworkItem = {
  id: string;
  title: string;
  price: number;
  image: string;
  category: string;
  available: boolean;
  artistName: string | null;
  artistId: string;
};

export const mockArtworks: ArtworkItem[] = [
  { id: "1", title: "Цвет корки", price: 12500, image: "/images/art-1.jpg", category: "живопись", available: true, artistName: "Анна Соколова", artistId: "1" },
  { id: "2", title: "Синяя медитация", price: 8900, image: "/images/art-2.jpg", category: "живопись", available: true, artistName: "Марк Лесной", artistId: "2" },
  { id: "3", title: "Часть вечера", price: 15000, image: "/images/art-3.jpg", category: "графика", available: true, artistName: "Елена Крас", artistId: "3" },
  { id: "4", title: "Медный закат", price: 21000, image: "/images/art-4.jpg", category: "живопись", available: true, artistName: "Иван Тёмный", artistId: "4" },
  { id: "5", title: "Тишина леса", price: 9800, image: "/images/art-5.jpg", category: "фотография", available: true, artistName: "Ольга Ветер", artistId: "5" },
  { id: "6", title: "Утренний туман", price: 17500, image: "/images/art-6.jpg", category: "живопись", available: true, artistName: "Антон Блик", artistId: "6" },
  { id: "7", title: "Абстракция №7", price: 6500, image: "/images/art-7.jpg", category: "цифровое", available: true, artistName: "Вера Смирнова", artistId: "7" },
  { id: "8", title: "Золотая осень", price: 31000, image: "/images/art-8.jpg", category: "живопись", available: true, artistName: "Дмитрий Рей", artistId: "8" },
  { id: "9", title: "Фигура в пространстве", price: 45000, image: "/images/arch-about.jpg", category: "скульптура", available: true, artistName: "Лена Гор", artistId: "9" },
  { id: "10", title: "Ночной город", price: 11200, image: "/images/art-10.jpg", category: "фотография", available: true, artistName: "Михаил Даль", artistId: "10" },
  { id: "11", title: "Красный квадрат", price: 7800, image: "/images/art-9.jpg", category: "живопись", available: true, artistName: "Анна Соколова", artistId: "1" },
  { id: "12", title: "Морской бриз", price: 19000, image: "/images/art-12.jpg", category: "графика", available: true, artistName: "Марк Лесной", artistId: "2" },
];
