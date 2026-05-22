import { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  Polygon,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default marker icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Generate distinguishable colors for plots
const generatePlotColors = (count) => {
  const colors = [];
  const goldenRatio = 0.618033988749895;
  let hue = Math.random();

  for (let i = 0; i < count; i++) {
    hue += goldenRatio;
    hue %= 1;
    const saturation = 0.6 + (i % 3) * 0.15;
    const lightness = 0.45 + (i % 2) * 0.1;
    colors.push(`hsl(${hue * 360}, ${saturation * 100}%, ${lightness * 100}%)`);
  }

  return colors;
};

// Create custom hospital icon
const createHospitalIcon = () => {
  return L.divIcon({
    className: "hospital-marker",
    html: `<div style="
      width: 36px;
      height: 36px;
      background: linear-gradient(135deg, #dc2626, #ef4444);
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 3px solid white;
      box-shadow: 0 4px 12px rgba(220, 38, 38, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <svg viewBox="0 0 24 24" fill="none" style="width: 18px; height: 18px; transform: rotate(45deg);">
        <path d="M12 6V18M6 12H18" stroke="white" stroke-width="3" stroke-linecap="round"/>
      </svg>
    </div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36],
  });
};

const API_BASE = "http://localhost:8000/api";

// Styled components
const MapWrapper = styled.div`
  display: flex;
  height: 100vh;
  position: relative;
  overflow: hidden;
`;

const Sidebar = styled.aside`
  width: 400px;
  background: #ffffff;
  border-right: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  z-index: 1000;
  transition: transform 300ms ease;
  transform: translateX(${(props) => (props.$isOpen ? "0" : "-100%")});
`;

const SidebarHeader = styled.div`
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const HeaderTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Logo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-weight: 700;
  color: #111827;
  font-size: 1.125rem;
`;

const LogoIcon = styled.div`
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #2563eb, #3b82f6);
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  svg {
    width: 20px;
    height: 20px;
  }
`;

const BackButton = styled(Link)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.875rem;
  background: #f3f4f6;
  border-radius: 0.5rem;
  text-decoration: none;
  color: #374151;
  font-weight: 500;
  font-size: 0.875rem;
  transition: all 200ms ease;
  &:hover {
    background: #e5e7eb;
  }
  svg {
    width: 1rem;
    height: 1rem;
  }
`;

const FilterTypeSection = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const FilterTypeButton = styled.button`
  flex: 1;
  padding: 0.625rem 1rem;
  border: 2px solid ${(props) => (props.$active ? "#2563eb" : "#e5e7eb")};
  background: ${(props) => (props.$active ? "#eff6ff" : "#ffffff")};
  color: ${(props) => (props.$active ? "#2563eb" : "#6b7280")};
  border-radius: 0.5rem;
  font-weight: 600;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 200ms ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  &:hover {
    border-color: ${(props) => (props.$active ? "#2563eb" : "#9ca3af")};
    background: ${(props) => (props.$active ? "#dbeafe" : "#f9fafb")};
  }
  svg {
    width: 1.125rem;
    height: 1.125rem;
  }
`;

const SidebarContent = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-track {
    background: #f3f4f6;
  }
  &::-webkit-scrollbar-thumb {
    background: #9ca3af;
    border-radius: 3px;
  }
`;

const FilterSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
`;

const FilterTitle = styled.h3`
  font-size: 0.8125rem;
  font-weight: 700;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin: 0;
`;

const FilterOptions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const FilterOption = styled.label`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  background: ${(props) => (props.$checked ? "#eff6ff" : "#f9fafb")};
  border: 2px solid ${(props) => (props.$checked ? "#2563eb" : "transparent")};
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 200ms ease;
  user-select: none;
  &:hover {
    background: ${(props) => (props.$checked ? "#dbeafe" : "#f3f4f6")};
  }
`;

const Checkbox = styled.input.attrs({ type: "checkbox" })`
  width: 1.125rem;
  height: 1.125rem;
  cursor: pointer;
  accent-color: #2563eb;
  flex-shrink: 0;
`;

const FilterLabel = styled.span`
  flex: 1;
  font-size: 0.9375rem;
  font-weight: 500;
  color: ${(props) => (props.$checked ? "#2563eb" : "#374151")};
`;

const FilterCount = styled.span`
  font-size: 0.75rem;
  font-weight: 600;
  color: #6b7280;
  background: ${(props) => (props.$checked ? "#dbeafe" : "#e5e7eb")};
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
`;

const OrgList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const OrgCard = styled.div`
  background: white;
  border-radius: 0.75rem;
  border: 1px solid #e5e7eb;
  overflow: hidden;
  transition: all 200ms ease;
  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  }
`;

const OrgHeader = styled.div`
  padding: 1rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  background: ${(props) => (props.$expanded ? "#f9fafb" : "white")};
  &:hover {
    background: #f9fafb;
  }
`;

const OrgIcon = styled.div`
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #dc2626, #ef4444);
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
  svg {
    width: 20px;
    height: 20px;
  }
`;

const OrgInfo = styled.div`
  flex: 1;
  min-width: 0;
`;

const OrgName = styled.div`
  font-size: 0.875rem;
  font-weight: 600;
  color: #111827;
  line-height: 1.3;
  margin-bottom: 0.25rem;
`;

const OrgStats = styled.div`
  font-size: 0.75rem;
  color: #6b7280;
  display: flex;
  gap: 0.75rem;
`;

const ExpandIcon = styled.div`
  color: #9ca3af;
  transition: transform 200ms ease;
  transform: rotate(${(props) => (props.$expanded ? "180deg" : "0deg")});
  svg {
    width: 1.25rem;
    height: 1.25rem;
  }
`;

const PlotList = styled.div`
  padding: 0.75rem 1rem 1rem;
  background: #fafafa;
  border-top: 1px solid #f3f4f6;
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
`;

const PlotItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.625rem;
  background: white;
  border-radius: 0.5rem;
  border: 1px solid #e5e7eb;
`;

const PlotColor = styled.div`
  width: 12px;
  height: 12px;
  border-radius: 3px;
  background: ${(props) => props.$color};
  flex-shrink: 0;
`;

const PlotDetails = styled.div`
  flex: 1;
  min-width: 0;
`;

const PlotNumber = styled.div`
  font-size: 0.8125rem;
  font-weight: 600;
  color: #111827;
`;

const PlotCounts = styled.div`
  font-size: 0.6875rem;
  color: #6b7280;
`;

const LoadBar = styled.div`
  width: 60px;
  height: 8px;
  background: #f3f4f6;
  border-radius: 4px;
  overflow: hidden;
  position: relative;
  flex-shrink: 0;
`;

const LoadFill = styled.div`
  height: 100%;
  width: ${(props) => Math.min(props.$percent, 100)}%;
  background: ${(props) => {
    if (props.$percent > 150) return "linear-gradient(90deg, #7f1d1d, #dc2626)"; // Very overloaded
    if (props.$percent > 120) return "linear-gradient(90deg, #dc2626, #ef4444)"; // Overloaded
    if (props.$percent > 100) return "linear-gradient(90deg, #f59e0b, #fbbf24)"; // Slightly over
    if (props.$percent > 80) return "linear-gradient(90deg, #fbbf24, #fde047)"; // High
    return "linear-gradient(90deg, #10b981, #34d399)"; // Normal
  }};
  transition: width 300ms ease;
  border-radius: 4px;
`;

const MapArea = styled.div`
  flex: 1;
  position: relative;
  .leaflet-container {
    width: 100%;
    height: 100%;
    background: #e5e7eb;
  }
  .hospital-marker {
    background: transparent !important;
    border: none !important;
  }
  .leaflet-popup-content-wrapper {
    border-radius: 0.75rem;
    padding: 0;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.2);
  }
  .leaflet-popup-content {
    margin: 0;
  }
  .leaflet-popup-tip {
    background: white;
  }
`;

const ToggleSidebarButton = styled.button`
  position: absolute;
  top: 1rem;
  left: ${(props) => (props.$sidebarOpen ? "416px" : "1rem")};
  z-index: 999;
  padding: 0.75rem;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 300ms ease;
  svg {
    width: 1.5rem;
    height: 1.5rem;
    stroke: #374151;
    transition: transform 200ms ease;
  }
  &:hover {
    background: #f9fafb;
    svg {
      stroke: #111827;
    }
  }
`;

const LoadingOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1001;
  flex-direction: column;
  gap: 1rem;
`;

const Spinner = styled.div`
  width: 48px;
  height: 48px;
  border: 4px solid #e5e7eb;
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

const LoadingText = styled.div`
  font-size: 0.875rem;
  color: #6b7280;
  font-weight: 500;
`;

// Popup styled components
const PopupContent = styled.div`
  padding: 1rem;
  font-family: system-ui, sans-serif;
  min-width: 320px;
`;

const PopupTitle = styled.div`
  font-size: 1rem;
  font-weight: 700;
  color: #111827;
  margin-bottom: 0.5rem;
`;

const PopupSection = styled.div`
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px solid #f3f4f6;
`;

const PopupSectionTitle = styled.div`
  font-size: 0.6875rem;
  font-weight: 700;
  color: #9ca3af;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 0.5rem;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
  margin-bottom: 0.75rem;
`;

const StatBox = styled.div`
  background: ${(props) => props.$bg || "#f9fafb"};
  padding: 0.5rem;
  border-radius: 0.5rem;
  text-align: center;
`;

const StatValue = styled.div`
  font-size: 1.125rem;
  font-weight: 800;
  color: ${(props) => props.$color || "#111827"};
`;

const StatLabel = styled.div`
  font-size: 0.625rem;
  color: #6b7280;
  margin-top: 0.125rem;
`;

// Map controller component
function MapController({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, zoom || map.getZoom());
  }, [center, zoom, map]);
  return null;
}

function Map() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [filterType, setFilterType] = useState("medical");
  const [districts, setDistricts] = useState([]);
  const [selectedDistricts, setSelectedDistricts] = useState([]);
  const [orgData, setOrgData] = useState([]); // Array of enriched org objects
  const [votingData, setVotingData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mapCenter, setMapCenter] = useState([42.8746, 71.3655]);
  const [mapZoom, setMapZoom] = useState(8);
  const [expandedOrgs, setExpandedOrgs] = useState(new Set());

  // Fetch districts
  useEffect(() => {
    fetchDistricts();
  }, []);

  const fetchDistricts = async () => {
    try {
      const endpoint =
        filterType === "medical"
          ? `${API_BASE}/med-organisations/districts`
          : `${API_BASE}/voting-addresses/districts`;
      const response = await fetch(endpoint);
      const data = await response.json();
      if (data.success) setDistricts(data.data);
    } catch (error) {
      console.error("Error fetching districts:", error);
    }
  };

  // Refetch districts when filter type changes
  useEffect(() => {
    fetchDistricts();
    setSelectedDistricts([]);
    setOrgData([]);
    setVotingData([]);
  }, [filterType]);

  // Fetch data when districts are selected
  useEffect(() => {
    if (selectedDistricts.length > 0) fetchData();
    else {
      setOrgData([]);
      setVotingData([]);
    }
  }, [selectedDistricts, filterType]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (filterType === "medical") await fetchMedicalData();
      else await fetchVotingData();
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMedicalData = async () => {
    const allOrgData = [];
    const allStatsData = {};

    for (const districtName of selectedDistricts) {
      try {
        // Fetch map data (with coordinates)
        const orgsResponse = await fetch(
          `${API_BASE}/med-organisations/district/${districtName}`,
        );
        const orgsData = await orgsResponse.json();

        if (orgsData.success) {
          allOrgData.push(...orgsData.data.organisations);
        }

        // Fetch stats (for sidebar display)
        const statsResponse = await fetch(
          `${API_BASE}/med-organisations/district/${districtName}/stats`,
        );
        const statsData = await statsResponse.json();

        if (statsData.success) {
          statsData.data.organizations.forEach((org) => {
            allStatsData[org.organization] = {
              total_plots: org.total_plots,
              total_people: org.total_people,
              total_addresses: org.total_addresses,
              plots: org.plots,
            };
          });
        }
      } catch (error) {
        console.error(`Error fetching data for ${districtName}:`, error);
      }
    }

    // Group addresses by organization
    const orgGroups = {};
    allOrgData.forEach((item) => {
      if (!orgGroups[item.organization]) {
        orgGroups[item.organization] = {
          name: item.organization,
          plots: {},
        };
      }

      if (!orgGroups[item.organization].plots[item.plot]) {
        orgGroups[item.organization].plots[item.plot] = {
          plot: item.plot,
          rca: item.rca,
          addresses: [],
        };
      }

      if (item.lat && item.lon) {
        orgGroups[item.organization].plots[item.plot].addresses.push({
          lat: parseFloat(item.lat),
          lon: parseFloat(item.lon),
          full_address: item.full_address,
        });
      }
    });

    // Convert to array and add stats
    const enrichedOrgs = Object.values(orgGroups).map((org) => ({
      ...org,
      stats: allStatsData[org.name] || {
        total_plots: 0,
        total_people: 0,
        total_addresses: 0,
        plots: [],
      },
    }));

    setOrgData(enrichedOrgs);

    // Center on first org with coordinates
    for (const org of enrichedOrgs) {
      const allAddresses = Object.values(org.plots).flatMap((p) => p.addresses);
      if (allAddresses.length > 0) {
        const avgLat =
          allAddresses.reduce((sum, a) => sum + a.lat, 0) / allAddresses.length;
        const avgLon =
          allAddresses.reduce((sum, a) => sum + a.lon, 0) / allAddresses.length;
        setMapCenter([avgLat, avgLon]);
        setMapZoom(11);
        break;
      }
    }
  };

  const fetchVotingData = async () => {
    const allVoting = [];
    for (const districtName of selectedDistricts) {
      try {
        const response = await fetch(
          `${API_BASE}/voting-addresses/district/${districtName}`,
        );
        const data = await response.json();
        if (data.success) allVoting.push(...data.data.voting_addresses);
      } catch (error) {
        console.error(`Error fetching voting data for ${districtName}:`, error);
      }
    }

    setVotingData(allVoting);

    // Center map on first polygon
    if (allVoting.length > 0 && allVoting[0].geometry) {
      try {
        const geom = JSON.parse(allVoting[0].geometry);
        let firstRing = null;
        if (geom.type === "Polygon") firstRing = geom.coordinates[0];
        else if (geom.type === "MultiPolygon")
          firstRing = geom.coordinates[0][0];

        if (firstRing) {
          const sumLat = firstRing.reduce((sum, c) => sum + c[1], 0);
          const sumLon = firstRing.reduce((sum, c) => sum + c[0], 0);
          setMapCenter([sumLat / firstRing.length, sumLon / firstRing.length]);
          setMapZoom(11);
        }
      } catch (error) {
        console.error("Error centering map:", error);
      }
    }
  };

  const toggleDistrict = (districtName) => {
    setSelectedDistricts((prev) =>
      prev.includes(districtName)
        ? prev.filter((d) => d !== districtName)
        : [...prev, districtName],
    );
  };

  const toggleSelectAll = () => {
    setSelectedDistricts(
      selectedDistricts.length === districts.length
        ? []
        : districts.map((d) => d.name_en),
    );
  };

  const toggleOrgExpand = (orgName) => {
    setExpandedOrgs((prev) => {
      const next = new Set(prev);
      if (next.has(orgName)) next.delete(orgName);
      else next.add(orgName);
      return next;
    });
  };

  // Calculate org center from its plot addresses
  const getOrgCenter = (org) => {
    const allAddresses = Object.values(org.plots).flatMap((p) => p.addresses);
    if (allAddresses.length === 0) return null;

    const avgLat =
      allAddresses.reduce((sum, a) => sum + a.lat, 0) / allAddresses.length;
    const avgLon =
      allAddresses.reduce((sum, a) => sum + a.lon, 0) / allAddresses.length;
    return [avgLat, avgLon];
  };

  // Calculate load percentage - can exceed 100%!
  const getPlotLoadPercent = (plot, org) => {
    if (!org.stats || !org.stats.plots || org.stats.plots.length === 0)
      return 0;

    // Find this plot in stats
    const plotStats = org.stats.plots.find((p) => p.plot === plot.plot);
    if (!plotStats) return 0;

    // Calculate average people count in this org
    const totalPeople = org.stats.plots.reduce(
      (sum, p) => sum + (p.people_count || 0),
      0,
    );
    const avgPeople = totalPeople / org.stats.plots.length;

    if (avgPeople === 0) return 0;

    // Return percentage relative to average (can exceed 100%!)
    return (plotStats.people_count / avgPeople) * 100;
  };

  // Generate polygon colors
  const getPolygonColor = (index) => {
    const colors = [
      "#3b82f6",
      "#8b5cf6",
      "#ec4899",
      "#f59e0b",
      "#10b981",
      "#06b6d4",
      "#f97316",
    ];
    return colors[index % colors.length];
  };

  return (
    <MapWrapper>
      <ToggleSidebarButton
        onClick={() => setSidebarOpen(!sidebarOpen)}
        $sidebarOpen={sidebarOpen}
      >
        <svg viewBox="0 0 24 24" fill="none">
          <path
            d={sidebarOpen ? "M15 19L8 12L15 5" : "M9 5L16 12L9 19"}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </ToggleSidebarButton>

      <Sidebar $isOpen={sidebarOpen}>
        <SidebarHeader>
          <HeaderTop>
            <Logo>
              <LogoIcon>
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 2L2 7L12 12L22 7L12 2Z"
                    fill="currentColor"
                    opacity="0.8"
                  />
                  <path
                    d="M2 17L12 22L22 17"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M2 12L12 17L22 12"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </LogoIcon>
              <span>e-jambyl</span>
            </Logo>
            <BackButton to="/">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M19 12H5M12 19L5 12L12 5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Назад</span>
            </BackButton>
          </HeaderTop>

          <FilterTypeSection>
            <FilterTypeButton
              $active={filterType === "medical"}
              onClick={() => setFilterType("medical")}
            >
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 2L3 7V11C3 16.55 6.84 21.74 12 23C17.16 21.74 21 16.55 21 11V7L12 2Z"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <path
                  d="M12 8V16M8 12H16"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              Медорганизации
            </FilterTypeButton>
            <FilterTypeButton
              $active={filterType === "voting"}
              onClick={() => setFilterType("voting")}
            >
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M9 11L12 14L22 4"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M21 12V19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V5C3 3.89543 3.89543 3 5 3H16"
                  stroke="currentColor"
                  strokeWidth="2"
                />
              </svg>
              Избирательные
            </FilterTypeButton>
          </FilterTypeSection>
        </SidebarHeader>

        <SidebarContent>
          {/* Districts Filter */}
          <FilterSection>
            <FilterTitle>Районы Жамбылской области</FilterTitle>
            <FilterOptions>
              <FilterOption
                $checked={selectedDistricts.length === districts.length}
              >
                <Checkbox
                  checked={selectedDistricts.length === districts.length}
                  onChange={toggleSelectAll}
                />
                <FilterLabel
                  $checked={selectedDistricts.length === districts.length}
                >
                  Выбрать все
                </FilterLabel>
              </FilterOption>
              {districts.map((district) => (
                <FilterOption
                  key={district.name_en}
                  $checked={selectedDistricts.includes(district.name_en)}
                >
                  <Checkbox
                    checked={selectedDistricts.includes(district.name_en)}
                    onChange={() => toggleDistrict(district.name_en)}
                  />
                  <FilterLabel
                    $checked={selectedDistricts.includes(district.name_en)}
                  >
                    {district.name}
                  </FilterLabel>
                  <FilterCount
                    $checked={selectedDistricts.includes(district.name_en)}
                  >
                    {district.count.toLocaleString()}
                  </FilterCount>
                </FilterOption>
              ))}
            </FilterOptions>
          </FilterSection>

          {/* Organizations List */}
          {filterType === "medical" && orgData.length > 0 && (
            <FilterSection>
              <FilterTitle>Организации ({orgData.length})</FilterTitle>
              <OrgList>
                {orgData.map((org, idx) => {
                  const isExpanded = expandedOrgs.has(org.name);
                  const plotColors = generatePlotColors(
                    Object.keys(org.plots).length,
                  );
                  const stats = org.stats;

                  return (
                    <OrgCard key={idx}>
                      <OrgHeader
                        $expanded={isExpanded}
                        onClick={() => toggleOrgExpand(org.name)}
                      >
                        <OrgIcon>
                          <svg viewBox="0 0 24 24" fill="none">
                            <path
                              d="M12 6V18M6 12H18"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                            />
                          </svg>
                        </OrgIcon>
                        <OrgInfo>
                          <OrgName>{org.name}</OrgName>
                          <OrgStats>
                            <span>📍 {stats.total_plots || 0} уч.</span>
                            <span>
                              👥 {(stats.total_people || 0).toLocaleString()}
                            </span>
                            <span>
                              🏠 {(stats.total_addresses || 0).toLocaleString()}
                            </span>
                          </OrgStats>
                        </OrgInfo>
                        <ExpandIcon $expanded={isExpanded}>
                          <svg viewBox="0 0 24 24" fill="none">
                            <path
                              d="M6 9L12 15L18 9"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                            />
                          </svg>
                        </ExpandIcon>
                      </OrgHeader>

                      {isExpanded && (
                        <PlotList>
                          {stats.plots &&
                            stats.plots.map((plotStat, plotIdx) => {
                              const loadPercent = getPlotLoadPercent(
                                { plot: plotStat.plot },
                                org,
                              );
                              return (
                                <PlotItem key={plotIdx}>
                                  <PlotColor
                                    $color={
                                      plotColors[plotIdx % plotColors.length]
                                    }
                                  />
                                  <PlotDetails>
                                    <PlotNumber>
                                      Участок № {plotStat.plot}
                                    </PlotNumber>
                                    <PlotCounts>
                                      {plotStat.people_count} чел. ·{" "}
                                      {plotStat.addresses_count} адр.
                                    </PlotCounts>
                                  </PlotDetails>
                                  <div
                                    style={{
                                      display: "flex",
                                      flexDirection: "column",
                                      alignItems: "flex-end",
                                      gap: "2px",
                                    }}
                                  >
                                    <LoadBar>
                                      <LoadFill
                                        $percent={Math.min(loadPercent, 100)}
                                      />
                                    </LoadBar>
                                    <div
                                      style={{
                                        fontSize: "0.625rem",
                                        fontWeight: 600,
                                        color:
                                          loadPercent > 120
                                            ? "#dc2626"
                                            : loadPercent > 100
                                              ? "#f59e0b"
                                              : "#6b7280",
                                      }}
                                    >
                                      {Math.round(loadPercent)}%
                                    </div>
                                  </div>
                                </PlotItem>
                              );
                            })}
                        </PlotList>
                      )}
                    </OrgCard>
                  );
                })}
              </OrgList>
            </FilterSection>
          )}
        </SidebarContent>
      </Sidebar>

      <MapArea>
        {loading && (
          <LoadingOverlay>
            <Spinner />
            <LoadingText>Загрузка данных...</LoadingText>
          </LoadingOverlay>
        )}

        <MapContainer
          center={mapCenter}
          zoom={mapZoom}
          style={{ width: "100%", height: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapController center={mapCenter} zoom={mapZoom} />

          {/* Medical Organizations */}
          {filterType === "medical" &&
            orgData.map((org, orgIdx) => {
              const orgCenter = getOrgCenter(org);
              if (!orgCenter) return null;

              const plotsArray = Object.values(org.plots);
              const plotColors = generatePlotColors(plotsArray.length);
              const stats = org.stats;

              return (
                <div key={orgIdx}>
                  {/* Main hospital marker */}
                  <Marker position={orgCenter} icon={createHospitalIcon()}>
                    <Popup>
                      <PopupContent>
                        <PopupTitle>{org.name}</PopupTitle>
                        <StatsGrid>
                          <StatBox $bg="#eff6ff">
                            <StatValue $color="#2563eb">
                              {stats.total_plots || 0}
                            </StatValue>
                            <StatLabel>участков</StatLabel>
                          </StatBox>
                          <StatBox $bg="#f0fdf4">
                            <StatValue $color="#10b981">
                              {(stats.total_people || 0).toLocaleString()}
                            </StatValue>
                            <StatLabel>человек</StatLabel>
                          </StatBox>
                          <StatBox $bg="#fef3c7">
                            <StatValue $color="#f59e0b">
                              {(stats.total_addresses || 0).toLocaleString()}
                            </StatValue>
                            <StatLabel>адресов</StatLabel>
                          </StatBox>
                        </StatsGrid>

                        {stats.plots && stats.plots.length > 0 && (
                          <PopupSection>
                            <PopupSectionTitle>Участки</PopupSectionTitle>
                            {stats.plots.slice(0, 5).map((plot, plotIdx) => (
                              <div
                                key={plotIdx}
                                style={{
                                  fontSize: "0.75rem",
                                  padding: "0.25rem 0",
                                  display: "flex",
                                  justifyContent: "space-between",
                                }}
                              >
                                <span>Участок № {plot.plot}</span>
                                <span style={{ fontWeight: 600 }}>
                                  {plot.people_count} чел.
                                </span>
                              </div>
                            ))}
                            {stats.plots.length > 5 && (
                              <div
                                style={{
                                  fontSize: "0.6875rem",
                                  color: "#9ca3af",
                                  marginTop: "0.25rem",
                                }}
                              >
                                ... еще {stats.plots.length - 5}
                              </div>
                            )}
                          </PopupSection>
                        )}
                      </PopupContent>
                    </Popup>
                  </Marker>

                  {/* Plot circles */}
                  {plotsArray.map((plot, plotIdx) => {
                    return plot.addresses.map((addr, addrIdx) => (
                      <Circle
                        key={`${orgIdx}-${plotIdx}-${addrIdx}`}
                        center={[addr.lat, addr.lon]}
                        radius={30}
                        pathOptions={{
                          fillColor: plotColors[plotIdx % plotColors.length],
                          fillOpacity: 0.6,
                          color: plotColors[plotIdx % plotColors.length],
                          weight: 1,
                        }}
                      />
                    ));
                  })}
                </div>
              );
            })}

          {/* Voting Polygons */}
          {filterType === "voting" &&
            votingData.map((voting, idx) => {
              if (!voting.geometry) return null;

              try {
                const geom = JSON.parse(voting.geometry);
                const color = getPolygonColor(idx);
                let polygonsToRender = [];

                if (geom.type === "Polygon") {
                  polygonsToRender = [geom.coordinates[0]];
                } else if (geom.type === "MultiPolygon") {
                  polygonsToRender = geom.coordinates.map(
                    (polygon) => polygon[0],
                  );
                } else {
                  return null;
                }

                return polygonsToRender.map((ring, polyIdx) => {
                  // Try WITHOUT swapping - coordinates might already be [lat, lon]
                  // If this doesn't work, we'll try with swap or transformation
                  const positions = ring.map((coord) => {
                    // Test 1: No swap
                    return [coord[0], coord[1]];

                    // If positions are wrong, uncomment this instead:
                    // return [coord[1], coord[0]];
                  });

                  return (
                    <Polygon
                      key={`${voting.source_id}-${polyIdx}`}
                      positions={positions}
                      pathOptions={{
                        color: color,
                        fillColor: color,
                        fillOpacity: 0.3,
                        weight: 2,
                      }}
                    >
                      <Popup>
                        <PopupContent>
                          <PopupTitle>
                            {voting.polling_station_name ||
                              "Избирательный участок"}
                          </PopupTitle>
                          {voting.polling_station_address && (
                            <div
                              style={{
                                fontSize: "0.8125rem",
                                color: "#6b7280",
                                marginBottom: "0.75rem",
                              }}
                            >
                              {voting.polling_station_address}
                            </div>
                          )}
                          <StatsGrid>
                            <StatBox $bg="#dbeafe">
                              <StatValue $color="#2563eb">
                                № {voting.num || voting.source_id}
                              </StatValue>
                              <StatLabel>участок</StatLabel>
                            </StatBox>
                            {voting.elector_count && (
                              <StatBox $bg="#f0fdf4">
                                <StatValue $color="#10b981">
                                  {parseInt(
                                    voting.elector_count,
                                  ).toLocaleString()}
                                </StatValue>
                                <StatLabel>избирателей</StatLabel>
                              </StatBox>
                            )}
                          </StatsGrid>
                          {voting.phone && (
                            <div
                              style={{
                                fontSize: "0.75rem",
                                marginTop: "0.5rem",
                                color: "#6b7280",
                              }}
                            >
                              📞 {voting.phone}
                            </div>
                          )}
                        </PopupContent>
                      </Popup>
                    </Polygon>
                  );
                });
              } catch (error) {
                console.error(
                  "Error parsing geometry:",
                  voting.source_id,
                  error,
                );
                return null;
              }
            })}
        </MapContainer>
      </MapArea>
    </MapWrapper>
  );
}

export default Map;
