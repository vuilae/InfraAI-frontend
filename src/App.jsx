import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import GlobalStyles from "./GlobalStyles";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Map from "./pages/Map";
import Analytics from "./pages/Analytics";

function AppContent() {
  const location = useLocation();
  const showNavbar = location.pathname !== "/map";

  return (
    <div
      style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}
    >
      {showNavbar && <Navbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/map" element={<Map />} />
        <Route path="/analytics" element={<Analytics />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <Router>
      <GlobalStyles />
      <AppContent />
    </Router>
  );
}

export default App;
