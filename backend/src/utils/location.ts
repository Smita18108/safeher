import { GeoPoint } from "../models/Alert";

export const toGeoPoint = (latitude: number, longitude: number): GeoPoint => ({
  type: "Point",
  coordinates: [longitude, latitude]
});
