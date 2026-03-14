import { useState } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./components/LandingPage";
import Dashboard from "./components/Dashboard";
import ContractUpload from "./components/ContractUpload";
import ContractReview from "./components/ContractReview";
import VINLookup from "./components/VINLookup";
import NegotiationChat from "./components/NegotiationChat";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/upload" element={<ContractUpload />} />
          <Route path="/contract/:id" element={<ContractReview />} />
          <Route path="/vin-lookup" element={<VINLookup />} />
          <Route path="/negotiate" element={<NegotiationChat />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
