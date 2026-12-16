/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the fueleconomy.gov API; /fake-api in development (see .env.development) */
  readonly VITE_FUEL_ECONOMY_API_URL?: string
}
