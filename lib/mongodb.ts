import { getDB, saveDB } from './db';

class MockCollection {
  name: string;
  constructor(name: string) {
    this.name = name;
  }

  async find(query: any = {}) {
    const db = getDB();
    const data = db[this.name as keyof typeof db] || [];
    return data.filter((item: any) => {
      for (let key in query) {
        if (item[key] !== query[key]) return false;
      }
      return true;
    });
  }

  async findOne(query: any) {
    const results = await this.find(query);
    return results[0] || null;
  }

  async insertOne(doc: any) {
    const db = getDB();
    const data = db[this.name as keyof typeof db] || [];
    const newDoc = { id: Math.random().toString(36), ...doc, createdAt: new Date().toISOString() };
    data.push(newDoc);
    (db as any)[this.name] = data;
    saveDB(db);
    return { insertedId: newDoc.id };
  }

  async updateOne(query: any, update: any) {
    const db = getDB();
    const data = db[this.name as keyof typeof db] || [];
    const index = data.findIndex((item: any) => {
      for (let key in query) {
        if (item[key] !== query[key]) return false;
      }
      return true;
    });

    if (index !== -1) {
      data[index] = { ...data[index], ...update.$set };
      saveDB(db);
      return { modifiedCount: 1 };
    }
    return { modifiedCount: 0 };
  }

  async deleteOne(query: any) {
    const db = getDB();
    const data = db[this.name as keyof typeof db] || [];
    const index = data.findIndex((item: any) => {
      for (let key in query) {
        if (item[key] !== query[key]) return false;
      }
      return true;
    });

    if (index !== -1) {
      data.splice(index, 1);
      saveDB(db);
      return { deletedCount: 1 };
    }
    return { deletedCount: 0 };
  }
}

export const db = {
  collection: (name: string) => new MockCollection(name)
};

export async function connectToDatabase() {
  console.log("Connected to MongoDB (Simulated Local Storage)");
  return { db };
}
