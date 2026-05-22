// KzMap.jsx
import React, { useState, useRef } from "react";
import styled from "styled-components";
import { ReactComponent as KazakhstanSvg } from "./assets/kz.svg";

// Объект с сопоставлением ID-шников в SVG к названиям регионов
const regionCodes = {
  KZ10: "Абай",
  KZ11: "Акмолинская",
  KZ15: "Актюбинская",
  KZ19: "Алматинская",
  KZ23: "Атырауская",
  KZ27: "Западно-Казахстанская",
  KZ31: "Жамбылская область",
  KZ33: "Жетысуская",
  KZ35: "Карагандинская",
  KZ39: "Костанайская",
  KZ43: "Кызылординская",
  KZ47: "Мангистауская",
  KZ55: "Павлодарская",
  KZ59: "Северо-Казахстанская",
  KZ61: "Туркестанская",
  KZ62: "Улытауская",
  KZ63: "Восточно-Казахстанская",
  KZ71: "Астана",
  KZ75: "Алматы (город)",
  KZ79: "Шымкент (город)",
};

// Информация о регионах
const regionInfo = {
  KZ31: {
    population: "1,223,000",
    mainCity: "Тараз",
  },
};

// Стилизация карты
const StyledKazakhstanMap = styled(KazakhstanSvg)`
  width: 100%;
  max-width: 1000px;
  height: auto;
  margin: 0 auto;
  display: block;

  path {
    fill: #bfdbfe;
    transition:
      transform 0.3s ease,
      fill 0.3s ease,
      filter 0.3s ease;
    cursor: pointer;
    stroke: #ffffff;
    stroke-width: 1.5;
  }

  /* Жамбылская область - особый цвет */
  path#KZ31 {
    fill: #fbbf24;
    animation: pulseGlow 2s ease-in-out infinite;
  }

  path:hover {
    transform: scale(1.05);
    filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.25));
  }

  path#KZ31:hover {
    fill: #f59e0b;
  }

  @keyframes pulseGlow {
    0%,
    100% {
      filter: drop-shadow(0 0 8px rgba(251, 191, 36, 0.6));
    }
    50% {
      filter: drop-shadow(0 0 16px rgba(251, 191, 36, 0.8));
    }
  }
`;

const InfoCard = styled.div`
  position: fixed;
  background: white;
  border-radius: 12px;
  padding: 20px;
  pointer-events: none;
  z-index: 1000;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  transform: translate(-50%, -120%);
  transition: opacity 0.2s;
  opacity: ${(props) => (props.visible ? 1 : 0)};
  min-width: 280px;
  border: 2px solid ${(props) => (props.$isFocus ? "#fbbf24" : "#e5e7eb")};

  &::before {
    content: "";
    position: absolute;
    bottom: -10px;
    left: 50%;
    transform: translateX(-50%);
    width: 0;
    height: 0;
    border-left: 10px solid transparent;
    border-right: 10px solid transparent;
    border-top: 10px solid
      ${(props) => (props.$isFocus ? "#fbbf24" : "#e5e7eb")};
  }
`;

const InfoHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 2px solid
    ${(props) => (props.$isFocus ? "#fbbf24" : "#e5e7eb")};
`;

const InfoTitle = styled.h3`
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: #111827;
`;

const FocusBadge = styled.span`
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
  color: white;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const InfoRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 8px 0;
`;

const InfoIcon = styled.div`
  width: 36px;
  height: 36px;
  background: ${(props) =>
    props.$isFocus ? "linear-gradient(135deg, #fef3c7, #fde68a)" : "#f3f4f6"};
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${(props) => (props.$isFocus ? "#d97706" : "#6b7280")};
  flex-shrink: 0;

  svg {
    width: 20px;
    height: 20px;
  }
`;

const InfoText = styled.div`
  flex: 1;
`;

const InfoLabel = styled.div`
  font-size: 12px;
  color: #6b7280;
  font-weight: 500;
`;

const InfoValue = styled.div`
  font-size: 16px;
  color: #111827;
  font-weight: 700;
`;

function MapWithStats() {
  const [hoverInfo, setHoverInfo] = useState({
    visible: false,
    regionName: "",
    regionId: "",
    x: 0,
    y: 0,
  });
  const svgRef = useRef(null);

  // Обработчик наведения на регион
  const handleMouseOver = (event) => {
    const regionId = event.target.getAttribute("id");
    if (regionId && regionCodes[regionId]) {
      setHoverInfo({
        visible: true,
        regionName: regionCodes[regionId],
        regionId: regionId,
        x: event.clientX,
        y: event.clientY,
      });
    }
  };

  // Обработчик движения мыши
  const handleMouseMove = (event) => {
    if (hoverInfo.visible) {
      setHoverInfo((prev) => ({
        ...prev,
        x: event.clientX,
        y: event.clientY,
      }));
    }
  };

  // Обработчик ухода курсора с региона
  const handleMouseOut = () => {
    setHoverInfo((prev) => ({ ...prev, visible: false }));
  };

  // Обработчик клика на регион
  const handleClick = (event) => {
    const regionId = event.target.getAttribute("id");
    if (regionId && regionCodes[regionId]) {
      console.log(`Выбран регион: ${regionCodes[regionId]}`);
    }
  };

  const isFocusRegion = hoverInfo.regionId === "KZ31";
  const currentRegionInfo = regionInfo[hoverInfo.regionId];

  return (
    <div style={{ position: "relative", padding: "40px 20px" }}>
      {/* Карта Казахстана */}
      <StyledKazakhstanMap
        ref={svgRef}
        onMouseOver={handleMouseOver}
        onMouseMove={handleMouseMove}
        onMouseOut={handleMouseOut}
        onClick={handleClick}
        aria-label="Карта Казахстана"
      />

      {/* Информационная карточка */}
      {hoverInfo.visible && (
        <InfoCard
          visible={hoverInfo.visible}
          $isFocus={isFocusRegion}
          style={{
            left: `${hoverInfo.x}px`,
            top: `${hoverInfo.y}px`,
          }}
        >
          <InfoHeader $isFocus={isFocusRegion}>
            <InfoTitle>{hoverInfo.regionName}</InfoTitle>
            {isFocusRegion && <FocusBadge>Наш регион</FocusBadge>}
          </InfoHeader>

          {currentRegionInfo ? (
            <>
              <InfoRow>
                <InfoIcon $isFocus={isFocusRegion}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path
                      d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21"
                      strokeWidth="2"
                    />
                    <circle cx="9" cy="7" r="4" strokeWidth="2" />
                    <path
                      d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89317 18.7122 8.75608 18.1676 9.45768C17.623 10.1593 16.8604 10.6597 16 10.88"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </InfoIcon>
                <InfoText>
                  <InfoLabel>Население</InfoLabel>
                  <InfoValue>{currentRegionInfo.population}</InfoValue>
                </InfoText>
              </InfoRow>

              <InfoRow>
                <InfoIcon $isFocus={isFocusRegion}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path
                      d="M21 10C21 17 12 23 12 23C12 23 3 17 3 10C3 7.61305 3.94821 5.32387 5.63604 3.63604C7.32387 1.94821 9.61305 1 12 1C14.3869 1 16.6761 1.94821 18.364 3.63604C20.0518 5.32387 21 7.61305 21 10Z"
                      strokeWidth="2"
                    />
                    <circle cx="12" cy="10" r="3" strokeWidth="2" />
                  </svg>
                </InfoIcon>
                <InfoText>
                  <InfoLabel>Областной центр</InfoLabel>
                  <InfoValue>{currentRegionInfo.mainCity}</InfoValue>
                </InfoText>
              </InfoRow>
            </>
          ) : (
            <InfoRow>
              <InfoText>
                <InfoLabel>Наведите на Жамбылскую область</InfoLabel>
                <InfoValue
                  style={{
                    fontSize: "14px",
                    fontWeight: 500,
                    color: "#6b7280",
                  }}
                >
                  Для просмотра подробной информации
                </InfoValue>
              </InfoText>
            </InfoRow>
          )}
        </InfoCard>
      )}
    </div>
  );
}

export default MapWithStats;
