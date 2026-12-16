/* cspell:disable -- make and model names */
/**
 * The cars the fake fueleconomy.gov serves, with figures close to the EPA's, in US units like the real API.
 * Each entry is one version; versions of the same make and model share the model name.
 */

export type Powertrain = 'gasoline' | 'diesel' | 'hybrid' | 'plugInHybrid' | 'electric' | 'hydrogen'

export interface CatalogEntry {
  make: string
  model: string
  powertrain: Powertrain
  /** First model year it is sold */
  from: number
  /** Last model year it is sold */
  to?: number
  vClass: string
  drive: string
  trany: string
  cylinders?: number
  displ?: number
  evMotor?: string
  premium?: boolean
  /** MPG (MPGe for electric and hydrogen cars): city, highway and combined */
  mpg: [number, number, number]
  /** kWh per 100 miles: city, highway and combined, for electric cars and plug-in hybrids */
  kwh?: [number, number, number]
  /** Total range in miles */
  range?: number
  /** Electric range of a plug-in hybrid in miles */
  electricRange?: number
}

const FWD = 'Front-Wheel Drive'
const RWD = 'Rear-Wheel Drive'
const AWD = 'All-Wheel Drive'
const FOUR_WD = '4-Wheel Drive'
const CVT = 'Automatic (variable gear ratios)'
const DIRECT = 'Automatic (A1)'

export const CATALOG: CatalogEntry[] = [
  // Toyota
  { make: 'Toyota', model: 'Camry', powertrain: 'gasoline', from: 1995, vClass: 'Midsize Cars', drive: FWD, trany: 'Automatic (S8)', cylinders: 4, displ: 2.5, mpg: [28, 39, 32] },
  { make: 'Toyota', model: 'Camry', powertrain: 'gasoline', from: 1995, to: 2024, vClass: 'Midsize Cars', drive: FWD, trany: 'Automatic (S8)', cylinders: 6, displ: 3.5, mpg: [22, 33, 26] },
  { make: 'Toyota', model: 'Corolla Hybrid', powertrain: 'hybrid', from: 2020, vClass: 'Compact Cars', drive: FWD, trany: CVT, cylinders: 4, displ: 1.8, evMotor: '72 kW AC PMSM', mpg: [53, 46, 50] },
  { make: 'Toyota', model: 'RAV4 Hybrid AWD', powertrain: 'hybrid', from: 2016, vClass: 'Small Sport Utility Vehicle 4WD', drive: AWD, trany: CVT, cylinders: 4, displ: 2.5, evMotor: '88 kW AC PMSM', mpg: [41, 38, 39] },
  { make: 'Toyota', model: 'Prius Prime SE', powertrain: 'plugInHybrid', from: 2017, vClass: 'Midsize Cars', drive: FWD, trany: CVT, cylinders: 4, displ: 2.0, evMotor: '120 kW AC PMSM', mpg: [53, 51, 52], kwh: [24, 29, 26], range: 600, electricRange: 44 },
  { make: 'Toyota', model: 'bZ4X Limited AWD', powertrain: 'electric', from: 2023, vClass: 'Small Sport Utility Vehicle 4WD', drive: AWD, trany: DIRECT, evMotor: '80 kW and 80 kW AC PMSM', mpg: [112, 94, 104], kwh: [30, 36, 32], range: 228 },
  { make: 'Toyota', model: 'Mirai', powertrain: 'hydrogen', from: 2016, vClass: 'Midsize Cars', drive: RWD, trany: DIRECT, evMotor: '134 kW AC PMSM', mpg: [76, 71, 74], range: 402 },
  // Honda
  { make: 'Honda', model: 'Civic 4Dr', powertrain: 'gasoline', from: 1995, vClass: 'Compact Cars', drive: FWD, trany: CVT, cylinders: 4, displ: 2.0, mpg: [31, 40, 35] },
  { make: 'Honda', model: 'Accord Hybrid', powertrain: 'hybrid', from: 2017, vClass: 'Midsize Cars', drive: FWD, trany: CVT, cylinders: 4, displ: 2.0, evMotor: '135 kW AC PMSM', mpg: [51, 44, 48] },
  { make: 'Honda', model: 'CR-V AWD', powertrain: 'gasoline', from: 1997, vClass: 'Small Sport Utility Vehicle 4WD', drive: AWD, trany: CVT, cylinders: 4, displ: 1.5, mpg: [27, 32, 29] },
  // Ford
  { make: 'Ford', model: 'F150 Pickup 4WD', powertrain: 'gasoline', from: 1995, vClass: 'Standard Pickup Trucks 4WD', drive: FOUR_WD, trany: 'Automatic (S10)', cylinders: 6, displ: 3.5, mpg: [18, 23, 20] },
  { make: 'Ford', model: 'Mustang', powertrain: 'gasoline', from: 1995, vClass: 'Subcompact Cars', drive: RWD, trany: 'Automatic (S10)', cylinders: 8, displ: 5.0, premium: true, mpg: [15, 24, 18] },
  { make: 'Ford', model: 'Mustang Mach-E RWD', powertrain: 'electric', from: 2021, vClass: 'Small Sport Utility Vehicle 2WD', drive: RWD, trany: DIRECT, evMotor: '198 kW AC PMSM', mpg: [105, 93, 100], kwh: [32, 36, 34], range: 250 },
  { make: 'Ford', model: 'Escape FWD PHEV', powertrain: 'plugInHybrid', from: 2020, vClass: 'Small Sport Utility Vehicle 2WD', drive: FWD, trany: CVT, cylinders: 4, displ: 2.5, evMotor: '88 kW AC PMSM', mpg: [40, 37, 40], kwh: [32, 37, 34], range: 520, electricRange: 37 },
  // Chevrolet
  { make: 'Chevrolet', model: 'Bolt EV', powertrain: 'electric', from: 2017, vClass: 'Small Station Wagons', drive: FWD, trany: DIRECT, evMotor: '150 kW AC PMSM', mpg: [131, 109, 120], kwh: [26, 31, 28], range: 259 },
  { make: 'Chevrolet', model: 'Silverado 4WD', powertrain: 'gasoline', from: 1999, vClass: 'Standard Pickup Trucks 4WD', drive: FOUR_WD, trany: 'Automatic (S10)', cylinders: 8, displ: 5.3, mpg: [16, 20, 17] },
  { make: 'Chevrolet', model: 'Malibu', powertrain: 'gasoline', from: 1997, to: 2025, vClass: 'Midsize Cars', drive: FWD, trany: CVT, cylinders: 4, displ: 1.5, mpg: [28, 36, 31] },
  // Tesla
  { make: 'Tesla', model: 'Model 3 RWD', powertrain: 'electric', from: 2017, vClass: 'Midsize Cars', drive: RWD, trany: DIRECT, evMotor: '208 kW AC PMSM', mpg: [138, 126, 132], kwh: [24, 27, 25], range: 272 },
  { make: 'Tesla', model: 'Model Y Long Range AWD', powertrain: 'electric', from: 2020, vClass: 'Small Sport Utility Vehicle 4WD', drive: AWD, trany: DIRECT, evMotor: '158 kW AC Induction and 220 kW AC PMSM', mpg: [127, 117, 122], kwh: [27, 29, 28], range: 310 },
  { make: 'Tesla', model: 'Model S AWD', powertrain: 'electric', from: 2012, vClass: 'Large Cars', drive: AWD, trany: DIRECT, evMotor: '252 kW AC PMSM and 252 kW AC Induction', mpg: [124, 115, 120], kwh: [27, 29, 28], range: 402 },
  // Hyundai
  { make: 'Hyundai', model: 'Ioniq 5 AWD', powertrain: 'electric', from: 2022, vClass: 'Small Sport Utility Vehicle 4WD', drive: AWD, trany: DIRECT, evMotor: '70 kW and 160 kW AC PMSM', mpg: [110, 87, 98], kwh: [31, 39, 34], range: 260 },
  { make: 'Hyundai', model: 'Tucson Hybrid AWD', powertrain: 'hybrid', from: 2022, vClass: 'Small Sport Utility Vehicle 4WD', drive: AWD, trany: 'Automatic (S6)', cylinders: 4, displ: 1.6, evMotor: '44 kW AC PMSM', mpg: [38, 38, 38] },
  { make: 'Hyundai', model: 'Elantra', powertrain: 'gasoline', from: 1995, vClass: 'Midsize Cars', drive: FWD, trany: CVT, cylinders: 4, displ: 2.0, mpg: [33, 42, 36] },
  // Kia
  { make: 'Kia', model: 'EV6 RWD', powertrain: 'electric', from: 2022, vClass: 'Small Sport Utility Vehicle 2WD', drive: RWD, trany: DIRECT, evMotor: '168 kW AC PMSM', mpg: [134, 101, 117], kwh: [25, 33, 29], range: 310 },
  { make: 'Kia', model: 'Sportage PHEV AWD', powertrain: 'plugInHybrid', from: 2023, vClass: 'Small Sport Utility Vehicle 4WD', drive: AWD, trany: 'Automatic (S6)', cylinders: 4, displ: 1.6, evMotor: '66.9 kW AC PMSM', mpg: [35, 34, 35], kwh: [40, 45, 42], range: 430, electricRange: 34 },
  { make: 'Kia', model: 'Niro Hybrid', powertrain: 'hybrid', from: 2017, vClass: 'Small Station Wagons', drive: FWD, trany: 'Automatic (AM-S6)', cylinders: 4, displ: 1.6, evMotor: '32 kW AC PMSM', mpg: [53, 45, 49] },
  // Volkswagen
  { make: 'Volkswagen', model: 'Golf GTI', powertrain: 'gasoline', from: 1995, vClass: 'Compact Cars', drive: FWD, trany: 'Automatic (AM-S7)', cylinders: 4, displ: 2.0, premium: true, mpg: [24, 34, 28] },
  { make: 'Volkswagen', model: 'Golf TDI', powertrain: 'diesel', from: 1997, to: 2015, vClass: 'Compact Cars', drive: FWD, trany: 'Automatic (AM-S6)', cylinders: 4, displ: 2.0, mpg: [31, 43, 36] },
  { make: 'Volkswagen', model: 'Jetta', powertrain: 'gasoline', from: 1995, vClass: 'Compact Cars', drive: FWD, trany: 'Automatic (S8)', cylinders: 4, displ: 1.5, mpg: [29, 40, 33] },
  { make: 'Volkswagen', model: 'ID.4 Pro', powertrain: 'electric', from: 2021, vClass: 'Small Sport Utility Vehicle 2WD', drive: RWD, trany: DIRECT, evMotor: '210 kW AC PMSM', mpg: [116, 98, 107], kwh: [29, 34, 31], range: 291 },
  // BMW
  { make: 'BMW', model: '330i', powertrain: 'gasoline', from: 2006, vClass: 'Compact Cars', drive: RWD, trany: 'Automatic (S8)', cylinders: 4, displ: 2.0, premium: true, mpg: [26, 35, 29] },
  { make: 'BMW', model: '328d', powertrain: 'diesel', from: 2014, to: 2018, vClass: 'Compact Cars', drive: RWD, trany: 'Automatic (S8)', cylinders: 4, displ: 2.0, mpg: [31, 43, 36] },
  { make: 'BMW', model: 'i4 eDrive40 Gran Coupe', powertrain: 'electric', from: 2022, vClass: 'Midsize Cars', drive: RWD, trany: DIRECT, evMotor: '250 kW AC Synchronous', mpg: [109, 108, 109], kwh: [31, 31, 31], range: 301 },
  { make: 'BMW', model: 'X5 xDrive50e', powertrain: 'plugInHybrid', from: 2024, vClass: 'Standard Sport Utility Vehicle 4WD', drive: AWD, trany: 'Automatic (S8)', cylinders: 6, displ: 3.0, evMotor: '145 kW AC Synchronous', premium: true, mpg: [22, 23, 22], kwh: [50, 54, 52], range: 470, electricRange: 40 },
  // Mercedes-Benz
  { make: 'Mercedes-Benz', model: 'C300', powertrain: 'gasoline', from: 2008, vClass: 'Compact Cars', drive: RWD, trany: 'Automatic (A9)', cylinders: 4, displ: 2.0, premium: true, mpg: [25, 35, 29] },
  { make: 'Mercedes-Benz', model: 'E250 BlueTEC', powertrain: 'diesel', from: 2014, to: 2016, vClass: 'Midsize Cars', drive: RWD, trany: 'Automatic (A7)', cylinders: 4, displ: 2.1, mpg: [28, 42, 33] },
  { make: 'Mercedes-Benz', model: 'GLE350 4matic', powertrain: 'gasoline', from: 2016, vClass: 'Standard Sport Utility Vehicle 4WD', drive: AWD, trany: 'Automatic (A9)', cylinders: 4, displ: 2.0, premium: true, mpg: [19, 26, 22] },
  { make: 'Mercedes-Benz', model: 'EQS 450+', powertrain: 'electric', from: 2022, vClass: 'Large Cars', drive: RWD, trany: DIRECT, evMotor: '245 kW AC PMSM', mpg: [97, 107, 101], kwh: [35, 31, 33], range: 350 },
  // Audi
  { make: 'Audi', model: 'A4 quattro', powertrain: 'gasoline', from: 1996, vClass: 'Compact Cars', drive: AWD, trany: 'Automatic (AM-S7)', cylinders: 4, displ: 2.0, premium: true, mpg: [25, 34, 28] },
  { make: 'Audi', model: 'Q4 e-tron quattro', powertrain: 'electric', from: 2022, vClass: 'Small Sport Utility Vehicle 4WD', drive: AWD, trany: DIRECT, evMotor: '80 kW and 150 kW AC PMSM', mpg: [99, 87, 93], kwh: [34, 39, 36], range: 258 },
  { make: 'Audi', model: 'Q5 TFSI e quattro', powertrain: 'plugInHybrid', from: 2020, vClass: 'Small Sport Utility Vehicle 4WD', drive: AWD, trany: 'Automatic (AM-S7)', cylinders: 4, displ: 2.0, evMotor: '105 kW AC PMSM', premium: true, mpg: [24, 27, 25], kwh: [53, 55, 54], range: 390, electricRange: 23 },
  // Volvo
  { make: 'Volvo', model: 'XC60 B5 AWD', powertrain: 'gasoline', from: 2010, vClass: 'Small Sport Utility Vehicle 4WD', drive: AWD, trany: 'Automatic (S8)', cylinders: 4, displ: 2.0, premium: true, mpg: [22, 28, 24] },
  { make: 'Volvo', model: 'XC40 Recharge', powertrain: 'electric', from: 2021, vClass: 'Small Sport Utility Vehicle 4WD', drive: AWD, trany: DIRECT, evMotor: '150 kW and 150 kW AC PMSM', mpg: [92, 79, 85], kwh: [37, 43, 40], range: 223 },
  { make: 'Volvo', model: 'XC90 T8 AWD Recharge', powertrain: 'plugInHybrid', from: 2016, vClass: 'Standard Sport Utility Vehicle 4WD', drive: AWD, trany: 'Automatic (S8)', cylinders: 4, displ: 2.0, evMotor: '107 kW AC PMSM', premium: true, mpg: [26, 28, 27], kwh: [55, 56, 55], range: 520, electricRange: 32 },
  // Mazda
  { make: 'Mazda', model: '3 4-Door', powertrain: 'gasoline', from: 2004, vClass: 'Compact Cars', drive: FWD, trany: 'Automatic (S6)', cylinders: 4, displ: 2.5, mpg: [27, 36, 30] },
  { make: 'Mazda', model: 'CX-5 AWD', powertrain: 'gasoline', from: 2013, vClass: 'Small Sport Utility Vehicle 4WD', drive: AWD, trany: 'Automatic (S6)', cylinders: 4, displ: 2.5, mpg: [24, 30, 26] },
  { make: 'Mazda', model: 'MX-5', powertrain: 'gasoline', from: 1995, vClass: 'Two Seaters', drive: RWD, trany: 'Manual 6-spd', cylinders: 4, displ: 2.0, premium: true, mpg: [26, 34, 29] },
  // Subaru
  { make: 'Subaru', model: 'Outback AWD', powertrain: 'gasoline', from: 1995, vClass: 'Small Sport Utility Vehicle 4WD', drive: AWD, trany: CVT, cylinders: 4, displ: 2.5, mpg: [26, 32, 28] },
  { make: 'Subaru', model: 'Crosstrek AWD', powertrain: 'gasoline', from: 2013, vClass: 'Small Sport Utility Vehicle 4WD', drive: AWD, trany: CVT, cylinders: 4, displ: 2.0, mpg: [27, 34, 29] },
  { make: 'Subaru', model: 'Solterra AWD', powertrain: 'electric', from: 2023, vClass: 'Small Sport Utility Vehicle 4WD', drive: AWD, trany: DIRECT, evMotor: '80 kW and 80 kW AC PMSM', mpg: [104, 86, 95], kwh: [32, 39, 36], range: 222 },
  // Nissan
  { make: 'Nissan', model: 'Leaf', powertrain: 'electric', from: 2011, vClass: 'Midsize Cars', drive: FWD, trany: DIRECT, evMotor: '110 kW AC PMSM', mpg: [123, 99, 111], kwh: [27, 34, 30], range: 149 },
  { make: 'Nissan', model: 'Altima', powertrain: 'gasoline', from: 1995, vClass: 'Midsize Cars', drive: FWD, trany: CVT, cylinders: 4, displ: 2.5, mpg: [27, 39, 32] },
  { make: 'Nissan', model: 'Rogue AWD', powertrain: 'gasoline', from: 2008, vClass: 'Small Sport Utility Vehicle 4WD', drive: AWD, trany: CVT, cylinders: 3, displ: 1.5, mpg: [28, 34, 30] },
  // Porsche
  { make: 'Porsche', model: '911 Carrera', powertrain: 'gasoline', from: 1995, vClass: 'Minicompact Cars', drive: RWD, trany: 'Automatic (AM-S8)', cylinders: 6, displ: 3.0, premium: true, mpg: [18, 24, 20] },
  { make: 'Porsche', model: 'Taycan', powertrain: 'electric', from: 2020, vClass: 'Large Cars', drive: RWD, trany: 'Automatic (A2)', evMotor: '300 kW AC PMSM', mpg: [79, 84, 81], kwh: [43, 40, 42], range: 246 },
  { make: 'Porsche', model: 'Cayenne E-Hybrid', powertrain: 'plugInHybrid', from: 2015, vClass: 'Standard Sport Utility Vehicle 4WD', drive: AWD, trany: 'Automatic (S8)', cylinders: 6, displ: 3.0, evMotor: '130 kW AC PMSM', premium: true, mpg: [20, 23, 21], kwh: [60, 64, 62], range: 460, electricRange: 15 },
]
