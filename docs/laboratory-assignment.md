# Enunciado

> **Objetivo:** construir la ingesta de una base de conocimiento que convierte documentos en chunks con embeddings, sin duplicados ni datos personales, y una búsqueda que solo devuelve lo que cada usuario puede ver.

Programa en Python o TypeScript, a mano o con ayuda de una IA: lo importante es que entiendas el concepto y cómo funciona. Las funciones van en inglés (`split_by_headings` en Python, `splitByHeadings` en TypeScript).

---

## Actividades a realizar

### Preparación

Crear una carpeta `laboratorio-retrieval-seguro` con este `compose.yaml` y levantarlo con `docker compose up -d`:

```yaml
services:
  db:
    image: pgvector/pgvector:pg16
    environment:
      POSTGRES_USER: rag
      POSTGRES_PASSWORD: rag
      POSTGRES_DB: rag
    ports:
      - "5433:5432"
```

Crear un `.env`:

```env
OPENAI_API_KEY=<tu clave del curso>
OPENAI_BASE_URL=https://ai.commitacademy.io/v1
MODELO_EMBEDDING=embed
DATABASE_URL=postgresql://rag:rag@localhost:5433/rag
```

Instalar el SDK de OpenAI y un cliente de Postgres: `pip install openai psycopg` en Python o `npm install openai pg` en TypeScript.

### Las fuentes

Inventa una empresa (una tienda de bicis, una academia, una clínica...) y crea una carpeta `sources/` con:

- Entre 8 y 12 documentos en Markdown (políticas, manuales, guías internas), cada uno con un `#` y varias secciones `##`.
- Un `tickets.json` con 4 tickets, cada uno con `id`, `updatedAt` y una lista de `messages` con `author` y `text`.
- Un duplicado exacto: dos ficheros con el mismo texto, como si la misma política estuviera en la wiki y en Drive.
- Un casi duplicado: una copia de otra política con una coma y una palabra cambiadas.
- Un documento restringido, por ejemplo las bandas salariales o los contratos.
- Datos personales en los textos: correos, teléfonos y algún DNI repartidos por los tickets y por algún documento.

Junto a la carpeta, un `sources.json` que liste cada fuente con un `id` estable, su ruta, su origen (wiki, drive, tickets...) y sus `allowedGroups`: `["employees"]` para casi todo y `["executives"]` para el documento restringido.

### Lo que tiene que hacer tu código

- **Privacidad desde la entrada:** `maskPersonalData(text)` sustituye correos por `[EMAIL]`, teléfonos por `[TELEFONO]` y DNIs por `[DNI]`. Se aplica al leer cada fuente, antes de guardar la copia en bruto en `bronze/`.
- **El documento canónico:** cada fuente se convierte en un documento con `id`, `source`, `title`, `text` (en Markdown), `updatedAt` y `allowedGroups`, guardado en una tabla `canonical_documents` (`schema.sql`, con `IF NOT EXISTS`). Un ticket completo, con todos sus mensajes, es un único documento.
- **Normalización:** `normalizeText(text)` con expresiones regulares, sin LLM: caracteres invisibles, guiones de corte de línea, tabuladores, espacios múltiples y saltos de línea excesivos.
- **Huella:** `fingerprint(text)` con SHA-256 sobre el texto normalizado, guardada en una columna de `canonical_documents`. Si ya existe un documento con esa huella, el nuevo se ignora y se registra en el informe. Elige si la huella incluye el origen o solo el contenido, y explica por qué en el README.
- **Casi duplicados:** `shingles(text, k)` y `jaccard(a, b)`. Con k = 5 y un umbral de 0,9, la ingesta lista los pares de documentos casi iguales.
- **Chunking por secciones:** `splitByHeadings(markdown)` divide cada documento por sus títulos. Los tickets, que no tienen títulos, son un único chunk.
- **La tabla de chunks:** `chunks` con `canonical_id`, `section`, `chunk_text`, `embedding` (vector), `allowed_groups` (`text[]`, copiado del documento canónico) y una columna generada `tsv` con `to_tsvector('spanish', chunk_text)` y un índice GIN.
- **Actualización quirúrgica:** cuando un documento canónico cambia, se borran y se regeneran solo sus chunks, dentro de una transacción.
- **Búsqueda densa con permisos:** `searchChunks(question, userGroups, k)` ordena por distancia coseno (`embedding <=> $1`) con el filtro de grupos dentro de la query SQL.
- **Búsqueda por palabras clave con permisos:** `keywordSearch(question, userGroups, k)` busca con `tsv @@ query`, ordena por `ts_rank(tsv, query)` y aplica el mismo filtro de grupos. Para que una pregunta larga encuentre algo, une las palabras con OR: `to_tsquery('spanish', replace(plainto_tsquery('spanish', $1)::text, '&', '|'))`.
- **Cambio de permisos:** `syncPermissions(canonicalId, allowedGroups)` actualiza el documento canónico y todos sus chunks.

### Las pruebas

**Documenta en el README:**

- **Privacidad:** el resultado de buscar `@` y tus DNIs de prueba en `bronze/` y en la tabla `chunks`. No debería aparecer ninguno.
- **Duplicados:** qué documento se ignoró por huella y qué pares detectó Jaccard, con su similitud.
- **Permisos:** una pregunta sobre el documento restringido, con el top-3 de la búsqueda densa y el de la búsqueda por palabras clave, primero con `["employees"]` y luego con `["executives"]`.
- **Cambio de permisos:** abre el documento restringido a `["employees"]` con `syncPermissions` y repite la búsqueda.

#### 💡 Tres pistas:

- Con `allowed_groups` como `text[]`, el filtro es `allowed_groups && $1::text[]`: alguno de los grupos del usuario está en la lista.
- No filtres después de recuperar el top-k: si los chunks más parecidos son los restringidos, te quedarías con resultados peores o con ninguno.
- Pasa `encoding_format: "float"` al pedir los embeddings. Con el formato por defecto, el servicio del curso devuelve vectores que no sirven.

---

## 📦 Entregable

El estudiante deberá enviar un archivo `.zip` que contenga:

- 💻 El código fuente, `sources/`, `sources.json`, `schema.sql`, `compose.yaml` y un README breve con cómo ejecutar la ingesta y la búsqueda, el criterio de la huella y el resultado de las cuatro pruebas.
- 📊 El informe de una ingesta con los documentos cargados, los ignorados por duplicado y los pares casi duplicados.

---

## 🔒 Buenas prácticas

- No incluir el `.env` ni las carpetas de dependencias (`.venv`, `node_modules`) en el `.zip`.
- Los datos personales tienen que ser inventados.
- Genera los embeddings una sola vez y vuelve a generarlos solo para los documentos que cambien.
- Apagar el contenedor al terminar con `docker compose down`.
