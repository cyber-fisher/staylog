import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import { GlassCounter } from "@/components/liquid-glass/glass-counter";
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
} from "@/components/liquid-glass/glass-button-group";
import { useStaylog } from "../store/staylog";
import {
  aggregateCities,
  aggregateHotels,
  distanceKm,
  totalTravelKm,
  type HotelAgg,
} from "../lib/stats";
import { inChina, wgs84ToGcj02 } from "../lib/amap";
import { geocodeCity } from "../lib/geocode";
import { GROUP_META, type LoyaltyGroup } from "../types";
import EmptyState from "../components/EmptyState";
import { IconPlus } from "../components/Icons";

const AMAP_TILES = [1, 2, 3, 4].map(
  (n) =>
    `https://webrd0${n}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=7&x={x}&y={y}&z={z}`
);

const CHINA_CENTER: [number, number] = [108.5, 33.5];
const CHINA_ZOOM = 4.5;

const GROUP_HEX: Record<LoyaltyGroup, string> = {
  hilton: "#4b86e8",
  huazhu: "#e6814e",
  marriott: "#e0635a",
  hyatt: "#34b8a8",
  ihg: "#d98c3a",
  accor: "#9b85e8",
  other: "#d6b25e",
};
const BRASS = "#d6b25e";

function buildStyle(): maplibregl.StyleSpecification {
  return {
    version: 8,
    sources: {
      amap: {
        type: "raster",
        tiles: AMAP_TILES,
        tileSize: 256,
        minzoom: 3,
        maxzoom: 18,
        attribution: "© 高德地图",
      },
    },
    layers: [
      {
        id: "bg",
        type: "background",
        paint: {
          "background-color": "#e5e9ef",
        },
      },
      { id: "amap", type: "raster", source: "amap" },
    ],
  };
}

function escapeHtml(s: string): string {
  return s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!
  );
}

function isDomestic(country: string | undefined): boolean {
  if (!country) return true;
  return country.includes("中国") || country.includes("中华人民共和国");
}

function markerHtml(h: HotelAgg, color: string): string {
  const nightText = h.nights > 1 ? `${h.nights}晚` : h.visits > 1 ? `${h.visits}次` : "";
  return (
    `<div class="map-footprint-marker" style="--marker-color:${color}">` +
    `<div class="mfm-glow"></div>` +
    `<div class="mfm-core ${nightText ? "has-text" : "is-dot"}">` +
    `<span class="mfm-dot"></span>` +
    (nightText ? `<span class="mfm-label mono">${nightText}</span>` : "") +
    `</div>` +
    `<div class="mfm-hover-card">` +
    `<span class="mhc-name">${escapeHtml(h.hotelName)}</span>` +
    `<span class="mhc-meta">${escapeHtml(h.city)} · ${h.nights}晚</span>` +
    `</div>` +
    `</div>`
  );
}

function IconMinus() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round">
      <path d="M5 12h14" />
    </svg>
  );
}

function IconFit() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 3H5a2 2 0 0 0-2 2v3" />
      <path d="M16 3h3a2 2 0 0 1 2 2v3" />
      <path d="M8 21H5a2 2 0 0 1-2-2v-3" />
      <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  );
}

function IconLayers() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 12 9 5 9-5" />
      <path d="m3 16 9 5 9-5" />
    </svg>
  );
}

export default function MapPage() {
  const stays = useStaylog((s) => s.stays);
  const updateStay = useStaylog((s) => s.updateStay);
  const navigate = useNavigate();
  const navRef = useRef(navigate);
  navRef.current = navigate;

  const mapRef = useRef<maplibregl.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  const hotels = useMemo(() => aggregateHotels(stays).filter((h) => h.lat != null), [stays]);
  const hotelsRef = useRef(hotels);
  hotelsRef.current = hotels;
  const cities = useMemo(() => aggregateCities(stays), [stays]);
  const located = cities.filter((c) => c.lat != null);

  const [activeCity, setActiveCity] = useState<string | null>(null);
  const [geocoding, setGeocoding] = useState<{ done: number; total: number } | null>(null);
  const [cityQuery, setCityQuery] = useState("");
  const [citySort, setCitySort] = useState<"nights" | "name">("nights");
  const [legendOpen, setLegendOpen] = useState(false);
  const backfillRan = useRef(false);
  const didFit = useRef(false);

  const homeBase = located[0];
  const farthest = useMemo(() => {
    if (!homeBase || located.length < 2) return null;
    let best = null as null | { city: string; km: number };
    for (const c of located.slice(1)) {
      const km = distanceKm(homeBase.lat!, homeBase.lng!, c.lat!, c.lng!);
      if (!best || km > best.km) best = { city: c.city, km };
    }
    return best;
  }, [located, homeBase]);

  const shownCities = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    const filtered = q ? cities.filter((c) => c.city.toLowerCase().includes(q)) : cities;
    const sorted = [...filtered];
    if (citySort === "name") sorted.sort((a, b) => a.city.localeCompare(b.city, "zh"));
    else sorted.sort((a, b) => b.nights - a.nights);
    return sorted;
  }, [cities, cityQuery, citySort]);

  const unlocatedCount = useMemo(() => cities.filter((c) => c.lat == null).length, [cities]);
  const travelKm = useMemo(() => totalTravelKm(cities), [cities]);
  const countryCount = useMemo(() => new Set(stays.map((s) => s.country)).size, [stays]);
  const legendGroups = useMemo(() => {
    const present = new Set<LoyaltyGroup>(stays.map((s) => s.group));
    const ordered = (Object.keys(GROUP_META) as LoyaltyGroup[]).filter((g) => present.has(g));
    return ordered.length > 0 ? ordered : (Object.keys(GROUP_META) as LoyaltyGroup[]);
  }, [stays]);

  function project(lng: number, lat: number): [number, number] {
    return wgs84ToGcj02(lng, lat);
  }

  function openHotelPopup(map: maplibregl.Map, h: HotelAgg) {
    const meta = GROUP_META[h.group as LoyaltyGroup] || GROUP_META.other;
    const rating = h.avgRating != null ? ` · ★ ${h.avgRating}` : "";
    const html =
      `<div class="map-popup">` +
      `<div class="mp-title serif">${escapeHtml(h.hotelName)}</div>` +
      `<div class="mp-meta"><span class="chip ${meta.className}">${escapeHtml(meta.short)}</span>` +
      `<span class="sub">${escapeHtml(h.city)} · 住过 ${h.visits} 次 · 共 ${h.nights} 晚${rating}</span></div>` +
      `<button class="map-popup-cta" data-hotel="${escapeHtml(h.hotelName)}">查看入住记录 →</button>` +
      `</div>`;
    new maplibregl.Popup({ offset: 16, closeButton: true })
      .setLngLat(project(h.lng!, h.lat!))
      .setHTML(html)
      .addTo(map);
  }

  function syncMarkers() {
    const map = mapRef.current;
    if (!map) return;
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];
    for (const h of hotelsRef.current) {
      const color = GROUP_HEX[h.group as LoyaltyGroup] ?? BRASS;
      const el = document.createElement("div");
      el.innerHTML = markerHtml(h, color);
      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        openHotelPopup(map, h);
      });
      const marker = new maplibregl.Marker({
        element: el.firstElementChild as HTMLElement,
        anchor: "center",
      })
        .setLngLat(project(h.lng!, h.lat!))
        .addTo(map);
      markersRef.current.push(marker);
    }
  }

  useEffect(() => {
    if (!containerRef.current || stays.length === 0) return;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: buildStyle(),
      center: CHINA_CENTER,
      zoom: CHINA_ZOOM,
      minZoom: 3.5,
      maxZoom: 18,
      attributionControl: { compact: true },
    });
    mapRef.current = map;

    syncMarkers();
    if (hotelsRef.current.length > 0) {
      didFit.current = true;
      fitToHotels(0);
    }

    const container = map.getContainer();
    const onDelegatedClick = (e: MouseEvent) => {
      const btn = (e.target as HTMLElement).closest("[data-hotel]") as HTMLElement | null;
      if (btn) navRef.current(`/stays?q=${encodeURIComponent(btn.dataset.hotel!)}`);
    };
    container.addEventListener("click", onDelegatedClick);

    return () => {
      container.removeEventListener("click", onDelegatedClick);
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stays.length === 0]);

  useEffect(() => {
    if (!mapRef.current) return;
    syncMarkers();
    if (!didFit.current && hotels.length > 0) {
      didFit.current = true;
      fitToHotels(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hotels]);

  useEffect(() => {
    if (backfillRan.current) return;
    const pending = stays.filter(
      (s) => s.lat == null && s.city?.trim() && isDomestic(s.country)
    );
    if (pending.length === 0) return;
    backfillRan.current = true;

    let cancelled = false;
    (async () => {
      setGeocoding({ done: 0, total: pending.length });
      for (let i = 0; i < pending.length; i++) {
        if (cancelled) return;
        const s = pending[i];
        const r = await geocodeCity(`${s.city} ${s.country || ""}`.trim());
        if (cancelled) return;
        if (r) updateStay(s.id, { lat: r.lat, lng: r.lng });
        setGeocoding({ done: i + 1, total: pending.length });
        if (i < pending.length - 1) await new Promise((res) => setTimeout(res, 300));
      }
      if (!cancelled) setGeocoding(null);
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stays]);

  function flyToCity(city: string, lat: number, lng: number) {
    setActiveCity(city);
    mapRef.current?.flyTo({ center: project(lng, lat), zoom: 10, duration: 1400 });
  }

  function fitToHotels(duration: number) {
    const map = mapRef.current;
    if (!map) return;
    const domestic = hotelsRef.current.filter((h) => inChina(h.lng!, h.lat!));
    if (domestic.length > 1) {
      const bounds = new maplibregl.LngLatBounds();
      domestic.forEach((x) => bounds.extend(project(x.lng!, x.lat!)));
      map.fitBounds(bounds, { padding: 72, minZoom: 4, maxZoom: 8, duration });
    } else if (domestic.length === 1) {
      map.flyTo({ center: project(domestic[0].lng!, domestic[0].lat!), zoom: 9, duration });
    } else if (hotelsRef.current.length > 0) {
      const bounds = new maplibregl.LngLatBounds();
      hotelsRef.current.forEach((x) => bounds.extend(project(x.lng!, x.lat!)));
      map.fitBounds(bounds, { padding: 72, minZoom: 2, maxZoom: 8, duration });
    } else {
      map.flyTo({ center: CHINA_CENTER, zoom: CHINA_ZOOM, duration });
    }
  }

  function resetView() {
    setActiveCity(null);
    fitToHotels(800);
  }

  if (stays.length === 0) {
    return (
      <main className="page">
        <div className="page-head">
          <h1 className="serif">足迹地图</h1>
        </div>
        <EmptyState />
      </main>
    );
  }

  return (
    <main className="page-full">
      <div className="map-layout">
        <aside className="map-side">
          <div className="map-side-head">
            <h2 className="serif">城市足迹</h2>
            <GlassTabs
              aria-label="城市排序"
              size="sm"
              value={citySort}
              onValueChange={(v) => setCitySort(v)}
              options={[
                { value: "nights", label: "晚数" },
                { value: "name", label: "名称" },
              ]}
            />
          </div>
          <input
            className="map-city-search"
            type="search"
            value={cityQuery}
            onChange={(e) => setCityQuery(e.target.value)}
            placeholder="搜索城市…"
            aria-label="搜索城市"
          />
          {unlocatedCount > 0 && (
            <div className="map-unlocated-tip">
              {unlocatedCount} 座城市未定位，补全城市名可自动上图
            </div>
          )}
          <div className="city-list">
            {shownCities.map((c) => (
              <button
                key={c.city}
                className={"city-row" + (activeCity === c.city ? " active" : "")}
                disabled={c.lat == null}
                aria-current={activeCity === c.city ? "true" : undefined}
                onClick={() => c.lat != null && flyToCity(c.city, c.lat, c.lng!)}
                title={
                  c.lat == null
                    ? "此城市未定位（编辑住宿记录补全城市名可自动定位）"
                    : `定位到${c.city}`
                }
              >
                <i
                  className="city-dot"
                  style={{ background: GROUP_HEX[c.topGroup as LoyaltyGroup] ?? BRASS }}
                />
                <span>{c.city}</span>
                <span className="c-visits">{c.stays} 次</span>
                <span className="n mono">{c.nights} 晚</span>
              </button>
            ))}
            {shownCities.length === 0 && (
              <div className="map-city-empty">未找到匹配的城市</div>
            )}
          </div>
        </aside>

        <div className="map-main">
          <div ref={containerRef} style={{ position: "absolute", inset: 0 }} />

          {/* 浮动液态玻璃足迹统计 HUD */}
          <div className="map-hud-wrap">
            <GlassCard live surface="frosted" tintAmount="default" className="rounded-[22px] px-4 py-3">
              <div className="map-hud-row">
                <div className="map-hud-item">
                  <b className="mono"><GlassCounter value={cities.length} /></b>
                  <span>城</span>
                </div>
                <span className="map-hud-sep" aria-hidden="true" />
                <div className="map-hud-item">
                  <b className="mono"><GlassCounter value={countryCount} /></b>
                  <span>国/地区</span>
                </div>
                <span className="map-hud-sep" aria-hidden="true" />
                <div className="map-hud-item">
                  <b className="mono"><GlassCounter value={hotels.length} /></b>
                  <span>酒店</span>
                </div>
                {travelKm > 0 && (
                  <>
                    <span className="map-hud-sep" aria-hidden="true" />
                    <div className="map-hud-item">
                      <span>累计</span>
                      <b className="mono"><GlassCounter value={travelKm} /></b>
                      <span>km</span>
                    </div>
                  </>
                )}
                {farthest && (
                  <>
                    <span className="map-hud-sep hidden sm:block" aria-hidden="true" />
                    <div className="map-hud-item hidden sm:flex">
                      <span>最远 {farthest.city}</span>
                      <b className="mono">{farthest.km.toLocaleString()}</b>
                      <span>km</span>
                    </div>
                  </>
                )}
              </div>
            </GlassCard>
          </div>

          {geocoding && (
            <div className="map-geocoding" role="status">
              正在定位 <b className="mono">{geocoding.done}/{geocoding.total}</b> 家酒店…
            </div>
          )}

          {/* 浮动垂直液态玻璃地图控制组 */}
          <div className="map-controls-wrap">
            {legendOpen && (
              <GlassCard live surface="frosted" tintAmount="default" className="rounded-[18px] p-3.5">
                <div className="map-legend-card">
                  {legendGroups.map((g) => (
                    <span key={g}>
                      <i style={{ background: GROUP_HEX[g] }} />
                      {GROUP_META[g].short}
                    </span>
                  ))}
                  <span className="map-legend-note">数字代表入住晚数</span>
                </div>
              </GlassCard>
            )}

            <GlassButtonGroup orientation="vertical" size="lg" aria-label="地图控制">
              <GlassButtonGroupItem
                aria-label="放大地图"
                className="px-0"
                onClick={() => mapRef.current?.zoomIn()}
              >
                <IconPlus width={16} height={16} />
              </GlassButtonGroupItem>
              <GlassButtonGroupItem
                aria-label="缩小地图"
                className="px-0"
                onClick={() => mapRef.current?.zoomOut()}
              >
                <IconMinus />
              </GlassButtonGroupItem>
              <GlassButtonGroupSeparator />
              <GlassButtonGroupItem
                aria-label="重置视图到全部酒店"
                className="px-0"
                onClick={resetView}
              >
                <IconFit />
              </GlassButtonGroupItem>
              <GlassButtonGroupItem
                aria-label="切换图例"
                aria-pressed={legendOpen}
                className={`px-0 ${legendOpen ? "text-[var(--gold)]" : ""}`}
                onClick={() => setLegendOpen((v) => !v)}
              >
                <IconLayers />
              </GlassButtonGroupItem>
            </GlassButtonGroup>
          </div>
        </div>
      </div>
    </main>
  );
}
