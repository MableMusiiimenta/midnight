import { Routes, Route, NavLink } from "react-router-dom";
import HomePage from "./pages/HomePage";
import IssuerPage from "./pages/IssuerPage";
import StudentPage from "./pages/StudentPage";
import VerifierPage from "./pages/VerifierPage";
import RegistryPage from "./pages/RegistryPage";

export default function App() {
  return (
    <div className="app-shell">
      <nav className="nav">
        <div className="nav-logo">
          Verify<span>Me</span>
        </div>
        <ul className="nav-links">
          <li>
            <NavLink to="/" end className={({ isActive }) => (isActive ? "active" : "")}>
              Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/issue" className={({ isActive }) => (isActive ? "active" : "")}>
              Issue Credential
            </NavLink>
          </li>
          <li>
            <NavLink to="/student" className={({ isActive }) => (isActive ? "active" : "")}>
              Student Portal
            </NavLink>
          </li>
          <li>
            <NavLink to="/verify" className={({ isActive }) => (isActive ? "active" : "")}>
              Verify
            </NavLink>
          </li>
          <li>
            <NavLink to="/registry" className={({ isActive }) => (isActive ? "active" : "")}>
              Registry
            </NavLink>
          </li>
        </ul>
        <span className="badge-network">Midnight TestNet</span>
      </nav>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/issue" element={<IssuerPage />} />
        <Route path="/student" element={<StudentPage />} />
        <Route path="/verify" element={<VerifierPage />} />
        <Route path="/registry" element={<RegistryPage />} />
      </Routes>
    </div>
  );
}
