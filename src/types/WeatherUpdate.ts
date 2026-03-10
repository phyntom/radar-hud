import type { BaseMessage } from "./MessageType";

export interface WindLayer {
    altitude: string; // in feet
    direction: string; // in degrees
    speed: string; // in knots
}

export interface WeatherUpdate extends BaseMessage {
    type: 'weather_update';
    wind_layers: WindLayer[];
    celciusTemperature: string; // in Celsius
    ftpsecGustSpeed: string;
    ftpsecGustSpread: string;
    percentHumidity?: string;
    visibilityStatuteMiles?: string;
}
