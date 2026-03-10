import type { WeightCategory } from "./Aircraft";

export interface AircraftStaticUpdate {
   type: 'aircraft_static_update';
   id:string;
   weightCategory: WeightCategory;
   aircraftType: string;
   specifier: string;
   class: string;
}