import { Link, useLocation } from "react-router-dom";
import styled from "styled-components";

const Nav = styled.nav`
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid #e5e7eb;
  position: sticky;
  top: 0;
  z-index: 100;
`;

const NavContainer = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 2rem;
  display: flex;
  align-items: center;
  gap: 2rem;
  height: 70px;

  @media (max-width: 768px) {
    padding: 0 1rem;
    height: 60px;
    gap: 1rem;
  }
`;

const Brand = styled(Link)`
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-shrink: 0;
`;

const LogoIcon = styled.div`
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #2563eb, #3b82f6);
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;

  svg {
    width: 24px;
    height: 24px;
  }

  @media (max-width: 768px) {
    width: 36px;
    height: 36px;
  }
`;

const BrandText = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;

  @media (max-width: 768px) {
    display: none;
  }
`;

const BrandName = styled.span`
  font-size: 1.25rem;
  font-weight: 700;
  color: #111827;
  letter-spacing: -0.02em;
`;

const BrandSubtitle = styled.span`
  font-size: 0.75rem;
  color: #9ca3af;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;

const NavLinks = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  flex: 1;
`;

const NavLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  text-decoration: none;
  color: #6b7280;
  font-weight: 500;
  font-size: 0.9375rem;
  transition: all 200ms ease;
  position: relative;

  &:hover {
    color: #111827;
    background: #f9fafb;
  }

  ${(props) =>
    props.$active &&
    `
    color: #2563eb;
    background: #f9fafb;

    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 1rem;
      right: 1rem;
      height: 2px;
      background: #2563eb;
      border-radius: 2px 2px 0 0;
    }
  `}

  svg {
    width: 1.25rem;
    height: 1.25rem;
    stroke: currentColor;
  }

  @media (max-width: 768px) {
    padding: 0.5rem;

    span {
      display: none;
    }

    ${(props) =>
      props.$active &&
      `
      &::after {
        left: 0.5rem;
        right: 0.5rem;
      }
    `}
  }
`;

const RegionBadge = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: #f9fafb;
  border-radius: 9999px;
  color: #6b7280;
  font-size: 0.875rem;
  font-weight: 500;
  white-space: nowrap;

  svg {
    width: 1rem;
    height: 1rem;
    stroke: currentColor;
  }

  @media (max-width: 1024px) {
    span {
      display: none;
    }
  }

  @media (max-width: 768px) {
    padding: 0.5rem;

    svg {
      width: 1.25rem;
      height: 1.25rem;
    }
  }
`;

function Navbar() {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <Nav>
      <NavContainer>
        <Brand to="/">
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
          <BrandText>
            <BrandName>e-jambyl</BrandName>
            <BrandSubtitle>Urban AI</BrandSubtitle>
          </BrandText>
        </Brand>

        <NavLinks>
          <NavLink to="/" $active={isActive("/")}>
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z"
                stroke="currentColor"
                strokeWidth="2"
              />
            </svg>
            <span>Главная</span>
          </NavLink>

          <NavLink to="/map" $active={isActive("/map")}>
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M1 6V22L8 18L16 22L23 18V2L16 6L8 2L1 6Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path d="M8 2V18M16 6V22" stroke="currentColor" strokeWidth="2" />
            </svg>
            <span>Карта</span>
          </NavLink>

          <NavLink to="/analytics" $active={isActive("/analytics")}>
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M18 20V10M12 20V4M6 20V14"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <span>Аналитика</span>
          </NavLink>
        </NavLinks>

        <RegionBadge>
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M2 12H22M12 2C14.5013 4.73835 15.9228 8.29203 16 12C15.9228 15.708 14.5013 19.2616 12 22C9.49872 19.2616 8.07725 15.708 8 12C8.07725 8.29203 9.49872 4.73835 12 2Z"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
          <span>Жамбылская область</span>
        </RegionBadge>
      </NavContainer>
    </Nav>
  );
}

export default Navbar;
