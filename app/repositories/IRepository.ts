import { Item } from "../models/Item";

export interface IRepository {
  getAll(): Promise<Item[]>;
  insert(item: Item): Promise<void>;
  update(item: Item): Promise<void>;
  delete(id: number): Promise<void>;
  getName(): string; // retorna "SQLite" o "NoSQL"
}