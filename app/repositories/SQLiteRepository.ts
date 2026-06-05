import { IRepository } from "./IRepository";
import { Item } from "../models/Item";
import { Logger } from "../services/Logger";
import * as fs from "@nativescript/core/file-system";

declare const require: any;
const Sqlite = require("nativescript-sqlite");

export class SQLiteRepository implements IRepository {
  private dbName = "items.db";
  private db: any = null;

  getName(): string { return "SQLite"; }

  private async getDb(): Promise<any> {
    if (this.db) return this.db;
    this.db = await new Sqlite(this.dbName);
    await this.db.execSQL(
      `CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        descripcion TEXT
      )`
    );
    Logger.info("SQLiteRepository: base de datos lista");
    return this.db;
  }

  async getAll(): Promise<Item[]> {
    try {
      const db = await this.getDb();
      const rows = await db.all("SELECT * FROM items", []);
      Logger.debug("SQLiteRepository.getAll", { count: rows.length });
      return rows.map((r: any) => ({
        id: r[0],
        nombre: r[1],
        descripcion: r[2]
      }));
    } catch (err: any) {
      Logger.error("SQLiteRepository.getAll failed", { err: err.message });
      return [];
    }
  }

  async insert(item: Item): Promise<void> {
    try {
      const db = await this.getDb();
      await db.execSQL(
        "INSERT INTO items (nombre, descripcion) VALUES (?, ?)",
        [item.nombre, item.descripcion]
      );
      Logger.info("SQLiteRepository.insert", { nombre: item.nombre });
    } catch (err: any) {
      Logger.error("SQLiteRepository.insert failed", { err: err.message });
    }
  }

  async update(item: Item): Promise<void> {
    try {
      const db = await this.getDb();
      await db.execSQL(
        "UPDATE items SET nombre=?, descripcion=? WHERE id=?",
        [item.nombre, item.descripcion, item.id]
      );
      Logger.info("SQLiteRepository.update", { id: item.id });
    } catch (err: any) {
      Logger.error("SQLiteRepository.update failed", { err: err.message });
    }
  }

  async delete(id: number): Promise<void> {
    try {
      const db = await this.getDb();
      await db.execSQL("DELETE FROM items WHERE id=?", [id]);
      Logger.info("SQLiteRepository.delete", { id });
    } catch (err: any) {
      Logger.error("SQLiteRepository.delete failed", { err: err.message });
    }
  }
}