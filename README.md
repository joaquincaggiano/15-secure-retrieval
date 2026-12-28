# Laboratorio 15: Retrieval seguro

## Criterio de la huella

`fingerprint(text)` es el SHA-256 del **contenido** normalizado; no incluye el origen ni el `id`.

El objetivo es no guardar dos veces el mismo texto. La misma política puede estar en la wiki y en Drive: si la huella incluyera el origen, las dos copias tendrían huellas distintas y se cargarían ambas. Se conserva la primera según el orden de `sources.json` y la otra se ignora y se anota en `informe.json`.

Contrapartida: los `allowedGroups` del documento ignorado no se tienen en cuenta. Si dos copias tienen permisos distintos, mandan los de la primera.
