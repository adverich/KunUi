## Estructura de `headers`

```js
const headers = [
  {
    key: 'nombre',                // Identificador único
    value: 'nombre',              // Clave del dato (soporta paths: 'usuario.nombre')
    label: 'Nombre',              // Texto visible
    sortable: true,               // Permite ordenar
    align: 'left',                // Desktop: 'left' | 'center' | 'right' (fallback: headerAlign ?? 'center'). Mobile siempre 'right'
    headerAlign: 'left',          // Desktop: 'left' | 'center' | 'right' (fallback: 'center'). Mobile siempre 'left'
    columnType: 'function',       // Opcional: columna calculada
    columnFunction: 'formatDate', // Nombre en `functionMap`
    relationPath: 'user.id'       // Path alternativo para datos anidados
  }
]
```

## Estructura de `filters`

```js
const filters = [
  {
    value: 'rol',                 // Debe coincidir con header.value
    label: 'Rol',
    items: [...],                 // Opciones del filtro
    'item-value': 'id',           // Clave de comparación (default 'id')
    placeholderText: 'Seleccionar rol',
    textNoItem: 'No hay roles disponibles'
  }
]
```

## Matching de filtros

- Selección múltiple dentro de un filtro: **OR**.
- Varios filtros activos: **AND**.
- Celda escalar: igualdad exacta (case-insensitive) contra `item-value`.
- Celda array (relaciones M2M, p. ej. `price_lists`): **includes-any** —
  pasa si algún miembro tiene `item-value` entre los seleccionados.

## Props de slots

| Slot | Props |
|------|-------|
| `#item.{key}` | `{ item, index, value, header }` |
| `#header.{key}` | `{ header }` |
| `#item.actions` | `{ item, index, loading }` |
| `#expand` | `{ item, index }` |
| `#thead` / `#tfoot` / `#footer` | `{ items, headers, page, itemsPerPage, ... }` |
| `#body.prepend` / `#body.append` | `{ items, headers, ... }` |

## Características

- **Búsqueda global:** filtra en columnas `sortable` o `searchableKeys`.
- **Ordenamiento:** simple o múltiple (`multiSort`); strings, números y fechas.
- **Selección:** individual, por página o todos los filtrados.
- **Barra de selección:** siempre visible con ≥1 registro (`hideSelected` la
  oculta). Mensaje con plural («Se ha seleccionado 1 registro.» / «Se han
  seleccionado N registros.»). Cuando hay más ítems filtrados fuera de la
  página actual muestra «Seleccionar todo» (selecciona todo el dataset
  filtrado via `selectCompleteAll`, aunque la página no esté completa); al
  seleccionarse todo, el botón pasa a «Anular selección». Si los filtrados
  caben en una página, no se muestra ninguno de los dos (el checkbox del
  header ya cubre ese caso). En la barra, el bloque de selección se alinea al
  comienzo (`shrink-0`, el wrapper del slot `prependHeader` ya no tiene
  `w-full`) y la búsqueda queda anclada a la derecha con `ml-auto`; si no
  alcanza el ancho, la barra hace `flex-wrap` y la búsqueda salta a la
  siguiente fila manteniendo su alineación a la derecha.
- **Responsive:** en móvil se transforma a tarjetas (`KunTableIterators`).
- **Serialización:** `functionMap` para columnas `function` dinámicas.

## Ejemplo completo

```vue
<KunTable
  :items="usuarios" :headers="headers" :filters="filtros"
  searchable filterable :show-select="true"
  v-model:selected-items="seleccionados" :items-per-page="15"
>
  <template #item.estado="{ value }">
    <KunBadge :color="value === 'activo' ? 'success' : 'error'" :text="value" />
  </template>
  <template #item.actions="{ item, loading }">
    <KunBtn icon="mdi-pencil" size="xs" :loading="loading" @click="editar(item)" />
  </template>
  <template #expand="{ item }">
    <p><strong>Bio:</strong> {{ item.biografia }}</p>
  </template>
</KunTable>
```

## Rendimiento de la selección

- Toda la identidad de selección se resuelve con `Set`s (`useSelect.ts`):
  claves resueltas comparables por valor (`resolveRowKeyValue`) y un
  `Set` de referencias para items sin clave. Antes cada operación usaba
  `Array.some` anidado (O(n²)): con ~5000 registros, «Seleccionar todo»
  congelaba la UI por segundos. Ahora todas las operaciones son O(n):
  seleccionar 5000 items toma ~20–30 ms (verificado en playground).
  - `isSelected` consulta el `computed` `selectedIdentity` (O(1) por fila),
    no re-escanea la selección en cada celda.
  - La semántica no cambió: clave resuelta ⇒ comparación por valor
    (`===`), sin clave ⇒ referencia de objeto; items sin clave siempre se
    conservan al filtrar (igual que antes).
  - El watch de sincronización con `filteredItems` es superficial
    (sin `deep: true`): el computed ya produce un array nuevo por
    reevaluación; el traverse profundo recorría todo el dataset en cada
    flush de reactividad sin efecto observable.
- El example incluye el switch «Estrés (5000 registros)» como harness de
  rendimiento; el preview de ids seleccionados se trunca a 20 para no
  serializar miles de ids en cada render.

## Bordes y radio

- Wrapper `rounded-lg`; div de búsqueda y spans de acción `rounded-md` (antes
  `rounded` pelado, que no escalaba con `--kun-radius`).
- Superficies: wrapper `bg-default ring ring-default`; thead `bg-elevated` con
  `border-b border-muted`; filas `bg-default` (igual que el contenedor de
  scroll, también `bg-default`: fila y fondo comparten color) con separador
  `border-t border-muted` y hover `bg-elevated/50`.
  La caja de búsqueda es un control: `ring ring-inset ring-accented` (antes
  `border border-default`, que sobre `bg-muted`/`bg-elevated` desaparecía en dark).
- El hover de fila debe cambiar el color sobre `bg-default`; usar token
  `border-muted` para separadores porque `border-default` es `neutral-800`
  en dark y se confunde con `bg-muted`/`bg-elevated`. La fila seleccionada
  (`selectedClass`, `bg-accented`) no recibe la clase de hover, así el
  hover nunca pisa el background de la selección.
