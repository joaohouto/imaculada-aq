export interface GeoCoordinates {
  readonly lat: number;
  readonly lng: number;
}

function toValidCoords(latStr: string, lngStr: string): GeoCoordinates | null {
  const lat = Number(latStr);
  const lng = Number(lngStr);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

/**
 * Extrai coordenadas (lat, lng) de links comuns do Google Maps sem fazer
 * nenhuma requisição de rede (função pura).
 * Suporta formatos:
 * - https://www.google.com/maps/@-20.4712,-55.7871,17z
 * - https://www.google.com/maps/place/.../@-20.4712,-55.7871,17z
 * - https://www.google.com/maps/place/...!3d-20.4712!4d-55.7871
 * - https://maps.google.com/?q=-20.4712,-55.7871
 * - https://www.google.com/maps/search/?api=1&query=-20.4712,-55.7871
 */
export function extractCoordinatesFromGoogleMapsUrl(
  rawUrl: string,
): GeoCoordinates | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Formato !3dLAT!4dLNG (pin exato do lugar)
  const bangMatch = /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/.exec(trimmed);
  if (bangMatch?.[1] && bangMatch[2]) {
    const coords = toValidCoords(bangMatch[1], bangMatch[2]);
    if (coords) return coords;
  }

  // Formato @LAT,LNG
  const atMatch = /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(trimmed);
  if (atMatch?.[1] && atMatch[2]) {
    const coords = toValidCoords(atMatch[1], atMatch[2]);
    if (coords) return coords;
  }

  // Formato query param ?q=LAT,LNG ou ?query=LAT,LNG ou ?ll=LAT,LNG
  try {
    const url = new URL(trimmed);
    for (const key of ["q", "query", "ll"]) {
      const val = url.searchParams.get(key);
      if (!val) continue;
      const pairMatch = /^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/.exec(
        val.trim(),
      );
      if (pairMatch?.[1] && pairMatch[2]) {
        const coords = toValidCoords(pairMatch[1], pairMatch[2]);
        if (coords) return coords;
      }
    }
  } catch {
    return null;
  }

  return null;
}
