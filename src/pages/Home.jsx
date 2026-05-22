import { Link } from "react-router-dom";
import styled, { keyframes } from "styled-components";
import MapWithStats from "../KzMap";

const pulse = keyframes`
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.05);
    opacity: 0.8;
  }
`;

const float = keyframes`
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
`;

const flicker = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.82; }
`;

const glow = keyframes`
  0%, 100% { opacity: 0.3; }
  50% { opacity: 0.6; }
`;

const HomeContainer = styled.div`
  flex: 1;
`;

const Hero = styled.section`
  padding: 4rem 2rem;
  max-width: 1400px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4rem;
  align-items: center;
  min-height: calc(100vh - 70px);

  @media (max-width: 1200px) {
    grid-template-columns: 1fr;
    gap: 3rem;
  }

  @media (max-width: 768px) {
    padding: 3rem 1rem;
    min-height: auto;
  }
`;

const HeroContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const Badge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: linear-gradient(135deg, #dbeafe, #e0e7ff);
  border-radius: 9999px;
  color: #2563eb;
  font-weight: 600;
  font-size: 0.875rem;
  width: fit-content;

  svg {
    width: 1rem;
    height: 1rem;
  }
`;

const Title = styled.h1`
  font-size: 3.5rem;
  font-weight: 800;
  line-height: 1.1;
  color: #111827;
  letter-spacing: -0.02em;
  margin: 0;

  @media (max-width: 768px) {
    font-size: 2.25rem;
  }
`;

const Description = styled.p`
  font-size: 1.125rem;
  color: #6b7280;
  line-height: 1.7;
  max-width: 600px;
  margin: 0;

  @media (max-width: 768px) {
    font-size: 1rem;
  }
`;

const Actions = styled.div`
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
`;

const Button = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem 2rem;
  border-radius: 0.75rem;
  font-weight: 500;
  font-size: 1rem;
  text-decoration: none;
  transition: all 200ms ease;
  white-space: nowrap;

  svg {
    width: 1.5rem;
    height: 1.5rem;
  }

  ${(props) =>
    props.$primary &&
    `
    background: #2563eb;
    color: white;

    &:hover {
      background: #1d4ed8;
      transform: translateY(-2px);
      box-shadow: 0 4px 6px rgba(37, 99, 235, 0.3);
    }
  `}

  ${(props) =>
    props.$secondary &&
    `
    background: #f3f4f6;
    color: #111827;
    border: 1px solid #e5e7eb;

    &:hover {
      background: #f9fafb;
      border-color: #9ca3af;
    }
  `}

  @media (max-width: 768px) {
    padding: 0.75rem 1.5rem;
    font-size: 0.9375rem;

    svg {
      width: 1.25rem;
      height: 1.25rem;
    }
  }
`;

const HeroVisual = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;

  @media (max-width: 1200px) {
    display: none;
  }
`;

const CityCircle = styled.div`
  position: relative;
  width: 450px;
  height: 450px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const CircleCenter = styled.div`
  width: 120px;
  height: 120px;
  background: linear-gradient(135deg, #2563eb, #3b82f6);
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: white;
  z-index: 10;
  box-shadow: 0 20px 40px -10px rgba(37, 99, 235, 0.3);

  svg {
    width: 40px;
    height: 40px;
    margin-bottom: 0.25rem;
  }

  span {
    font-size: 1.125rem;
    font-weight: 700;
  }
`;

const Ring = styled.div`
  position: absolute;
  border-radius: 50%;
  border: 2px solid;
  animation: ${pulse} 3s ease-in-out infinite;

  ${(props) =>
    props.$index === 1 &&
    `
    width: 200px;
    height: 200px;
    border-color: rgba(37, 99, 235, 0.2);
    animation-delay: 0s;
  `}

  ${(props) =>
    props.$index === 2 &&
    `
    width: 300px;
    height: 300px;
    border-color: rgba(37, 99, 235, 0.15);
    animation-delay: 1s;
  `}

  ${(props) =>
    props.$index === 3 &&
    `
    width: 400px;
    height: 400px;
    border-color: rgba(37, 99, 235, 0.1);
    animation-delay: 2s;
  `}
`;

const InfraIcon = styled.div`
  position: absolute;
  width: 60px;
  height: 60px;
  background: white;
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  color: #2563eb;
  animation: ${float} 3s ease-in-out infinite;
  cursor: pointer;
  transition: all 200ms ease;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  }

  svg {
    width: 28px;
    height: 28px;
  }

  ${(props) =>
    props.$position === 1 &&
    `
    top: 10%;
    left: 50%;
    transform: translateX(-50%);
    animation-delay: 0s;
  `}

  ${(props) =>
    props.$position === 2 &&
    `
    top: 50%;
    right: 5%;
    transform: translateY(-50%);
    animation-delay: 0.5s;
  `}

  ${(props) =>
    props.$position === 3 &&
    `
    bottom: 10%;
    left: 50%;
    transform: translateX(-50%);
    animation-delay: 1s;
  `}

  ${(props) =>
    props.$position === 4 &&
    `
    top: 50%;
    left: 5%;
    transform: translateY(-50%);
    animation-delay: 1.5s;
  `}
`;

// Новая секция для карты
const MapSection = styled.section`
  padding: 4rem 2rem;
  max-width: 1400px;
  margin: 0 auto;
  background: linear-gradient(180deg, #f9fafb 0%, #ffffff 100%);
  border-radius: 24px;
  margin-top: 2rem;

  @media (max-width: 768px) {
    padding: 2rem 1rem;
    margin-top: 1rem;
  }
`;

const MapHeader = styled.div`
  text-align: center;
  margin-bottom: 2rem;
`;

const MapTitle = styled.h2`
  font-size: 2.5rem;
  font-weight: 800;
  color: #111827;
  margin: 0 0 1rem 0;

  @media (max-width: 768px) {
    font-size: 1.75rem;
  }
`;

const MapDescription = styled.p`
  font-size: 1.125rem;
  color: #6b7280;
  max-width: 700px;
  margin: 0 auto;

  @media (max-width: 768px) {
    font-size: 1rem;
  }
`;

const MapHighlight = styled.span`
  color: #f59e0b;
  font-weight: 700;
`;

const Stats = styled.section`
  padding: 4rem 2rem;
  max-width: 1400px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;

  @media (max-width: 768px) {
    padding: 3rem 1rem;
    gap: 1.5rem;
  }
`;

const StatCard = styled.div`
  background: white;
  border-radius: 1rem;
  padding: 2rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  display: flex;
  gap: 1.5rem;
  align-items: flex-start;
  transition: all 200ms ease;

  &:hover {
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
    transform: translateY(-4px);
  }
`;

const StatIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  svg {
    width: 24px;
    height: 24px;
  }

  ${(props) =>
    props.$type === "medical" &&
    `
    background: linear-gradient(135deg, #dbeafe, #bfdbfe);
    color: #2563eb;
  `}

  ${(props) =>
    props.$type === "voting" &&
    `
    background: linear-gradient(135deg, #fef3c7, #fde68a);
    color: #d97706;
  `}

  ${(props) =>
    props.$type === "address" &&
    `
    background: linear-gradient(135deg, #d1fae5, #a7f3d0);
    color: #059669;
  `}

  ${(props) =>
    props.$type === "population" &&
    `
    background: linear-gradient(135deg, #e0e7ff, #c7d2fe);
    color: #4f46e5;
  `}
`;

const StatContent = styled.div`
  flex: 1;
`;

const StatValue = styled.div`
  font-size: 2rem;
  font-weight: 800;
  color: #111827;
  margin-bottom: 0.25rem;
  line-height: 1;

  @media (max-width: 768px) {
    font-size: 1.75rem;
  }
`;

const StatLabel = styled.div`
  font-size: 0.9375rem;
  color: #6b7280;
  font-weight: 500;
`;

const Features = styled.section`
  padding: 4rem 2rem;
  max-width: 1400px;
  margin: 0 auto;

  @media (max-width: 768px) {
    padding: 3rem 1rem;
  }
`;

const SectionHeader = styled.div`
  text-align: center;
  margin-bottom: 3rem;
`;

const SectionTitle = styled.h2`
  font-size: 2.5rem;
  font-weight: 800;
  color: #111827;
  margin: 0 0 1rem 0;

  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const SectionDescription = styled.p`
  font-size: 1.125rem;
  color: #6b7280;
  max-width: 700px;
  margin: 0 auto;

  @media (max-width: 768px) {
    font-size: 1rem;
  }
`;

const FeaturesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;

  @media (max-width: 768px) {
    gap: 1.5rem;
  }
`;

const FeatureCard = styled.div`
  background: white;
  border-radius: 1rem;
  padding: 2rem;
  border: 2px solid;
  transition: all 200ms ease;

  ${(props) =>
    props.$status === "complete" &&
    `
    border-color: #d1fae5;
    &:hover {
      border-color: #10b981;
      box-shadow: 0 10px 20px rgba(16, 185, 129, 0.1);
    }
  `}

  ${(props) =>
    props.$status === "progress" &&
    `
    border-color: #fef3c7;
    &:hover {
      border-color: #f59e0b;
      box-shadow: 0 10px 20px rgba(245, 158, 11, 0.1);
    }
  `}

  ${(props) =>
    props.$status === "planned" &&
    `
    border-color: #e5e7eb;
    &:hover {
      border-color: #9ca3af;
      box-shadow: 0 10px 20px rgba(0, 0, 0, 0.05);
    }
  `}
`;

const FeatureStatus = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 9999px;
  font-weight: 600;
  font-size: 0.875rem;
  margin-bottom: 1rem;

  svg {
    width: 1rem;
    height: 1rem;
  }

  ${(props) =>
    props.$status === "complete" &&
    `
    background: #d1fae5;
    color: #059669;
  `}

  ${(props) =>
    props.$status === "progress" &&
    `
    background: #fef3c7;
    color: #d97706;
  `}

  ${(props) =>
    props.$status === "planned" &&
    `
    background: #f3f4f6;
    color: #6b7280;
  `}
`;

const FeatureTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 700;
  color: #111827;
  margin: 0 0 0.75rem 0;
`;

const FeatureDescription = styled.p`
  font-size: 0.9375rem;
  color: #6b7280;
  line-height: 1.6;
  margin: 0 0 1rem 0;
`;

const FeatureMeta = styled.div`
  font-size: 0.875rem;
  color: #9ca3af;
  font-weight: 600;
`;

const CTA = styled.section`
  padding: 4rem 2rem;
  max-width: 1400px;
  margin: 0 auto;
  background: linear-gradient(135deg, #2563eb, #3b82f6);
  border-radius: 1.5rem;
  margin-bottom: 4rem;

  @media (max-width: 768px) {
    padding: 3rem 1rem;
    margin-bottom: 3rem;
  }
`;

const CTAContent = styled.div`
  text-align: center;
  max-width: 700px;
  margin: 0 auto;
`;

const CTATitle = styled.h2`
  font-size: 2.5rem;
  font-weight: 800;
  color: white;
  margin: 0 0 1rem 0;

  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const CTADescription = styled.p`
  font-size: 1.125rem;
  color: rgba(255, 255, 255, 0.9);
  margin: 0 0 2rem 0;

  @media (max-width: 768px) {
    font-size: 1rem;
  }
`;

const CTAActions = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
`;

function Home() {
  return (
    <HomeContainer>
      <Hero>
        <HeroContent>
          <Badge>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="12" cy="12" r="10" strokeWidth="2" />
              <path d="M12 6V12L16 14" strokeWidth="2" strokeLinecap="round" />
            </svg>
            Жамбылская область
          </Badge>

          <Title>Инфраструктурная база данных региона</Title>

          <Description>
            Комплексная система управления и мониторинга объектов инфраструктуры
            Жамбылской области. Интерактивная карта, аналитика и данные в режиме
            реального времени.
          </Description>

          <Actions>
            <Button to="/map" $primary>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path
                  d="M21 10C21 17 12 23 12 23C12 23 3 17 3 10C3 7.61305 3.94821 5.32387 5.63604 3.63604C7.32387 1.94821 9.61305 1 12 1C14.3869 1 16.6761 1.94821 18.364 3.63604C20.0518 5.32387 21 7.61305 21 10Z"
                  strokeWidth="2"
                />
                <circle cx="12" cy="10" r="3" strokeWidth="2" />
              </svg>
              Открыть карту
            </Button>
            <Button to="/analytics" $secondary>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path
                  d="M9 19V12M15 19V8M3 19V15"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              Аналитика
            </Button>
          </Actions>
        </HeroContent>

        <HeroVisual>
          <CityCircle>
            <Ring $index={1} />
            <Ring $index={2} />
            <Ring $index={3} />

            <CircleCenter>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path
                  d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z"
                  strokeWidth="2"
                />
              </svg>
              <span>Тараз</span>
            </CircleCenter>

            <InfraIcon $position={1}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path
                  d="M12 2L3 7V11C3 16.55 6.84 21.74 12 23C17.16 21.74 21 16.55 21 11V7L12 2Z"
                  strokeWidth="2"
                />
                <path
                  d="M12 8V16M8 12H16"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </InfraIcon>

            <InfraIcon $position={2}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path
                  d="M9 11L12 14L22 4"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M21 12V19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V5C3 3.89543 3.89543 3 5 3H16"
                  strokeWidth="2"
                />
              </svg>
            </InfraIcon>

            <InfraIcon $position={3}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path
                  d="M21 10C21 17 12 23 12 23C12 23 3 17 3 10C3 7.61305 3.94821 5.32387 5.63604 3.63604C7.32387 1.94821 9.61305 1 12 1C14.3869 1 16.6761 1.94821 18.364 3.63604C20.0518 5.32387 21 7.61305 21 10Z"
                  strokeWidth="2"
                />
                <circle cx="12" cy="10" r="3" strokeWidth="2" />
              </svg>
            </InfraIcon>

            <InfraIcon $position={4}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <rect
                  x="3"
                  y="11"
                  width="18"
                  height="11"
                  rx="2"
                  strokeWidth="2"
                />
                <path
                  d="M7 11V7C7 5.67392 7.52678 4.40215 8.46447 3.46447C9.40215 2.52678 10.6739 2 12 2C13.3261 2 14.5979 2.52678 15.5355 3.46447C16.4732 4.40215 17 5.67392 17 7V11"
                  strokeWidth="2"
                />
              </svg>
            </InfraIcon>
          </CityCircle>
        </HeroVisual>
      </Hero>

      {/* Секция с картой */}
      <MapSection>
        <MapHeader>
          <MapTitle>
            География <MapHighlight>Жамбылской области</MapHighlight>
          </MapTitle>
          <MapDescription>
            Интерактивная карта Казахстана с выделением Жамбылской области.
            Наведите курсор на регион для просмотра детальной информации.
          </MapDescription>
        </MapHeader>
        <MapWithStats />
      </MapSection>

      <Stats>
        <StatCard>
          <StatIcon $type="medical">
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
          </StatIcon>
          <StatContent>
            <StatValue>325,874</StatValue>
            <StatLabel>Медицинских организаций</StatLabel>
          </StatContent>
        </StatCard>

        <StatCard>
          <StatIcon $type="voting">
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
          </StatIcon>
          <StatContent>
            <StatValue>504</StatValue>
            <StatLabel>Избирательных участков</StatLabel>
          </StatContent>
        </StatCard>

        <StatCard>
          <StatIcon $type="address">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M21 10C21 17 12 23 12 23C12 23 3 17 3 10C3 7.61305 3.94821 5.32387 5.63604 3.63604C7.32387 1.94821 9.61305 1 12 1C14.3869 1 16.6761 1.94821 18.364 3.63604C20.0518 5.32387 21 7.61305 21 10Z"
                stroke="currentColor"
                strokeWidth="2"
              />
              <circle
                cx="12"
                cy="10"
                r="3"
                stroke="currentColor"
                strokeWidth="2"
              />
            </svg>
          </StatIcon>
          <StatContent>
            <StatValue>269K</StatValue>
            <StatLabel>Адресов в базе</StatLabel>
          </StatContent>
        </StatCard>

        <StatCard>
          <StatIcon $type="population">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21"
                stroke="currentColor"
                strokeWidth="2"
              />
              <circle
                cx="9"
                cy="7"
                r="4"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89317 18.7122 8.75608 18.1676 9.45768C17.623 10.1593 16.8604 10.6597 16 10.88"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </StatIcon>
          <StatContent>
            <StatValue>1.2M</StatValue>
            <StatLabel>Жителей области</StatLabel>
          </StatContent>
        </StatCard>
      </Stats>

      <Features>
        <SectionHeader>
          <SectionTitle>Этапы развития проекта</SectionTitle>
          <SectionDescription>
            Постепенное наполнение базы данных инфраструктурными объектами
            региона
          </SectionDescription>
        </SectionHeader>

        <FeaturesGrid>
          <FeatureCard $status="complete">
            <FeatureStatus $status="complete">
              <svg viewBox="0 0 24 24" fill="none">
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  fill="currentColor"
                  opacity="0.2"
                />
                <path
                  d="M9 12L11 14L15 10"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <span>Завершено</span>
            </FeatureStatus>
            <FeatureTitle>Медицинские организации</FeatureTitle>
            <FeatureDescription>
              Поликлиники, больницы, станции скорой помощи, аптеки и другие
              медицинские учреждения
            </FeatureDescription>
            <FeatureMeta>325,874 объектов</FeatureMeta>
          </FeatureCard>

          <FeatureCard $status="complete">
            <FeatureStatus $status="complete">
              <svg viewBox="0 0 24 24" fill="none">
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  fill="currentColor"
                  opacity="0.2"
                />
                <path
                  d="M9 12L11 14L15 10"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <span>Завершено</span>
            </FeatureStatus>
            <FeatureTitle>Избирательные участки</FeatureTitle>
            <FeatureDescription>
              Полная карта избирательных участков с границами и адресами
            </FeatureDescription>
            <FeatureMeta>504 участка</FeatureMeta>
          </FeatureCard>

          <FeatureCard $status="progress">
            <FeatureStatus $status="progress">
              <svg viewBox="0 0 24 24" fill="none">
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeDasharray="4 2"
                />
                <circle cx="12" cy="12" r="3" fill="currentColor" />
              </svg>
              <span>В процессе</span>
            </FeatureStatus>
            <FeatureTitle>Образовательные организации</FeatureTitle>
            <FeatureDescription>
              Школы, детские сады, университеты, колледжи и учебные центры
            </FeatureDescription>
            <FeatureMeta>Сбор данных</FeatureMeta>
          </FeatureCard>

          <FeatureCard $status="planned">
            <FeatureStatus $status="planned">
              <svg viewBox="0 0 24 24" fill="none">
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="2"
                  opacity="0.3"
                />
                <circle
                  cx="12"
                  cy="12"
                  r="2"
                  fill="currentColor"
                  opacity="0.3"
                />
              </svg>
              <span>Планируется</span>
            </FeatureStatus>
            <FeatureTitle>Торговая инфраструктура</FeatureTitle>
            <FeatureDescription>
              Продуктовые магазины, супермаркеты, торговые центры, рынки
            </FeatureDescription>
            <FeatureMeta>2024-2025</FeatureMeta>
          </FeatureCard>

          <FeatureCard $status="planned">
            <FeatureStatus $status="planned">
              <svg viewBox="0 0 24 24" fill="none">
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="2"
                  opacity="0.3"
                />
                <circle
                  cx="12"
                  cy="12"
                  r="2"
                  fill="currentColor"
                  opacity="0.3"
                />
              </svg>
              <span>Планируется</span>
            </FeatureStatus>
            <FeatureTitle>Транспортная сеть</FeatureTitle>
            <FeatureDescription>
              Дороги, остановки общественного транспорта, парковки
            </FeatureDescription>
            <FeatureMeta>2025</FeatureMeta>
          </FeatureCard>

          <FeatureCard $status="planned">
            <FeatureStatus $status="planned">
              <svg viewBox="0 0 24 24" fill="none">
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="2"
                  opacity="0.3"
                />
                <circle
                  cx="12"
                  cy="12"
                  r="2"
                  fill="currentColor"
                  opacity="0.3"
                />
              </svg>
              <span>Планируется</span>
            </FeatureStatus>
            <FeatureTitle>Социальная инфраструктура</FeatureTitle>
            <FeatureDescription>
              Спортивные объекты, парки, культурные центры, библиотеки
            </FeatureDescription>
            <FeatureMeta>2025</FeatureMeta>
          </FeatureCard>
        </FeaturesGrid>
      </Features>

      <CTA>
        <CTAContent>
          <CTATitle>Начните исследование</CTATitle>
          <CTADescription>
            Изучайте инфраструктуру Жамбылской области на интерактивной карте
            или анализируйте данные в аналитических дашбордах
          </CTADescription>
          <CTAActions>
            <Button
              to="/map"
              $primary
              style={{ background: "white", color: "#2563eb" }}
            >
              Открыть карту
            </Button>
            <Button
              to="/analytics"
              $secondary
              style={{
                background: "rgba(255,255,255,0.2)",
                color: "white",
                border: "1px solid rgba(255,255,255,0.3)",
              }}
            >
              Аналитика
            </Button>
          </CTAActions>
        </CTAContent>
      </CTA>
    </HomeContainer>
  );
}

export default Home;
