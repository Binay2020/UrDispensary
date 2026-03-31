import { useState } from "react";
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar,
  FileText,
  Shield,
  CreditCard,
  IdCard,
  Pill,
  AlertTriangle,
  Download,
  X,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { UploadedDocument } from "./DocumentUpload";

interface PatientData {
  // Personal Info
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  
  // Address
  streetAddress: string;
  suburb: string;
  state: string;
  postcode: string;
  
  // Medical History
  medicalHistory?: {
    conditions: string[];
    surgeries: string[];
    medications: string[];
    allergies: string[];
    familyHistory: string;
    smokingStatus: string;
    alcoholUse: string;
    bloodType: string;
    emergencyContactName: string;
    emergencyContactPhone: string;
    emergencyContactRelation: string;
    lastUpdated: string;
  };
  
  // Documents
  documents?: {
    medicalHistoryDocs: UploadedDocument[];
    medicareCard: UploadedDocument | null;
    driversLicense: UploadedDocument | null;
    photoId: UploadedDocument | null;
  };
  
  // Health Objectives
  primaryReason?: string;
  additionalDetails?: string;
}

interface PatientProfileViewProps {
  patient: PatientData;
  onClose: () => void;
}

export function PatientProfileView({ patient, onClose }: PatientProfileViewProps) {
  const [activeSection, setActiveSection] = useState<string | null>("personal");
  const [viewingDocument, setViewingDocument] = useState<UploadedDocument | null>(null);

  const toggleSection = (section: string) => {
    setActiveSection(activeSection === section ? null : section);
  };

  const downloadDocument = (doc: UploadedDocument) => {
    const link = document.createElement("a");
    link.href = doc.dataUrl;
    link.download = doc.name;
    link.click();
  };

  const SectionHeader = ({ 
    id, 
    title, 
    icon: Icon, 
    color 
  }: { 
    id: string; 
    title: string; 
    icon: any; 
    color: string;
  }) => (
    <button
      onClick={() => toggleSection(id)}
      className={`w-full flex items-center justify-between p-4 rounded-lg border-2 ${
        activeSection === id ? `${color} border-current` : "bg-gray-50 border-gray-200 hover:bg-gray-100"
      } transition-colors`}
    >
      <div className="flex items-center gap-3">
        <Icon className="w-5 h-5" />
        <span className="font-semibold">{title}</span>
      </div>
      {activeSection === id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
    </button>
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 overflow-y-auto p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl my-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-blue-600 text-white p-6 rounded-t-2xl">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">
                {patient.firstName} {patient.lastName}
              </h2>
              <div className="space-y-1 text-green-100">
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  {patient.email}
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  {patient.phone}
                </p>
                <p className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  DOB: {patient.dateOfBirth}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 max-h-[calc(100vh-16rem)] overflow-y-auto">
          {/* Personal Information */}
          <div>
            <SectionHeader
              id="personal"
              title="Personal Information"
              icon={User}
              color="bg-blue-50 text-blue-700"
            />
            {activeSection === "personal" && (
              <div className="mt-3 p-4 bg-gray-50 rounded-lg space-y-3">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Full Name</p>
                    <p className="font-medium">{patient.firstName} {patient.lastName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Date of Birth</p>
                    <p className="font-medium">{patient.dateOfBirth}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="font-medium">{patient.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Phone</p>
                    <p className="font-medium">{patient.phone}</p>
                  </div>
                </div>
                <div className="pt-3 border-t">
                  <p className="text-sm text-gray-500 mb-1 flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Address
                  </p>
                  <p className="font-medium">
                    {patient.streetAddress}, {patient.suburb}, {patient.state} {patient.postcode}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Medical History */}
          {patient.medicalHistory && (
            <div>
              <SectionHeader
                id="medical"
                title="Medical History"
                icon={FileText}
                color="bg-purple-50 text-purple-700"
              />
              {activeSection === "medical" && (
                <div className="mt-3 p-4 bg-gray-50 rounded-lg space-y-4">
                  {/* Blood Type & Lifestyle */}
                  <div className="grid md:grid-cols-3 gap-4">
                    {patient.medicalHistory.bloodType && (
                      <div>
                        <p className="text-sm text-gray-500">Blood Type</p>
                        <p className="font-medium text-red-600">{patient.medicalHistory.bloodType}</p>
                      </div>
                    )}
                    {patient.medicalHistory.smokingStatus && (
                      <div>
                        <p className="text-sm text-gray-500">Smoking Status</p>
                        <p className="font-medium capitalize">{patient.medicalHistory.smokingStatus.replace("_", " ")}</p>
                      </div>
                    )}
                    {patient.medicalHistory.alcoholUse && (
                      <div>
                        <p className="text-sm text-gray-500">Alcohol Use</p>
                        <p className="font-medium capitalize">{patient.medicalHistory.alcoholUse}</p>
                      </div>
                    )}
                  </div>

                  {/* Medical Conditions */}
                  {patient.medicalHistory.conditions.length > 0 && (
                    <div>
                      <p className="text-sm text-gray-500 mb-2 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-orange-600" />
                        Medical Conditions
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {patient.medicalHistory.conditions.map((condition, idx) => (
                          <span key={idx} className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm">
                            {condition}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Allergies */}
                  {patient.medicalHistory.allergies.length > 0 && (
                    <div>
                      <p className="text-sm text-gray-500 mb-2 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-red-600" />
                        Allergies (Important!)
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {patient.medicalHistory.allergies.map((allergy, idx) => (
                          <span key={idx} className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-semibold">
                            {allergy}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Current Medications */}
                  {patient.medicalHistory.medications.length > 0 && (
                    <div>
                      <p className="text-sm text-gray-500 mb-2 flex items-center gap-2">
                        <Pill className="w-4 h-4 text-purple-600" />
                        Current Medications
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {patient.medicalHistory.medications.map((med, idx) => (
                          <span key={idx} className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm">
                            {med}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Past Surgeries */}
                  {patient.medicalHistory.surgeries.length > 0 && (
                    <div>
                      <p className="text-sm text-gray-500 mb-2">Past Surgeries</p>
                      <div className="flex flex-wrap gap-2">
                        {patient.medicalHistory.surgeries.map((surgery, idx) => (
                          <span key={idx} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                            {surgery}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Family History */}
                  {patient.medicalHistory.familyHistory && (
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Family Medical History</p>
                      <p className="text-gray-700">{patient.medicalHistory.familyHistory}</p>
                    </div>
                  )}

                  {/* Emergency Contact */}
                  {patient.medicalHistory.emergencyContactName && (
                    <div className="pt-3 border-t">
                      <p className="text-sm text-gray-500 mb-2 font-semibold">Emergency Contact</p>
                      <div className="grid md:grid-cols-3 gap-3">
                        <div>
                          <p className="text-xs text-gray-500">Name</p>
                          <p className="font-medium">{patient.medicalHistory.emergencyContactName}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Phone</p>
                          <p className="font-medium">{patient.medicalHistory.emergencyContactPhone}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Relationship</p>
                          <p className="font-medium">{patient.medicalHistory.emergencyContactRelation}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  <p className="text-xs text-gray-500 pt-2 border-t">
                    Last updated: {new Date(patient.medicalHistory.lastUpdated).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Health Objectives */}
          {(patient.primaryReason || patient.additionalDetails) && (
            <div>
              <SectionHeader
                id="objectives"
                title="Current Health Objectives"
                icon={FileText}
                color="bg-green-50 text-green-700"
              />
              {activeSection === "objectives" && (
                <div className="mt-3 p-4 bg-gray-50 rounded-lg space-y-3">
                  {patient.primaryReason && (
                    <div>
                      <p className="text-sm text-gray-500">Primary Reason for Consultation</p>
                      <p className="font-medium">{patient.primaryReason}</p>
                    </div>
                  )}
                  {patient.additionalDetails && (
                    <div>
                      <p className="text-sm text-gray-500">Additional Details</p>
                      <p className="text-gray-700">{patient.additionalDetails}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ID Documents */}
          {patient.documents && (
            <div>
              <SectionHeader
                id="documents"
                title="Identification Documents"
                icon={Shield}
                color="bg-indigo-50 text-indigo-700"
              />
              {activeSection === "documents" && (
                <div className="mt-3 p-4 bg-gray-50 rounded-lg space-y-4">
                  {patient.documents.medicareCard && (
                    <DocumentItem
                      doc={patient.documents.medicareCard}
                      label="Medicare Card"
                      icon={CreditCard}
                      color="text-green-600"
                      onView={() => setViewingDocument(patient.documents!.medicareCard)}
                      onDownload={() => downloadDocument(patient.documents!.medicareCard!)}
                    />
                  )}
                  {patient.documents.driversLicense && (
                    <DocumentItem
                      doc={patient.documents.driversLicense}
                      label="Driver's License"
                      icon={IdCard}
                      color="text-blue-600"
                      onView={() => setViewingDocument(patient.documents!.driversLicense)}
                      onDownload={() => downloadDocument(patient.documents!.driversLicense!)}
                    />
                  )}
                  {patient.documents.photoId && (
                    <DocumentItem
                      doc={patient.documents.photoId}
                      label="Photo ID / Passport"
                      icon={Shield}
                      color="text-purple-600"
                      onView={() => setViewingDocument(patient.documents!.photoId)}
                      onDownload={() => downloadDocument(patient.documents!.photoId!)}
                    />
                  )}
                </div>
              )}
            </div>
          )}

          {/* Medical Documents */}
          {patient.documents && patient.documents.medicalHistoryDocs.length > 0 && (
            <div>
              <SectionHeader
                id="medical-docs"
                title={`Medical Documents (${patient.documents.medicalHistoryDocs.length})`}
                icon={FileText}
                color="bg-teal-50 text-teal-700"
              />
              {activeSection === "medical-docs" && (
                <div className="mt-3 p-4 bg-gray-50 rounded-lg space-y-3">
                  {patient.documents.medicalHistoryDocs.map((doc) => (
                    <DocumentItem
                      key={doc.id}
                      doc={doc}
                      label={doc.name}
                      icon={FileText}
                      color="text-teal-600"
                      onView={() => setViewingDocument(doc)}
                      onDownload={() => downloadDocument(doc)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t p-4 bg-gray-50 rounded-b-2xl">
          <button
            onClick={onClose}
            className="w-full bg-gray-600 hover:bg-gray-700 text-white py-3 rounded-lg font-semibold transition-colors"
          >
            Close Patient Profile
          </button>
        </div>
      </div>

      {/* Document Viewer Modal */}
      {viewingDocument && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-xl max-w-4xl max-h-[90vh] overflow-auto">
            <div className="sticky top-0 bg-white border-b p-4 flex items-center justify-between">
              <h3 className="font-semibold text-gray-800">{viewingDocument.name}</h3>
              <button
                onClick={() => setViewingDocument(null)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              {viewingDocument.type.startsWith("image/") ? (
                <img
                  src={viewingDocument.dataUrl}
                  alt={viewingDocument.name}
                  className="max-w-full h-auto"
                />
              ) : viewingDocument.type === "application/pdf" ? (
                <iframe
                  src={viewingDocument.dataUrl}
                  className="w-full h-[70vh]"
                  title={viewingDocument.name}
                />
              ) : (
                <div className="text-center py-12">
                  <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">Preview not available for this file type</p>
                  <button
                    onClick={() => downloadDocument(viewingDocument)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium"
                  >
                    Download to View
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DocumentItem({
  doc,
  label,
  icon: Icon,
  color,
  onView,
  onDownload,
}: {
  doc: UploadedDocument;
  label: string;
  icon: any;
  color: string;
  onView: () => void;
  onDownload: () => void;
}) {
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <div className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className="font-medium text-gray-800">{label}</p>
          <p className="text-sm text-gray-500">
            {formatFileSize(doc.size)} • {new Date(doc.uploadedAt).toLocaleDateString()}
          </p>
        </div>
      </div>
      <div className="flex gap-2">
        <button
          onClick={onView}
          className="px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg font-medium transition-colors"
        >
          View
        </button>
        <button
          onClick={onDownload}
          className="p-1.5 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          title="Download"
        >
          <Download className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
