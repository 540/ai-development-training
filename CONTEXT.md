# Contexto del comparador de coches

Lo que hay que saber del dominio para trabajar en este proyecto y que no se deduce leyendo el código.

## La fuente de datos

Los datos vienen de la API de [fueleconomy.gov](https://www.fueleconomy.gov/feg/ws/), de la Agencia de Protección Ambiental de EE. UU. (EPA). No pide clave y cubre los coches vendidos en EE. UU. desde 1984; el catálogo de la app va de 1995 a 2026.

- **No tiene listado.** Para listar los coches de un año y una marca hay que pedir los modelos (`/vehicle/menu/model`), después las versiones de cada modelo (`/vehicle/menu/options`) y después cada versión por su id (`/vehicle/{id}`).
- **Contesta en XML** salvo que se pida `Accept: application/json`.
- **Los menús cambian de forma**: una lista cuando hay varias entradas, un objeto suelto cuando hay una y `null` cuando no hay ninguna.
- **Todo llega como texto**, números incluidos, y `-1` o una cadena vacía significan "sin dato".
- **Es un catálogo de EE. UU.**: hay modelos que no se venden en España, y marcas europeas que no aparecen.

## Combustibles

El campo `atvType` dice la tecnología; si viene vacío, el coche es de gasolina. En el código se nombran con `FuelKind`:

| `atvType` | `FuelKind` | En pantalla |
|---|---|---|
| (vacío) | `gasoline` | Gasolina |
| `Diesel` | `diesel` | Diésel |
| `Hybrid` | `hybrid` | Híbrido |
| `Plug-in Hybrid` | `plugInHybrid` | Híbrido enchufable |
| `EV` | `electric` | Eléctrico |
| `FFV` | `flexFuel` | Flexible (E85) |
| `CNG` | `naturalGas` | Gas natural (GNC) |
| `Bifuel (CNG)` | `bifuelNaturalGas` | Bifuel (GNC) |
| `Bifuel (LPG)` | `bifuelLpg` | Bifuel (GLP) |
| `FCV` | `hydrogen` | Hidrógeno |

En los flexibles (`FFV`) y los bifuel, `fuelType1` es "Regular Gasoline" y `comb08` es el consumo con gasolina; el del combustible alternativo (E85, GNC o GLP) va en `combA08`. Comprobado el 2026-12-17 con el Chevrolet Impala de 2014 (id 33979, E85) y el Impala Bi-Fuel (CNG) de 2015 (id 36045), en el `vehicles.csv` de la EPA, porque la API estaba en mantenimiento.

## Unidades

La API mide como en EE. UU. y la app enseña unidades europeas. La conversión se hace una sola vez, al construir el `Vehicle`.

- **Consumo**: la API da millas por galón (MPG) en ciudad (`city08`), carretera (`highway08`) y combinado (`comb08`). Se pasa a litros cada 100 km con **235,215 / MPG**: es la inversa, no una regla de tres, y el galón es el de EE. UU. (3,785 L).
- **Combinado**: la EPA lo calcula como media armónica de ciudad (55 %) y carretera (45 %). Se usa `comb08` tal cual; recalcularlo con una media aritmética da otro número.
- **Eléctricos**: en un eléctrico, `city08`, `highway08` y `comb08` son **MPGe**, una equivalencia energética y no un consumo de combustible. Su consumo real está en kWh cada 100 millas (`cityE`, `highwayE`, `combE`), que se divide entre 1,609344 para pasarlo a kWh cada 100 km.
- **Híbridos enchufables**: tienen las dos cosas. `comb08` es el consumo de gasolina cuando la batería está gastada, `combE` el consumo eléctrico, `rangeA` la autonomía eléctrica (en millas) y `combinedUF` el factor de utilidad: la parte de los kilómetros que la EPA estima que se hacen en eléctrico.
- **Distancias**: `range` y `rangeA` vienen en millas; se multiplican por 1,609344.
- **CO₂**: `co2TailpipeGpm` son gramos por milla, solo por el escape; se dividen entre 1,609344. En un enchufable ya tiene en cuenta la parte eléctrica.

## Lo que la API no da

- **Precio de compra.** No hay ningún precio.
- **Impuestos y normativa de España** (matriculación, circulación, etiqueta ambiental de la DGT).
- **Precios de la energía en España** (gasolina, diésel, electricidad) ni kilómetros al año.

Los costes que sí trae están en **dólares y con precios de EE. UU.**: `fuelCost08` es el gasto anual en combustible y `youSaveSpend` lo que se ahorra o se gasta de más en 5 años frente al coche nuevo medio. No valen como coste en España.

Cualquier cambio que necesite uno de estos datos tiene que decidir de dónde sale y dejarlo escrito como supuesto.

### Supuestos para el coste de la energía en España

- **Kilómetros al año**: 12.000.
- **Gasolina 95** (Euro-super 95): **1,445 €/L** con impuestos. Semana del 2026-12-14, *Weekly Oil Bulletin – Weekly prices with taxes* de la Comisión Europea (https://energy.ec.europa.eu/data-and-analysis/weekly-oil-bulletin_en). El boletín da €/1000 L (1.445,26 para España): se divide entre 1000 y se redondea a 3 decimales.
- **Gasóleo A**: **1,660 €/L** con impuestos. Misma semana y misma fuente (1.659,97 €/1000 L).
- **Luz**: **0,268 €/kWh** con impuestos. Media de las 720 horas de noviembre de 2026 del término de energía del PVPC 2.0TD en la península (REE e·sios, 210,86 €/MWh sin impuestos), con el impuesto especial sobre la electricidad (5,11 %) y el IVA (21 %). No incluye el término de potencia.

Los precios se actualizan a mano. Los precios y los km al año están en el código en `KILOMETERS_PER_YEAR`, `GASOLINE_95_PRICE_EUR_PER_LITER`, `DIESEL_PRICE_EUR_PER_LITER` y `ELECTRICITY_PRICE_EUR_PER_KWH`, en `src/core/Vehicle/domain/Vehicle.ts`.

Con ellos, el coste al año de un coche de combustión es consumo combinado (L/100 km) × 120 × precio del litro: gasóleo A para los diésel y gasolina 95 para gasolina, híbridos no enchufables, flexibles y bifuel. El de un eléctrico es consumo eléctrico combinado (kWh/100 km) × 120 × precio de la luz, suponiendo carga en casa. El de un híbrido enchufable reparte los km con el factor de utilidad: `utilityFactor` × coste eléctrico + (1 − `utilityFactor`) × coste con gasolina 95, los dos con consumos combinados. Si falta el consumo necesario (el eléctrico en un eléctrico, o cualquiera de los dos en un enchufable), no hay coste. GNC puro e hidrógeno no tienen coste.
