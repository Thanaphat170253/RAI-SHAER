"use client";

import { useEffect, useState } from "react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import styles from "./sugarcane.module.css";

export type LatLng = { lat: number; lng: number };
const SAKAEO_CENTER: LatLng = { lat: 13.8053, lng: 102.0645 };

const pinIcon = L.divIcon({
  className: "",
  html: `<svg width="36" height="46" viewBox="0 0 36 46" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 0C8.06 0 0 8.06 0 18c0 13.5 18 28 18 28s18-14.5 18-28C36 8.06 27.94 0 18 0Z" fill="#0b6e4f"/>
    <circle cx="18" cy="18" r="7" fill="#fff"/>
  </svg>`,
  iconSize: [36, 46],
  iconAnchor: [18, 44],
});

function ClickToPick({ onPick }: { onPick: (p: LatLng) => void }) {
  useMapEvents({
    click(e) {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

function FlyTo({ target }: { target: LatLng | null }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo(target, 15);
  }, [map, target]);
  return null;
}

export default function SugarcaneMap({ value, onChange }: { value: LatLng | null; onChange: (v: LatLng) => void }) {
  const [mounted, setMounted] = useState(false);
  const [focus, setFocus] = useState<LatLng | null>(null);
  const [satellite, setSatellite] = useState(false);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  const locateMe = () => {
    if (!navigator.geolocation) {
      setGeoError("เบราว์เซอร์นี้ไม่รองรับการหาตำแหน่ง");
      return;
    }
    setLocating(true);
    setGeoError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const p = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        onChange(p);
        setFocus(p);
        setLocating(false);
      },
      () => {
        setGeoError("หาตำแหน่งไม่ได้ กรุณาแตะบนแผนที่แทน");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <>
      <div className={styles.mapBox}>
        {mounted && (
          <MapContainer
            key="sugarcane-map"
            center={value ?? SAKAEO_CENTER}
            zoom={value ? 15 : 11}
            scrollWheelZoom={false}
            style={{ width: "100%", height: "100%" }}
          >
            {satellite ? (
              <TileLayer
                key="satellite"
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                attribution="Tiles &copy; Esri"
                maxNativeZoom={18}
                maxZoom={19}
              />
            ) : (
              <TileLayer
                key="street"
                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                maxZoom={19}
              />
            )}

            <ClickToPick onPick={onChange} />
            <FlyTo target={focus} />

            {value && (
              <Marker
                position={value}
                icon={pinIcon}
                draggable
                eventHandlers={{
                  dragend: (e) => {
                    const p = (e.target as L.Marker).getLatLng();
                    onChange({ lat: p.lat, lng: p.lng });
                  },
                }}
              />
            )}
          </MapContainer>
        )}
      </div>

      <div className={styles.mapBar}>
        <span className={styles.coords}>
          {value ? `พิกัด: ${value.lat.toFixed(4)}, ${value.lng.toFixed(4)}` : "แตะบนแผนที่เพื่อปักหมุดจุดกองใบอ้อย"}
        </span>
        <div className={styles.mapActions}>
          <button type="button" className={styles.locateBtn} onClick={() => setSatellite((s) => !s)}>
            {satellite ? "แผนที่ปกติ" : "ภาพดาวเทียม"}
          </button>
          <button type="button" className={styles.locateBtn} onClick={locateMe} disabled={locating}>
            {locating ? "กำลังหา..." : "ตำแหน่งปัจจุบัน"}
          </button>
        </div>
      </div>
      {geoError && <p className={styles.mapError}>{geoError}</p>}
    </>
  );
}