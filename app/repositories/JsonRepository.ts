import { IRepository } from "./IRepository";
import { Item } from "../models/Item";
import { Logger } from "../services/Logger";
import { knownFolders, File } from "@nativescript/core";

export class JsonRepository implements IRepository {
  private filePath: string;

  constructor() {
    const documents = knownFolders.documents();
    this.filePath = documents.path + "/items_nosql.json";
  }

  getName(): string { return "NoSQL"; }

  private readAll(): Item[] {
    try {
      if (!File.exists(this.filePath)) return [];
      const content = File.fromPath(this.filePath).readTextSync();
      return JSON.parse(content) as Item[];
    } catch (err: any) {
      Logger.error("JsonRepository.readAll failed", { err: err.message });
      return [];
    }
  }

  private writeAll(items: Item[]): void {
    File.fromPath(this.filePath).writeTextSync(JSON.stringify(items));
  }

  async getAll(): Promise<Item[]> {
    const items = this.readAll();
    Logger.debug("JsonRepository.getAll", { count: items.length });
    return items;
  }

  async insert(item: Item): Promise<void> {
    const items = this.readAll();
    const newId = items.length > 0
      ? Math.max(...items.map(i => i.id ?? 0)) + 1
      : 1;
    items.push({ ...item, id: newId });
    this.writeAll(items);
    Logger.info("JsonRepository.insert", { nombre: item.nombre });
  }

  async update(item: Item): Promise<void> {
    const items = this.readAll();
    const idx = items.findIndex(i => i.id === item.id);
    if (idx !== -1) {
      items[idx] = item;
      this.writeAll(items);
      Logger.info("JsonRepository.update", { id: item.id });
    }
  }

  async delete(id: number): Promise<void> {
    const items = this.readAll().filter(i => i.id !== id);
    this.writeAll(items);
    Logger.info("JsonRepository.delete", { id });
  }
}