# Gestión de listas M3U

## Inserción y cambio de posición de enlaces

Cuando se solicite colocar un enlace en una posición concreta dentro de un canal (por ejemplo, convertirlo en **Enlace 2**), no basta con cambiar el texto de su etiqueta.

El procedimiento obligatorio es:

1. Localizar el enlace por su hash y comprobar a qué canal pertenece.
2. Mover físicamente el par `#EXTINF` + URL Acestream a la posición solicitada dentro del bloque de ese canal.
3. Asignar al enlace insertado el número solicitado.
4. Renumerar secuencialmente los enlaces posteriores del mismo canal para dejar una serie única y continua, sin números duplicados ni saltos provocados por la inserción.
5. Mantener intactos los hashes, la calidad/resolución, el canal, el orden relativo del resto de entradas y cualquier otro metadato que no se haya pedido cambiar.
6. Comprobar al terminar que no hay etiquetas de enlace duplicadas dentro del canal y que cada `#EXTINF` sigue asociado a su URL correcta.

**Ejemplo:** si un enlace nuevo pasa a ser el Enlace 2, el antiguo Enlace 2 pasa a Enlace 3, el antiguo Enlace 3 pasa a Enlace 4, y así sucesivamente. No puede quedar más de un Enlace 2.

## Estrellas y distintivos

La web tiene **dos indicadores distintos** que no deben confundirse:

1. **Estrella editorial del enlace (`⭐`):** se escribe directamente en el título de la entrada `#EXTINF` de la M3U. El parser de `index.html` la lee mediante `isStarred` y `newBadgeHTML()`, y la muestra como distintivo del enlace. Esta es la estrella que se debe mover cuando se pide destacar o dejar de destacar un enlace concreto.
2. **Valoración técnica del enlace:** se almacena en `config/link-ratings.json`, asociada al hash Acestream. La genera el módulo `data/link-ratings.js` como indicador independiente (estable, intermitente, no funciona o pendiente). No representa la selección editorial.

**Procedimiento para cambiar una estrella editorial:**

1. Leer la versión actual de `hashes.m3u` y localizar cada entrada por canal, número de enlace y hash.
2. Comprobar el par completo `#EXTINF` + URL para no confundir enlaces con el mismo nombre o número en otros canales.
3. Añadir o quitar únicamente el carácter `⭐` del título `#EXTINF` solicitado. No cambiar el hash, la resolución, el número de enlace, `NEW` ni otros metadatos.
4. No modificar `config/link-ratings.json` por una petición de estrella editorial. Solo tocar ese archivo cuando se solicite expresamente una valoración técnica.
5. Verificar leyendo de nuevo el archivo que el enlace objetivo tiene la estrella y que el enlace del que se retira ya no la tiene. Comprobar también que las URL y los hashes permanecen idénticos.

**Caso documentado (21-12-2026):** se dejó la estrella editorial únicamente en **DAZN LaLiga 1 · Enlace 4** (hash `dda5d2cace9bc4cb0918e62bc50d657d4a10496a`). Se retiró de **Sky Sports LaLiga · Enlace 1** y de **DAZN LaLiga 1 · Enlace 1**. Estos dos últimos comparten el hash `645dc3b0e135e5e0a354d81f7f6faaf32561700b`, pero la estrella editorial se controla por entrada M3U, no por hash. No se modificaron hashes ni valoraciones técnicas.

- Los distintivos visibles como `NEW` se conservan al renumerar. Solo se añaden o eliminan cuando se solicita expresamente.

## Verificación y publicación

- Recuperar siempre la versión actual del archivo antes de editarlo.
- Modificar únicamente la lista solicitada y preservar el resto del contenido.
- Verificar hashes únicos, parejas `#EXTINF`/URL, numeración del canal afectado y recuentos.
- Para cambios puntuales autorizados, actualizar directamente `main` del repositorio de listas. No ejecutar GitHub Actions ni Cloudflare Pages por una actualización M3U.
- Informar del commit y distinguir el cambio guardado en GitHub de la comprobación de que la lista se sirve correctamente.
