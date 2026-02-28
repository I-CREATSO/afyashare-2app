import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { LanguageProvider } from "@/context/LanguageContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import FlowGuard from "@/components/FlowGuard";
import DevModeIndicator from "@/components/DevModeIndicator";

// AfyaShare Pages
import Splash from "./pages/Splash";
import Disclaimer from "./pages/Disclaimer";
import RoleSelection from "./pages/RoleSelection";
import Home from "./pages/Home";
import Results from "./pages/Results";
import Charities from "./pages/Charities";
import AddDonation from "./pages/AddDonation";
import Settings from "./pages/Settings";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Report from "./pages/Report";
import About from "./pages/About";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";
import MedicineDetails from "./pages/MedicineDetails";
import MedicineDetailsPage from "./pages/MedicineDetailsPage";
import DonateViaPharmacy from "./pages/DonateViaPharmacy";
import PharmacyDetail from "./pages/PharmacyDetail";
import MyDonations from "./pages/MyDonations";
import PharmacyDonationForm from "./pages/PharmacyDonationForm";
import CharityProfile from "./pages/CharityProfile";
import AddNeed from "./pages/AddNeed";
import MedicinesPage from "./pages/MedicinesPage";
import PharmaciesPage from "./pages/PharmaciesPage";
import AssociationsPage from "./pages/AssociationsPage";
import AssociationDetail from "./pages/AssociationDetail";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <FlowGuard>
            <DevModeIndicator />
            <div className="max-w-md mx-auto min-h-screen bg-background relative overflow-hidden">
              <Routes>
                <Route path="/" element={<Splash />} />
                <Route path="/disclaimer" element={<Disclaimer />} />
                <Route path="/role" element={<RoleSelection />} />
                <Route path="/home" element={<Home />} />
                <Route path="/results" element={<Results />} />
                <Route path="/medicine/:id" element={<MedicineDetailsPage />} />
                <Route
                  path="/charities"
                  element={
                    <ProtectedRoute>
                      <Charities />
                    </ProtectedRoute>
                  }
                />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route
                  path="/add-donation"
                  element={
                    <ProtectedRoute>
                      <AddDonation />
                    </ProtectedRoute>
                  }
                />
                <Route path="/settings" element={<Settings />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/report" element={<Report />} />
                <Route path="/about" element={<About />} />
                <Route path="/donate-via-pharmacy" element={<DonateViaPharmacy />} />
                <Route path="/pharmacy/:id" element={<PharmacyDetail />} />
                <Route path="/pharmacy-donation-form" element={<PharmacyDonationForm />} />
                <Route path="/charity/:id" element={<CharityProfile />} />
                <Route path="/add-need" element={<AddNeed />} />
                <Route path="/category/medicines"     element={<MedicinesPage />} />
                <Route path="/category/pharmacies"    element={<PharmaciesPage />} />
                <Route path="/category/associations"  element={<AssociationsPage />} />
                <Route path="/association/:id"        element={<AssociationDetail />} />
                <Route path="/category/needs"         element={<MedicinesPage />} />
                <Route
                  path="/my-donations"
                  element={
                    <ProtectedRoute>
                      <MyDonations />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </div>
          </FlowGuard>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </LanguageProvider>
</QueryClientProvider>
);

export default App;
