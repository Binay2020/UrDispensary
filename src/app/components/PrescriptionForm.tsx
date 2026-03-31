import { useState } from "react";
import { Pill, Plus, X, Save, AlertCircle } from "lucide-react";
import { toast } from "sonner";

interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

interface PrescriptionFormProps {
  appointmentId: string;
  patientName: string;
  onSave?: () => void;
  existingPrescription?: Medication[];
}

export function PrescriptionForm({
  appointmentId,
  patientName,
  onSave,
  existingPrescription,
}: PrescriptionFormProps) {
  const [medications, setMedications] = useState<Medication[]>(
    existingPrescription || []
  );
  const [showForm, setShowForm] = useState(false);
  const [currentMed, setCurrentMed] = useState({
    name: "",
    dosage: "",
    frequency: "",
    duration: "",
    instructions: "",
  });

  const addMedication = () => {
    if (!currentMed.name || !currentMed.dosage || !currentMed.frequency) {
      toast.error("Please fill in medication name, dosage, and frequency");
      return;
    }

    const newMed: Medication = {
      id: `MED-${Date.now()}`,
      ...currentMed,
    };

    setMedications([...medications, newMed]);
    setCurrentMed({
      name: "",
      dosage: "",
      frequency: "",
      duration: "",
      instructions: "",
    });
    setShowForm(false);
    toast.success("Medication added");
  };

  const removeMedication = (id: string) => {
    setMedications(medications.filter((med) => med.id !== id));
    toast.success("Medication removed");
  };

  const savePrescription = () => {
    if (medications.length === 0) {
      toast.error("Please add at least one medication");
      return;
    }

    const prescription = {
      appointmentId,
      patientName,
      medications,
      prescribedAt: new Date().toISOString(),
      prescribedBy: "Doctor", // In production, get from user session
    };

    // Save to localStorage
    localStorage.setItem(`prescription_${appointmentId}`, JSON.stringify(prescription));
    
    // Also update appointment to mark prescription as issued
    const existingAppointments = localStorage.getItem("appointments");
    if (existingAppointments) {
      const appointments = JSON.parse(existingAppointments);
      const index = appointments.findIndex((apt: any) => apt.id === appointmentId);
      if (index !== -1) {
        appointments[index].hasPrescription = true;
        localStorage.setItem("appointments", JSON.stringify(appointments));
      }
    }

    toast.success("Prescription saved successfully!");
    onSave?.();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
          <Pill className="w-6 h-6 text-purple-600" />
          Prescription
        </h3>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            Add Medication
          </button>
        )}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800">
        <p><strong>Patient:</strong> {patientName}</p>
        <p className="text-xs text-blue-700 mt-1">Appointment ID: {appointmentId}</p>
      </div>

      {/* Medications List */}
      {medications.length > 0 && (
        <div className="space-y-3">
          {medications.map((med) => (
            <div
              key={med.id}
              className="border-2 border-gray-200 rounded-lg p-4 hover:border-purple-300 transition-colors"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-800 text-lg">{med.name}</h4>
                  <div className="grid md:grid-cols-3 gap-2 mt-2 text-sm">
                    <div>
                      <span className="text-gray-600">Dosage:</span>{" "}
                      <span className="font-medium text-gray-800">{med.dosage}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Frequency:</span>{" "}
                      <span className="font-medium text-gray-800">{med.frequency}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Duration:</span>{" "}
                      <span className="font-medium text-gray-800">{med.duration || "As needed"}</span>
                    </div>
                  </div>
                  {med.instructions && (
                    <div className="mt-2 text-sm">
                      <span className="text-gray-600">Instructions:</span>{" "}
                      <span className="text-gray-800">{med.instructions}</span>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => removeMedication(med.id)}
                  className="ml-3 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Medication Form */}
      {showForm && (
        <div className="border-2 border-purple-300 rounded-lg p-4 bg-purple-50">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold text-gray-800">Add New Medication</h4>
            <button
              onClick={() => setShowForm(false)}
              className="p-1 hover:bg-purple-100 rounded"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Medication Name *
              </label>
              <input
                type="text"
                value={currentMed.name}
                onChange={(e) => setCurrentMed({ ...currentMed, name: e.target.value })}
                placeholder="e.g., Cannabis Oil"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Dosage *
                </label>
                <input
                  type="text"
                  value={currentMed.dosage}
                  onChange={(e) => setCurrentMed({ ...currentMed, dosage: e.target.value })}
                  placeholder="e.g., 10mg"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Frequency *
                </label>
                <input
                  type="text"
                  value={currentMed.frequency}
                  onChange={(e) => setCurrentMed({ ...currentMed, frequency: e.target.value })}
                  placeholder="e.g., Twice daily"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Duration
              </label>
              <input
                type="text"
                value={currentMed.duration}
                onChange={(e) => setCurrentMed({ ...currentMed, duration: e.target.value })}
                placeholder="e.g., 30 days"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Special Instructions
              </label>
              <textarea
                value={currentMed.instructions}
                onChange={(e) => setCurrentMed({ ...currentMed, instructions: e.target.value })}
                placeholder="e.g., Take with food"
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            <button
              onClick={addMedication}
              className="w-full bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors font-medium"
            >
              Add to Prescription
            </button>
          </div>
        </div>
      )}

      {/* Save Prescription Button */}
      {medications.length > 0 && (
        <div className="pt-4 border-t">
          <button
            onClick={savePrescription}
            className="w-full bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-semibold flex items-center justify-center gap-2"
          >
            <Save className="w-5 h-5" />
            Save Prescription
          </button>
        </div>
      )}

      {medications.length === 0 && !showForm && (
        <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <Pill className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600 mb-3">No medications added yet</p>
          <button
            onClick={() => setShowForm(true)}
            className="text-purple-600 hover:text-purple-700 font-semibold"
          >
            Add First Medication
          </button>
        </div>
      )}
    </div>
  );
}
