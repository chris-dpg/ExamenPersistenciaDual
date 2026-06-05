import { NavigatedData, Page, Observable, ObservableArray } from "@nativescript/core";
import { SQLiteRepository } from "../repositories/SQLiteRepository";
import { JsonRepository } from "../repositories/JsonRepository";
import { Logger } from "../services/Logger";

class TestsViewModel extends Observable {
  private _results = new ObservableArray<any>([]);
  get results() { return this._results; }

  async runAll() {
    this._results.splice(0);
    Logger.info("TestRunner: iniciando suite de pruebas");

    await this.test(
      "SQLite: insertar y recuperar item",
      async () => {
        const repo = new SQLiteRepository();
        await repo.insert({ nombre: "Test_SQL", descripcion: "prueba" });
        const items = await repo.getAll();
        const found = items.some(i => i.nombre === "Test_SQL");
        await repo.delete(items.find(i => i.nombre === "Test_SQL")!.id!);
        if (!found) throw new Error("Item no encontrado en SQLite");
      }
    );

    await this.test(
      "NoSQL: insertar y recuperar item",
      async () => {
        const repo = new JsonRepository();
        await repo.insert({ nombre: "Test_JSON", descripcion: "prueba" });
        const items = await repo.getAll();
        const found = items.find(i => i.nombre === "Test_JSON");
        if (!found) throw new Error("Item no encontrado en NoSQL");
        await repo.delete(found.id!);
      }
    );

    await this.test(
      "Conmutación: datos SQL no aparecen en NoSQL",
      async () => {
        const sql  = new SQLiteRepository();
        const json = new JsonRepository();
        await sql.insert({ nombre: "Solo_SQL", descripcion: "exclusivo" });
        const jsonItems = await json.getAll();
        const leak = jsonItems.some(i => i.nombre === "Solo_SQL");
        const sqlItems = await sql.getAll();
        await sql.delete(sqlItems.find(i => i.nombre === "Solo_SQL")!.id!);
        if (leak) throw new Error("Datos SQL aparecieron en NoSQL — fallo de aislamiento");
      }
    );

    Logger.info("TestRunner: suite completada");
  }

  private async test(name: string, fn: () => Promise<void>) {
    try {
      await fn();
      Logger.info(`PASS: ${name}`);
      this._results.push({ name, status: "✓ PASS", passed: true });
    } catch (err: any) {
      Logger.error(`FAIL: ${name}`, { err: err.message });
      this._results.push({ name, status: `✕ FAIL: ${err.message}`, passed: false });
    }
  }
}

let vm: TestsViewModel;

export function onNavigatingTo(args: NavigatedData) {
  const page = args.object as Page;
  vm = new TestsViewModel();
  page.bindingContext = vm;
}

export async function runTests() {
  await vm.runAll();
}