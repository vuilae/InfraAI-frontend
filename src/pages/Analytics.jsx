import styled from "styled-components";

const AnalyticsContainer = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
`;

const Header = styled.div`
  padding: 2rem;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;

  h1 {
    font-size: 2rem;
    font-weight: 800;
    color: #111827;
    margin: 0 0 0.5rem 0;
  }

  p {
    color: #6b7280;
    font-size: 1rem;
    margin: 0;
  }

  @media (max-width: 768px) {
    padding: 1.5rem 1rem;

    h1 {
      font-size: 1.5rem;
    }
  }
`;

const Content = styled.div`
  flex: 1;
  position: relative;
  background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
`;

const Placeholder = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  padding: 3rem;

  svg {
    width: 120px;
    height: 120px;
    color: #9ca3af;
    margin-bottom: 2rem;
    stroke: currentColor;
  }

  h2 {
    font-size: 1.75rem;
    font-weight: 700;
    color: #111827;
    margin: 0 0 0.75rem 0;
  }

  p {
    font-size: 1rem;
    color: #6b7280;
    max-width: 400px;
    margin: 0 auto;
  }

  @media (max-width: 768px) {
    padding: 2rem;

    svg {
      width: 80px;
      height: 80px;
    }

    h2 {
      font-size: 1.25rem;
    }

    p {
      font-size: 0.9375rem;
    }
  }
`;

function Analytics() {
  return (
    <AnalyticsContainer>
      <Header>
        <h1>Аналитика</h1>
        <p>Статистика и аналитические дашборды</p>
      </Header>

      <Content>
        <Placeholder>
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M18 20V10M12 20V4M6 20V14"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <h2>Аналитика в разработке</h2>
          <p>
            Здесь будут аналитические дашборды с визуализацией данных по
            медицинским организациям, избирательным участкам и другим объектам
            инфраструктуры
          </p>
        </Placeholder>
      </Content>
    </AnalyticsContainer>
  );
}

export default Analytics;
