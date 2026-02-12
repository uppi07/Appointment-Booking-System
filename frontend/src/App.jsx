import React from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

import Layout from "./components/Layout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ConsultantProfile from "./pages/ConsultantProfile";
import Me from "./pages/Me";
import Consultant from "./pages/Consultant";
import Availability from "./pages/Availability";

import { getAuth } from "./lib/auth";

export default function App() {
  const location = useLocation();
  const auth = getAuth();

  return (
    <Layout>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/consultants/:consultantId" element={<ConsultantProfile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/me" element={auth?.token ? <Me /> : <Navigate to="/login" replace />} />
          <Route path="/consultant" element={auth?.token ? <Consultant /> : <Navigate to="/login" replace />} />
          <Route path="/consultant/availability" element={auth?.token ? <Availability /> : <Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </Layout>
  );
}
