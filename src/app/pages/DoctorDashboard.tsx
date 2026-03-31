import { useNavigate } from "react-router";
import { ArrowLeft, Calendar, User, FileText, Phone, CheckCircle, AlertCircle, Clock, Check, Eye } from "lucide-react";
import { useEffect, useState } from "react";
import { formatPreScreeningSummary, type ScreeningAnswers } from "../services/vapiService";
import { PrescriptionForm } from "../components/PrescriptionForm";
import { PatientProfileView } from "../components/PatientProfileView";
import { toast } from "sonner";

interface AppointmentWithScreening {
  id: string;
  practitioner: string;
  date: string;
  time: string;
  reason: string;
  patientName: string;
  patientPhone: string;
  status: string;
  screeningData?: ScreeningAnswers;
  hasPreScreening: boolean;
  hasPrescription?: boolean;
  hasTranscript?: boolean;
}

export function DoctorDashboard() {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<AppointmentWithScreening[]>([]);
  const [selectedAppointment, setSelectedAppointment] = useState<AppointmentWithScreening | null>(null);
  const [clinicalNotes, setClinicalNotes] = useState("");
  const [showPrescriptionForm, setShowPrescriptionForm] = useState(false);
  const [showPatientProfile, setShowPatientProfile] = useState(false);

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = () => {
    // Load all appointments
    const storedAppointments = localStorage.getItem("appointments");
    const userRegistration = localStorage.getItem("userRegistration");

    if (storedAppointments) {
      const appointments = JSON.parse(storedAppointments);
      const userData = userRegistration ? JSON.parse(userRegistration) : null;

      const appointmentsWithScreening: AppointmentWithScreening[] = appointments.map((apt: any) => {
        const screeningData = localStorage.getItem(`screening_${apt.id}`);
        
        // Check if transcript has been processed
        const notes = localStorage.getItem(`notes_${apt.id}`);
        const hasTranscript = notes && notes.includes("AI PRE-SCREENING CALL SUMMARY");
        
        return {
          ...apt,
          patientName: userData ? `${userData.firstName} ${userData.lastName}` : "Patient",
          patientPhone: userData?.phone || "N/A",
          screeningData: screeningData ? JSON.parse(screeningData) : null,
          hasPreScreening: !!screeningData,
          hasTranscript: hasTranscript,
        };
      });

      setAppointments(appointmentsWithScreening);
    }
  };

  const getPatientData = () => {
    const userReg = localStorage.getItem("userRegistration");
    if (!userReg) {
      console.log("No user registration found");
      return null;
    }
    
    try {
      const userData = JSON.parse(userReg);
      
      // Load medical history and documents
      const medicalHistory = localStorage.getItem("medicalHistory");
      const documents = localStorage.getItem("medicalDocuments");
      
      console.log("Patient data loaded:", {
        hasUserData: !!userData,
        hasMedicalHistory: !!medicalHistory,
        hasDocuments: !!documents
      });
      
      const patientData = {
        ...userData,
        medicalHistory: medicalHistory ? JSON.parse(medicalHistory) : undefined,
        documents: documents ? JSON.parse(documents) : undefined,
      };
      
      return patientData;
    } catch (error) {
      console.error("Error loading patient data:", error);
      return null;
    }
  };

  const createSamplePatientData = () => {
    // Create comprehensive sample patient data for testing
    const samplePatient = {
      firstName: "Sarah",
      lastName: "Johnson",
      email: "sarah.johnson@example.com",
      phone: "+61412345678",
      dateOfBirth: "1985-06-15",
      streetAddress: "123 Main Street",
      suburb: "Sydney",
      state: "NSW",
      postcode: "2000",
      primaryReason: "Cannabis prescription for chronic pain management",
      additionalDetails: "Experiencing chronic lower back pain for 5 years. Tried conventional treatments with limited success."
    };

    const sampleMedicalHistory = {
      conditions: ["Chronic Lower Back Pain", "Anxiety", "Insomnia"],
      surgeries: ["Appendectomy (2010)", "Knee Arthroscopy (2018)"],
      medications: ["Ibuprofen 400mg PRN", "Paracetamol 500mg PRN"],
      allergies: ["Penicillin", "Sulfa drugs"],
      familyHistory: "Mother has hypertension, father has type 2 diabetes",
      smokingStatus: "never",
      alcoholUse: "occasional",
      bloodType: "O+",
      emergencyContactName: "John Johnson",
      emergencyContactPhone: "+61423456789",
      emergencyContactRelation: "Spouse",
      lastUpdated: new Date().toISOString()
    };

    const sampleDocuments = {
      medicalHistoryDocs: [
        {
          id: "doc_sample_1",
          name: "MRI_Report_LowerBack_2024.pdf",
          type: "application/pdf",
          size: 245678,
          dataUrl: "data:application/pdf;base64,sample",
          uploadedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          category: "medical_history"
        },
        {
          id: "doc_sample_2",
          name: "Blood_Test_Results_March2024.pdf",
          type: "application/pdf",
          size: 123456,
          dataUrl: "data:application/pdf;base64,sample",
          uploadedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
          category: "medical_history"
        }
      ],
      medicareCard: {
        id: "doc_medicare",
        name: "Medicare_Card.jpg",
        type: "image/jpeg",
        size: 456789,
        dataUrl: "data:image/jpeg;base64,sample",
        uploadedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        category: "medicare"
      },
      driversLicense: {
        id: "doc_license",
        name: "Drivers_License.jpg",
        type: "image/jpeg",
        size: 512345,
        dataUrl: "data:image/jpeg;base64,sample",
        uploadedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        category: "drivers_license"
      },
      photoId: null
    };

    // Save to localStorage
    localStorage.setItem("userRegistration", JSON.stringify(samplePatient));
    localStorage.setItem("medicalHistory", JSON.stringify(sampleMedicalHistory));
    localStorage.setItem("medicalDocuments", JSON.stringify(sampleDocuments));

    toast.success("Sample patient data created! You can now view the full profile.");
    
    // Reload appointments to update patient names
    loadAppointments();
  };

  const handleViewPatientProfile = () => {
    const data = getPatientData();
    if (data) {
      console.log("Opening patient profile with data:", data);
      setShowPatientProfile(true);
    } else {
      console.log("No patient data available");
      // Show a helpful dialog instead of just a toast
      const shouldCreate = window.confirm(
        "No patient data found in the system.\n\n" +
        "To properly test the doctor dashboard:\n" +
        "1. Register as a patient first (go to Patient View > Logout > Register)\n" +
        "2. Fill out medical history and upload documents\n" +
        "3. Book an appointment\n" +
        "4. Then return to Doctor Dashboard\n\n" +
        "OR\n\n" +
        "Click OK to generate sample patient data for testing purposes."
      );
      
      if (shouldCreate) {
        createSamplePatientData();
      }
    }
  };

  const handleSaveNotes = () => {
    if (!selectedAppointment) return;
    
    localStorage.setItem(`notes_${selectedAppointment.id}`, clinicalNotes);
    toast.success("Clinical notes saved successfully!");
  };

  const handleCompleteAppointment = () => {
    if (!selectedAppointment) return;

    // Check if prescription has been issued
    const prescription = localStorage.getItem(`prescription_${selectedAppointment.id}`);
    if (!prescription) {
      toast.error("Please issue a prescription before completing the appointment");
      return;
    }

    // Update appointment status to completed
    const existingAppointments = localStorage.getItem("appointments");
    if (existingAppointments) {
      const appointments = JSON.parse(existingAppointments);
      const index = appointments.findIndex((apt: any) => apt.id === selectedAppointment.id);
      
      if (index !== -1) {
        appointments[index].status = "completed";
        appointments[index].completedAt = new Date().toISOString();
        localStorage.setItem("appointments", JSON.stringify(appointments));
        
        toast.success("Appointment completed successfully!");
        loadAppointments();
        setSelectedAppointment(null);
      }
    }
  };

  // Load notes when appointment is selected
  useEffect(() => {
    if (selectedAppointment) {
      const savedNotes = localStorage.getItem(`notes_${selectedAppointment.id}`);
      setClinicalNotes(savedNotes || "");
      setShowPrescriptionForm(false);
    }
  }, [selectedAppointment]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-purple-800">UR Dispensary</h1>
              <span className="text-gray-400">|</span>
              <span className="text-gray-600">Doctor Dashboard</span>
            </div>
            <button
              onClick={() => navigate("/dashboard")}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Patient View
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl shadow-xl p-8 text-white mb-8">
          <h2 className="text-3xl font-bold mb-2">Doctor Dashboard</h2>
          <p className="text-purple-50">View upcoming appointments and AI pre-screening summaries</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Appointments List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Calendar className="w-6 h-6 text-purple-600" />
                Today's Appointments
              </h3>

              {appointments.length > 0 ? (
                <div className="space-y-3">
                  {appointments.map((appointment) => (
                    <button
                      key={appointment.id}
                      onClick={() => setSelectedAppointment(appointment)}
                      className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                        selectedAppointment?.id === appointment.id
                          ? "border-purple-600 bg-purple-50"
                          : "border-gray-200 hover:border-purple-300"
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-semibold text-gray-800">{appointment.patientName}</p>
                          <p className="text-sm text-gray-600">{appointment.time}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          {appointment.status === "completed" ? (
                            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                          ) : appointment.hasPreScreening ? (
                            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                          ) : (
                            <Clock className="w-5 h-5 text-gray-400 flex-shrink-0" />
                          )}
                          {appointment.hasPrescription && (
                            <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">Rx</span>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-gray-600">{appointment.reason}</p>
                      {appointment.status === "completed" && (
                        <p className="text-xs text-green-600 mt-1">✓ Completed</p>
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">No appointments scheduled</p>
                </div>
              )}
            </div>
          </div>

          {/* Appointment Details and Pre-Screening */}
          <div className="lg:col-span-2">
            {selectedAppointment ? (
              <div className="space-y-6">
                {/* Appointment Info */}
                <div className="bg-white rounded-2xl shadow-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                      <User className="w-6 h-6 text-blue-600" />
                      Appointment Details
                    </h3>
                    {selectedAppointment.status === "completed" && (
                      <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold flex items-center gap-1">
                        <CheckCircle className="w-4 h-4" />
                        Completed
                      </span>
                    )}
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Patient Name</p>
                      <p className="font-semibold text-gray-800 text-lg">
                        {selectedAppointment.patientName}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500 mb-1">Contact</p>
                      <p className="font-semibold text-gray-800">{selectedAppointment.patientPhone}</p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500 mb-1">Date & Time</p>
                      <p className="font-semibold text-gray-800">
                        {selectedAppointment.date} at {selectedAppointment.time}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500 mb-1">Appointment ID</p>
                      <p className="font-mono text-sm text-gray-800">{selectedAppointment.id}</p>
                    </div>

                    <div className="md:col-span-2">
                      <p className="text-sm text-gray-500 mb-1">Primary Reason</p>
                      <p className="font-semibold text-gray-800">{selectedAppointment.reason}</p>
                    </div>
                  </div>

                  {/* View Patient Profile Button */}
                  <div className="mt-6 pt-4 border-t">
                    <button
                      onClick={handleViewPatientProfile}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                    >
                      <Eye className="w-5 h-5" />
                      View Full Patient Profile (Medical History & Documents)
                    </button>
                    <p className="text-xs text-gray-500 text-center mt-2">
                      View complete medical history, allergies, medications, and uploaded ID/medical documents
                    </p>
                  </div>
                </div>

                {/* Pre-Screening Summary */}
                {selectedAppointment.hasPreScreening && selectedAppointment.screeningData ? (
                  <div className="bg-white rounded-2xl shadow-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                        <Phone className="w-6 h-6 text-green-600" />
                        AI Pre-Screening Summary
                      </h3>
                      <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold flex items-center gap-1">
                        <CheckCircle className="w-4 h-4" />
                        Completed
                      </span>
                    </div>

                    <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-lg p-6 border border-green-200">
                      <div className="space-y-4">
                        {/* Age Verification */}
                        <div className="flex items-start justify-between pb-3 border-b border-gray-200">
                          <div>
                            <p className="text-sm font-medium text-gray-700 mb-1">Age Verification</p>
                            <p className="text-gray-800">
                              {selectedAppointment.screeningData.ageVerified ? (
                                <span className="flex items-center gap-2">
                                  <CheckCircle className="w-4 h-4 text-green-600" />
                                  Verified - {selectedAppointment.screeningData.age} years old
                                </span>
                              ) : (
                                <span className="flex items-center gap-2">
                                  <AlertCircle className="w-4 h-4 text-red-600" />
                                  Not verified
                                </span>
                              )}
                            </p>
                          </div>
                        </div>

                        {/* Allergies */}
                        <div className="pb-3 border-b border-gray-200">
                          <p className="text-sm font-medium text-gray-700 mb-1">Known Allergies</p>
                          <p className="text-gray-800">
                            {selectedAppointment.screeningData.hasAllergies ? (
                              <>
                                <span className="text-red-600 font-semibold">Yes - </span>
                                {selectedAppointment.screeningData.allergies?.join(", ") || "Details not provided"}
                              </>
                            ) : (
                              <span className="text-green-600">No known allergies</span>
                            )}
                          </p>
                        </div>

                        {/* Mental Health */}
                        <div className="pb-3 border-b border-gray-200">
                          <p className="text-sm font-medium text-gray-700 mb-1">Mental Health History</p>
                          <p className="text-gray-800">
                            {selectedAppointment.screeningData.mentalHealthHistory ? (
                              <>
                                <span className="font-semibold">Yes</span>
                                {selectedAppointment.screeningData.mentalHealthDetails && (
                                  <span className="block mt-1 text-sm">
                                    {selectedAppointment.screeningData.mentalHealthDetails}
                                  </span>
                                )}
                              </>
                            ) : (
                              <span>No reported mental health history</span>
                            )}
                          </p>
                        </div>

                        {/* Additional Concerns */}
                        {selectedAppointment.screeningData.additionalConcerns && (
                          <div>
                            <p className="text-sm font-medium text-gray-700 mb-1">Additional Concerns</p>
                            <p className="text-gray-800">
                              {selectedAppointment.screeningData.additionalConcerns}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Text Summary */}
                    <div className="mt-4">
                      <button
                        onClick={() => {
                          const summary = formatPreScreeningSummary(selectedAppointment.screeningData!);
                          navigator.clipboard.writeText(summary);
                          toast.success("Pre-screening summary copied to clipboard!");
                        }}
                        className="text-sm text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-2"
                      >
                        <FileText className="w-4 h-4" />
                        Copy Summary to Clipboard
                      </button>
                    </div>

                    <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <p className="text-xs text-blue-800">
                        This pre-screening was conducted by VAPI AI assistant approximately 15 minutes 
                        before the appointment. Summary has been automatically saved to Salesforce.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl shadow-xl p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <Clock className="w-6 h-6 text-gray-400" />
                      <h3 className="text-xl font-semibold text-gray-800">Pre-Screening Pending</h3>
                    </div>
                    <div className="text-center py-8">
                      <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-3" />
                      <p className="text-gray-600 mb-2">Pre-screening call not yet completed</p>
                      <p className="text-sm text-gray-500">
                        The AI assistant will call the patient 15 minutes before the scheduled appointment time.
                      </p>
                    </div>
                  </div>
                )}

                {/* Clinical Notes */}
                <div className="bg-white rounded-2xl shadow-xl p-6">
                  <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <FileText className="w-6 h-6 text-purple-600" />
                    Clinical Notes
                  </h3>
                  <textarea
                    value={clinicalNotes}
                    onChange={(e) => setClinicalNotes(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    rows={6}
                    placeholder="Enter consultation notes here..."
                    disabled={selectedAppointment.status === "completed"}
                  />
                  {selectedAppointment.status !== "completed" && (
                    <div className="mt-4">
                      <button
                        onClick={handleSaveNotes}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
                      >
                        Save Notes
                      </button>
                    </div>
                  )}
                </div>

                {/* Prescription Form */}
                <div className="bg-white rounded-2xl shadow-xl p-6">
                  {selectedAppointment.status !== "completed" ? (
                    <PrescriptionForm
                      appointmentId={selectedAppointment.id}
                      patientName={selectedAppointment.patientName}
                      onSave={loadAppointments}
                    />
                  ) : (
                    <div>
                      <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <FileText className="w-6 h-6 text-purple-600" />
                        Prescription
                      </h3>
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-sm text-green-800">
                        <CheckCircle className="w-5 h-5 inline mr-2" />
                        Prescription has been issued and saved
                      </div>
                    </div>
                  )}
                </div>

                {/* Complete Appointment Button */}
                {selectedAppointment.status !== "completed" && (
                  <div className="bg-white rounded-2xl shadow-xl p-6">
                    <button
                      onClick={handleCompleteAppointment}
                      className="w-full bg-green-600 hover:bg-green-700 text-white px-6 py-4 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 text-lg"
                    >
                      <Check className="w-6 h-6" />
                      Complete Appointment
                    </button>
                    <p className="text-xs text-gray-600 text-center mt-2">
                      Note: A prescription must be issued before completing the appointment
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-xl p-6">
                <div className="text-center py-16">
                  <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600 text-lg mb-2">Select an appointment to view details</p>
                  <p className="text-sm text-gray-500">
                    Pre-screening summaries and patient information will appear here
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Patient Profile Modal */}
      {showPatientProfile && getPatientData() && (
        <PatientProfileView
          patient={getPatientData()!}
          onClose={() => setShowPatientProfile(false)}
        />
      )}
    </div>
  );
}