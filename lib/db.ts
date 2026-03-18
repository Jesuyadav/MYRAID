import fs from 'fs';
import path from 'path';

interface DB {
  users: any[];
  tasks: any[];
}

const DB_PATH = path.join(process.cwd(), 'db.json');

export function getDB(): DB {
  if (!fs.existsSync(DB_PATH)) {
    const initialDB = { users: [], tasks: [] };
    fs.writeFileSync(DB_PATH, JSON.stringify(initialDB, null, 2));
    return initialDB;
  }
  const data = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(data);
}

export function saveDB(db: DB) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}
