import { Frame } from "@nativescript/core";

export function goToCrud() {
  Frame.topmost().navigate({ moduleName: "crud/crud-page", animated: true });
}