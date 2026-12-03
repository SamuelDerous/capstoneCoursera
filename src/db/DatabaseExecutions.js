import * as SQLite from 'expo-sqlite';

const database = 'little_lemon';
const db = SQLite.openDatabaseSync(database);


  
  export const isMenuTableExisting = async () => {
  const result = await db.getFirstAsync(
    "SELECT name FROM sqlite_master WHERE type='table' AND name='menu'"
  );
  return Boolean(result);
};

  export const getMenuFromDatabase = async () => {
  return await db.getAllAsync('select * from menu');
  }

  export const filterDishes = async(searchString, selectedCategories) => {
    try {
      let rows = [];
      if (!selectedCategories || selectedCategories.length == 0) {
        rows = await db.getAllAsync(`select * from menu where LOWER(name) like '%${searchString.toLowerCase()}%'`);
      } else {
        const cats = selectedCategories.map(() => '?').join(', ');
        rows = await db.getAllAsync(`select * from menu where LOWER(name) like '%${searchString.toLowerCase()}%' and category in (${cats})`, selectedCategories);
      }
      return rows;
    } catch (e) {
      console.error("Er is een fout opgetreden: ", e);
      return [];
    }
  }

  export const filterMenuCategories = async (selectedCategories) => {
    try {
      if (selectedCategories.length === 0) {
        const rows = await db.getAllAsync("select * from menu");
        return rows;
    
      }
      const cats = selectedCategories.map(() => '?').join(', ');
      const rows = await db.getAllAsync(`select * from menu where category in (${cats})`, selectedCategories);
      return rows;
    } catch(e) {
      console.error("Fout bij filteren van SQL: ", e);
    }
  }


  export const saveMenuToDatabase = async (items) => {
  
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS menu (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      description TEXT,
      image TEXT,
      category TEXT
    );
  `);

  await db.runAsync('DELETE FROM menu');

  for (const item of items) {
    await db.runAsync(
      'INSERT INTO menu (name, price, description, image, category) VALUES (?, ?, ?, ?, ?)',
      [
        item.name,
        item.price,
        item.description ?? '',
        item.image ?? '',
        item.category ?? '',
      ]
    );
  }
};
