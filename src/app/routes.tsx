import { createBrowserRouter } from "react-router";
import { HomePage } from "./pages/HomePage";
import { NewPatientRegistration } from "./pages/NewPatientRegistration";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { BookAppointment } from "./pages/BookAppointment";
import { EnhancedBookAppointment } from "./pages/EnhancedBookAppointment";
import { AppointmentConfirmation } from "./pages/AppointmentConfirmation";
import { UpdateProfile } from "./pages/UpdateProfile";
import { VapiSettings } from "./pages/VapiSettings";
import { DoctorDashboard } from "./pages/DoctorDashboard";
import { Prescriptions } from "./pages/Prescriptions";
import { MedicalHistoryAndDocuments } from "./pages/MedicalHistoryAndDocuments";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: HomePage,
  },
  {
    path: "/register",
    Component: NewPatientRegistration,
  },
  {
    path: "/login",
    Component: Login,
  },
  {
    path: "/dashboard",
    Component: Dashboard,
  },
  {
    path: "/book-appointment",
    Component: EnhancedBookAppointment, // Use enhanced version with calendar
  },
  {
    path: "/book-appointment-simple",
    Component: BookAppointment, // Keep old version for reference
  },
  {
    path: "/confirmation",
    Component: AppointmentConfirmation,
  },
  {
    path: "/update-profile",
    Component: UpdateProfile,
  },
  {
    path: "/vapi-settings",
    Component: VapiSettings,
  },
  {
    path: "/doctor-dashboard",
    Component: DoctorDashboard,
  },
  {
    path: "/prescriptions",
    Component: Prescriptions,
  },
  {
    path: "/medical-history",
    Component: MedicalHistoryAndDocuments,
  },
]);