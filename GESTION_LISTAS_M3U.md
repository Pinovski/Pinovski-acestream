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

- Las valoraciones de estrellas se asocian al hash del enlace en `config/link-ratings.json`, no a su número de orden. Al mover o renumerar una entrada, no se debe trasladar la valoración a otro hash.
- Los distintivos visibles como `NEW` se conservan al renumerar. Solo se añaden o eliminan cuando se solicita expresamente.
- Si se solicita añadir una estrella, actualizar la valoración del hash correcto en `config/link-ratings.json` y verificar que no se ha alterado ninguna otra valoración.

## Verificación y publicación

- Recuperar siempre la versión actual del archivo antes de editarlo.
- Modificar únicamente la lista solicitada y preservar el resto del contenido.
- Verificar hashes únicos, parejas `#EXTINF`/URL, numeración del canal afectado y recuentos.
- Para cambios puntuales autorizados, actualizar directamente `main` del repositorio de listas. No ejecutar GitHub Actions ni Cloudflare Pages por una actualización M3U.
- Informar del commit y distinguir el cambio guardado en GitHub de la comprobación de que la lista se sirve correctamente.
