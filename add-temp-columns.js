/**
 * add-temp-columns.js
 * Миграция базы данных: добавляет столбцы temp_min и temp_max в таблицу popular_wear
 * и заполняет их оптимальными диапазонами температур по категориям.
 *
 * Запустить один раз командой: node add-temp-columns.js
 */

const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "AsgardBase",
  password: "VLAD.vlad2005%",
  port: 5432,
});

// Оптимальные температурные диапазоны (°C) для каждой категории
const CATEGORY_TEMPS = {
  "мужской топ":  { min: 18, max: 35 }, // Лёгкие рубашки — тепло
  "мужской низ":  { min: 0,  max: 22 }, // Брюки — прохладно и умеренно
  "женский топ":  { min: 20, max: 35 }, // Женские топы — жаркая погода
  "женский низ":  { min: 5,  max: 25 }, // Женские брюки — весна/осень
};

async function migrate() {
  try {
    console.log("🔄 Начинаем миграцию...\n");
    await pool.query(`
      ALTER TABLE popular_wear
        ADD COLUMN IF NOT EXISTS temp_min INTEGER DEFAULT 0,
        ADD COLUMN IF NOT EXISTS temp_max INTEGER DEFAULT 35;
    `);
    console.log("✓ Столбцы temp_min и temp_max добавлены в таблицу popular_wear\n");

    //Заполняем значения по категориям
    for (const [category, { min, max }] of Object.entries(CATEGORY_TEMPS)) {
      const result = await pool.query(
        `UPDATE popular_wear SET temp_min = $1, temp_max = $2 WHERE category = $3`,
        [min, max, category]
      );
      console.log(
        `✓ «${category}»: обновлено ${result.rowCount} товаров → диапазон ${min}°C … ${max}°C`
      );
    }

    //Проверка результата
    const check = await pool.query(`
      SELECT category, temp_min, temp_max, COUNT(*) as count
      FROM popular_wear
      GROUP BY category, temp_min, temp_max
      ORDER BY category
    `);
    console.log("\n📊 Итоговые данные по категориям:");
    console.table(check.rows);

    console.log("\n✅ Миграция успешно завершена!");

  } catch (err) {
    console.error("❌ Ошибка миграции:", err.message);
  } finally {
    pool.end();
  }
}

migrate();
