import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "../views/login/Login";
import ForgotPassword from "../views/ForgotPassword/ForgotPassword";
import ResetPassword from "../views/ResetPassword/ResetPassword";
import Dashboard from "../views/Dashboard/Dashboard";
import DriverManagement from "../views/DriverManagement/DriverManagement";
import DriverInfo from "../views/DriverInfo/DriverInfo";
import DriverDoc from "../views/DriverDoc/DriverDoc";
import Settings from "../views/Settings/Settings";
import SupportTickets from "../views/SupportTickets/SupportTickets";
import PaymentEarnings from "../views/PaymentEarnings/PaymentEarnings";
import RideMonitoring from "../views/RideMonitoring/RideMonitoring";
function Navigation() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
           <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/Dashboard" element={<Dashboard />} />
        <Route path="/DriverManagement" element={<DriverManagement />} />
       <Route path="/DriveInfo" element={<DriverInfo />} />
       <Route path="/DriverDocuments" element={<DriverDoc />} />
        <Route path="/Settings" element={<Settings />} />
        <Route path="/Support" element={<SupportTickets />} />
        <Route path="/Payments" element={<PaymentEarnings />} />
        <Route path="/RideMonitoring" element={<RideMonitoring />} />
      </Routes>
    </BrowserRouter>
  );
}

export default Navigation;

/*{
  <Route path="/" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route path="/Dashboard" element={<Dashboard />} />
        <Route path="/DriverManagement" element={<DriverManagement />} />
        <Route path="/DriverInfo" element={<DriverInfo />} />

        <Route path="*" element={<Navigate to="/Dashboard" replace />} />
}*/
