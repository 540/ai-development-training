# Comparador de coches

Comparador de coches sobre la API de [fueleconomy.gov](https://www.fueleconomy.gov/feg/ws/) (EPA): listado por año y marca con buscador y filtros, ficha de cada versión y comparación lado a lado de hasta tres coches.

> **Esta rama usa una API de prueba.** La API de fueleconomy.gov está caída, así que esta versión de la app trae sus propios datos de ejemplo: unos 60 coches de todas las marcas, con cifras parecidas a las reales. No hay que configurar nada: `pnpm install` y `pnpm dev`, como siempre.

![Listado de coches](docs/listado.png)

![Comparación de tres coches](docs/comparador.png)

## Arrancar

```bash
pnpm install
pnpm dev
```

## Práctica

Lanza este prompt a tu agente:

> Añade al comparador cuál de los coches sale más barato en España.
