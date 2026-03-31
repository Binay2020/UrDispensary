import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { 
  ArrowLeft, 
  Save, 
  FileText, 
  Shield, 
  CreditCard, 
  IdCard,
  Calendar,
  Pill,
  AlertTriangle,
  Stethoscope,
  CheckCircle,
  X
} from "lucide-react";
import { DocumentUpload, UploadedDocument } from "../components/DocumentUpload";
import { toast } from "sonner";

interface MedicalHistory {
  conditions: string[];
  surgeries: string[];
  medications: string[];
  allergies: string[];
  familyHistory: string;
  smokingStatus: "never" | "former" | "current" | "";
  alcoholUse: "none" | "occasional" | "moderate" | "heavy" | "";
  bloodType: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyContactRelation: string;
  lastUpdated: string;
}

interface DocumentsData {
  medicalHistoryDocs: UploadedDocument[];
  medicareCard: UploadedDocument | null;
  driversLicense: UploadedDocument | null;
  photoId: UploadedDocument | null;
}

export function MedicalHistoryAndDocuments() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"history" | "medicare" | "license" | "photoId" | "medical-docs">("history");
  const [isSaving, setIsSaving] = useState(false);

  // Medical History State
  const [medicalHistory, setMedicalHistory] = useState<MedicalHistory>({
    conditions: [],
    surgeries: [],
    medications: [],
    allergies: [],
    familyHistory: "",
    smokingStatus: "",
    alcoholUse: "",
    bloodType: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    emergencyContactRelation: "",
    lastUpdated: new Date().toISOString(),
  });

  // Documents State
  const [documents, setDocuments] = useState<DocumentsData>({
    medicalHistoryDocs: [],
    medicareCard: null,
    driversLicense: null,
    photoId: null,
  });

  // Input states for adding items
  const [newCondition, setNewCondition] = useState("");
  const [newSurgery, setNewSurgery] = useState("");
  const [newMedication, setNewMedication] = useState("");
  const [newAllergy, setNewAllergy] = useState("");

  // Load saved data on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem("medicalHistory");
    if (savedHistory) {
      setMedicalHistory(JSON.parse(savedHistory));
    }

    const savedDocuments = localStorage.getItem("medicalDocuments");
    if (savedDocuments) {
      setDocuments(JSON.parse(savedDocuments));
    }

    // Listen for custom event to set active tab
    const handleSetTab = (event: CustomEvent) => {
      if (event.detail) {
        setActiveTab(event.detail);
      }
    };

    window.addEventListener('setMedicalTab', handleSetTab as EventListener);

    return () => {
      window.removeEventListener('setMedicalTab', handleSetTab as EventListener);
    };
  }, []);

  const handleAddItem = (type: "conditions" | "surgeries" | "medications" | "allergies", value: string) => {
    if (!value.trim()) return;
    
    setMedicalHistory(prev => ({
      ...prev,
      [type]: [...prev[type], value.trim()],
    }));

    // Clear input
    if (type === "conditions") setNewCondition("");
    if (type === "surgeries") setNewSurgery("");
    if (type === "medications") setNewMedication("");
    if (type === "allergies") setNewAllergy("");
  };

  const handleRemoveItem = (type: "conditions" | "surgeries" | "medications" | "allergies", index: number) => {
    setMedicalHistory(prev => ({
      ...prev,
      [type]: prev[type].filter((_, i) => i !== index),
    }));
  };

  const handleDocumentUpload = (category: keyof DocumentsData, doc: UploadedDocument) => {
    if (category === "medicalHistoryDocs") {
      setDocuments(prev => ({
        ...prev,
        medicalHistoryDocs: [...prev.medicalHistoryDocs, doc],
      }));
    } else {
      setDocuments(prev => ({
        ...prev,
        [category]: doc,
      }));
    }
  };

  const handleDocumentRemove = (category: keyof DocumentsData, docId?: string) => {
    if (category === "medicalHistoryDocs" && docId) {
      setDocuments(prev => ({
        ...prev,
        medicalHistoryDocs: prev.medicalHistoryDocs.filter(d => d.id !== docId),
      }));
    } else {
      setDocuments(prev => ({
        ...prev,
        [category]: null,
      }));
    }
  };

  const handleSave = async () => {
    setIsSaving(true);

    try {
      // Update timestamp
      const updatedHistory = {
        ...medicalHistory,
        lastUpdated: new Date().toISOString(),
      };

      // Save to localStorage
      localStorage.setItem("medicalHistory", JSON.stringify(updatedHistory));
      localStorage.setItem("medicalDocuments", JSON.stringify(documents));

      // Also update user registration with latest data
      const userReg = localStorage.getItem("userRegistration");
      if (userReg) {
        const userData = JSON.parse(userReg);
        userData.medicalHistory = updatedHistory;
        userData.documents = documents;
        localStorage.setItem("userRegistration", JSON.stringify(userData));
      }

      toast.success("Medical information saved successfully!");
      
      // Small delay for UX
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      toast.error("Failed to save medical information");
      console.error("Save error:", error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 py-8">
      <div className="container mx-auto px-4 max-w-5xl">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Dashboard
          </button>
          <h1 className="text-3xl font-bold text-gray-800">Medical History & Documents</h1>
          <p className="text-gray-600 mt-2">
            Keep your medical information and ID documents up to date for faster consultations
          </p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-t-xl shadow-sm border-b overflow-x-auto">
          <div className="flex gap-1 min-w-max">
            <button
              onClick={() => setActiveTab("history")}
              className={`py-4 px-6 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "history"
                  ? "text-green-600 border-b-2 border-green-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <Stethoscope className="w-5 h-5" />
                Medical History
              </div>
            </button>
            <button
              onClick={() => setActiveTab("medicare")}
              className={`py-4 px-6 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "medicare"
                  ? "text-green-600 border-b-2 border-green-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <CreditCard className="w-5 h-5" />
                Medicare Card
                {documents.medicareCard && <CheckCircle className="w-4 h-4 text-green-600" />}
              </div>
            </button>
            <button
              onClick={() => setActiveTab("license")}
              className={`py-4 px-6 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "license"
                  ? "text-green-600 border-b-2 border-green-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <IdCard className="w-5 h-5" />
                Driver's License
                {documents.driversLicense && <CheckCircle className="w-4 h-4 text-green-600" />}
              </div>
            </button>
            <button
              onClick={() => setActiveTab("photoId")}
              className={`py-4 px-6 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "photoId"
                  ? "text-green-600 border-b-2 border-green-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <Shield className="w-5 h-5" />
                Photo ID / Passport
                {documents.photoId && <CheckCircle className="w-4 h-4 text-green-600" />}
              </div>
            </button>
            <button
              onClick={() => setActiveTab("medical-docs")}
              className={`py-4 px-6 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "medical-docs"
                  ? "text-green-600 border-b-2 border-green-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <FileText className="w-5 h-5" />
                Medical Documents
                {documents.medicalHistoryDocs.length > 0 && (
                  <span className="bg-green-600 text-white text-xs px-2 py-0.5 rounded-full">
                    {documents.medicalHistoryDocs.length}
                  </span>
                )}
              </div>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-b-xl shadow-lg p-8">
          {activeTab === "history" && (
            <div className="space-y-8">
              {/* Medical Conditions */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-orange-600" />
                  Medical Conditions
                </h3>
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newCondition}
                      onChange={(e) => setNewCondition(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleAddItem("conditions", newCondition)}
                      placeholder="Add a medical condition (e.g., Diabetes, Hypertension)"
                      className="flex-1 border border-gray-300 rounded-lg px-4 py-2"
                    />
                    <button
                      onClick={() => handleAddItem("conditions", newCondition)}
                      className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium"
                    >
                      Add
                    </button>
                  </div>
                  {medicalHistory.conditions.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {medicalHistory.conditions.map((condition, index) => (
                        <span
                          key={index}
                          className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm flex items-center gap-2"
                        >
                          {condition}
                          <button
                            onClick={() => handleRemoveItem("conditions", index)}
                            className="hover:bg-orange-200 rounded-full p-0.5"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Surgeries */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-600" />
                  Past Surgeries
                </h3>
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newSurgery}
                      onChange={(e) => setNewSurgery(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleAddItem("surgeries", newSurgery)}
                      placeholder="Add a surgery (e.g., Appendectomy 2020)"
                      className="flex-1 border border-gray-300 rounded-lg px-4 py-2"
                    />
                    <button
                      onClick={() => handleAddItem("surgeries", newSurgery)}
                      className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium"
                    >
                      Add
                    </button>
                  </div>
                  {medicalHistory.surgeries.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {medicalHistory.surgeries.map((surgery, index) => (
                        <span
                          key={index}
                          className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center gap-2"
                        >
                          {surgery}
                          <button
                            onClick={() => handleRemoveItem("surgeries", index)}
                            className="hover:bg-blue-200 rounded-full p-0.5"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Current Medications */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <Pill className="w-5 h-5 text-purple-600" />
                  Current Medications
                </h3>
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newMedication}
                      onChange={(e) => setNewMedication(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleAddItem("medications", newMedication)}
                      placeholder="Add a medication (e.g., Aspirin 100mg daily)"
                      className="flex-1 border border-gray-300 rounded-lg px-4 py-2"
                    />
                    <button
                      onClick={() => handleAddItem("medications", newMedication)}
                      className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium"
                    >
                      Add
                    </button>
                  </div>
                  {medicalHistory.medications.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {medicalHistory.medications.map((medication, index) => (
                        <span
                          key={index}
                          className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm flex items-center gap-2"
                        >
                          {medication}
                          <button
                            onClick={() => handleRemoveItem("medications", index)}
                            className="hover:bg-purple-200 rounded-full p-0.5"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Allergies */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                  Allergies
                </h3>
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newAllergy}
                      onChange={(e) => setNewAllergy(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleAddItem("allergies", newAllergy)}
                      placeholder="Add an allergy (e.g., Penicillin, Peanuts)"
                      className="flex-1 border border-gray-300 rounded-lg px-4 py-2"
                    />
                    <button
                      onClick={() => handleAddItem("allergies", newAllergy)}
                      className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium"
                    >
                      Add
                    </button>
                  </div>
                  {medicalHistory.allergies.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {medicalHistory.allergies.map((allergy, index) => (
                        <span
                          key={index}
                          className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm flex items-center gap-2"
                        >
                          {allergy}
                          <button
                            onClick={() => handleRemoveItem("allergies", index)}
                            className="hover:bg-red-200 rounded-full p-0.5"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Additional Info */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-medium text-gray-700 mb-2">Blood Type</label>
                  <select
                    value={medicalHistory.bloodType}
                    onChange={(e) => setMedicalHistory(prev => ({ ...prev, bloodType: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                  >
                    <option value="">Select blood type</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-gray-700 mb-2">Smoking Status</label>
                  <select
                    value={medicalHistory.smokingStatus}
                    onChange={(e) => setMedicalHistory(prev => ({ ...prev, smokingStatus: e.target.value as any }))}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                  >
                    <option value="">Select status</option>
                    <option value="never">Never smoked</option>
                    <option value="former">Former smoker</option>
                    <option value="current">Current smoker</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-gray-700 mb-2">Alcohol Use</label>
                  <select
                    value={medicalHistory.alcoholUse}
                    onChange={(e) => setMedicalHistory(prev => ({ ...prev, alcoholUse: e.target.value as any }))}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                  >
                    <option value="">Select frequency</option>
                    <option value="none">None</option>
                    <option value="occasional">Occasional</option>
                    <option value="moderate">Moderate</option>
                    <option value="heavy">Heavy</option>
                  </select>
                </div>
              </div>

              {/* Family History */}
              <div>
                <label className="block font-medium text-gray-700 mb-2">Family Medical History</label>
                <textarea
                  value={medicalHistory.familyHistory}
                  onChange={(e) => setMedicalHistory(prev => ({ ...prev, familyHistory: e.target.value }))}
                  placeholder="List any significant family medical history (e.g., parent with heart disease, sibling with diabetes)"
                  rows={4}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2"
                />
              </div>

              {/* Emergency Contact */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Emergency Contact</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-medium text-gray-700 mb-2">Contact Name <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      value={medicalHistory.emergencyContactName}
                      onChange={(e) => setMedicalHistory(prev => ({ ...prev, emergencyContactName: e.target.value }))}
                      placeholder="Full name"
                      className="w-full border border-gray-300 rounded-lg px-4 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-gray-700 mb-2">Contact Phone <span className="text-red-500">*</span></label>
                    <input
                      type="tel"
                      value={medicalHistory.emergencyContactPhone}
                      onChange={(e) => setMedicalHistory(prev => ({ ...prev, emergencyContactPhone: e.target.value }))}
                      placeholder="+61412345678"
                      className="w-full border border-gray-300 rounded-lg px-4 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-gray-700 mb-2">Relationship <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      value={medicalHistory.emergencyContactRelation}
                      onChange={(e) => setMedicalHistory(prev => ({ ...prev, emergencyContactRelation: e.target.value }))}
                      placeholder="e.g., Spouse, Parent"
                      className="w-full border border-gray-300 rounded-lg px-4 py-2"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "medicare" && (
            <div className="space-y-6">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                <div className="flex gap-3">
                  <CreditCard className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-green-900 mb-1">Medicare Card</p>
                    <p className="text-sm text-green-700">
                      Upload a clear photo of your Medicare card (front). This is required for bulk billing and claiming.
                    </p>
                  </div>
                </div>
              </div>

              <DocumentUpload
                category="medicare"
                label="Medicare Card"
                description="Upload a clear photo of your Medicare card (front)"
                existingDocument={documents.medicareCard || undefined}
                onUpload={(doc) => handleDocumentUpload("medicareCard", doc)}
                onRemove={() => handleDocumentRemove("medicareCard")}
                required
              />

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
                <div className="flex gap-3">
                  <Shield className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-blue-900 mb-1">Your documents are secure</p>
                    <p className="text-sm text-blue-700">
                      All uploaded documents are encrypted and stored securely. Only authorized healthcare providers 
                      can access your medical records as part of your consultation.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "license" && (
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <div className="flex gap-3">
                  <IdCard className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-blue-900 mb-1">Driver's License</p>
                    <p className="text-sm text-blue-700">
                      Upload your driver's license for identity verification. Include both sides if applicable.
                    </p>
                  </div>
                </div>
              </div>

              <DocumentUpload
                category="drivers_license"
                label="Driver's License"
                description="Upload your driver's license (both sides if applicable)"
                existingDocument={documents.driversLicense || undefined}
                onUpload={(doc) => handleDocumentUpload("driversLicense", doc)}
                onRemove={() => handleDocumentRemove("driversLicense")}
              />

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
                <div className="flex gap-3">
                  <Shield className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-blue-900 mb-1">Your documents are secure</p>
                    <p className="text-sm text-blue-700">
                      All uploaded documents are encrypted and stored securely. Only authorized healthcare providers 
                      can access your medical records as part of your consultation.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "photoId" && (
            <div className="space-y-6">
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-6">
                <div className="flex gap-3">
                  <Shield className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-purple-900 mb-1">Photo ID / Passport</p>
                    <p className="text-sm text-purple-700">
                      Upload an alternative photo ID such as a passport or proof of age card for additional verification.
                    </p>
                  </div>
                </div>
              </div>

              <DocumentUpload
                category="photo_id"
                label="Photo ID / Passport"
                description="Alternative photo ID (passport, proof of age card, etc.)"
                existingDocument={documents.photoId || undefined}
                onUpload={(doc) => handleDocumentUpload("photoId", doc)}
                onRemove={() => handleDocumentRemove("photoId")}
              />

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
                <div className="flex gap-3">
                  <Shield className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-blue-900 mb-1">Your documents are secure</p>
                    <p className="text-sm text-blue-700">
                      All uploaded documents are encrypted and stored securely. Only authorized healthcare providers 
                      can access your medical records as part of your consultation.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "medical-docs" && (
            <div className="space-y-8">
              <div className="bg-teal-50 border border-teal-200 rounded-lg p-4 mb-6">
                <div className="flex gap-3">
                  <FileText className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-teal-900 mb-1">Medical History Documents</p>
                    <p className="text-sm text-teal-700">
                      Upload relevant medical records, test results, specialist reports, imaging results, or prescriptions 
                      to help your doctor provide better care.
                    </p>
                  </div>
                </div>
              </div>

              {/* Upload new document */}
              <div className="mb-6">
                <DocumentUpload
                  category="medical_history"
                  label="Upload Medical Document"
                  description="Lab results, imaging reports, specialist letters, previous prescriptions, pathology reports"
                  onUpload={(doc) => handleDocumentUpload("medicalHistoryDocs", doc)}
                  maxSizeMB={10}
                />
              </div>

              {/* List of uploaded documents */}
              {documents.medicalHistoryDocs.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-medium text-gray-700">Uploaded Documents ({documents.medicalHistoryDocs.length})</h4>
                  <div className="space-y-2">
                    {documents.medicalHistoryDocs.map((doc) => (
                      <div key={doc.id} className="border border-gray-200 rounded-lg p-4 flex items-center justify-between hover:border-green-300 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                            <FileText className="w-5 h-5 text-green-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">{doc.name}</p>
                            <p className="text-sm text-gray-500">
                              Uploaded {new Date(doc.uploadedAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDocumentRemove("medicalHistoryDocs", doc.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-colors"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {documents.medicalHistoryDocs.length === 0 && (
                <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                  <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 mb-1">No medical documents uploaded yet</p>
                  <p className="text-sm text-gray-500">Upload your first document using the form above</p>
                </div>
              )}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex gap-3">
                  <Shield className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-blue-900 mb-1">Your documents are secure</p>
                    <p className="text-sm text-blue-700">
                      All uploaded documents are encrypted and stored securely. Only authorized healthcare providers 
                      can access your medical records as part of your consultation.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Save Button */}
          <div className="mt-8 pt-6 border-t flex items-center justify-between">
            <div className="text-sm text-gray-500">
              {medicalHistory.lastUpdated && (
                <p>Last updated: {new Date(medicalHistory.lastUpdated).toLocaleString()}</p>
              )}
            </div>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-8 py-3 rounded-lg font-semibold flex items-center gap-2 transition-colors"
            >
              {isSaving ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Save All Changes
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}