# Comparador de coches

Comparador de coches sobre la API de [fueleconomy.gov](https://www.fueleconomy.gov/feg/ws/) (EPA): listado por año y marca con buscador y filtros, ficha de cada versión y comparación lado a lado de hasta tres coches.

> **En esta rama la API es fake.** La API real de fueleconomy.gov está caída, así que en `pnpm dev` la app no llama a ella: llama a un fake que sirve el propio servidor de Vite en `/fake-api`, con las mismas rutas y el mismo formato de respuesta. Los coches que salen (unos 60, de todas las marcas del desplegable) son de ejemplo, con cifras parecidas a las reales. El fake está en [`fake-api/`](fake-api/README.md) y se activa en `.env.development`; para volver a la API real, borra la línea `VITE_FUEL_ECONOMY_API_URL` de ese fichero.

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
