"use client";

import * as React from "react";
import { MapPin } from "lucide-react";
import { GeoPoint } from "@/types/domain";

type Marker = {
  id: string;
  label: string;
  latitude: number;
  longitude: number;
};

function pointToMarker(id: string, label: string, point?: GeoPoint): Marker | null {
  if (!point) {
    return null;
  }

  return {
    id,
    label,
    longitude: point.coordinates[0],
    latitude: point.coordinates[1]
  };
}

export function GoogleMap({
  markers,
  heightClass = "h-80"
}: {
  markers: Marker[];
  heightClass?: string;
}) {
  const mapRef = React.useRef<HTMLDivElement | null>(null);
  const mapInstance = React.useRef<google.maps.Map | null>(null);
  const markerInstances = React.useRef<google.maps.Marker[]>([]);
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  React.useEffect(() => {
    if (!apiKey || !mapRef.current || markers.length === 0) {
      return;
    }

    const load = async () => {
      if (!window.google?.maps) {
        await new Promise<void>((resolve, reject) => {
          const existing = document.querySelector<HTMLScriptElement>("script[data-safeher-google-maps]");
          if (existing) {
            existing.addEventListener("load", () => resolve());
            existing.addEventListener("error", () => reject(new Error("Google Maps failed to load")));
            return;
          }

          const script = document.createElement("script");
          script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}`;
          script.async = true;
          script.defer = true;
          script.dataset.safeherGoogleMaps = "true";
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Google Maps failed to load"));
          document.head.appendChild(script);
        });
      }

      const center = { lat: markers[0].latitude, lng: markers[0].longitude };
      mapInstance.current =
        mapInstance.current ??
        new window.google.maps.Map(mapRef.current!, {
          center,
          zoom: 14,
          disableDefaultUI: true,
          zoomControl: true,
          mapTypeControl: false
        });

      mapInstance.current.setCenter(center);
      markerInstances.current.forEach((marker) => marker.setMap(null));
      markerInstances.current = markers.map(
        (marker) =>
          new window.google.maps.Marker({
            map: mapInstance.current,
            position: { lat: marker.latitude, lng: marker.longitude },
            title: marker.label
          })
      );
    };

    void load();
  }, [apiKey, markers]);

  if (!apiKey || markers.length === 0) {
    return (
      <div className={`${heightClass} flex items-center justify-center rounded-lg border bg-muted/50 p-6 text-center`}>
        <div>
          <MapPin className="mx-auto mb-3 h-8 w-8 text-primary" />
          <p className="text-sm font-semibold">{markers.length ? "Google Maps key required" : "No location available"}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {markers.length
              ? "Set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to render the live map."
              : "Location markers will appear here when the backend provides coordinates."}
          </p>
        </div>
      </div>
    );
  }

  return <div ref={mapRef} className={`${heightClass} rounded-lg border`} aria-label="Google map" />;
}

export { pointToMarker };
