# Changelog

## 0.1.700

- Versión base SSR-safe adoptada y fijada en los cuatro frontends (`pos.neopos.net`, `mineotienda.net`, `root.neopos.net` y `neopos.net`).

### Regla de actualización

Cada versión nueva de `adverich-kun-ui` se actualiza en los cuatro frontends en el mismo ciclo, fijando versión exacta (sin `^`, `~` ni `latest`) y con el build de los cuatro repos en verde antes de publicar.

## 0.1.701
- Exporta `installKunCore(app, options)` para inicializar config, tema, toasts e iconos sin registrar todos los componentes globalmente.
- Emite `dist/components.css` sin capas `@layer` de Tailwind (export `./components.css`).
- Emite `dist/components/<Nombre>/index.js` y `dist/components/index.js` para resolver `./components/*` por componente.
- Elimina `src/utils/kunNotchDebug.ts` y su llamada de depuración en `useKunFieldNotch`.
