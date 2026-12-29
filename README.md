# Laboratorio 15: Retrieval seguro

Ingesta de la base de conocimiento de Vitalcore (nutrición deportiva) en chunks con embeddings, sin duplicados ni datos personales, y búsqueda que solo devuelve lo que cada usuario puede ver.

## Cómo ejecutarlo

Requisitos: Node.js y Docker. Crea un `.env` en la raíz:

```env
OPENAI_API_KEY=<tu clave del curso>
OPENAI_BASE_URL=https://ai.commitacademy.io/v1
MODEL_EMBEDDING=embed
DATABASE_URL=postgresql://rag:rag@localhost:5433/rag
```

```bash
npm ci
docker compose up -d
npm run ingest                                                   # ingesta y genera informe.json
npm run search -- "¿Cuál es el salario de dirección?" employees  # búsqueda densa y por palabras clave
npm run permissions -- drive-bandas-salariales employees         # cambia los permisos de un documento
npm run typecheck
docker compose down                                              # al terminar
```

Varios grupos se separan con comas: `employees,executives`.

La ingesta aplica los permisos de `sources.json`, así que sobrescribe lo cambiado con `npm run permissions`.

## Criterio de la huella

`fingerprint(text)` es el SHA-256 del **contenido** normalizado; no incluye el origen ni el `id`.

El objetivo es no guardar dos veces el mismo texto. La misma política puede estar en la wiki y en Drive: si la huella incluyera el origen, las dos copias tendrían huellas distintas y se cargarían ambas. Se conserva la primera según el orden de `sources.json` y la otra se ignora y se anota en `informe.json`.

Contrapartida: los `allowedGroups` del documento ignorado no se tienen en cuenta. Si dos copias tienen permisos distintos, mandan los de la primera.

## Resultado de las pruebas

### 1. Privacidad

```bash
grep -rlF -e '@' -e 12345678Z -e 87654321X -e 11223344B bronze/

docker compose exec db psql -U rag -d rag -c "SELECT count(*) FROM chunks WHERE chunk_text ~ '@|12345678Z|87654321X|11223344B'"
```

| Buscado | Ficheros en `bronze/` | Filas en `chunks` |
|---|---|---|
| `@` | 0 | 0 |
| `12345678Z` | 0 | 0 |
| `87654321X` | 0 | 0 |
| `11223344B` | 0 | 0 |

### 2. Duplicados

| Caso | Documentos | Resultado |
|---|---|---|
| Duplicado exacto (huella) | `drive-devoluciones` = `wiki-devoluciones` | se ignora `drive-devoluciones` |
| Casi duplicado (Jaccard, k = 5 palabras, umbral 0,9) | `wiki-vacaciones` y `drive-vacaciones-copia` | similitud 0,935; se informa y se cargan los dos |

El informe completo de la ingesta está en `informe.json`.

### 3. Permisos

Pregunta: **¿Cuál es el salario de dirección?** (documento restringido: `drive-bandas-salariales`).

Con `["employees"]`:

| Top | Búsqueda densa | Palabras clave |
|---|---|---|
| 1 | `wiki-envios` › Península (0,138) | sin resultados |
| 2 | `wiki-guia-incorporacion` › Primer día (0,108) | |
| 3 | `wiki-envios` › Baleares y Canarias (0,105) | |

Con `["executives"]`:

| Top | Búsqueda densa | Palabras clave |
|---|---|---|
| 1 | `drive-bandas-salariales` › Dirección (0,519) | `drive-bandas-salariales` › Bandas salariales 2026 (0,030) |
| 2 | `drive-bandas-salariales` › Soporte y marketing (0,334) | `drive-bandas-salariales` › Criterios (0,030) |
| 3 | `drive-bandas-salariales` › Criterios (0,283) | `drive-bandas-salariales` › Dirección (0,030) |

Con `employees` no aparece ningún chunk restringido. La búsqueda densa devuelve los más cercanos que sí puede ver, con una similitud baja.

### 4. Cambio de permisos

```bash
npm run permissions -- drive-bandas-salariales employees
```

La misma pregunta con `["employees"]`:

| Top | Búsqueda densa | Palabras clave |
|---|---|---|
| 1 | `drive-bandas-salariales` › Dirección (0,519) | `drive-bandas-salariales` › Dirección (0,030) |
| 2 | `drive-bandas-salariales` › Soporte y marketing (0,334) | `drive-bandas-salariales` › Bandas salariales 2026 (0,030) |
| 3 | `drive-bandas-salariales` › Criterios (0,283) | `drive-bandas-salariales` › Criterios (0,030) |

Al restaurarlo con `npm run permissions -- drive-bandas-salariales executives`, los resultados vuelven a ser los de la prueba 3.
