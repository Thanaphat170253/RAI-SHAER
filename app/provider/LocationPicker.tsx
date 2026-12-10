"use client";

import { useEffect, useState } from "react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import styles from "./provider.module.css";

export type LatLng = { lat: number; lng: number };

const DEFAULT_CENTER: LatLng = { lat: 16.4419, lng: 102.836 }; // ขอนแก่น

// หมุดสีเขียวตามธีมเว็บ (ไม่ต้องโหลดรูปจากภายนอก)
const pinIcon = L.divIcon({
  className: "",
  html: `<svg width="36" height="46" viewBox="0 0 36 46" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 0C8.06 0 0 8.06 0 18c0 13.5 18 28 18 28s18-14.5 18-28C36 8.06 27.94 0 18 0Z" fill="#0b6e4f"/>
    <circle cx="18" cy="18" r="7" fill="#fff"/>
  </svg>`,
  iconSize: [36, 46],
  iconAnchor: [18, 44],
});

// แตะบนแผนที่เพื่อปักหมุด
function ClickToPick({ onPick }: { onPick: (p: LatLng) => void }) {
  useMapEvents({
    click(e) {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

// เลื่อนแผนที่ไปยังตำแหน่งที่กำหนด
function FlyTo({ target }: { target: LatLng | null }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo(target, 17);
  }, [map, target]);
  return null;
}

type Props = {
  value: LatLng | null;
  onChange: (value: LatLng) => void;
};

export default function LocationPicker({ value, onChange }: Props) {
  const [focus, setFocus] = useState<LatLng | null>(null);
  const [satellite, setSatellite] = useState(false);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState("");

  // ปักหมุดจาก GPS ของเครื่อง
  const locateMe = () => {
    if (!navigator.geolocation) {
      setGeoError("เบราว์เซอร์นี้ไม่รองรับการหาตำแหน่ง กรุณาแตะบนแผนที่แทน");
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
        setGeoError("หาตำแหน่งไม่ได้ กรุณาอนุญาตการเข้าถึงตำแหน่ง หรือแตะบนแผนที่แทน");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <>
      <div className={styles.mapBox}>
        <MapContainer
          center={value ?? DEFAULT_CENTER}
          zoom={value ? 16 : 12}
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
      </div>

      <div className={styles.mapBar}>
        <span className={styles.coords}>
          {value ? (
            <>
              ปักหมุดแล้ว: {value.lat.toFixed(5)}, {value.lng.toFixed(5)} ·{" "}
              <a
                href={`https://www.google.com/maps?q=${value.lat},${value.lng}`}
                target="_blank"
                rel="noreferrer"
              >
                เปิดใน Google Maps
              </a>
            </>
          ) : (
            "แตะบนแผนที่เพื่อปักหมุดจุดจอดรถ ลากหมุดเพื่อปรับตำแหน่งได้"
          )}
        </span>
        <div className={styles.mapActions}>
          <button type="button" className={styles.locateBtn} onClick={() => setSatellite((s) => !s)}>
            {satellite ? "แผนที่ปกติ" : "ภาพดาวเทียม"}
          </button>
          <button type="button" className={styles.locateBtn} onClick={locateMe} disabled={locating}>
            {locating ? "กำลังหาตำแหน่ง..." : "ใช้ตำแหน่งปัจจุบัน"}
          </button>
        </div>
      </div>

      {geoError && <p className={styles.mapError}>{geoError}</p>}
    </>
  );
}