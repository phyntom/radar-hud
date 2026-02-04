import type { BaseMessage } from "./BaseMessage";
import type { WindLayer } from "./WindLayer";

export interface WeatherUpdate extends BaseMessage {
  type: "weather_update";
  wind_layers: WindLayer[];
  celsiusTemperature: string;
  ftpsecGustSpeed: string;
  ftpsecGustSpread: string;
}
