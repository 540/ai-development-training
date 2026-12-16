# Comparador de coches — con el harness montado

Comparador de coches sobre la API de [fueleconomy.gov](https://www.fueleconomy.gov/feg/ws/) (EPA): listado por año y marca con buscador y filtros, ficha de cada versión y comparación lado a lado de hasta tres coches.

> **En esta rama la API es fake.** La API real de fueleconomy.gov está caída, así que en `pnpm dev` la app no llama a ella: llama a un fake que sirve el propio servidor de Vite en `/fake-api`, con las mismas rutas y el mismo formato de respuesta. Los coches que salen (unos 60, de todas las marcas del desplegable) son de ejemplo, con cifras parecidas a las reales. El fake está en [`fake-api/`](fake-api/README.md) y se activa en `.env.development`; para volver a la API real, borra la línea `VITE_FUEL_ECONOMY_API_URL` de ese fichero. La verificación en navegador (`verify-browser`) no cambia: sigue mockeando la URL real con `page.route`.


La app es el pretexto. Esta rama cierra la progresión de las prácticas: el mismo comparador, con los guardarraíles del equipo y la red de verificación completa, para responder a una pregunta concreta: ¿puedo dejar de leer el código que escribe un agente si una red lo verifica por mí?

## La red

| gate | herramienta | umbral |
|---|---|---|
| tipos | TypeScript | el proyecto compila |
| lint | ESLint | nombres en camelCase o PascalCase, sin `any`, sin colores en crudo, las vistas no llaman a la API, tests sin enfocar, desactivar ni quedarse sin aserción |
| estilos | Stylelint | clases en camelCase y sin colores en crudo |
| idioma | cspell | el código, en inglés; los textos de pantalla, en castellano y solo en `src/ui/texts/` |
| arquitectura | dependency-cruiser | la dependencia apunta hacia dentro, sin ciclos ni huérfanos |
| duplicación | jscpd | cero duplicación por encima de 50 tokens |
| cobertura | Vitest e istanbul | 100 % en dominio, servicios y `tools`; 90 % en infraestructura; 60 % en la interfaz |
| riesgo CRAP | script propio (`tools/crap`) | ninguna función por encima de CRAP 8 |
| mutación | StrykerJS | 100 % de mutantes muertos en dominio y servicios |

## Lo que la red no garantiza

Los gates verifican el **código**, no lo que el negocio pidió: un agente puede dejarlos todos en verde implementando mal una regla. La mutación al 100 % sí protege las conversiones de unidades del dominio, pero no dice nada de un supuesto mal elegido: si el agente se inventa el precio de la gasolina, los tests que él mismo escribe lo darán por bueno.

## Cómo se ejecuta

```bash
pnpm install   # instala también los hooks de git
pnpm check     # lo rápido: tipos, lint, estilos, idioma, arquitectura y tests
pnpm verify    # la red entera, salvo la mutación
```

Cada gate por separado:

```bash
pnpm typecheck   pnpm lint       pnpm lint:css   pnpm spell   pnpm arch
pnpm duplication pnpm coverage   pnpm crap       pnpm mutation
```

`pnpm crap` lee el informe de `pnpm coverage`, así que necesita uno reciente.

### Cuándo corren

- **Mientras el agente trabaja**: después de cada edición, ESLint, Stylelint y cspell revisan ese fichero y le devuelven los errores; al terminar, `pnpm check`. Configurado para Claude Code (`.claude/`), Codex (`.codex/`), Cursor (`.cursor/`) y Copilot (`.github/hooks/`). Antigravity (`.agents/hooks.json`) solo revisa al terminar.
- **pre-commit**: tipos, lint, estilos, idioma y los tests relacionados con lo modificado.
- **pre-push**: `pnpm verify` (sin mutación).
- **Revisión** (skill `review-pr` y fase Review del workflow): todo lo anterior más Stryker acotado a los ficheros de dominio y servicios que toca el diff.

## Workflow de implementación

`.claude/workflows/implement.mjs` lleva una tarea hasta una PR en borrador contra `harness`, con subagentes separados por fase:

| Fase | Quién | Qué |
|---|---|---|
| Analyze | `researcher` | Plan con criterios de aceptación en `.claude/tmp/<slug>/plan.md` |
| Plan review | agente del workflow | Quita ficheros sin consumidor y añade la opción más simple a cada supuesto |
| Branch | agente del workflow | `feature/<slug>` desde `harness` |
| Preflight | `.claude/scripts/preflight.mjs` | git y gh, Chromium de Playwright y `pnpm check` en verde antes de tocar nada |
| Implement | `task-implementer` | Código y tests hasta `pnpm check` en verde, y commit de checkpoint |
| Review | `gates.mjs` ‖ `reviewer` → triaje | Gates deterministas y Merge Safety ponderada; bucle de hasta 3 rondas |
| Verify | `browser-verifier` | Un spec de Playwright desechable por criterio, con la API de fueleconomy.gov mockeada y una captura cada uno |
| PR | `pr-creator` | Push y PR en borrador con salvedades y capturas, adjuntas con `gh pr create --attach` (gh ≥ 2.99) |

Se lanza desde Claude Code pidiéndole que ejecute el workflow `implement` con `{ task: "…" }` o `{ specFile: "specs/x.md" }`. Opciones: `maxRounds`, `minScore`, `skipBrowser`, `skipPr`, `baseBranch`, `model` y `effort`.

Cada paso existe también como skill suelta: `/review-pr [PR]`, `/verify-browser "criterios"`, `/commit` y `/open-pr`. Las skills de conocimiento, `car-domain` y `project-conventions`, las precargan los subagentes. La primera vez, `pnpm exec playwright install chromium` (el preflight lo hace solo).

Las skills están en `.agents/skills/`; `.claude/skills` es un enlace a esa carpeta para Claude Code.

## Práctica

Lanza el workflow con esta tarea:

> Añade al comparador cuál de los coches sale más barato en España.
