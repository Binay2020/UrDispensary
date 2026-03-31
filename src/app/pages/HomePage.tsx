import { useNavigate } from "react-router";
import { UserPlus, LogIn, Calendar } from "lucide-react";

export function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-12 pt-8">
          <h1 className="text-5xl font-bold text-green-800 mb-4">UR Dispensary</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Your trusted partner in medical cannabis consultations and care
          </p>
        </div>

        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-8 mt-16">
          <div className="bg-white rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-shadow">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6">
              <UserPlus className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-3xl font-semibold mb-4 text-gray-800">New Patient</h2>
            <p className="text-gray-600 mb-6 leading-relaxed">
              Welcome! Create your account and schedule your first consultation with one of our experienced practitioners.
            </p>
            <ul className="space-y-3 mb-8 text-gray-700">
              <li className="flex items-start">
                <span className="text-green-600 mr-2">✓</span>
                <span>Quick and easy registration</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-600 mr-2">✓</span>
                <span>Choose your preferred practitioner</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-600 mr-2">✓</span>
                <span>Select convenient appointment times</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-600 mr-2">✓</span>
                <span>AI-assisted pre-consultation screening</span>
              </li>
            </ul>
            <button
              onClick={() => navigate("/register")}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors"
            >
              Register Now
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-shadow">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-6">
              <LogIn className="w-8 h-8 text-blue-600" />
            </div>
            <h2 className="text-3xl font-semibold mb-4 text-gray-800">Existing Patient</h2>
            <p className="text-gray-600 mb-6 leading-relaxed">
              Welcome back! Log in to book appointments, update your details, or view your consultation history.
            </p>
            <ul className="space-y-3 mb-8 text-gray-700">
              <li className="flex items-start">
                <span className="text-blue-600 mr-2">✓</span>
                <span>Access your patient dashboard</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-600 mr-2">✓</span>
                <span>Book follow-up appointments</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-600 mr-2">✓</span>
                <span>Update your personal information</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-600 mr-2">✓</span>
                <span>View appointment history</span>
              </li>
            </ul>
            <button
              onClick={() => navigate("/login")}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors"
            >
              Login
            </button>
          </div>
        </div>

        <div className="max-w-5xl mx-auto mt-12 bg-gradient-to-r from-green-600 to-blue-600 rounded-2xl shadow-xl p-8 text-white">
          <div className="flex items-center gap-4 mb-4">
            <Calendar className="w-8 h-8" />
            <h3 className="text-2xl font-semibold">Private Consultation Booths Available</h3>
          </div>
          <p className="text-green-50 leading-relaxed">
            Visit us in-store to use our private consultation booths with immediate doctor availability. 
            Complete your registration and book your appointment right from the booth for a seamless experience.
          </p>
        </div>

        <div className="text-center mt-16 text-gray-500">
          <p className="mb-2">UR Dispensary - Compassionate Care & Expert Consultation</p>
          <p className="text-sm">All appointments are saved in our secure Salesforce scheduling system</p>
          <button
            onClick={() => navigate("/doctor-dashboard")}
            className="mt-4 text-purple-600 hover:text-purple-700 font-semibold text-sm underline"
          >
            Doctor/Admin Dashboard →
          </button>
        </div>
      </div>
    </div>
  );
}