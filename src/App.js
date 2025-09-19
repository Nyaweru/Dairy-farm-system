// src/App.js


import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
//import Register from "./components/Auth/register.jsx";
import Login from "./components/Auth/Login";
import ResetPassword from "./components/Auth/ResetPassword";

import Layout from "./components/layout/layout";
import Dashboard from "./pages/Dashboard";
import CowManagement from "./pages/cowManagement";
import Milk from "./pages/milk";

import Treatments from "./pages/health/treatments";
import Vaccinations from "./pages/health/vaccinations";
 import HealthChecks from "./pages/health/healthchecks";
import Breeding from "./pages/health/breeding";
import Index from "./pages/employees/index";
import Duties  from "./pages/employees/duties"
import Performance from "./pages/employees/perfomance";
import feeding from "./pages/feeding";
import Feeding from "./pages/feeding";

function App() {
  return (
    <Router>
      <Routes>
        {/* Auth routes */}
        <Route path="/" element={<Login />} />
                <Route path="/reset" element={<ResetPassword />} />

        {/* Protected app routes */}
        <Route
          path="/dashboard"
          element={
            <Layout>
              <Dashboard />
            </Layout>
          }
        />
        <Route
          path="/cows"
          element={
            <Layout>
              <CowManagement />
            </Layout>
          }
        />
        <Route
          path="/milk"
          element={
            <Layout>
              <Milk />
            </Layout>
          }
        />
        <Route
          path="/health/treatments"
          element={
            <Layout>
              <Treatments />
            </Layout>
          }
        />
         <Route
          path="/health/vaccinations"
          element={
            <Layout>
              <Vaccinations/>
            </Layout>
          }
        />
         <Route
          path="/health/healthchecks"
          element={
            <Layout>
              <HealthChecks/>
            </Layout>
          }
          />

          <Route
          path="/health/breeding"
          element={
            <Layout>
              <Breeding/>
            </Layout>
          }
          />
          <Route
          path="/Employees/index"
          element={
            <Layout>
              <Index/>
            </Layout>
          }
          />
          <Route
          path="/Employees/duties"
          element={
            <Layout>
              <Duties/>
            </Layout>
          }
          />
          <Route
          path="/Employees/perfomance"
          element={
            <Layout>
              <Performance/>
            </Layout>
          }
          />
          <Route
          path="/feeding"
          element={
            <Layout>
              <Feeding/>
            </Layout>
          }
          />
      </Routes>
    </Router>
  );
}

export default App;

