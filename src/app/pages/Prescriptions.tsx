import { useNavigate } from "react-router";
import { ArrowLeft, Pill, FileText, Calendar, User, Download } from "lucide-react";
import { useEffect, useState } from "react";

interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

interface Prescription {
  appointmentId: string;
  patientName: string;
  medications: Medication[];
  prescribedAt: string;
  prescribedBy: string;
}

interface PrescriptionWithAppointment extends Prescription {
  appointmentDate: string;
  appointmentTime: string;
  practitioner: string;
}

export function Prescriptions() {
  const navigate = useNavigate();
  const [prescriptions, setPrescriptions] = useState<PrescriptionWithAppointment[]>([]);

  useEffect(() => {
    loadPrescriptions();
  }, []);

  const loadPrescriptions = () => {
    const appointments = localStorage.getItem("appointments");
    if (!appointments) return;

    const appointmentsList = JSON.parse(appointments);
    const prescriptionsWithAppointments: PrescriptionWithAppointment[] = [];

    appointmentsList.forEach((apt: any) => {
      const prescriptionData = localStorage.getItem(`prescription_${apt.id}`);
      if (prescriptionData) {
        const prescription: Prescription = JSON.parse(prescriptionData);
        prescriptionsWithAppointments.push({
          ...prescription,
          appointmentDate: apt.date,
          appointmentTime: apt.time,
          practitioner: apt.practitioner,
        });
      }
    });

    setPrescriptions(prescriptionsWithAppointments);
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-purple-800">UR Dispensary</h1>
              <span className="text-gray-400">|</span>
              <span className="text-gray-600">Prescriptions</span>
            </div>
            <button
              onClick={() => navigate("/dashboard")}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl shadow-xl p-8 text-white mb-8">
          <h2 className="text-3xl font-bold mb-2 flex items-center gap-3">
            <Pill className="w-8 h-8" />
            Your Prescriptions
          </h2>
          <p className="text-purple-50">View and manage your medication prescriptions</p>
        </div>

        {/* Prescriptions List */}
        {prescriptions.length > 0 ? (
          <div className="space-y-6">
            {prescriptions.map((prescription, index) => (
              <div
                key={`${prescription.appointmentId}-${index}`}
                className="bg-white rounded-2xl shadow-xl p-6"
              >
                {/* Prescription Header */}
                <div className="flex items-start justify-between mb-6 pb-4 border-b">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">
                      Prescription from {prescription.practitioner}
                    </h3>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        Appointment: {prescription.appointmentDate}
                      </span>
                      <span className="flex items-center gap-1">
                        <FileText className="w-4 h-4" />
                        Issued: {formatDate(prescription.prescribedAt)}
                      </span>
                    </div>
                  </div>
                  <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium">
                    <Download className="w-4 h-4" />
                    Download
                  </button>
                </div>

                {/* Medications List */}
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                    <Pill className="w-5 h-5 text-purple-600" />
                    Medications ({prescription.medications.length})
                  </h4>

                  {prescription.medications.map((medication) => (
                    <div
                      key={medication.id}
                      className="border-2 border-gray-200 rounded-lg p-4 hover:border-purple-300 transition-colors"
                    >
                      <h5 className="font-semibold text-gray-800 text-lg mb-2">
                        {medication.name}
                      </h5>
                      <div className="grid md:grid-cols-3 gap-4 mb-2">
                        <div>
                          <p className="text-sm text-gray-500">Dosage</p>
                          <p className="font-medium text-gray-800">{medication.dosage}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Frequency</p>
                          <p className="font-medium text-gray-800">{medication.frequency}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Duration</p>
                          <p className="font-medium text-gray-800">
                            {medication.duration || "As needed"}
                          </p>
                        </div>
                      </div>
                      {medication.instructions && (
                        <div className="mt-2 bg-blue-50 border border-blue-200 rounded-lg p-3">
                          <p className="text-sm text-gray-700">
                            <strong className="text-blue-800">Instructions:</strong>{" "}
                            {medication.instructions}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Prescription Footer */}
                <div className="mt-6 pt-4 border-t bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <User className="w-4 h-4" />
                      <span>Prescribed by: {prescription.prescribedBy}</span>
                    </div>
                    <span className="text-gray-600">
                      Appointment ID: {prescription.appointmentId}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-xl p-12">
            <div className="text-center">
              <Pill className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                No Prescriptions Yet
              </h3>
              <p className="text-gray-600 mb-6">
                Your prescriptions will appear here after your doctor consultation
              </p>
              <button
                onClick={() => navigate("/book-appointment")}
                className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                Book an Appointment
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
