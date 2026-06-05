import {
  NavigatedData, Page, Observable, ObservableArray,
  prompt, confirm
} from "@nativescript/core";
import { IRepository } from "../repositories/IRepository";
import { SQLiteRepository } from "../repositories/SQLiteRepository";
import { JsonRepository } from "../repositories/JsonRepository";
import { Item } from "../models/Item";
import { Logger } from "../services/Logger";

class CrudViewModel extends Observable {
  private sqliteRepo = new SQLiteRepository();
  private jsonRepo   = new JsonRepository();
  private _useSQLite = true;
  private _items     = new ObservableArray<Item>([]);
  private _formNombre      = "";
  private _formDescripcion = "";

  get useSQLite() { return this._useSQLite; }
  set useSQLite(v: boolean) {
    this._useSQLite = v;
    this.notifyPropertyChange("useSQLite", v);
    this.notifyPropertyChange("engineLabel", this.engineLabel);
  }

  get engineLabel()   { return this._useSQLite ? "SQLite" : "NoSQL JSON"; }
  get items()         { return this._items; }

  get itemCount() {
    return `${this._items.length} registro(s) en ${this.engineLabel}`;
  }

  get emptyVisible() {
    return this._items.length === 0 ? "visible" : "collapsed";
  }

  get listVisible() {
    return this._items.length > 0 ? "visible" : "collapsed";
  }

  get formNombre() { return this._formNombre; }
  set formNombre(v: string) {
    this._formNombre = v;
    this.notifyPropertyChange("formNombre", v);
  }

  get formDescripcion() { return this._formDescripcion; }
  set formDescripcion(v: string) {
    this._formDescripcion = v;
    this.notifyPropertyChange("formDescripcion", v);
  }

  private get repo(): IRepository {
    return this._useSQLite ? this.sqliteRepo : this.jsonRepo;
  }

  async loadItems() {
    const data = await this.repo.getAll();

    // Limpiar y recargar
    this._items.splice(0, this._items.length);
    for (const item of data) {
      this._items.push(item);
    }

    this.notifyPropertyChange("itemCount",    this.itemCount);
    this.notifyPropertyChange("emptyVisible", this.emptyVisible);
    this.notifyPropertyChange("listVisible",  this.listVisible);
    this.notifyPropertyChange("items",        this._items);

    Logger.info(`loadItems via ${this.repo.getName()}`, { count: data.length });
  }

  async insert() {
    if (!this._formNombre.trim()) return;
    await this.repo.insert({
      nombre:      this._formNombre.trim(),
      descripcion: this._formDescripcion.trim()
    });
    this.formNombre      = "";
    this.formDescripcion = "";
    await this.loadItems();
  }

  async deleteItem(item: Item) {
    const ok = await confirm({
      title: "Eliminar",
      message: `¿Eliminar "${item.nombre}"?`,
      okButtonText: "Sí",
      cancelButtonText: "No"
    });
    if (!ok) return;
    await this.repo.delete(item.id!);
    Logger.info("delete OK", { id: item.id });
    await this.loadItems();
  }

  async editItem(item: Item) {
    const r1 = await prompt({
      title: "Editar nombre",
      defaultText: item.nombre,
      okButtonText: "Siguiente",
      cancelButtonText: "Cancelar"
    });
    if (!r1.result) return;

    const r2 = await prompt({
      title: "Editar descripción",
      defaultText: item.descripcion,
      okButtonText: "Guardar",
      cancelButtonText: "Cancelar"
    });
    if (!r2.result) return;

    await this.repo.update({
      ...item,
      nombre:      r1.text,
      descripcion: r2.text
    });
    Logger.info("update OK", { id: item.id });
    await this.loadItems();
  }

  clear() {
    this.formNombre      = "";
    this.formDescripcion = "";
  }
}

let vm: CrudViewModel;

export async function onNavigatingTo(args: NavigatedData) {
  const page = args.object as Page;
  vm = new CrudViewModel();
  page.bindingContext = vm;
  await vm.loadItems();
}

export async function onSwitchChange(args: any) {
  vm.useSQLite = args.value;
  await vm.loadItems();
}

export async function onInsert() {
  await vm.insert();
}

export function onClear() {
  vm.clear();
}

export async function onDelete(args: any) {
  const item = args.object.bindingContext as Item;
  await vm.deleteItem(item);
}

export async function onEdit(args: any) {
  const item = args.object.bindingContext as Item;
  await vm.editItem(item);
}