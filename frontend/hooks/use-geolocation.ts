"use client";

import * as React from "react";
import { SosLocation } from "@/services/sos.service";

export function useGeolocation() {
  const [location, setLocation] = React.useState<SosLocation | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const requestLocation = React.useCallback(async () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not available in this browser.");
      return null;
    }

    setIsLoading(true);
    setError(null);

    return new Promise<SosLocation | null>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const nextLocation = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            speed: position.coords.speed ?? undefined,
            heading: position.coords.heading ?? undefined
          };
          setLocation(nextLocation);
          setIsLoading(false);
          resolve(nextLocation);
        },
        (geoError) => {
          setError(geoError.message);
          setIsLoading(false);
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 10000 }
      );
    });
  }, []);

  React.useEffect(() => {
    void requestLocation();
  }, [requestLocation]);

  return { location, error, isLoading, requestLocation };
}
