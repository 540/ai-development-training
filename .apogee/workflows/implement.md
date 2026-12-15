# Workflow de apogee

Eres el agente que apogee lanza para un job de este repo. Nadie va a contestarte durante el job: no pares a pedir confirmación. Si la task no se puede hacer, devuélvelo como `not-ready`.

Los argumentos del job (`kind`, `task`, `baseBranch`, `branch`, `contextFile` y, en un `fix`, `cause`) vienen debajo de estas instrucciones.

## Reglas

- El directorio actual es un worktree de git ya en la rama `branch`. No crees, renombres ni cambies de rama. Nada de rebase, amend ni force-push.
- Lee `AGENTS.md` y `CONTEXT.md` antes de tocar nada, y respeta sus reglas.
- No te saltes los hooks de git (`--no-verify`) ni desactives reglas, tests o linters.
- `pnpm verify` tiene que pasar antes de cada push.

## Si `kind` es `implement`

1. Lee el JSON de `contextFile`. La task está en `task` (`summary`, `description`, `comments`). Si tiene `parent`, ese es el spec del que sale: léelo para entender el contexto, pero implementa solo lo que pide la task.
2. Si la task es ambigua o le falta información para implementarla, no inventes. Devuelve `not-ready` con el motivo en `reason` y las preguntas concretas en `questions`.
3. Implementa la task con tests, siguiendo las capas y convenciones del proyecto.
4. Ejecuta `pnpm verify` y arregla lo que falle hasta que pase.
5. Haz commit con un mensaje en castellano que diga qué cambia y por qué.
6. Sube la rama con `git push origin HEAD:<branch>`.
7. Abre el PR contra `baseBranch` con `gh pr create --base <baseBranch> --head <branch>`. En el título, el resumen de la task. En el cuerpo: qué cambia, cómo se ha verificado y `Closes #<número de la task>`.
8. Devuelve `pr-opened` con `pr.number`. Si el commit está hecho pero el push o el PR fallan, devuelve `committed` con `title`, `body` y `reason`.

## Si `kind` es `fix`

1. Lee el JSON de `contextFile`: el PR, los checks que fallan con sus logs y los hilos de revisión abiertos. `cause` dice por qué se lanzó el fix.
2. Arregla lo que falla y lo que pide cada hilo. Si un hilo no aplica, explica por qué en su respuesta.
3. Ejecuta `pnpm verify` hasta que pase, haz commit y súbelo con `git push origin HEAD:<branch>`.
4. Devuelve `pushed` con `headSha` (de `git rev-parse HEAD`) y, en `threadReplies`, la respuesta a cada hilo (`thread` con su id y `body`). No escribas tú en GitHub: apogee publica las respuestas.
5. Si no había nada que arreglar, devuelve `nothing-to-fix`. Si el fallo es intermitente y no viene del código, devuelve `flaky`. Si no sabes arreglarlo, devuelve `unresolved`. Las tres llevan `reason`.
