# API fake de fueleconomy.gov

Imita la API de fueleconomy.gov (`https://www.fueleconomy.gov/ws/rest`) desde el servidor de Vite, con las mismas rutas y el mismo JSON, para poder usar la app cuando la API real está caída.

- `catalog.ts`: los coches que sirve (unos 60, de las 16 marcas del desplegable y con todos los combustibles), con cifras parecidas a las de la EPA y en unidades americanas, como la API real.
- `fakeFuelEconomyApi.ts`: el plugin de Vite que atiende `/fake-api/...` en `pnpm dev` y `pnpm preview`.

La app la usa cuando `VITE_FUEL_ECONOMY_API_URL` vale `/fake-api`, que es lo que pone `.env.development`. Para volver a la API real, borra esa línea o arranca con:

```bash
VITE_FUEL_ECONOMY_API_URL=https://www.fueleconomy.gov/ws/rest pnpm dev
```

Los coches salen en todos los años en que se vendían (de 1995 a 2026). Los costes, el CO₂ y las puntuaciones se calculan a partir del consumo, así que son aproximados.
