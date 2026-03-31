import { useNavigate } from "react-router";
import { Calendar, User, LogOut, Clock, FileText, Settings, Plus, Edit, Stethoscope, CreditCard, IdCard, Shield, Activity, Bell, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { RescheduleAppointment } from "../components/RescheduleAppointment";
import { ScheduledCallsMonitor } from "../components/ScheduledCallsMonitor";
import { PreScreeningCallCountdown } from "../components/PreScreeningCallCountdown";
import { PhoneNumberDebugger } from "../components/PhoneNumberDebugger";
import { PhoneNumberWarningBanner } from "../components/PhoneNumberWarningBanner";
import urLogo from "figma:asset/235465726242896075cb79966fc9eeca5dd6b5ba.png";

interface Appointment {
  id: string;
  practitioner: string;
  practitionerId?: string;
  date: string;
  time: string;
  reason: string;
  additionalDetails?: string;
  status: "upcoming" | "completed" | "pending";
  includeAICall?: boolean;
  customCallTime?: string | null;
  hasPrescription?: boolean;
}

export function Dashboard() {
  const navigate = useNavigate();
  const [userEmail, setUserEmail] = useState("");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [rescheduleAppointment, setRescheduleAppointment] = useState<Appointment | null>(null);

  useEffect(() => {
    // Check if user is logged in
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }

    const email = localStorage.getItem("userEmail") || "";
    setUserEmail(email);

    loadAppointments();
  }, [navigate]);

  const loadAppointments = () => {
    // Load appointments from localStorage
    const storedAppointments = localStorage.getItem("appointments");
    if (storedAppointments) {
      setAppointments(JSON.parse(storedAppointments));
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userEmail");
    navigate("/");
  };

  const getUserInfo = () => {
    const storedRegistration = localStorage.getItem("userRegistration");
    if (storedRegistration) {
      return JSON.parse(storedRegistration);
    }
    return null;
  };

  const userInfo = getUserInfo();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Modern Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo and Brand */}
            <div className="flex items-center gap-4">
              <img src={urLogo} alt="UR Dispensary" className="h-12 w-auto" />
              <div className="hidden md:block h-8 w-px bg-gray-300"></div>
              <div className="hidden md:block">
                <p className="text-sm text-gray-500">Patient Portal</p>
                <p className="text-xs text-gray-400">Manage your health journey</p>
              </div>
            </div>

            {/* User Info & Actions */}
            <div className="flex items-center gap-4">
              <button className="relative p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              
              <div className="hidden md:flex items-center gap-3 px-4 py-2 bg-gray-50 rounded-lg">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-full flex items-center justify-center text-white font-semibold">
                  {userInfo?.firstName?.[0] || "U"}
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-gray-900">
                    {userInfo ? `${userInfo.firstName} ${userInfo.lastName}` : "User"}
                  </p>
                  <p className="text-xs text-gray-500">{userEmail}</p>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors font-medium"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 lg:px-8 py-8 max-w-7xl">
        {/* Welcome Banner - Modern Design */}
        <div className="bg-gradient-to-r from-emerald-700 to-emerald-900 rounded-2xl shadow-lg p-8 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -mr-32 -mt-32"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white opacity-5 rounded-full -ml-24 -mb-24"></div>
          <div className="relative z-10">
            <h2 className="text-3xl font-bold text-white mb-2">
              Welcome back{userInfo ? `, ${userInfo.firstName}` : ""}! 👋
            </h2>
            <p className="text-emerald-100 text-lg">
              Manage your health journey with confidence
            </p>
          </div>
        </div>

        {/* Phone Number Warning Banner */}
        <PhoneNumberWarningBanner />

        {/* Quick Actions - Redesigned */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900">Quick Actions</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button
              onClick={() => navigate("/book-appointment")}
              className="group bg-white rounded-xl shadow-sm hover:shadow-md transition-all p-6 text-left border-2 border-transparent hover:border-emerald-200"
            >
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-3 group-hover:bg-emerald-600 transition-colors">
                <Plus className="w-6 h-6 text-emerald-600 group-hover:text-white transition-colors" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-1">Book Appointment</h4>
              <p className="text-sm text-gray-500">Schedule consultation</p>
            </button>

            <button
              onClick={() => navigate("/update-profile")}
              className="group bg-white rounded-xl shadow-sm hover:shadow-md transition-all p-6 text-left border-2 border-transparent hover:border-blue-200"
            >
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-3 group-hover:bg-blue-600 transition-colors">
                <User className="w-6 h-6 text-blue-600 group-hover:text-white transition-colors" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-1">My Profile</h4>
              <p className="text-sm text-gray-500">Update details</p>
            </button>

            <button
              onClick={() => navigate("/prescriptions")}
              className="group bg-white rounded-xl shadow-sm hover:shadow-md transition-all p-6 text-left border-2 border-transparent hover:border-purple-200"
            >
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-3 group-hover:bg-purple-600 transition-colors">
                <FileText className="w-6 h-6 text-purple-600 group-hover:text-white transition-colors" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-1">Prescriptions</h4>
              <p className="text-sm text-gray-500">
                {appointments.filter(apt => apt.hasPrescription).length} active
              </p>
            </button>

            <button
              onClick={() => navigate("/vapi-settings")}
              className="group bg-white rounded-xl shadow-sm hover:shadow-md transition-all p-6 text-left border-2 border-transparent hover:border-orange-200"
            >
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mb-3 group-hover:bg-orange-600 transition-colors">
                <Settings className="w-6 h-6 text-orange-600 group-hover:text-white transition-colors" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-1">AI Settings</h4>
              <p className="text-sm text-gray-500">Configure calls</p>
            </button>
          </div>
        </div>

        {/* Health Records Section - Redesigned */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Activity className="w-6 h-6 text-emerald-600" />
              Health Records & Documents
            </h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <button
              onClick={() => navigate("/medical-history")}
              className="group bg-white rounded-xl shadow-sm hover:shadow-md transition-all p-5 text-left border-2 border-transparent hover:border-teal-200"
            >
              <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center mb-3 group-hover:bg-teal-600 transition-colors">
                <Stethoscope className="w-5 h-5 text-teal-600 group-hover:text-white transition-colors" />
              </div>
              <h4 className="font-semibold text-gray-900 text-sm mb-1">Medical History</h4>
              <p className="text-xs text-gray-500">Health conditions</p>
            </button>

            <button
              onClick={() => {
                navigate("/medical-history");
                setTimeout(() => {
                  const event = new CustomEvent('setMedicalTab', { detail: 'medicare' });
                  window.dispatchEvent(event);
                }, 100);
              }}
              className="group bg-white rounded-xl shadow-sm hover:shadow-md transition-all p-5 text-left border-2 border-transparent hover:border-green-200"
            >
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-3 group-hover:bg-green-600 transition-colors">
                <CreditCard className="w-5 h-5 text-green-600 group-hover:text-white transition-colors" />
              </div>
              <h4 className="font-semibold text-gray-900 text-sm mb-1">Medicare</h4>
              <p className="text-xs text-gray-500">Card upload</p>
            </button>

            <button
              onClick={() => {
                navigate("/medical-history");
                setTimeout(() => {
                  const event = new CustomEvent('setMedicalTab', { detail: 'license' });
                  window.dispatchEvent(event);
                }, 100);
              }}
              className="group bg-white rounded-xl shadow-sm hover:shadow-md transition-all p-5 text-left border-2 border-transparent hover:border-blue-200"
            >
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-3 group-hover:bg-blue-600 transition-colors">
                <IdCard className="w-5 h-5 text-blue-600 group-hover:text-white transition-colors" />
              </div>
              <h4 className="font-semibold text-gray-900 text-sm mb-1">License</h4>
              <p className="text-xs text-gray-500">Driver's license</p>
            </button>

            <button
              onClick={() => {
                navigate("/medical-history");
                setTimeout(() => {
                  const event = new CustomEvent('setMedicalTab', { detail: 'photoId' });
                  window.dispatchEvent(event);
                }, 100);
              }}
              className="group bg-white rounded-xl shadow-sm hover:shadow-md transition-all p-5 text-left border-2 border-transparent hover:border-purple-200"
            >
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mb-3 group-hover:bg-purple-600 transition-colors">
                <Shield className="w-5 h-5 text-purple-600 group-hover:text-white transition-colors" />
              </div>
              <h4 className="font-semibold text-gray-900 text-sm mb-1">Photo ID</h4>
              <p className="text-xs text-gray-500">Passport/ID</p>
            </button>

            <button
              onClick={() => {
                navigate("/medical-history");
                setTimeout(() => {
                  const event = new CustomEvent('setMedicalTab', { detail: 'medical-docs' });
                  window.dispatchEvent(event);
                }, 100);
              }}
              className="group bg-white rounded-xl shadow-sm hover:shadow-md transition-all p-5 text-left border-2 border-transparent hover:border-amber-200"
            >
              <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center mb-3 group-hover:bg-amber-600 transition-colors">
                <FileText className="w-5 h-5 text-amber-600 group-hover:text-white transition-colors" />
              </div>
              <h4 className="font-semibold text-gray-900 text-sm mb-1">Medical Docs</h4>
              <p className="text-xs text-gray-500">Lab results</p>
            </button>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid md:grid-cols-3 gap-8">
          {/* Appointments Section */}
          <div className="md:col-span-2 space-y-6">
            {/* PROMINENT COUNTDOWN TIMER */}
            <PreScreeningCallCountdown />
            
            {/* Scheduled Calls Monitor */}
            <ScheduledCallsMonitor />

            <div className="bg-white rounded-2xl shadow-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                  <Calendar className="w-6 h-6 text-green-600" />
                  Your Appointments
                </h3>
                <button
                  onClick={() => navigate("/book-appointment")}
                  className="text-sm text-green-600 hover:text-green-700 font-semibold"
                >
                  + New Appointment
                </button>
              </div>

              {appointments.length > 0 ? (
                <div className="space-y-4">
                  {appointments.map((appointment) => (
                    <div
                      key={appointment.id}
                      className="border border-gray-200 rounded-lg p-4 hover:border-green-300 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-semibold text-gray-800">
                              {appointment.practitioner}
                            </span>
                            <span
                              className={`text-xs px-2 py-1 rounded-full ${
                                appointment.status === "upcoming"
                                  ? "bg-green-100 text-green-700"
                                  : appointment.status === "completed"
                                  ? "bg-gray-100 text-gray-700"
                                  : "bg-yellow-100 text-yellow-700"
                              }`}
                            >
                              {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                            </span>
                            {appointment.hasPrescription && (
                              <span className="text-xs px-2 py-1 rounded-full bg-purple-100 text-purple-700">
                                Prescription Issued
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {appointment.date}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {appointment.time}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">
                            Reason: {appointment.reason}
                          </p>
                          {appointment.includeAICall && (
                            <p className="text-xs text-blue-600 mt-1">
                              ✓ AI Pre-screening call scheduled
                              {appointment.customCallTime && ` at ${appointment.customCallTime}`}
                            </p>
                          )}
                        </div>
                        {appointment.status === "upcoming" && (
                          <button
                            onClick={() => setRescheduleAppointment(appointment)}
                            className="ml-3 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-1"
                          >
                            <Edit className="w-4 h-4" />
                            Reschedule
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">No appointments scheduled yet</p>
                  <button
                    onClick={() => navigate("/book-appointment")}
                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                  >
                    Book Your First Appointment
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Patient Information */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <User className="w-6 h-6 text-blue-600" />
                Patient Information
              </h3>
              
              {userInfo ? (
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">Name</p>
                    <p className="font-medium text-gray-800">
                      {userInfo.firstName} {userInfo.lastName}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="font-medium text-gray-800">{userInfo.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Phone</p>
                    <p className="font-medium text-gray-800">{userInfo.phone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Address</p>
                    <p className="font-medium text-gray-800">
                      {userInfo.streetAddress}, {userInfo.suburb}
                      <br />
                      {userInfo.state} {userInfo.postcode}
                    </p>
                  </div>
                  <button
                    onClick={() => navigate("/update-profile")}
                    className="w-full mt-4 text-blue-600 hover:text-blue-700 font-semibold text-sm"
                  >
                    Update Information
                  </button>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-gray-600 mb-2">Email: {userEmail}</p>
                  <button
                    onClick={() => navigate("/update-profile")}
                    className="text-blue-600 hover:text-blue-700 font-semibold text-sm"
                  >
                    Complete Your Profile
                  </button>
                </div>
              )}
            </div>

            <div className="bg-gradient-to-br from-green-100 to-blue-100 rounded-xl p-6">
              <h4 className="font-semibold text-gray-800 mb-2">AI Pre-Consultation</h4>
              <p className="text-sm text-gray-700">
                Our AI assistant will contact you before your appointment (customizable from 10-120 minutes) to confirm and conduct pre-screening questions.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Reschedule Modal */}
      {rescheduleAppointment && (
        <RescheduleAppointment
          appointment={rescheduleAppointment}
          onClose={() => setRescheduleAppointment(null)}
          onUpdate={loadAppointments}
        />
      )}

      {/* Phone Number Debugger - Remove in production */}
      <PhoneNumberDebugger />
    </div>
  );
}