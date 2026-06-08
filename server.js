const express = require("express");
const { Pool } = require("pg");
const path = require("path");

const app = express();

app.use(express.static(__dirname));

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "AsgardBase",
  password: "VLAD.vlad2005%",
  port: 5432,
});

// Автоматическая миграция при старте: гарантирует наличие колонок temp_min/temp_max
async function ensureTempColumns() {
  try {
    await pool.query(
      `ALTER TABLE popular_wear ADD COLUMN IF NOT EXISTS temp_min INTEGER DEFAULT 0`,
    );
    await pool.query(
      `ALTER TABLE popular_wear ADD COLUMN IF NOT EXISTS temp_max INTEGER DEFAULT 35`,
    );

    // Заполняем только там где значения ещё не установлены (= DEFAULT 0/35)
    await pool.query(
      `UPDATE popular_wear SET temp_min=18, temp_max=35 WHERE category='мужской топ' AND temp_min=0 AND temp_max=35`,
    );
    await pool.query(
      `UPDATE popular_wear SET temp_min=0,  temp_max=22 WHERE category='мужской низ' AND temp_min=0 AND temp_max=35`,
    );
    await pool.query(
      `UPDATE popular_wear SET temp_min=20, temp_max=35 WHERE category='женский топ' AND temp_min=0 AND temp_max=35`,
    );
    await pool.query(
      `UPDATE popular_wear SET temp_min=5,  temp_max=25 WHERE category='женский низ' AND temp_min=0 AND temp_max=35`,
    );

    console.log("✓ Температурные диапазоны в базе проверены и актуальны");
  } catch (err) {
    console.error("Ошибка миграции temp-колонок:", err.message);
  }
}

pool.connect((err, client, release) => {
  if (err) {
    return console.error("Ошибка подключения к базе данных", err.stack);
  }
  console.log("Успешно подключились к PostgreSQL!");
  release();
  ensureTempColumns(); // Запускаем миграцию сразу после подключения
});

// ===== ПОИСК ТОВАРОВ =====
app.get("/api/search", async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length === 0) return res.json([]);
    const result = await pool.query(
      `SELECT id, title, category, price, image_url
       FROM popular_wear
       WHERE title ILIKE $1 OR category ILIKE $1
       ORDER BY is_popular DESC, id ASC
       LIMIT 8`,
      [`%${q.trim()}%`]
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Error:", err.message);
    res.status(500).json({ error: "Ошибка поиска" });
  }
});

// Новый маршрут для получения популярных товаров из базы данных
app.get("/api/popular-wear", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM popular_wear WHERE is_popular = true",
    );
    res.json(result.rows); // Отправляем данные в формате JSON
  } catch (err) {
    console.error("Error:", err.message);
    res.status(500).json({ error: "Ошибка сервера при получении товаров" });
  }
});

// Новый маршрут для получения мужской одежды с фильтрацией, пагинацией и сортировкой по погоде
app.get("/api/mens-wear", async (req, res) => {
  try {
    const { size, category, price, page = 1, temp } = req.query;
    const limit = 12;
    const offset = (parseInt(page) - 1) * limit;

    let queryText = "SELECT * FROM popular_wear WHERE category LIKE 'мужской%'";
    let countQueryText =
      "SELECT COUNT(*) FROM popular_wear WHERE category LIKE 'мужской%'";
    const queryParams = [];
    let paramIndex = 1;

    if (category) {
      queryText += ` AND category = $${paramIndex}`;
      countQueryText += ` AND category = $${paramIndex}`;
      queryParams.push(category);
      paramIndex++;
    }

    if (size) {
      queryText += ` AND size = $${paramIndex}`;
      countQueryText += ` AND size = $${paramIndex}`;
      queryParams.push(size);
      paramIndex++;
    }

    if (price) {
      const [minPrice, maxPrice] = price.split("-");
      if (minPrice !== undefined && minPrice !== "") {
        queryText += ` AND price >= $${paramIndex}`;
        countQueryText += ` AND price >= $${paramIndex}`;
        queryParams.push(parseFloat(minPrice));
        paramIndex++;
      }
      if (maxPrice !== undefined && maxPrice !== "") {
        queryText += ` AND price <= $${paramIndex}`;
        countQueryText += ` AND price <= $${paramIndex}`;
        queryParams.push(parseFloat(maxPrice));
        paramIndex++;
      }
    }

    const countResult = await pool.query(countQueryText, queryParams);
    const totalCount = parseInt(countResult.rows[0].count);

    // Сортировка: если передана температура — совпадающие товары идут первыми
    if (temp !== undefined && temp !== "") {
      const currentTemp = Math.round(parseFloat(temp));
      queryText += ` ORDER BY CASE WHEN temp_min <= $${paramIndex} AND $${paramIndex + 1} <= temp_max THEN 0 ELSE 1 END ASC, id ASC`;
      queryParams.push(currentTemp, currentTemp);
      paramIndex += 2;
    } else {
      queryText += ` ORDER BY id ASC`;
    }

    queryText += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    queryParams.push(limit, offset);

    const result = await pool.query(queryText, queryParams);

    res.json({
      products: result.rows,
      totalCount,
      page: parseInt(page),
      limit,
      hasMore: offset + result.rows.length < totalCount,
    });
  } catch (err) {
    console.error("Error:", err.message);
    res.status(500).json({ error: "Ошибка сервера при получении товаров" });
  }
});

// Маршрут для получения женской одежды с фильтрацией, пагинацией и сортировкой по погоде
app.get("/api/womens-wear", async (req, res) => {
  try {
    const { size, category, price, page = 1, temp } = req.query;
    const limit = 12;
    const offset = (parseInt(page) - 1) * limit;

    let queryText = "SELECT * FROM popular_wear WHERE category LIKE 'женский%'";
    let countQueryText =
      "SELECT COUNT(*) FROM popular_wear WHERE category LIKE 'женский%'";
    const queryParams = [];
    let paramIndex = 1;

    if (category) {
      queryText += ` AND category = $${paramIndex}`;
      countQueryText += ` AND category = $${paramIndex}`;
      queryParams.push(category);
      paramIndex++;
    }

    if (size) {
      queryText += ` AND size = $${paramIndex}`;
      countQueryText += ` AND size = $${paramIndex}`;
      queryParams.push(size);
      paramIndex++;
    }

    if (price) {
      const [minPrice, maxPrice] = price.split("-");
      if (minPrice !== undefined && minPrice !== "") {
        queryText += ` AND price >= $${paramIndex}`;
        countQueryText += ` AND price >= $${paramIndex}`;
        queryParams.push(parseFloat(minPrice));
        paramIndex++;
      }
      if (maxPrice !== undefined && maxPrice !== "") {
        queryText += ` AND price <= $${paramIndex}`;
        countQueryText += ` AND price <= $${paramIndex}`;
        queryParams.push(parseFloat(maxPrice));
        paramIndex++;
      }
    }

    const countResult = await pool.query(countQueryText, queryParams);
    const totalCount = parseInt(countResult.rows[0].count);

    // Сортировка: если передана температура — совпадающие товары идут первыми
    if (temp !== undefined && temp !== "") {
      const currentTemp = Math.round(parseFloat(temp));
      queryText += ` ORDER BY CASE WHEN temp_min <= $${paramIndex} AND $${paramIndex + 1} <= temp_max THEN 0 ELSE 1 END ASC, id ASC`;
      queryParams.push(currentTemp, currentTemp);
      paramIndex += 2;
    } else {
      queryText += ` ORDER BY id ASC`;
    }

    queryText += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    queryParams.push(limit, offset);

    const result = await pool.query(queryText, queryParams);

    res.json({
      products: result.rows,
      totalCount,
      page: parseInt(page),
      limit,
      hasMore: offset + result.rows.length < totalCount,
    });
  } catch (err) {
    console.error("Error:", err.message);
    res.status(500).json({ error: "Ошибка сервера при получении товаров" });
  }
});

// Маршрут для получения одного товара по ID
app.get("/api/product/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      "SELECT * FROM popular_wear WHERE id = $1",
      [parseInt(id)],
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Товар не найден" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error:", err.message);
    res.status(500).json({ error: "Ошибка сервера при получении товара" });
  }
});

app.get("/", async (req, res) => {
  try {
    // Возвращаем главную страницу при заходе на корень сайта
    res.sendFile(path.join(__dirname, "index.html"));
  } catch (err) {
    console.error("Error:", err.message);
    res.status(500).send("Ошибка сервера");
  }
});

app.listen(3000, () => {
  console.log("Server started on port 3000");
});
