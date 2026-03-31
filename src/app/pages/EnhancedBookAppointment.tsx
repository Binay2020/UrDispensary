import { useState } from "react";
import { useNavigate, useLocation } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Stethoscope,
  UserCircle,
  Calendar as CalendarIcon,
  Clock,
  Phone,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { format, parse } from "date-fns";
import { DoctorCalendar, type Doctor } from "../components/DoctorCalendar";
import { EarliestAvailableDoctor } from "../components/EarliestAvailableDoctor";
import { CustomCallScheduler } from "../components/CustomCallScheduler";
import { formatToE164 } from "../utils/phoneUtils";

type BookingStep = 1 | 2 | 3 | 4 | 5;

interface BookingData {
  primaryReason: string;
  additionalDetails: string;
  practitionerId: string;
  practitionerName: string;
  date: Date | undefined;
  time: string;
  includeAICall: boolean;
  customCallTime: Date | null;
  customCallTimeStr: string;
  useEarliestAvailable: boolean;
}

const healthReasons = [
  "Chronic Pain",
  "Insomnia",
  "PTSD",
  "Epilepsy",
  "Arthritis",
  "Anxiety",
  "Depression",
  "Cancer Treatment Support",
  "Other",
];

// Mock doctor data with availability
const doctors: Doctor[] = [
  {
    id: "1",
    name: "Dr. Merne S. Bosman",
    specialization: "Cannabis Medicine Specialist",
    experience: "15+ years",
    availability: "Available",
    workingDays: [1, 2, 3, 4, 5], // Monday to Friday
    workingHours: { start: 9, end: 17 }, // 9 AM to 5 PM
    bookedSlots: [
      { date: "2026-03-24", time: "9:00 AM" },
      { date: "2026-03-24", time: "10:00 AM" },
      { date: "2026-03-25", time: "2:00 PM" },
    ],
  },
  {
    id: "2",
    name: "Dr. Sarah Mitchell",
    specialization: "Pain Management Expert",
    experience: "12+ years",
    availability: "Available",
    workingDays: [1, 2, 3, 4, 5, 6], // Monday to Saturday
    workingHours: { start: 10, end: 18 }, // 10 AM to 6 PM
    bookedSlots: [
      { date: "2026-03-24", time: "10:00 AM" },
      { date: "2026-03-24", time: "11:00 AM" },
    ],
  },
  {
    id: "3",
    name: "Dr. James Chen",
    specialization: "Mental Health & Cannabis",
    experience: "10+ years",
    availability: "Available",
    workingDays: [1, 3, 5], // Mon, Wed, Fri
    workingHours: { start: 9, end: 16 }, // 9 AM to 4 PM
    bookedSlots: [
      { date: "2026-03-24", time: "9:00 AM" },
      { date: "2026-03-24", time: "9:30 AM" },
      { date: "2026-03-24", time: "10:00 AM" },
    ],
  },
  {
    id: "4",
    name: "Dr. Emily Roberts",
    specialization: "Neurological Conditions",
    experience: "8+ years",
    availability: "Limited",
    workingDays: [2, 4], // Tue, Thu
    workingHours: { start: 13, end: 17 }, // 1 PM to 5 PM
    bookedSlots: [],
  },
];

export function EnhancedBookAppointment() {
  const navigate = useNavigate();
  const location = useLocation();
  const isNewPatient = location.state?.isNewPatient || false;

  const [currentStep, setCurrentStep] = useState<BookingStep>(1);
  const [bookingData, setBookingData] = useState<BookingData>({
    primaryReason: "",
    additionalDetails: "",
    practitionerId: "",
    practitionerName: "",
    date: undefined,
    time: "",
    includeAICall: true,
    customCallTime: null,
    customCallTimeStr: "",
    useEarliestAvailable: false,
  });

  const updateBookingData = (updates: Partial<BookingData>) => {
    setBookingData((prev) => ({ ...prev, ...updates }));
  };

  const validateStep = (step: BookingStep): boolean => {
    switch (step) {
      case 1:
        if (!bookingData.primaryReason) {
          toast.error("Please select your primary reason for consultation");
          return false;
        }
        return true;
      case 2:
        // Step 2 is earliest available selection - optional
        return true;
      case 3:
        if (!bookingData.practitionerId) {
          toast.error("Please select a practitioner");
          return false;
        }
        return true;
      case 4:
        if (!bookingData.date || !bookingData.time) {
          toast.error("Please select both date and time");
          return false;
        }
        return true;
      case 5:
        return true;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < 5) {
        setCurrentStep((prev) => (prev + 1) as BookingStep);
      } else {
        handleSubmit();
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as BookingStep);
    } else {
      navigate(-1);
    }
  };

  const handleEarliestSelection = (doctorId: string, date: Date, time: string) => {
    const doctor = doctors.find((d) => d.id === doctorId);
    if (doctor) {
      updateBookingData({
        practitionerId: doctorId,
        practitionerName: doctor.name,
        date,
        time,
        useEarliestAvailable: true,
      });
      setCurrentStep(5); // Skip to confirmation
      toast.success("Earliest available slot selected!");
    }
  };

  const handleSubmit = () => {
    if (!bookingData.date) return;

    // Get user registration data for patient info
    const userReg = localStorage.getItem("userRegistration");
    const userData = userReg ? JSON.parse(userReg) : null;
    
    // Format phone number to E.164 if available
    let patientPhone = "+61XXXXXXXXX"; // Default placeholder
    let patientName = "Patient"; // Default placeholder
    
    if (userData) {
      patientName = `${userData.firstName} ${userData.lastName}`;
      if (userData.phone) {
        const formattedPhone = formatToE164(userData.phone);
        if (formattedPhone) {
          patientPhone = formattedPhone;
        }
      }
    }

    const appointmentId = `APT-${Date.now()}`;

    const appointment = {
      id: appointmentId,
      practitionerId: bookingData.practitionerId,
      practitioner: bookingData.practitionerName,
      patientName, // Add patient name
      patientPhone, // Add formatted phone number
      date: format(bookingData.date, "MMMM dd, yyyy"),
      time: bookingData.time,
      reason: bookingData.primaryReason,
      additionalDetails: bookingData.additionalDetails,
      includeAICall: bookingData.includeAICall,
      customCallTime: bookingData.customCallTimeStr || null,
      status: "upcoming" as const,
      createdAt: new Date().toISOString(),
    };

    // Save to localStorage
    const existingAppointments = localStorage.getItem("appointments");
    const appointments = existingAppointments
      ? JSON.parse(existingAppointments)
      : [];
    appointments.push(appointment);
    localStorage.setItem("appointments", JSON.stringify(appointments));

    console.log(`📅 Appointment created with phone: ${patientPhone}`);

    toast.success("Appointment booked successfully!");

    setTimeout(() => {
      navigate("/confirmation", { state: { appointment } });
    }, 500);
  };

  const renderStepIndicator = () => {
    const steps = [
      { number: 1, label: "Health Info" },
      { number: 2, label: "Quick Book" },
      { number: 3, label: "Practitioner" },
      { number: 4, label: "Schedule" },
      { number: 5, label: "Confirm" },
    ];

    return (
      <div className="flex items-center justify-center mb-8 overflow-x-auto pb-4">
        <div className="flex items-center min-w-max px-4">
          {steps.map((step, index) => (
            <div key={step.number} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                    currentStep >= step.number
                      ? "bg-green-600 text-white"
                      : "bg-gray-200 text-gray-500"
                  }`}
                >
                  {currentStep > step.number ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    step.number
                  )}
                </div>
                <span className="text-xs mt-1 text-gray-600">{step.label}</span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`w-12 sm:w-16 h-1 mx-2 transition-all ${
                    currentStep > step.number ? "bg-green-600" : "bg-gray-200"
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const selectedDoctor = doctors.find((d) => d.id === bookingData.practitionerId);

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <Stethoscope className="w-6 h-6 text-green-600" />
              <h2 className="text-2xl font-semibold">Health Objectives</h2>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Primary Reason for Consultation *
              </label>
              <div className="grid md:grid-cols-2 gap-3">
                {healthReasons.map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => updateBookingData({ primaryReason: reason })}
                    className={`p-4 border-2 rounded-lg text-left transition-all ${
                      bookingData.primaryReason === reason
                        ? "border-green-600 bg-green-50 text-green-800"
                        : "border-gray-200 hover:border-green-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{reason}</span>
                      {bookingData.primaryReason === reason && (
                        <Check className="w-5 h-5 text-green-600" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Details (Optional)
              </label>
              <textarea
                value={bookingData.additionalDetails}
                onChange={(e) =>
                  updateBookingData({ additionalDetails: e.target.value })
                }
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Please provide any additional information about your condition or concerns..."
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <Zap className="w-6 h-6 text-purple-600" />
              <h2 className="text-2xl font-semibold">Find Earliest Available</h2>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-800">
                💡 <strong>Quick Tip:</strong> Select an earliest available slot below
                for the fastest booking, or click "Next" to choose a specific
                practitioner and time.
              </p>
            </div>

            <EarliestAvailableDoctor
              doctors={doctors}
              onSelect={handleEarliestSelection}
            />
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <UserCircle className="w-6 h-6 text-green-600" />
              <h2 className="text-2xl font-semibold">Select Practitioner</h2>
            </div>

            <div className="space-y-4">
              {doctors.map((doctor) => (
                <button
                  key={doctor.id}
                  type="button"
                  onClick={() =>
                    updateBookingData({
                      practitionerId: doctor.id,
                      practitionerName: doctor.name,
                    })
                  }
                  className={`w-full p-6 border-2 rounded-lg text-left transition-all ${
                    bookingData.practitionerId === doctor.id
                      ? "border-green-600 bg-green-50"
                      : "border-gray-200 hover:border-green-300"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-800 mb-1">
                        {doctor.name}
                      </h3>
                      <p className="text-sm text-gray-600 mb-2">
                        {doctor.specialization}
                      </p>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span>Experience: {doctor.experience}</span>
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            doctor.availability === "Available"
                              ? "bg-green-100 text-green-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {doctor.availability}
                        </span>
                      </div>
                    </div>
                    {bookingData.practitionerId === doctor.id && (
                      <Check className="w-6 h-6 text-green-600 flex-shrink-0 ml-4" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <CalendarIcon className="w-6 h-6 text-green-600" />
              <h2 className="text-2xl font-semibold">Schedule Appointment</h2>
            </div>

            {selectedDoctor && (
              <DoctorCalendar
                doctor={selectedDoctor}
                selectedDate={bookingData.date}
                selectedTime={bookingData.time}
                onDateSelect={(date) => updateBookingData({ date })}
                onTimeSelect={(time) => updateBookingData({ time })}
              />
            )}
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <Check className="w-6 h-6 text-green-600" />
              <h2 className="text-2xl font-semibold">Confirm Booking</h2>
            </div>

            {/* Appointment Summary */}
            <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-xl p-6 border border-green-200">
              <h3 className="font-semibold text-gray-800 mb-4">
                Appointment Summary
              </h3>

              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <UserCircle className="w-5 h-5 text-gray-600 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Practitioner</p>
                    <p className="font-semibold text-gray-800">
                      {bookingData.practitionerName}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CalendarIcon className="w-5 h-5 text-gray-600 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Date & Time</p>
                    <p className="font-semibold text-gray-800">
                      {bookingData.date && format(bookingData.date, "MMMM dd, yyyy")}{" "}
                      at {bookingData.time}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Stethoscope className="w-5 h-5 text-gray-600 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Reason for Visit</p>
                    <p className="font-semibold text-gray-800">
                      {bookingData.primaryReason}
                    </p>
                    {bookingData.additionalDetails && (
                      <p className="text-sm text-gray-600 mt-1">
                        {bookingData.additionalDetails}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* AI Call Scheduler */}
            {bookingData.date && (
              <CustomCallScheduler
                appointmentDate={bookingData.date}
                appointmentTime={bookingData.time}
                onScheduleChange={(callDate, callTime) =>
                  updateBookingData({
                    customCallTime: callDate,
                    customCallTimeStr: callTime,
                  })
                }
                includeAICall={bookingData.includeAICall}
                onToggleAICall={(include) =>
                  updateBookingData({ includeAICall: include })
                }
              />
            )}

            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <p className="text-sm text-gray-700">
                <strong>Note:</strong> Your appointment will be saved to our secure
                Salesforce scheduling system. You will receive a confirmation SMS with
                all the details.
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="mb-8">
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors mb-4"
              >
                <ArrowLeft className="w-5 h-5" />
                Back
              </button>
              <h1 className="text-3xl font-bold text-gray-800">
                Book Appointment
              </h1>
              <p className="text-gray-600 mt-2">
                {isNewPatient
                  ? "Welcome! Let's schedule your first consultation."
                  : "Schedule your next consultation with us."}
              </p>
            </div>

            {renderStepIndicator()}

            <div className="min-h-[400px]">{renderStep()}</div>

            <div className="flex gap-4 mt-8 pt-6 border-t">
              <button
                onClick={handleBack}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-5 h-5" />
                Back
              </button>
              <button
                onClick={handleNext}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                {currentStep === 5 ? "Confirm Booking" : "Next"}
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}