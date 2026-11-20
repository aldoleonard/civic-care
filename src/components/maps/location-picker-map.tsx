"use client";

import * as React from "react";
import L from "leaflet";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import {
  KABUPATEN_CIREBON_CENTER,
  KABUPATEN_CIREBON_DEFAULT_ZOOM,
  KABUPATEN_CIREBON_FLY_TO_ZOOM,
  createPickerPinIcon,
} from "@/components/maps/map-icons";

export interface LocationPickerInnerProps {
  latitude: number;
  longitude: number;
  flyToTrigger: number;
  onSelect: (lat: number, lng: number) => void;
}

function ClickListener({
  onSelect,
}: {
  onSelect: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(event) {
      onSelect(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

function DistrictFlyController({
  latitude,
  longitude,
  flyToTrigger,
}: {
  latitude: number;
  longitude: number;
  flyToTrigger: number;
}) {
  const map = useMap();
  const prevTrigger = React.useRef(flyToTrigger);

  React.useEffect(() => {
    if (flyToTrigger !== prevTrigger.current) {
      prevTrigger.current = flyToTrigger;
      map.flyTo([latitude, longitude], KABUPATEN_CIREBON_FLY_TO_ZOOM, {
        duration: 0.65,
      });
    }
  }, [flyToTrigger, latitude, longitude, map]);

  return null;
}

export default function LocationPickerLeafletMap({
  latitude,
  longitude,
  flyToTrigger,
  onSelect,
}: LocationPickerInnerProps) {
  const pickerIcon = React.useMemo(() => createPickerPinIcon(), []);
  const initialCenter: [number, number] =
    Number.isFinite(latitude) && Number.isFinite(longitude)
      ? [latitude, longitude]
      : KABUPATEN_CIREBON_CENTER;

  return (
    <div className="relative h-[320px] w-full overflow-hidden rounded-lg border border-zinc-200 sm:h-[360px]">
      <MapContainer
        center={initialCenter}
        zoom={KABUPATEN_CIREBON_DEFAULT_ZOOM}
        className="z-0 h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickListener onSelect={onSelect} />
        <DistrictFlyController
          latitude={latitude}
          longitude={longitude}
          flyToTrigger={flyToTrigger}
        />
        <Marker
          position={[latitude, longitude]}
          icon={pickerIcon}
          draggable
          eventHandlers={{
            dragend: (event) => {
              const marker = event.target as L.Marker;
              const pos = marker.getLatLng();
              onSelect(pos.lat, pos.lng);
            },
          }}
        />
      </MapContainer>
    </div>
  );
}
