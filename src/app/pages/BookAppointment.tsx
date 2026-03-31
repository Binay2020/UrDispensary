import { useState } from "react";
import { useNavigate, useLocation } from "react-router";
import { ArrowLeft, ArrowRight, Check, Stethoscope, UserCircle, Calendar as CalendarIcon, Clock, Phone, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { scheduleAppointmentSMS } from "../services/smsService";

type BookingStep = 1 | 2 | 3 | 4;

interface BookingData {
  primaryReason: string;
  additionalDetails: string;
  practitioner: string;
  date: string;
  time: string;
  includeAICall: boolean;
}

const healthReasons = [
  "Chronic Pain",
  "Insomnia",
  "PTSD",
  "Epilepsy",
  "Arthritis",
  "Anxiety",
  "Other"
];

const practitioners = [
  {
    id: "1",
    name: "Dr. Merne S. Bosman",
    specialization: "Cannabis Medicine Specialist",
    experience: "15+ years",
    availability: "Available"
  },
  {
    id: "2",
    name: "Dr. Sarah Mitchell",
    specialization: "Pain Management Expert",
    experience: "12+ years",
    availability: "Available"
  },
  {
    id: "3",
    name: "Dr. James Chen",
    specialization: "Mental Health & Cannabis",
    experience: "10+ years",
    availability: "Available"
  },
  {
    id: "4",
    name: "Dr. Emily Roberts",
    specialization: "Neurological Conditions",
    experience: "8+ years",
    availability: "Limited"
  }
];

// Helper function to generate next 60 days (excluding weekends)
const generateAvailableDates = () => {
  const dates = [];
  // Get current date in Australian timezone
  const today = new Date(new Date().toLocaleString('en-US', { timeZone: 'Australia/Sydney' }));
  let currentDate = new Date(today);
  
  while (dates.length < 60) {
    // Skip weekends (Saturday = 6, Sunday = 0)
    if (currentDate.getDay() !== 0 && currentDate.getDay() !== 6) {
      dates.push(new Date(currentDate));
    }
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return dates;
};

// Helper function to convert time string to 24-hour format for comparison
const convertTo24Hour = (timeStr: string): number => {
  const [time, period] = timeStr.split(' ');
  const [hours, minutes] = time.split(':').map(Number);
  
  let hour24 = hours;
  if (period === 'PM' && hours !== 12) {
    hour24 = hours + 12;
  } else if (period === 'AM' && hours === 12) {
    hour24 = 0;
  }
  
  return hour24 * 60 + minutes; // Return total minutes for easier comparison
};

// Helper function to get current Australian time
const getAustralianTime = () => {
  const australianTime = new Date(new Date().toLocaleString('en-US', { timeZone: 'Australia/Sydney' }));
  return australianTime;
};

// Helper function to get available times based on selected date
const getAvailableTimes = (selectedDate: string): string[] => {
  const allTimes = [
    "9:00 AM",
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "2:00 PM",
    "3:00 PM",
    "4:00 PM",
    "5:00 PM"
  ];
  
  // Get current time in Australian timezone
  const now = getAustralianTime();
  const today = new Date(now);
  const todayStr = formatDate(today);
  
  if (selectedDate !== todayStr) {
    // Future date - show all times
    return allTimes;
  }
  
  // Today - filter out past times (Australian timezone)
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  
  // Add 1 hour buffer (60 minutes) to allow booking preparation time
  const minimumBookingTime = currentMinutes + 60;
  
  const availableTimes = allTimes.filter(timeStr => {
    const timeMinutes = convertTo24Hour(timeStr);
    return timeMinutes >= minimumBookingTime;
  });
  
  // If no times available today, return empty array
  return availableTimes;
};

const formatDate = (date: Date): string => {
  const day = date.getDate();
  const month = date.toLocaleString('en-US', { month: 'long' });
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
};

const isSameDay = (date1: Date, date2: Date): boolean => {
  return date1.getDate() === date2.getDate() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getFullYear() === date2.getFullYear();
};

export function BookAppointment() {
  const navigate = useNavigate();
  const location = useLocation();
  const isNewPatient = location.state?.isNewPatient || false;

  const [currentStep, setCurrentStep] = useState<BookingStep>(1);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [bookingData, setBookingData] = useState<BookingData>({
    primaryReason: "",
    additionalDetails: "",
    practitioner: "",
    date: "",
    time: "",
    includeAICall: true
  });

  const updateBookingData = (field: keyof BookingData, value: string | boolean) => {
    setBookingData(prev => ({ ...prev, [field]: value }));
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
        if (!bookingData.practitioner) {
          toast.error("Please select a practitioner");
          return false;
        }
        return true;
      case 3:
        if (!bookingData.date || !bookingData.time) {
          toast.error("Please select both date and time");
          return false;
        }
        return true;
      case 4:
        return true;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < 4) {
        setCurrentStep((prev) => (prev + 1) as BookingStep);
      } else {
        handleSubmit();
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as BookingStep);
    }
  };

  const handleSubmit = () => {
    // Generate appointment ID
    const appointmentId = `APT-${Date.now()}`;
    
    // Get patient details from localStorage
    const userRegistration = localStorage.getItem("userRegistration");
    let patientName = "Patient";
    let patientPhone = "+61400000000";
    
    if (userRegistration) {
      const userData = JSON.parse(userRegistration);
      patientName = `${userData.firstName} ${userData.lastName}`;
      patientPhone = userData.phone || "+61400000000";
    }
    
    const appointment = {
      id: appointmentId,
      practitioner: bookingData.practitioner,
      date: bookingData.date,
      time: bookingData.time,
      reason: bookingData.primaryReason,
      additionalDetails: bookingData.additionalDetails,
      includeAICall: bookingData.includeAICall,
      status: "upcoming" as const,
      createdAt: new Date().toISOString()
    };

    // Save to localStorage
    const existingAppointments = localStorage.getItem("appointments");
    const appointments = existingAppointments ? JSON.parse(existingAppointments) : [];
    appointments.push(appointment);
    localStorage.setItem("appointments", JSON.stringify(appointments));

    toast.success("Appointment booked successfully!");
    
    // Send SMS notifications
    const smsResult = scheduleAppointmentSMS({
      appointmentId,
      patientPhone,
      patientName,
      practitionerName: bookingData.practitioner,
      appointmentDate: bookingData.date,
      appointmentTime: bookingData.time
    });
    
    // Show SMS notification status
    if (smsResult.confirmationSent) {
      toast.success("📱 Confirmation SMS sent to " + patientPhone, { duration: 5000 });
    }
    
    if (smsResult.reminderScheduled) {
      toast.info("⏰ Reminder SMS scheduled for 15 minutes before appointment", { duration: 5000 });
    }
    
    if (smsResult.prescreeningScheduled && bookingData.includeAICall) {
      toast.info("🤖 Pre-screening call notification SMS scheduled", { duration: 5000 });
    }

    // Navigate to confirmation
    setTimeout(() => {
      navigate("/confirmation", { state: { appointment } });
    }, 500);
  };

  const renderStepIndicator = () => {
    const steps = [
      { number: 1, label: "Health Info" },
      { number: 2, label: "Practitioner" },
      { number: 3, label: "Schedule" },
      { number: 4, label: "Confirm" }
    ];

    return (
      <div className="flex items-center justify-center mb-8">
        {steps.map((step, index) => (
          <div key={step.number} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                  currentStep >= step.number
                    ? "bg-green-600 text-white"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {currentStep > step.number ? <Check className="w-5 h-5" /> : step.number}
              </div>
              <span className="text-xs mt-1 text-gray-600 hidden sm:block">{step.label}</span>
            </div>
            {index < steps.length - 1 && (
              <div
                className={`w-16 h-1 mx-2 ${
                  currentStep > step.number ? "bg-green-600" : "bg-gray-200"
                }`}
              />
            )}
          </div>
        ))}
      </div>
    );
  };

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
                    onClick={() => updateBookingData("primaryReason", reason)}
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
                onChange={(e) => updateBookingData("additionalDetails", e.target.value)}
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
              <UserCircle className="w-6 h-6 text-green-600" />
              <h2 className="text-2xl font-semibold">Select Practitioner</h2>
            </div>

            <div className="space-y-4">
              {practitioners.map((practitioner) => (
                <button
                  key={practitioner.id}
                  type="button"
                  onClick={() => updateBookingData("practitioner", practitioner.name)}
                  className={`w-full p-6 border-2 rounded-lg text-left transition-all ${
                    bookingData.practitioner === practitioner.name
                      ? "border-green-600 bg-green-50"
                      : "border-gray-200 hover:border-green-300"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-800 mb-1">
                        {practitioner.name}
                      </h3>
                      <p className="text-sm text-gray-600 mb-2">{practitioner.specialization}</p>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span>Experience: {practitioner.experience}</span>
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            practitioner.availability === "Available"
                              ? "bg-green-100 text-green-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {practitioner.availability}
                        </span>
                      </div>
                    </div>
                    {bookingData.practitioner === practitioner.name && (
                      <Check className="w-6 h-6 text-green-600 flex-shrink-0 ml-4" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <CalendarIcon className="w-6 h-6 text-green-600" />
              <h2 className="text-2xl font-semibold">Schedule Appointment</h2>
            </div>

            {/* Australian Timezone Indicator */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-blue-900">Australian Eastern Time (AEST/AEDT)</p>
                  <p className="text-xs text-blue-700 mt-1">
                    All appointments are scheduled in Australian timezone. Current time: {getAustralianTime().toLocaleString('en-AU', { 
                      timeZone: 'Australia/Sydney',
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: true,
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short'
                    })}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between mb-4">
              <button
                onClick={() => setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg"
              >
                <ChevronLeft className="w-5 h-5" />
                Previous Month
              </button>
              <h3 className="text-lg font-semibold text-gray-800">
                {currentMonth.toLocaleString('en-US', { month: 'long' })} {currentMonth.getFullYear()}
              </h3>
              <button
                onClick={() => setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg"
              >
                Next Month
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Select Date *
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {generateAvailableDates().map((date) => (
                  <button
                    key={date.toISOString()}
                    type="button"
                    onClick={() => updateBookingData("date", formatDate(date))}
                    className={`p-4 border-2 rounded-lg transition-all ${
                      bookingData.date === formatDate(date)
                        ? "border-green-600 bg-green-50 text-green-800"
                        : "border-gray-200 hover:border-green-300"
                    }`}
                  >
                    <div className="text-center">
                      <p className="text-sm font-medium">{date.getDate()}</p>
                      <p className="text-xs">{date.toLocaleString('en-US', { month: 'short' })}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Select Time *
              </label>
              <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                {getAvailableTimes(bookingData.date).map((time) => (
                  <button
                    key={time}
                    type="button"
                    onClick={() => updateBookingData("time", time)}
                    className={`p-3 border-2 rounded-lg transition-all flex items-center justify-center gap-2 ${
                      bookingData.time === time
                        ? "border-green-600 bg-green-50 text-green-800"
                        : "border-gray-200 hover:border-green-300"
                    }`}
                  >
                    <Clock className="w-4 h-4" />
                    <span className="text-sm font-medium">{time}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <Check className="w-6 h-6 text-green-600" />
              <h2 className="text-2xl font-semibold">Confirm Booking</h2>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-xl p-6 border border-green-200">
              <h3 className="font-semibold text-gray-800 mb-4">Appointment Summary</h3>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <UserCircle className="w-5 h-5 text-gray-600 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Practitioner</p>
                    <p className="font-semibold text-gray-800">{bookingData.practitioner}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CalendarIcon className="w-5 h-5 text-gray-600 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Date & Time</p>
                    <p className="font-semibold text-gray-800">
                      {bookingData.date} at {bookingData.time}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Stethoscope className="w-5 h-5 text-gray-600 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Reason for Visit</p>
                    <p className="font-semibold text-gray-800">{bookingData.primaryReason}</p>
                    {bookingData.additionalDetails && (
                      <p className="text-sm text-gray-600 mt-1">{bookingData.additionalDetails}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white border-2 border-blue-200 rounded-xl p-6">
              <div className="flex items-start gap-4">
                <Phone className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-800 mb-2">AI Pre-Consultation Call</h4>
                  <p className="text-sm text-gray-600 mb-4">
                    Our AI assistant will call you 15 minutes before your appointment to:
                  </p>
                  <ul className="text-sm text-gray-600 space-y-1 mb-4">
                    <li>• Confirm your appointment</li>
                    <li>• Conduct pre-screening questions (age verification, allergies, mental health history)</li>
                    <li>• Answer any preliminary questions</li>
                    <li>• Alert you if the doctor is running late</li>
                  </ul>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={bookingData.includeAICall}
                      onChange={(e) => updateBookingData("includeAICall", e.target.checked)}
                      className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      Include AI pre-consultation call (Recommended)
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <p className="text-sm text-gray-700">
                <strong>Note:</strong> Your appointment will be saved to our secure Salesforce scheduling system. 
                You will receive a confirmation SMS with all the details.
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <button
              onClick={() => navigate("/dashboard")}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Dashboard
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                {isNewPatient ? "Complete Your First Appointment" : "Book an Appointment"}
              </h1>
              <p className="text-gray-600">
                {isNewPatient 
                  ? "Welcome! Let's schedule your initial consultation" 
                  : "Schedule your consultation in just a few steps"}
              </p>
            </div>

            {renderStepIndicator()}

            <div className="mt-8">
              {renderStep()}
            </div>

            <div className="flex justify-between mt-8 pt-6 border-t">
              <button
                onClick={handleBack}
                disabled={currentStep === 1}
                className="flex items-center gap-2 px-6 py-3 text-gray-600 hover:text-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                Back
              </button>

              <button
                onClick={handleNext}
                className="flex items-center gap-2 px-8 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors"
              >
                {currentStep === 4 ? "Confirm Booking" : "Next"}
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}