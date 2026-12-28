/** Entrada del inventario sources.json */
export interface Source {
  id: string;
  path: string;
  origin: string;
  allowedGroups: string[];
}

/** Copia en bruto (ya enmascarada) de una fuente, tal como se guarda en bronze/ */
export interface RawData {
  content: string;
  extension: string;
  updatedAt: string;
}
