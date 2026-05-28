// src/App.jsx
import { Routes, Route } from "react-router-dom";
import { Layout }        from "./components/layout/Layout.jsx";
import { HomePage }      from "./pages/HomePage.jsx";
import { ExplorePage }   from "./pages/ExplorePage.jsx";
import { CreatorPage }   from "./pages/CreatorPage.jsx";
import { DashboardPage } from "./pages/DashboardPage.jsx";
import { RegisterPage }  from "./pages/RegisterPage.jsx";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/"                element={<HomePage />} />
        <Route path="/explore"         element={<ExplorePage />} />
        <Route path="/creator/:handle" element={<CreatorPage />} />
        <Route path="/dashboard"       element={<DashboardPage />} />
        <Route path="/register"        element={<RegisterPage />} />
      </Routes>
    </Layout>
  );
}
