"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";

export interface CommunityMapMarker {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly address?: string;
  readonly lat: number;
  readonly lng: number;
}

export interface CommunitiesMapProps {
  readonly communities: readonly CommunityMapMarker[];
  readonly hideDetailLink?: boolean;
  readonly mapHeightClassName?: string;
}

function buildPopupContent(
  community: CommunityMapMarker,
  hideDetailLink: boolean,
): HTMLElement {
  const wrapper = document.createElement("div");
  wrapper.style.display = "flex";
  wrapper.style.flexDirection = "column";
  wrapper.style.gap = "6px";
  wrapper.style.minWidth = "180px";
  wrapper.style.fontFamily = "var(--font-body), sans-serif";

  const title = document.createElement("strong");
  title.textContent = community.name;
  title.style.color = "var(--color-azul-profundo)";
  title.style.fontSize = "14px";
  title.style.lineHeight = "1.3";
  wrapper.appendChild(title);

  if (community.address) {
    const address = document.createElement("span");
    address.textContent = community.address;
    address.style.color = "var(--color-tinta-suave)";
    address.style.fontSize = "12px";
    address.style.lineHeight = "1.4";
    wrapper.appendChild(address);
  }

  const actions = document.createElement("div");
  actions.style.display = "flex";
  actions.style.flexWrap = "wrap";
  actions.style.gap = "12px";
  actions.style.marginTop = "2px";

  if (!hideDetailLink) {
    const detailLink = document.createElement("a");
    detailLink.href = `/comunidades/${encodeURIComponent(community.slug)}`;
    detailLink.textContent = "Ver horários";
    detailLink.style.color = "var(--color-azul-mariano)";
    detailLink.style.fontSize = "12px";
    detailLink.style.fontWeight = "600";
    detailLink.style.textDecoration = "underline";
    actions.appendChild(detailLink);
  }

  const mapsLink = document.createElement("a");
  mapsLink.href = `https://www.google.com/maps/search/?api=1&query=${community.lat},${community.lng}`;
  mapsLink.target = "_blank";
  mapsLink.rel = "noopener noreferrer";
  mapsLink.textContent = "Google Maps";
  mapsLink.style.color = "var(--color-tinta-suave)";
  mapsLink.style.fontSize = "12px";
  mapsLink.style.fontWeight = "600";
  mapsLink.style.textDecoration = "underline";
  actions.appendChild(mapsLink);

  wrapper.appendChild(actions);
  return wrapper;
}

export function CommunitiesMap({
  communities,
  hideDetailLink = false,
  mapHeightClassName = "h-[380px] w-full sm:h-[460px]",
}: CommunitiesMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || communities.length === 0) return;

    let cancelled = false;
    let mapInstance: import("leaflet").Map | null = null;

    void (async () => {
      const L = await import("leaflet");
      if (cancelled || !containerRef.current) return;

      const map = L.map(containerRef.current, {
        scrollWheelZoom: false,
      });
      mapInstance = map;

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
      }).addTo(map);

      const churchIcon = L.divIcon({
        className: "imaculada-map-pin",
        html: `<div style="display:flex;align-items:center;justify-content:center;width:34px;height:34px;background:var(--color-azul-profundo);border:2px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.35);">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="#ffffff" viewBox="0 0 256 256" aria-hidden="true">
            <path d="M228.12,145.14,192,123.47V104a8,8,0,0,0-4-7L136,67.36V48h16a8,8,0,0,0,0-16H136V16a8,8,0,0,0-16,0V32H104a8,8,0,0,0,0,16h16V67.36L68,97.05a8,8,0,0,0-4,7v19.47L27.88,145.14A8,8,0,0,0,24,152v64a8,8,0,0,0,8,8h72a8,8,0,0,0,8-8V168a16,16,0,0,1,32,0v48a8,8,0,0,0,8,8h72a8,8,0,0,0,8-8V152A8,8,0,0,0,228.12,145.14ZM64,208H40V156.53l24-14.4Zm152,0H192V142.13l24,14.4Z"></path>
          </svg>
        </div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
        popupAnchor: [0, -18],
      });

      const bounds = L.latLngBounds([]);

      for (const community of communities) {
        const coords: [number, number] = [community.lat, community.lng];
        bounds.extend(coords);

        L.marker(coords, {
          icon: churchIcon,
          title: community.name,
          alt: community.name,
        })
          .bindPopup(buildPopupContent(community, hideDetailLink))
          .addTo(map);
      }

      if (communities.length === 1) {
        const only = communities[0]!;
        map.setView([only.lat, only.lng], 15);
      } else {
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
      }
    })();

    return () => {
      cancelled = true;
      mapInstance?.remove();
    };
  }, [communities, hideDetailLink]);

  if (communities.length === 0) return null;

  return (
    <div className="relative isolate z-0 overflow-hidden border border-[var(--color-borda)] bg-[var(--color-pedra)]">
      <div
        ref={containerRef}
        role="region"
        aria-label="Mapa com a localização das comunidades da paróquia"
        className={mapHeightClassName}
      />
    </div>
  );
}
