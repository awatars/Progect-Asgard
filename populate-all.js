const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "AsgardBase",
  password: "VLAD.vlad2005%",
  port: 5432,
});

const allProducts = [
  // === Мужской топ ===
  {
    title: "Мужская рубашка Old Money Style",
    category: "мужской топ",
    main: "1 (1).webp",
    hover: "3.webp",
    price: 3200,
  },
  {
    title: "Мужская рубашка Old Money Style",
    category: "мужской топ",
    main: "1.webp",
    hover: "2.webp",
    price: 2800,
  },
  {
    title: "Мужская рубашка Old Money Style",
    category: "мужской топ",
    main: "1 (2).webp",
    hover: "3 (1).webp",
    price: 3100,
  },
  {
    title: "Мужская рубашка Old Money Style",
    category: "мужской топ",
    main: "1 (3).webp",
    hover: "3 (2).webp",
    price: 2900,
  },
  {
    title: "Мужская рубашка Old Money Style",
    category: "мужской топ",
    main: "1 (4).webp",
    hover: "1 (5).webp",
    price: 3400,
  },
  {
    title: "Мужская рубашка Old Money Style",
    category: "мужской топ",
    main: "11.webp",
    hover: "10.webp",
    price: 2600,
  },
  {
    title: "Мужская рубашка Old Money Style",
    category: "мужской топ",
    main: "23.webp",
    hover: "10 (1).webp",
    price: 3000,
  },
  {
    title: "Мужская рубашка Old Money Style",
    category: "мужской топ",
    main: "1 (6).webp",
    hover: "2 (1).webp",
    price: 2750,
  },
  {
    title: "Мужская рубашка Old Money Style",
    category: "мужской топ",
    main: "1 (7).webp",
    hover: "3 (3).webp",
    price: 3300,
  },
  {
    title: "Мужская рубашка Old Money Style",
    category: "мужской топ",
    main: "1 (8).webp",
    hover: "2 (2).webp",
    price: 3500,
  },
  {
    title: "Мужская рубашка Old Money Style",
    category: "мужской топ",
    main: "1 (9).webp",
    hover: "7.webp",
    price: 2900,
  },
  {
    title: "Мужская рубашка Old Money Style",
    category: "мужской топ",
    main: "4.webp",
    hover: "10 (2).webp",
    price: 3100,
  },
  {
    title: "Мужская рубашка Old Money Style",
    category: "мужской топ",
    main: "5.webp",
    hover: "10 (3).webp",
    price: 4200,
  },
  {
    title: "Мужская рубашка Old Money Style",
    category: "мужской топ",
    main: "1 (10).webp",
    hover: "2 (3).webp",
    price: 2800,
  },
  {
    title: "Мужская рубашка Old Money Style",
    category: "мужской топ",
    main: "9.webp",
    hover: "7 (1).webp",
    price: 2650,
  },
  {
    title: "Мужская рубашка Old Money Style",
    category: "мужской топ",
    main: "1 (11).webp",
    hover: "2 (4).webp",
    price: 3000,
  },

  // === Мужской низ ===
  {
    title: "Мужские брюки Old Money Style",
    category: "мужской низ",
    main: "1 (12).webp",
    hover: "2.webp",
    price: 4500,
  },
  {
    title: "Мужские брюки Old Money Style",
    category: "мужской низ",
    main: "1.webp",
    hover: "2 (1).webp",
    price: 3800,
  },
  {
    title: "Мужские брюки Old Money Style",
    category: "мужской низ",
    main: "3.webp",
    hover: "5.webp",
    price: 4100,
  },
  {
    title: "Мужские брюки Old Money Style",
    category: "мужской низ",
    main: "4.webp",
    hover: "5 (1).webp",
    price: 3600,
  },
  {
    title: "Мужские брюки Old Money Style",
    category: "мужской низ",
    main: "1 (1).webp",
    hover: "2 (2).webp",
    price: 4300,
  },
  {
    title: "Мужские брюки Old Money Style",
    category: "мужской низ",
    main: "1 (2).webp",
    hover: "2 (3).webp",
    price: 3900,
  },
  {
    title: "Мужские брюки Old Money Style",
    category: "мужской низ",
    main: "1 (3).webp",
    hover: "4 (1).webp",
    price: 4200,
  },
  {
    title: "Мужские брюки Old Money Style",
    category: "мужской низ",
    main: "1 (4).webp",
    hover: "7.webp",
    price: 3700,
  },
  {
    title: "Мужские брюки Old Money Style",
    category: "мужской низ",
    main: "3 (1).webp",
    hover: "12.webp",
    price: 4800,
  },
  {
    title: "Мужские брюки Old Money Style",
    category: "мужской низ",
    main: "1 (5).webp",
    hover: "2 (4).webp",
    price: 4000,
  },
  {
    title: "Мужские брюки Old Money Style",
    category: "мужской низ",
    main: "1 (6).webp",
    hover: "4 (2).webp",
    price: 3500,
  },
  {
    title: "Мужские брюки Old Money Style",
    category: "мужской низ",
    main: "2 (5).webp",
    hover: "5 (2).webp",
    price: 4100,
  },

  // === Женский топ ===
  {
    title: "Женский топ Old Money Style",
    category: "женский топ",
    main: "1 (7).webp",
    hover: "5 (3).webp",
    price: 2800,
  },
  {
    title: "Женский топ Old Money Style",
    category: "женский топ",
    main: "1 (8).webp",
    hover: "2.webp",
    price: 3200,
  },
  {
    title: "Женский топ Old Money Style",
    category: "женский топ",
    main: "8.webp",
    hover: "6.webp",
    price: 2500,
  },
  {
    title: "Женский топ Old Money Style",
    category: "женский топ",
    main: "1.webp",
    hover: "2 (1).webp",
    price: 3000,
  },
  {
    title: "Женский топ Old Money Style",
    category: "женский топ",
    main: "1 (1).webp",
    hover: "3.webp",
    price: 2700,
  },
  {
    title: "Женский топ Old Money Style",
    category: "женский топ",
    main: "2 (2).webp",
    hover: "1 (2).webp",
    price: 3100,
  },
  {
    title: "Женский топ Old Money Style",
    category: "женский топ",
    main: "1 (3).webp",
    hover: "2 (3).webp",
    price: 2900,
  },
  {
    title: "Женский топ Old Money Style",
    category: "женский топ",
    main: "1 (4).webp",
    hover: "4.webp",
    price: 3300,
  },

  // === Женский низ ===
  {
    title: "Женские брюки Old Money Style",
    category: "женский низ",
    main: "1 (5).webp",
    hover: "2.webp",
    price: 3800,
  },
  {
    title: "Женские брюки Old Money Style",
    category: "женский низ",
    main: "3.webp",
    hover: "5.webp",
    price: 4200,
  },
  {
    title: "Женские брюки Old Money Style",
    category: "женский низ",
    main: "2 (1).webp",
    hover: "3 (1).webp",
    price: 3600,
  },
  {
    title: "Женские брюки Old Money Style",
    category: "женский низ",
    main: "4.webp",
    hover: "1.webp",
    price: 4000,
  },
];

// 4 товара для блока "Популярные" на главной — по одному из каждой категории
const popularProducts = [
  {
    title: "Мужская рубашка Old Money Style",
    category: "мужской топ",
    main: "1.webp",
    hover: "2.webp",
    price: 2800,
    popular: true,
  },
  {
    title: "Мужские брюки Old Money Style",
    category: "мужской низ",
    main: "3.webp",
    hover: "5.webp",
    price: 4100,
    popular: true,
  },
  {
    title: "Женский топ Old Money Style",
    category: "женский топ",
    main: "1.webp",
    hover: "2 (1).webp",
    price: 3000,
    popular: true,
  },
  {
    title: "Женские брюки Old Money Style",
    category: "женский низ",
    main: "4.webp",
    hover: "1.webp",
    price: 4000,
    popular: true,
  },
];

async function populateAll() {
  try {
    console.log("Пересоздаем таблицу popular_wear...");
    await pool.query("DROP TABLE IF EXISTS popular_wear");
    await pool.query(`
      CREATE TABLE popular_wear (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        category VARCHAR(255),
        description TEXT,
        price DECIMAL(10, 2),
        image_url VARCHAR(255),
        hover_image_url VARCHAR(255),
        brand VARCHAR(255),
        rating DECIMAL(3, 1),
        is_popular BOOLEAN DEFAULT FALSE,
        size VARCHAR(10),
        temp_min INTEGER DEFAULT 0,
        temp_max INTEGER DEFAULT 35
      );
    `);

    const brand = "Asgard Clothiers";
    const description =
      "Стильная вещь в духе Old Money. Премиальное качество от Asgard.";
    const sizes = ["S", "M", "L", "XL"];

    // Температурные диапазоны по категориям
    const tempRanges = {
      "мужской топ": { min: 18, max: 35 },
      "мужской низ": { min: 0, max: 22 },
      "женский топ": { min: 20, max: 35 },
      "женский низ": { min: 5, max: 25 },
    };

    // Вставляем все товары
    const allToInsert = [
      ...popularProducts.map((p) => ({ ...p, popular: true })),
      ...allProducts.map((p) => ({ ...p, popular: false })),
    ];

    let count = 0;
    for (const p of allToInsert) {
      const imageUrl = `./img/Asgard/${p.category}/${p.main}`;
      const hoverUrl = `./img/Asgard/${p.category}/${p.hover}`;
      const rating = (Math.random() * (5.0 - 4.5) + 4.5).toFixed(1);
      const size = sizes[Math.floor(Math.random() * sizes.length)];
      const { min: tempMin, max: tempMax } = tempRanges[p.category] || {
        min: 0,
        max: 35,
      };
      await pool.query(
        `INSERT INTO popular_wear (title, category, description, price, image_url, hover_image_url, brand, rating, is_popular, size, temp_min, temp_max)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
        [
          p.title,
          p.category,
          description,
          p.price,
          imageUrl,
          hoverUrl,
          brand,
          rating,
          p.popular || false,
          size,
          tempMin,
          tempMax,
        ],
      );
      count++;
    }

    console.log(
      `Готово! Добавлено ${count} товаров (4 популярных + ${count - 4} остальных).`,
    );
  } catch (err) {
    console.error("Ошибка:", err);
  } finally {
    pool.end();
  }
}

populateAll();
