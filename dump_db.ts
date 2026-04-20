import Database from 'better-sqlite3';
import fs from 'fs';

const db = new Database('banyuasin.db');
const villages = db.prepare('SELECT * FROM villages').all();

console.log(`Found ${villages.length} villages in banyuasin.db`);
fs.writeFileSync('villages_dump.json', JSON.stringify(villages, null, 2));
db.close();
