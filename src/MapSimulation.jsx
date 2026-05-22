import React, { useState, useEffect, useRef } from "react";

// Fake location data within Taraz, Kazakhstan
const generateLocations = () => {
  const userLat = 42.9;
  const userLng = 71.3667;

  const schools = [
    { id: "s1", name: "School #12", type: "school", lat: 42.905, lng: 71.372 },
    {
      id: "s2",
      name: "Gymnasium #7",
      type: "school",
      lat: 42.895,
      lng: 71.362,
    },
    { id: "s3", name: "School #25", type: "school", lat: 42.908, lng: 71.36 },
    { id: "s4", name: "Lyceum #3", type: "school", lat: 42.893, lng: 71.37 },
  ];

  const universities = [
    {
      id: "u1",
      name: "Taraz State University",
      type: "university",
      lat: 42.902,
      lng: 71.375,
    },
    {
      id: "u2",
      name: "Innovative University",
      type: "university",
      lat: 42.897,
      lng: 71.358,
    },
  ];

  return { schools, universities, user: { lat: userLat, lng: userLng } };
};

const MapSimulation = () => {
  const mapRef = useRef(null);
  const leafletMapRef = useRef(null);
  const markersRef = useRef({});
  const userMarkerRef = useRef(null);
  const movingMarkerRef = useRef(null);
  const routeLineRef = useRef(null);
  const circleRef = useRef(null);

  const [locations, setLocations] = useState({
    schools: [],
    universities: [],
    user: null,
  });
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [isMoving, setIsMoving] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [routeInfo, setRouteInfo] = useState(null);
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);

  useEffect(() => {
    const data = generateLocations();
    setLocations(data);

    // Load Leaflet CSS and JS
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);

    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.onload = () => {
      setMapLoaded(true);
      initializeMap(data);
    };
    document.head.appendChild(script);

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
      }
    };
  }, []);

  const initializeMap = (data) => {
    const L = window.L;

    // Create map with locked zoom
    const map = L.map(mapRef.current, {
      center: [data.user.lat, data.user.lng],
      zoom: 15,
      minZoom: 15,
      maxZoom: 15,
      zoomControl: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      touchZoom: false,
      boxZoom: false,
      dragging: true,
    });

    leafletMapRef.current = map;

    // Add OpenStreetMap tiles
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    // Add radius circle
    const circle = L.circle([data.user.lat, data.user.lng], {
      color: "#4299e1",
      fillColor: "#4299e1",
      fillOpacity: 0.1,
      radius: 500, // meters
      weight: 2,
      dashArray: "5, 5",
    }).addTo(map);
    circleRef.current = circle;

    // Create pulsing user marker
    const pulsingIcon = L.divIcon({
      className: "pulsing-marker",
      html: `
        <div class="pulse-container">
          <div class="pulse-ring"></div>
          <div class="pulse-ring pulse-ring-delay"></div>
          <div class="pulse-dot"></div>
        </div>
      `,
      iconSize: [40, 40],
      iconAnchor: [20, 20],
    });

    const userMarker = L.marker([data.user.lat, data.user.lng], {
      icon: pulsingIcon,
      zIndexOffset: 1000,
    }).addTo(map);
    userMarkerRef.current = userMarker;

    // Add school markers with animation delay
    data.schools.forEach((school, index) => {
      setTimeout(() => {
        const schoolIcon = L.divIcon({
          className: "location-marker school-marker",
          html: `
            <div class="marker-container" style="animation-delay: ${index * 0.2}s">
              <div class="marker-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                  <polyline points="9 22 9 12 15 12 15 22"></polyline>
                </svg>
              </div>
              <div class="marker-label">${school.name}</div>
            </div>
          `,
          iconSize: [40, 40],
          iconAnchor: [20, 40],
        });

        const marker = L.marker([school.lat, school.lng], {
          icon: schoolIcon,
        }).addTo(map);

        marker.on("click", () => simulateMovement(school, data.user));
        markersRef.current[school.id] = marker;
      }, index * 200);
    });

    // Add university markers with animation delay
    data.universities.forEach((uni, index) => {
      setTimeout(
        () => {
          const uniIcon = L.divIcon({
            className: "location-marker university-marker",
            html: `
            <div class="marker-container" style="animation-delay: ${(data.schools.length + index) * 0.2}s">
              <div class="marker-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
                  <path d="M6 12v5c3 3 9 3 12 0v-5"></path>
                </svg>
              </div>
              <div class="marker-label">${uni.name}</div>
            </div>
          `,
            iconSize: [40, 40],
            iconAnchor: [20, 40],
          });

          const marker = L.marker([uni.lat, uni.lng], {
            icon: uniIcon,
          }).addTo(map);

          marker.on("click", () => simulateMovement(uni, data.user));
          markersRef.current[uni.id] = marker;
        },
        (data.schools.length + index) * 200,
      );
    });
  };

  // Fetch real route from OSRM API
  const fetchRoute = async (origin, destination) => {
    try {
      setIsLoadingRoute(true);

      // OSRM API endpoint (using public demo server)
      const url = `https://router.project-osrm.org/route/v1/walking/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.code === "Ok" && data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        return {
          coordinates: route.geometry.coordinates.map((coord) => [
            coord[1],
            coord[0],
          ]), // Swap to [lat, lng]
          distance: route.distance, // meters
          duration: route.duration, // seconds
        };
      } else {
        console.error("No route found");
        return null;
      }
    } catch (error) {
      console.error("Error fetching route:", error);
      return null;
    } finally {
      setIsLoadingRoute(false);
    }
  };

  const simulateMovement = async (destination, origin) => {
    if (isMoving || isLoadingRoute) return;

    const L = window.L;
    setSelectedLocation(destination);
    setIsLoadingRoute(true);

    // Remove previous moving marker and route if exists
    if (movingMarkerRef.current) {
      leafletMapRef.current.removeLayer(movingMarkerRef.current);
    }
    if (routeLineRef.current) {
      leafletMapRef.current.removeLayer(routeLineRef.current);
    }

    // Fetch real route from OSRM
    const routeData = await fetchRoute(origin, destination);

    if (!routeData) {
      setIsLoadingRoute(false);
      setSelectedLocation(null);
      alert(
        "Could not find a route. The location might be too far or unreachable.",
      );
      return;
    }

    // Store route info for display
    setRouteInfo({
      distance: (routeData.distance / 1000).toFixed(2), // Convert to km
      duration: Math.round(routeData.duration / 60), // Convert to minutes
    });

    setIsMoving(true);

    // Create moving marker
    const movingIcon = L.divIcon({
      className: "moving-marker",
      html: `
        <div class="moving-dot">
          <svg width="24" height="24" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" fill="#fbbf24" stroke="white" stroke-width="3"/>
            <circle cx="12" cy="12" r="5" fill="white"/>
          </svg>
        </div>
      `,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    const movingMarker = L.marker([origin.lat, origin.lng], {
      icon: movingIcon,
      zIndexOffset: 2000,
    }).addTo(leafletMapRef.current);
    movingMarkerRef.current = movingMarker;

    // Draw real route line
    const routeLine = L.polyline(routeData.coordinates, {
      color: "#fbbf24",
      weight: 5,
      opacity: 0.9,
      dashArray: "10, 10",
      className: "animated-route",
    }).addTo(leafletMapRef.current);
    routeLineRef.current = routeLine;

    // Animate marker along the real route
    const path = routeData.coordinates;
    let step = 0;
    const totalSteps = path.length;
    const stepDelay = Math.max(
      15,
      Math.min(50, (routeData.duration * 1000) / totalSteps),
    );

    const interval = setInterval(() => {
      if (step < path.length) {
        movingMarker.setLatLng(path[step]);
        // Pan map to follow marker
        leafletMapRef.current.panTo(path[step], {
          animate: true,
          duration: 0.5,
        });
        step++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setIsMoving(false);
          setSelectedLocation(null);
          setRouteInfo(null);
          if (movingMarkerRef.current) {
            leafletMapRef.current.removeLayer(movingMarkerRef.current);
            movingMarkerRef.current = null;
          }
          if (routeLineRef.current) {
            leafletMapRef.current.removeLayer(routeLineRef.current);
            routeLineRef.current = null;
          }
          // Return to origin
          leafletMapRef.current.panTo([origin.lat, origin.lng], {
            animate: true,
            duration: 1,
          });
        }, 1500);
      }
    }, stepDelay);
  };

  return (
    <div
      style={{
        width: "100%",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        fontFamily: "'Satoshi', -apple-system, sans-serif",
        background: "#0f172a",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "20px 32px",
          background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
          boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: "28px",
            fontWeight: "700",
            background: "linear-gradient(135deg, #60a5fa 0%, #a78bfa 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            letterSpacing: "-0.02em",
          }}
        >
          📍 Taraz Navigator
        </h1>
        <p
          style={{
            margin: "8px 0 0",
            color: "#94a3b8",
            fontSize: "14px",
          }}
        >
          Real routing via OSRM • Click any location to navigate
        </p>
      </div>

      {/* Map Container */}
      <div
        style={{
          flex: 1,
          position: "relative",
        }}
      >
        <div
          ref={mapRef}
          style={{
            width: "100%",
            height: "100%",
            background: "#1e293b",
          }}
        />

        {/* Loading Route Indicator */}
        {isLoadingRoute && (
          <div
            style={{
              position: "absolute",
              bottom: "24px",
              left: "50%",
              transform: "translateX(-50%)",
              background: "rgba(15, 23, 42, 0.95)",
              backdropFilter: "blur(12px)",
              padding: "16px 28px",
              borderRadius: "16px",
              border: "1px solid rgba(96, 165, 250, 0.3)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
              display: "flex",
              alignItems: "center",
              gap: "12px",
              animation: "slideUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
              zIndex: 1000,
            }}
          >
            <div
              style={{
                width: "20px",
                height: "20px",
                border: "3px solid rgba(96, 165, 250, 0.3)",
                borderTop: "3px solid #60a5fa",
                borderRadius: "50%",
                animation: "spin 0.8s linear infinite",
              }}
            />
            <span
              style={{
                fontSize: "15px",
                fontWeight: "600",
                color: "#f1f5f9",
                letterSpacing: "-0.01em",
              }}
            >
              Calculating route...
            </span>
          </div>
        )}

        {/* Navigation Status */}
        {isMoving && selectedLocation && routeInfo && (
          <div
            style={{
              position: "absolute",
              bottom: "24px",
              left: "50%",
              transform: "translateX(-50%)",
              background: "rgba(15, 23, 42, 0.95)",
              backdropFilter: "blur(12px)",
              padding: "20px 28px",
              borderRadius: "16px",
              border: "1px solid rgba(16, 185, 129, 0.3)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
              animation: "slideUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
              zIndex: 1000,
              minWidth: "300px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "12px",
              }}
            >
              <div
                style={{
                  width: "10px",
                  height: "10px",
                  borderRadius: "50%",
                  background: "#10b981",
                  boxShadow: "0 0 12px rgba(16, 185, 129, 0.6)",
                  animation: "pulse 1.5s ease-in-out infinite",
                }}
              />
              <span
                style={{
                  fontSize: "16px",
                  fontWeight: "700",
                  color: "#f1f5f9",
                  letterSpacing: "-0.01em",
                }}
              >
                {selectedLocation.name}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                gap: "20px",
                fontSize: "13px",
                color: "#cbd5e1",
              }}
            >
              <div>
                <span style={{ opacity: 0.7 }}>Distance:</span>{" "}
                <span style={{ fontWeight: "600", color: "#60a5fa" }}>
                  {routeInfo.distance} km
                </span>
              </div>
              <div>
                <span style={{ opacity: 0.7 }}>Time:</span>{" "}
                <span style={{ fontWeight: "600", color: "#60a5fa" }}>
                  {routeInfo.duration} min
                </span>
              </div>
            </div>
          </div>
        )}

        {/* API Info Badge */}
        <div
          style={{
            position: "absolute",
            top: "20px",
            right: "20px",
            background: "rgba(15, 23, 42, 0.9)",
            backdropFilter: "blur(8px)",
            padding: "12px 16px",
            borderRadius: "12px",
            border: "1px solid rgba(16, 185, 129, 0.3)",
            fontSize: "13px",
            color: "#cbd5e1",
            zIndex: 1000,
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ fontSize: "16px" }}>🛣️</span>
            <span style={{ fontWeight: "600", color: "#10b981" }}>
              Real Routes
            </span>
          </div>
          <div style={{ fontSize: "11px", opacity: 0.7 }}>Powered by OSRM</div>
        </div>

        {/* Zoom Lock Notice */}
        <div
          style={{
            position: "absolute",
            top: "90px",
            right: "20px",
            background: "rgba(15, 23, 42, 0.9)",
            backdropFilter: "blur(8px)",
            padding: "10px 14px",
            borderRadius: "10px",
            border: "1px solid rgba(148, 163, 184, 0.2)",
            fontSize: "12px",
            color: "#cbd5e1",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <span>🔒</span>
          Zoom locked
        </div>
      </div>

      {/* Legend */}
      <div
        style={{
          padding: "20px 32px",
          background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
          borderTop: "1px solid rgba(255,255,255,0.1)",
          display: "flex",
          gap: "32px",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              width: "16px",
              height: "16px",
              borderRadius: "50%",
              background: "#4299e1",
              boxShadow: "0 0 12px rgba(66, 153, 225, 0.5)",
            }}
          />
          <span
            style={{ fontSize: "14px", color: "#e2e8f0", fontWeight: "500" }}
          >
            Your Location
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              width: "16px",
              height: "16px",
              borderRadius: "50%",
              background: "#fb923c",
            }}
          />
          <span
            style={{ fontSize: "14px", color: "#e2e8f0", fontWeight: "500" }}
          >
            Schools ({locations.schools.length})
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              width: "16px",
              height: "16px",
              borderRadius: "50%",
              background: "#8b5cf6",
            }}
          />
          <span
            style={{ fontSize: "14px", color: "#e2e8f0", fontWeight: "500" }}
          >
            Universities ({locations.universities.length})
          </span>
        </div>
      </div>

      {/* Global Styles */}
      <style>{`
        .pulsing-marker {
          background: none !important;
          border: none !important;
        }

        .pulse-container {
          position: relative;
          width: 40px;
          height: 40px;
        }

        .pulse-ring {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: rgba(66, 153, 225, 0.4);
          animation: pulse-ring 2s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
        }

        .pulse-ring-delay {
          animation-delay: 1s;
        }

        .pulse-dot {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #4299e1;
          border: 3px solid white;
          box-shadow: 0 2px 8px rgba(66, 153, 225, 0.4);
          z-index: 10;
        }

        @keyframes pulse-ring {
          0% {
            width: 20px;
            height: 20px;
            opacity: 1;
          }
          100% {
            width: 60px;
            height: 60px;
            opacity: 0;
          }
        }

        .location-marker {
          background: none !important;
          border: none !important;
        }

        .marker-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          animation: fadeInBounce 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
          opacity: 0;
          cursor: pointer;
          transition: transform 0.2s ease;
        }

        .marker-container:hover {
          transform: scale(1.1) translateY(-2px);
        }

        .marker-icon {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
          border: 3px solid white;
          transition: all 0.3s ease;
        }

        .school-marker .marker-icon {
          background: linear-gradient(135deg, #fb923c 0%, #f97316 100%);
        }

        .university-marker .marker-icon {
          background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
        }

        .marker-label {
          margin-top: 6px;
          padding: 6px 12px;
          background: rgba(15, 23, 42, 0.95);
          border-radius: 8px;
          font-size: 12px;
          font-weight: 600;
          color: white;
          white-space: nowrap;
          box-shadow: 0 2px 8px rgba(0,0,0,0.2);
          border: 1px solid rgba(255,255,255,0.1);
        }

        @keyframes fadeInBounce {
          from {
            opacity: 0;
            transform: translateY(30px) scale(0.8);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .moving-marker {
          background: none !important;
          border: none !important;
        }

        .moving-dot {
          animation: movingPulse 1s ease-in-out infinite;
          filter: drop-shadow(0 2px 8px rgba(251, 191, 36, 0.6));
        }

        @keyframes movingPulse {
          0%, 100% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.15);
            opacity: 0.9;
          }
        }

        .animated-route {
          animation: dash 1s linear infinite;
        }

        @keyframes dash {
          to {
            stroke-dashoffset: -20;
          }
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateX(-50%) translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
          }
        }

        @keyframes pulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.6;
            transform: scale(1.2);
          }
        }

        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        /* Remove Leaflet attribution for cleaner look */
        .leaflet-control-attribution {
          font-size: 10px;
          background: rgba(15, 23, 42, 0.8) !important;
          color: #94a3b8 !important;
          padding: 4px 8px !important;
          border-radius: 4px;
        }

        .leaflet-control-attribution a {
          color: #60a5fa !important;
        }
      `}</style>
    </div>
  );
};

export default MapSimulation;
