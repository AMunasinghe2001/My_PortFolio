import React, { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import "./App.css";

import PublicSite from "./Components/PublicSite";
import ProtectedRoute from "./Components/ProtectedRoute";

const Login = lazy(() => import("./Components/Login/login"));
const AdminHome = lazy(() => import("./Components/Admin/AdminHome"));
const ProfileEditor = lazy(() => import("./Components/Admin/ProfileEditor"));
const SkillsEditor = lazy(() => import("./Components/Admin/SkillsEditor"));
const JourneyEditor = lazy(() => import("./Components/Admin/JourneyEditor"));
const ServicesEditor = lazy(() => import("./Components/Admin/ServicesEditor"));
const ProjectsManager = lazy(() => import("./Components/Dashboard/dashboard"));
const AddProject = lazy(() => import("./Components/AddProject/addproject"));
const UpdateProject = lazy(() => import("./Components/UpdateProject/updateproject"));
const AccountEditor = lazy(() => import("./Components/Admin/AccountEditor"));

const protect = (element) => <ProtectedRoute>{element}</ProtectedRoute>;

function App() {
  return (
    <div className="fullApp">
      <Suspense fallback={null}>
        <Routes>
          {/* Public portfolio */}
          <Route path="/" element={<PublicSite />} />

          {/* Auth */}
          <Route path="/login" element={<Login />} />

          {/* Admin (token-protected) */}
          <Route path="/admin" element={protect(<AdminHome />)} />
          <Route path="/admin/profile" element={protect(<ProfileEditor />)} />
          <Route path="/admin/projects" element={protect(<ProjectsManager />)} />
          <Route path="/admin/projects/new" element={protect(<AddProject />)} />
          <Route path="/admin/projects/:id/edit" element={protect(<UpdateProject />)} />
          <Route path="/admin/skills" element={protect(<SkillsEditor />)} />
          <Route path="/admin/journey" element={protect(<JourneyEditor />)} />
          <Route path="/admin/services" element={protect(<ServicesEditor />)} />
          <Route path="/admin/account" element={protect(<AccountEditor />)} />

          {/* Fallback */}
          <Route path="*" element={<PublicSite />} />
        </Routes>
      </Suspense>
    </div>
  );
}

export default App;
