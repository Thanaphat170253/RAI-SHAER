"use client";

import { useEffect, useState } from "react";
import {
  APIProvider,
  AdvancedMarker,
  Map,
  useMap,
  type MapMouseEvent,
} from "@vis.gl/react-google-maps";
import styles from "./provider.module.css";

export type LatLng = { lat: number; lng: number };

const DEFAULT_CENTER: LatLng = { lat: 16.4419, lng: 102.836 }; // ขอนแก่น

// เลื่อนแผนที่ไปยังตำแหน่งที่กำหนด
function PanTo({ target }: { target: LatLng | null }) {
  const map = useMap();
  useEffect(() => {
    if (!map || !target) return;
    map.panTo(target);
    map.setZoom(17);
  }, [map, target]);
  return null;
}

type Props = {
  value: LatLng | null;
  onChange: (value: LatLng) => void;
};

export default function LocationPicker({ value, onChange }: Props) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const [focus, setFocus] = useState<LatLng | null>(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState("");

  if (!apiKey) {
    return (
      <p className={styles.mapError}>
        ยังไม่พบ NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ในไฟล์ .env.local
      </p>
    );
  }

  // ปักหมุดจากตำแหน่ง GPS ของเครื่อง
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
    <APIProvider apiKey={apiKey} language="th" region="TH">
      <div className={styles.mapBox}>
        <Map
          style={{ width: "100%", height: "100%" }}
          defaultCenter={DEFAULT_CENTER}
          defaultZoom={12}
          mapId={process.env.NEXT_PUBLIC_GOOGLE_MAP_ID || "DEMO_MAP_ID"}
          gestureHandling="cooperative"
          disableDefaultUI
          zoomControl
          mapTypeControl
          fullscreenControl
          clickableIcons={false}
          onClick={(e: MapMouseEvent) => {
            const p = e.detail.latLng;
            if (p) onChange({ lat: p.lat, lng: p.lng });
          }}
        >
          {value && (
            <AdvancedMarker
              position={value}
              draggable
              onDragEnd={(e) => {
                if (e.latLng) onChange({ lat: e.latLng.lat(), lng: e.latLng.lng() });
              }}
            />
          )}
          <PanTo target={focus} />
        </Map>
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
        <button type="button" className={styles.locateBtn} onClick={locateMe} disabled={locating}>
          {locating ? "กำลังหาตำแหน่ง..." : "ใช้ตำแหน่งปัจจุบัน"}
        </button>
      </div>

      {geoError && <p className={styles.mapError}>{geoError}</p>}
    </APIProvider>
  );
}