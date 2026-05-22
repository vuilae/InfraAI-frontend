import { useEffect, useRef, useState, useCallback } from "react";
import * as XLSX from "xlsx";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// ── helpers ───────────────────────────────────────────────────────────────────
function precinctColor(num) {
  const hue = ((parseInt(num, 10) || 0) * 137.508) % 360;
  return {
    fill: `hsla(${hue},62%,52%,0.45)`,
    stroke: `hsl(${hue},65%,36%)`,
    solid: `hsl(${hue},62%,52%)`,
  };
}

function loadColor(count) {
  if (count >= 3000)
    return {
      fill: "rgba(220,38,38,0.45)",
      stroke: "#991b1b",
      solid: "#dc2626",
    };
  if (count >= 2500)
    return {
      fill: "rgba(234,179,8,0.45)",
      stroke: "#854d0e",
      solid: "#eab308",
    };
  if (count >= 1500)
    return {
      fill: "rgba(34,197,94,0.35)",
      stroke: "#15803d",
      solid: "#22c55e",
    };
  return { fill: "rgba(99,102,241,0.25)", stroke: "#4338ca", solid: "#6366f1" };
}

function parsePin(str) {
  if (!str) return null;
  try {
    const a = JSON.parse(String(str));
    if (Array.isArray(a) && a.length >= 2) return { lon: +a[0], lat: +a[1] };
  } catch (_) {}
  const m = String(str).match(/([\d.]+)[,\s]+([\d.]+)/);
  return m ? { lon: +m[1], lat: +m[2] } : null;
}

function parseBbox(ls, las) {
  try {
    const lo = JSON.parse(String(ls)),
      la = JSON.parse(String(las));
    return { lonMin: lo.gte, lonMax: lo.lte, latMin: la.gte, latMax: la.lte };
  } catch (_) {
    return null;
  }
}

function pixelToLatLng(geomStr, bbox) {
  if (!geomStr || !bbox) return null;
  try {
    const ring = JSON.parse(String(geomStr))?.coordinates?.[0];
    if (!ring || ring.length < 3) return null;
    const xs = ring.map((p) => p[0]),
      ys = ring.map((p) => p[1]);
    const x0 = Math.min(...xs),
      xR = Math.max(...xs) - x0 || 1;
    const y0 = Math.min(...ys),
      yR = Math.max(...ys) - y0 || 1;
    const { lonMin, lonMax, latMin, latMax } = bbox;
    return ring.map(([px, py]) => [
      latMax - ((py - y0) / yR) * (latMax - latMin),
      lonMin + ((px - x0) / xR) * (lonMax - lonMin),
    ]);
  } catch (_) {
    return null;
  }
}

function makePopup(r) {
  const isOpen = r.precinctstatus_id === "open";
  const count = parseInt(r.elector_count_i32, 10) || 0;
  const col = loadColor(count);
  const loadLabel =
    count >= 3000
      ? "🔴 Перегружен"
      : count >= 2500
        ? "🟡 Высокая нагрузка"
        : count >= 1500
          ? "🟢 Средняя"
          : "🔵 Низкая";
  return `<div style="font-family:system-ui;min-width:240px;max-width:290px">
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
      <div style="width:10px;height:10px;border-radius:50%;background:${col.solid};flex-shrink:0"></div>
      <b style="font-size:14px;color:#1e1b4b">Участок №${r.num || "—"}</b>
      <span style="margin-left:auto;font-size:10px;padding:2px 8px;border-radius:10px;font-weight:700;
        background:${isOpen ? "#dcfce7" : "#fee2e2"};color:${isOpen ? "#166534" : "#991b1b"}">
        ${isOpen ? "Открыт" : "Закрыт"}</span>
    </div>
    <div style="height:1px;background:#f3f4f6;margin-bottom:8px"></div>
    ${r.pollingstation_name ? `<div style="font-size:12px;font-weight:600;color:#1e1b4b;margin-bottom:3px">${r.pollingstation_name}</div>` : ""}
    ${r.pollingstation_address ? `<div style="font-size:11px;color:#6b7280;margin-bottom:8px">${r.pollingstation_address}</div>` : ""}
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px">
      <div style="background:#f0f0ff;border-radius:8px;padding:7px;text-align:center">
        <div style="font-size:16px;font-weight:800;color:#4f46e5">${count.toLocaleString()}</div>
        <div style="font-size:9px;color:#6b7280">избирателей</div>
      </div>
      <div style="background:#fef3c7;border-radius:8px;padding:7px;text-align:center">
        <div style="font-size:16px;font-weight:800;color:#d97706">${r["constituencymc_id/number"] || "—"}</div>
        <div style="font-size:9px;color:#6b7280">округ</div>
      </div>
    </div>
    <div style="font-size:11px;font-weight:600;color:${col.solid};margin-bottom:6px">${loadLabel}</div>
    ${r.employees ? `<div style="font-size:10px;color:#6b7280">👤 ${r.employees}</div>` : ""}
    ${r.phone ? `<div style="font-size:10px;color:#6b7280">📞 ${r.phone}</div>` : ""}
  </div>`;
}

async function loadXlsx() {
  const res = await fetch("/precincts_z8.xlsx");
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buf = await res.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array" });
  return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: "" });
}

function computeAnalytics(rows) {
  const counts = rows.map((r) => parseInt(r.elector_count_i32, 10) || 0);
  const total = counts.reduce((a, b) => a + b, 0);
  const over3k = rows.filter(
    (r) => (parseInt(r.elector_count_i32, 10) || 0) >= 3000,
  );
  const over2500 = rows.filter(
    (r) => (parseInt(r.elector_count_i32, 10) || 0) >= 2500,
  );
  const avg = rows.length ? Math.round(total / rows.length) : 0;
  const max = Math.max(...counts, 0);
  const maxRow = rows.find(
    (r) => (parseInt(r.elector_count_i32, 10) || 0) === max,
  );

  // Distribution buckets
  const buckets = [
    { label: "< 1000", min: 0, max: 999, color: "#6366f1" },
    { label: "1000–1499", min: 1000, max: 1499, color: "#22c55e" },
    { label: "1500–2499", min: 1500, max: 2499, color: "#86efac" },
    { label: "2500–2999", min: 2500, max: 2999, color: "#eab308" },
    { label: "≥ 3000", min: 3000, max: Infinity, color: "#dc2626" },
  ];
  const dist = buckets.map((b) => ({
    ...b,
    count: rows.filter((r) => {
      const c = parseInt(r.elector_count_i32, 10) || 0;
      return c >= b.min && c <= b.max;
    }).length,
  }));

  return { total, over3k, over2500, avg, max, maxRow, dist };
}

// ─────────────────────────────────────────────────────────────────────────────
export default function PrecinctMap() {
  const mapRef = useRef(null);
  const mapInst = useRef(null);
  const layersRef = useRef({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [colorMode, setColorMode] = useState("load");
  const [rayon, setRayon] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [showPts, setShowPts] = useState(false);
  const [rayons, setRayons] = useState([]);
  const [loadFilter, setLoadFilter] = useState("all"); // all | over2500 | over3000
  const [tab, setTab] = useState("map"); // map | analytics
  const [analytics, setAnalytics] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    electors: 0,
    over3k: 0,
    over2500: 0,
  });

  useEffect(() => {
    if (mapInst.current || !mapRef.current) return;
    const map = L.map(mapRef.current, {
      zoomControl: false,
      preferCanvas: true,
    }).setView([43.5, 72.5], 8);
    L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
      { attribution: "© OSM © CARTO", maxZoom: 19 },
    ).addTo(map);
    L.control.zoom({ position: "bottomright" }).addTo(map);
    mapInst.current = map;
  }, []);

  useEffect(() => {
    loadXlsx()
      .then((rows) => {
        const rs = new Set();
        rows.forEach((r) => {
          const v =
            r["admterr_id/rayon_admterr_id/name"] ||
            r["rayon_admterr_id/name"] ||
            "";
          if (v) rs.add(v);
        });
        setRayons(Array.from(rs).sort());
        setAnalytics(
          computeAnalytics(
            rows.filter((r) => r.layer === "precinct-noedit" || !r.layer),
          ),
        );

        const map = mapInst.current;
        const layers = layersRef.current;
        const bounds = [];

        for (const r of rows) {
          if (r.layer && r.layer !== "precinct-noedit") continue;
          const id = String(r.num || r.id || Math.random());
          const count = parseInt(r.elector_count_i32, 10) || 0;
          const col = loadColor(count);
          const pin = parsePin(r.geometry_pin);
          const bbox = parseBbox(r.geometry_bboxlon, r.geometry_bboxlat);
          const latlngs = pixelToLatLng(r.geometry, bbox);

          let poly = null,
            dot = null;

          if (latlngs && latlngs.length > 2) {
            poly = L.polygon(latlngs, {
              color: col.stroke,
              fillColor: col.fill,
              fillOpacity: 1,
              weight: 1.5,
            });
            poly.bindPopup(makePopup(r), { maxWidth: 300, autoPan: false });
            poly.on("click", () => setSelected(r));
            poly.addTo(map);
            latlngs.forEach((p) => bounds.push(p));
          }

          if (pin) {
            dot = L.circleMarker([pin.lat, pin.lon], {
              radius: 4,
              fillColor: col.solid,
              color: "#fff",
              weight: 1.5,
              fillOpacity: 0.95,
            });
            dot.bindPopup(makePopup(r), { maxWidth: 300, autoPan: false });
            dot.on("click", () => setSelected(r));
            if (showPts) dot.addTo(map);
            bounds.push([pin.lat, pin.lon]);
          }

          layers[id] = { poly, dot, row: r };
        }

        if (bounds.length)
          try {
            map.fitBounds(L.latLngBounds(bounds), {
              padding: [30, 30],
              maxZoom: 12,
            });
          } catch (_) {}

        setLoading(false);
        updateVisible("all", "", "load", false, "all");
      })
      .catch((e) => {
        setError(e.message);
        setLoading(false);
      });
  }, []);

  const updateVisible = useCallback(
    (rayonVal, searchVal, colorVal, showPtsVal, loadFilterVal) => {
      const map = mapInst.current;
      const layers = layersRef.current;
      if (!map) return;

      const q = searchVal.toLowerCase();
      let total = 0,
        open = 0,
        electors = 0,
        over3k = 0,
        over2500 = 0;

      for (const { poly, dot, row } of Object.values(layers)) {
        const rv =
          row["admterr_id/rayon_admterr_id/name"] ||
          row["rayon_admterr_id/name"] ||
          "";
        const count = parseInt(row.elector_count_i32, 10) || 0;

        const matchRayon = rayonVal === "all" || rv === rayonVal;
        const matchSearch =
          !q ||
          (row.pollingstation_name || "").toLowerCase().includes(q) ||
          (row.pollingstation_address || "").toLowerCase().includes(q) ||
          String(row.num || "").includes(q);
        const matchLoad =
          loadFilterVal === "all" ||
          (loadFilterVal === "over2500" && count >= 2500) ||
          (loadFilterVal === "over3000" && count >= 3000);

        const visible = matchRayon && matchSearch && matchLoad;

        if (poly) {
          if (visible) {
            const col =
              colorVal === "load" ? loadColor(count) : precinctColor(row.num);
            poly.setStyle({ color: col.stroke, fillColor: col.fill });
            if (!map.hasLayer(poly)) poly.addTo(map);
          } else {
            if (map.hasLayer(poly)) map.removeLayer(poly);
          }
        }
        if (dot) {
          if (visible && showPtsVal) {
            if (!map.hasLayer(dot)) dot.addTo(map);
          } else {
            if (map.hasLayer(dot)) map.removeLayer(dot);
          }
        }

        if (visible) {
          total++;
          if (row.precinctstatus_id === "open") open++;
          electors += count;
          if (count >= 3000) over3k++;
          if (count >= 2500) over2500++;
        }
      }

      setStats({ total, open, electors, over3k, over2500 });
    },
    [],
  );

  const searchTimer = useRef(null);
  const handleSearch = (val) => {
    setSearch(val);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(
      () => updateVisible(rayon, val, colorMode, showPts, loadFilter),
      200,
    );
  };
  const handleRayon = (val) => {
    setRayon(val);
    updateVisible(val, search, colorMode, showPts, loadFilter);
  };
  const handleColorMode = (val) => {
    setColorMode(val);
    updateVisible(rayon, search, val, showPts, loadFilter);
  };
  const handleShowPts = () => {
    const n = !showPts;
    setShowPts(n);
    updateVisible(rayon, search, colorMode, n, loadFilter);
  };
  const handleLoadFilter = (val) => {
    setLoadFilter(val);
    updateVisible(rayon, search, colorMode, showPts, val);
  };

  const LOAD_FILTERS = [
    { id: "all", label: "Все" },
    { id: "over2500", label: "≥ 2500" },
    { id: "over3000", label: "≥ 3000 🔴" },
  ];

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        fontFamily: "system-ui,sans-serif",
      }}
    >
      {/* ── Sidebar ── */}
      <div
        style={{
          width: 290,
          flexShrink: 0,
          background: "#fff",
          borderRight: "1px solid #e5e7eb",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          zIndex: 1000,
        }}
      >
        {/* Header */}
        <div style={{ padding: "14px 14px 0", flexShrink: 0 }}>
          <div
            style={{
              fontSize: 10,
              color: "#6366f1",
              fontWeight: 700,
              letterSpacing: ".08em",
              textTransform: "uppercase",
              marginBottom: 2,
            }}
          >
            Geoportal
          </div>
          <div
            style={{
              fontSize: 15,
              fontWeight: 800,
              color: "#1e1b4b",
              marginBottom: 10,
            }}
          >
            Избирательные участки
          </div>

          {/* Tab switcher */}
          <div style={{ display: "flex", gap: 4, marginBottom: 12 }}>
            {[
              ["map", "🗺 Карта"],
              ["analytics", "📊 Аналитика"],
            ].map(([id, label]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                style={{
                  flex: 1,
                  padding: "6px 0",
                  borderRadius: 8,
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: "pointer",
                  border: "1.5px solid",
                  borderColor: tab === id ? "#6366f1" : "#e5e7eb",
                  background: tab === id ? "#6366f1" : "#f9fafb",
                  color: tab === id ? "#fff" : "#6b7280",
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {tab === "map" ? (
          <>
            <div
              style={{
                padding: "0 14px 12px",
                borderBottom: "1px solid #f3f4f6",
                flexShrink: 0,
              }}
            >
              <input
                placeholder="🔍 Участок, адрес…"
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "7px 10px",
                  borderRadius: 8,
                  border: "1.5px solid #e5e7eb",
                  fontSize: 12,
                  outline: "none",
                  background: "#f9fafb",
                  marginBottom: 8,
                }}
              />

              <select
                value={rayon}
                onChange={(e) => handleRayon(e.target.value)}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "7px 10px",
                  borderRadius: 8,
                  border: "1.5px solid #e5e7eb",
                  fontSize: 12,
                  outline: "none",
                  background: "#f9fafb",
                  marginBottom: 8,
                }}
              >
                <option value="all">— Все районы —</option>
                {rayons.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>

              {/* Load filter */}
              <div style={{ marginBottom: 8 }}>
                <div
                  style={{
                    fontSize: 10,
                    color: "#9ca3af",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: ".06em",
                    marginBottom: 5,
                  }}
                >
                  Нагрузка (избирателей)
                </div>
                <div style={{ display: "flex", gap: 4 }}>
                  {LOAD_FILTERS.map(({ id, label }) => (
                    <button
                      key={id}
                      onClick={() => handleLoadFilter(id)}
                      style={{
                        flex: 1,
                        padding: "5px 0",
                        borderRadius: 7,
                        fontSize: 11,
                        fontWeight: 600,
                        cursor: "pointer",
                        border: "1.5px solid",
                        borderColor: loadFilter === id ? "#6366f1" : "#e5e7eb",
                        background: loadFilter === id ? "#6366f1" : "#fff",
                        color: loadFilter === id ? "#fff" : "#6b7280",
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color mode */}
              <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
                {[
                  ["load", "По нагрузке"],
                  ["precinct", "По участку"],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => handleColorMode(id)}
                    style={{
                      flex: 1,
                      padding: "5px 0",
                      borderRadius: 7,
                      fontSize: 11,
                      fontWeight: 600,
                      cursor: "pointer",
                      border: "1.5px solid",
                      borderColor: colorMode === id ? "#6366f1" : "#e5e7eb",
                      background: colorMode === id ? "#6366f1" : "#fff",
                      color: colorMode === id ? "#fff" : "#6b7280",
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 12,
                  color: "#374151",
                  cursor: "pointer",
                }}
              >
                <div
                  onClick={handleShowPts}
                  style={{
                    width: 32,
                    height: 18,
                    borderRadius: 9,
                    position: "relative",
                    flexShrink: 0,
                    background: showPts ? "#6366f1" : "#e5e7eb",
                    transition: "background .15s",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: 2,
                      left: showPts ? 16 : 2,
                      width: 14,
                      height: 14,
                      borderRadius: "50%",
                      background: "#fff",
                      transition: "left .15s",
                      boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                    }}
                  />
                </div>
                Точки
              </label>
            </div>

            {/* Stats bar */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                background: "#fafafa",
                borderBottom: "1px solid #f3f4f6",
                flexShrink: 0,
              }}
            >
              {[
                { label: "Участков", val: stats.total, color: "#6366f1" },
                { label: "Открытых", val: stats.open, color: "#16a34a" },
                {
                  label: "Избират.",
                  val: stats.electors.toLocaleString(),
                  color: "#0369a1",
                },
              ].map(({ label, val, color }) => (
                <div
                  key={label}
                  style={{
                    padding: "10px 6px",
                    textAlign: "center",
                    background: "#fff",
                    margin: 1,
                    borderRadius: 4,
                  }}
                >
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 800,
                      color,
                      lineHeight: 1,
                    }}
                  >
                    {val}
                  </div>
                  <div style={{ fontSize: 9, color: "#9ca3af", marginTop: 2 }}>
                    {label}
                  </div>
                </div>
              ))}
            </div>

            {/* Overload alerts */}
            {(stats.over3k > 0 || stats.over2500 > 0) && (
              <div
                style={{
                  padding: "8px 12px",
                  background: "#fff7ed",
                  borderBottom: "1px solid #fed7aa",
                  flexShrink: 0,
                }}
              >
                {stats.over3k > 0 && (
                  <div
                    style={{
                      fontSize: 11,
                      color: "#dc2626",
                      fontWeight: 700,
                      marginBottom: 2,
                    }}
                  >
                    🔴 Перегружено ≥3000: {stats.over3k} уч.
                  </div>
                )}
                {stats.over2500 > 0 && (
                  <div
                    style={{ fontSize: 11, color: "#d97706", fontWeight: 600 }}
                  >
                    🟡 Высокая нагрузка ≥2500: {stats.over2500} уч.
                  </div>
                )}
              </div>
            )}

            {/* Selected detail */}
            {selected ? (
              <div style={{ flex: 1, overflowY: "auto", padding: "14px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 8,
                  }}
                >
                  <div
                    style={{ fontSize: 14, fontWeight: 800, color: "#1e1b4b" }}
                  >
                    Участок №{selected.num}
                  </div>
                  <span
                    style={{
                      fontSize: 10,
                      padding: "2px 8px",
                      borderRadius: 10,
                      fontWeight: 700,
                      background:
                        selected.precinctstatus_id === "open"
                          ? "#dcfce7"
                          : "#fee2e2",
                      color:
                        selected.precinctstatus_id === "open"
                          ? "#166534"
                          : "#991b1b",
                    }}
                  >
                    {selected.precinctstatus_id === "open"
                      ? "Открыт"
                      : "Закрыт"}
                  </span>
                </div>

                {(() => {
                  const cnt = parseInt(selected.elector_count_i32, 10) || 0;
                  const col = loadColor(cnt);
                  const loadLabel =
                    cnt >= 3000
                      ? "🔴 Перегружен (≥3000)"
                      : cnt >= 2500
                        ? "🟡 Высокая нагрузка (≥2500)"
                        : cnt >= 1500
                          ? "🟢 Средняя нагрузка"
                          : "🔵 Низкая нагрузка";
                  return (
                    <div
                      style={{
                        padding: "7px 10px",
                        borderRadius: 8,
                        marginBottom: 10,
                        background:
                          cnt >= 3000
                            ? "#fef2f2"
                            : cnt >= 2500
                              ? "#fefce8"
                              : "#f0fdf4",
                        border: `1px solid ${col.stroke}20`,
                      }}
                    >
                      <div
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: col.solid,
                        }}
                      >
                        {loadLabel}
                      </div>
                      <div
                        style={{
                          fontSize: 20,
                          fontWeight: 800,
                          color: col.solid,
                        }}
                      >
                        {cnt.toLocaleString()}
                      </div>
                      <div style={{ fontSize: 10, color: "#6b7280" }}>
                        избирателей
                      </div>
                    </div>
                  );
                })()}

                {selected.pollingstation_name && (
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: "#1e1b4b",
                      marginBottom: 4,
                      lineHeight: 1.4,
                    }}
                  >
                    {selected.pollingstation_name}
                  </div>
                )}
                {selected.pollingstation_address && (
                  <div
                    style={{
                      fontSize: 11,
                      color: "#6b7280",
                      marginBottom: 10,
                      lineHeight: 1.5,
                    }}
                  >
                    {selected.pollingstation_address}
                  </div>
                )}

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 6,
                    marginBottom: 10,
                  }}
                >
                  <div
                    style={{
                      background: "#fef3c7",
                      borderRadius: 8,
                      padding: "8px",
                      textAlign: "center",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 17,
                        fontWeight: 800,
                        color: "#d97706",
                      }}
                    >
                      {selected["constituencymc_id/number"] || "—"}
                    </div>
                    <div style={{ fontSize: 9, color: "#6b7280" }}>округ</div>
                  </div>
                  <div
                    style={{
                      background: "#f0f9ff",
                      borderRadius: 8,
                      padding: "8px",
                      textAlign: "center",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: "#0369a1",
                      }}
                    >
                      {selected["admterr_id/rayon_admterr_id/name"] || "—"}
                    </div>
                    <div style={{ fontSize: 9, color: "#6b7280" }}>район</div>
                  </div>
                </div>

                {[
                  ["admterr_id/locality_admterr_id/name", "🏙 Нас. пункт"],
                  ["employees", "👤 Сотрудник"],
                  ["phone", "📞 Телефон"],
                  ["call_center_address", "🏢 Колл-центр"],
                ].map(([k, l]) =>
                  selected[k] ? (
                    <div
                      key={k}
                      style={{
                        fontSize: 11,
                        color: "#6b7280",
                        marginBottom: 4,
                      }}
                    >
                      <span style={{ color: "#9ca3af" }}>{l}: </span>
                      {selected[k]}
                    </div>
                  ) : null,
                )}

                {selected.opening_hours && (
                  <div
                    style={{
                      marginTop: 8,
                      padding: "8px 10px",
                      background: "#f9fafb",
                      borderRadius: 8,
                      fontSize: 10,
                      color: "#6b7280",
                      whiteSpace: "pre-line",
                      lineHeight: 1.6,
                    }}
                  >
                    {selected.opening_hours}
                  </div>
                )}
                {selected.border && (
                  <div
                    style={{
                      marginTop: 8,
                      padding: "8px 10px",
                      background: "#f0f9ff",
                      borderRadius: 8,
                      fontSize: 10,
                      color: "#0369a1",
                      lineHeight: 1.6,
                    }}
                  >
                    <b>Границы:</b> {selected.border}
                  </div>
                )}
                <button
                  onClick={() => setSelected(null)}
                  style={{
                    marginTop: 12,
                    width: "100%",
                    padding: "6px",
                    borderRadius: 7,
                    border: "1px solid #e5e7eb",
                    background: "#fff",
                    color: "#6b7280",
                    fontSize: 11,
                    cursor: "pointer",
                  }}
                >
                  ✕ Закрыть
                </button>
              </div>
            ) : (
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#d1d5db",
                  fontSize: 12,
                  padding: 16,
                  textAlign: "center",
                }}
              >
                {loading ? (
                  "Загрузка…"
                ) : error ? (
                  <span style={{ color: "#ef4444" }}>{error}</span>
                ) : (
                  "Нажмите на участок"
                )}
              </div>
            )}

            {/* Legend */}
            {colorMode === "load" && (
              <div
                style={{
                  padding: "10px 14px",
                  borderTop: "1px solid #f3f4f6",
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    fontSize: 10,
                    color: "#9ca3af",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: ".06em",
                    marginBottom: 6,
                  }}
                >
                  Нагрузка
                </div>
                {[
                  ["#dc2626", "≥ 3000 — Перегружен"],
                  ["#eab308", "2500–2999 — Высокая"],
                  ["#22c55e", "1500–2499 — Средняя"],
                  ["#6366f1", "< 1500 — Низкая"],
                ].map(([c, l]) => (
                  <div
                    key={l}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      marginBottom: 3,
                    }}
                  >
                    <div
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: 3,
                        background: c,
                      }}
                    />
                    <span style={{ fontSize: 11, color: "#6b7280" }}>{l}</span>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          /* ── Analytics tab ── */
          <div style={{ flex: 1, overflowY: "auto", padding: "14px" }}>
            {analytics ? (
              <>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: "#1e1b4b",
                    marginBottom: 10,
                  }}
                >
                  Общая статистика
                </div>

                {/* KPI cards */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 6,
                    marginBottom: 14,
                  }}
                >
                  {[
                    {
                      label: "Всего участков",
                      val: analytics.dist.reduce((a, b) => a + b.count, 0),
                      color: "#6366f1",
                      bg: "#f0f0ff",
                    },
                    {
                      label: "Всего избирателей",
                      val: analytics.total.toLocaleString(),
                      color: "#0369a1",
                      bg: "#f0f9ff",
                    },
                    {
                      label: "Среднее на участок",
                      val: analytics.avg.toLocaleString(),
                      color: "#059669",
                      bg: "#f0fdf4",
                    },
                    {
                      label: "Макс. на участке",
                      val: analytics.max.toLocaleString(),
                      color: "#dc2626",
                      bg: "#fef2f2",
                    },
                  ].map(({ label, val, color, bg }) => (
                    <div
                      key={label}
                      style={{
                        background: bg,
                        borderRadius: 10,
                        padding: "10px 12px",
                      }}
                    >
                      <div style={{ fontSize: 18, fontWeight: 800, color }}>
                        {val}
                      </div>
                      <div
                        style={{ fontSize: 10, color: "#6b7280", marginTop: 2 }}
                      >
                        {label}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Overload summary */}
                <div
                  style={{
                    background: "#fef2f2",
                    borderRadius: 10,
                    padding: "10px 12px",
                    marginBottom: 14,
                    border: "1px solid #fecaca",
                  }}
                >
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: "#dc2626",
                      marginBottom: 6,
                    }}
                  >
                    ⚠️ Перегруженные участки
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <div style={{ flex: 1, textAlign: "center" }}>
                      <div
                        style={{
                          fontSize: 22,
                          fontWeight: 800,
                          color: "#dc2626",
                        }}
                      >
                        {analytics.over3k.length}
                      </div>
                      <div style={{ fontSize: 10, color: "#6b7280" }}>
                        ≥ 3000 изб.
                      </div>
                    </div>
                    <div style={{ width: 1, background: "#fecaca" }} />
                    <div style={{ flex: 1, textAlign: "center" }}>
                      <div
                        style={{
                          fontSize: 22,
                          fontWeight: 800,
                          color: "#eab308",
                        }}
                      >
                        {analytics.over2500.length}
                      </div>
                      <div style={{ fontSize: 10, color: "#6b7280" }}>
                        ≥ 2500 изб.
                      </div>
                    </div>
                  </div>
                </div>

                {/* Distribution bar chart */}
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: "#1e1b4b",
                    marginBottom: 8,
                  }}
                >
                  Распределение нагрузки
                </div>
                {analytics.dist.map(({ label, count, color }) => {
                  const total = analytics.dist.reduce((a, b) => a + b.count, 0);
                  const pct = total ? Math.round((count / total) * 100) : 0;
                  return (
                    <div key={label} style={{ marginBottom: 8 }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: 10,
                          color: "#6b7280",
                          marginBottom: 3,
                        }}
                      >
                        <span>{label}</span>
                        <span style={{ fontWeight: 700, color }}>
                          {count} уч. ({pct}%)
                        </span>
                      </div>
                      <div
                        style={{
                          height: 8,
                          borderRadius: 4,
                          background: "#f3f4f6",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            height: "100%",
                            width: `${pct}%`,
                            background: color,
                            borderRadius: 4,
                            transition: "width .4s",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}

                {/* Top overloaded list */}
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: "#1e1b4b",
                    marginTop: 14,
                    marginBottom: 8,
                  }}
                >
                  Топ перегруженных (≥ 2500)
                </div>
                {analytics.over2500
                  .sort(
                    (a, b) =>
                      (parseInt(b.elector_count_i32) || 0) -
                      (parseInt(a.elector_count_i32) || 0),
                  )
                  .slice(0, 15)
                  .map((r) => {
                    const cnt = parseInt(r.elector_count_i32, 10) || 0;
                    const col = loadColor(cnt);
                    return (
                      <div
                        key={r.num}
                        onClick={() => {
                          setTab("map");
                          setSelected(r);
                        }}
                        style={{
                          padding: "8px 10px",
                          borderRadius: 8,
                          marginBottom: 5,
                          background: cnt >= 3000 ? "#fef2f2" : "#fefce8",
                          border: `1px solid ${col.stroke}30`,
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        <div
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            background: col.solid,
                            flexShrink: 0,
                          }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div
                            style={{
                              fontSize: 11,
                              fontWeight: 700,
                              color: "#1e1b4b",
                            }}
                          >
                            №{r.num} —{" "}
                            {r.pollingstation_name ||
                              r["admterr_id/locality_admterr_id/name"] ||
                              ""}
                          </div>
                          <div
                            style={{
                              fontSize: 10,
                              color: "#6b7280",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {r["admterr_id/rayon_admterr_id/name"] || ""}
                          </div>
                        </div>
                        <div
                          style={{
                            fontSize: 13,
                            fontWeight: 800,
                            color: col.solid,
                            flexShrink: 0,
                          }}
                        >
                          {cnt.toLocaleString()}
                        </div>
                      </div>
                    );
                  })}
              </>
            ) : (
              <div
                style={{
                  color: "#d1d5db",
                  fontSize: 12,
                  textAlign: "center",
                  marginTop: 40,
                }}
              >
                {loading ? "Загрузка…" : "Нет данных"}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Map ── */}
      <div ref={mapRef} style={{ flex: 1, height: "100%" }} />

      {loading && (
        <div
          style={{
            position: "absolute",
            top: 16,
            left: "50%",
            transform: "translateX(-50%)",
            background: "rgba(255,255,255,0.95)",
            borderRadius: 10,
            padding: "8px 18px",
            fontSize: 12,
            color: "#6b7280",
            boxShadow: "0 2px 12px rgba(0,0,0,0.1)",
            zIndex: 2000,
          }}
        >
          Загрузка данных…
        </div>
      )}

      <style>{`.leaflet-popup-content-wrapper{border-radius:10px!important;box-shadow:0 4px 20px rgba(0,0,0,0.12)!important}`}</style>
    </div>
  );
}
