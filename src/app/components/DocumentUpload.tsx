import { useState, useRef } from "react";
import { Upload, X, FileText, CheckCircle, AlertCircle, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";

export interface UploadedDocument {
  id: string;
  name: string;
  type: string;
  size: number;
  dataUrl: string;
  uploadedAt: string;
  category: "medical_history" | "medicare" | "drivers_license" | "photo_id" | "other";
}

interface DocumentUploadProps {
  category: UploadedDocument["category"];
  label: string;
  description?: string;
  maxSizeMB?: number;
  acceptedTypes?: string;
  existingDocument?: UploadedDocument;
  onUpload: (document: UploadedDocument) => void;
  onRemove?: () => void;
  required?: boolean;
}

export function DocumentUpload({
  category,
  label,
  description,
  maxSizeMB = 5,
  acceptedTypes = "image/*,.pdf,.doc,.docx",
  existingDocument,
  onUpload,
  onRemove,
  required = false,
}: DocumentUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploading(true);

    // Validate file size
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      setError(`File size must be less than ${maxSizeMB}MB`);
      setUploading(false);
      toast.error(`File too large. Maximum size is ${maxSizeMB}MB`);
      return;
    }

    try {
      // Read file as data URL
      const dataUrl = await readFileAsDataURL(file);

      const document: UploadedDocument = {
        id: `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: file.name,
        type: file.type,
        size: file.size,
        dataUrl: dataUrl,
        uploadedAt: new Date().toISOString(),
        category: category,
      };

      onUpload(document);
      toast.success(`${label} uploaded successfully`);
    } catch (err) {
      setError("Failed to upload file");
      toast.error("Failed to upload file");
      console.error("Upload error:", err);
    } finally {
      setUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const readFileAsDataURL = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleRemove = () => {
    if (onRemove) {
      onRemove();
      toast.success(`${label} removed`);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith("image/")) {
      return <ImageIcon className="w-5 h-5" />;
    }
    return <FileText className="w-5 h-5" />;
  };

  return (
    <div className="space-y-2">
      <label className="block font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      
      {description && (
        <p className="text-sm text-gray-600">{description}</p>
      )}

      {existingDocument ? (
        <div className="border-2 border-green-200 bg-green-50 rounded-lg p-4">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3 flex-1">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                {getFileIcon(existingDocument.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                  <p className="font-medium text-gray-800 truncate">{existingDocument.name}</p>
                </div>
                <p className="text-sm text-gray-600">
                  {formatFileSize(existingDocument.size)} • Uploaded {new Date(existingDocument.uploadedAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            {onRemove && (
              <button
                onClick={handleRemove}
                className="ml-2 p-1 hover:bg-red-100 rounded transition-colors"
                title="Remove document"
              >
                <X className="w-5 h-5 text-red-600" />
              </button>
            )}
          </div>
          
          {/* Preview for images */}
          {existingDocument.type.startsWith("image/") && (
            <div className="mt-3 pt-3 border-t border-green-200">
              <img
                src={existingDocument.dataUrl}
                alt={existingDocument.name}
                className="max-w-full h-auto max-h-48 rounded-lg"
              />
            </div>
          )}

          {/* Replace button */}
          <div className="mt-3 pt-3 border-t border-green-200">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              Replace Document
            </button>
          </div>
        </div>
      ) : (
        <div className="relative">
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileSelect}
            accept={acceptedTypes}
            className="hidden"
            disabled={uploading}
          />
          
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="w-full border-2 border-dashed border-gray-300 hover:border-blue-400 rounded-lg p-6 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="flex flex-col items-center gap-2">
              {uploading ? (
                <>
                  <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-sm text-gray-600">Uploading...</p>
                </>
              ) : (
                <>
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <Upload className="w-6 h-6 text-blue-600" />
                  </div>
                  <p className="font-medium text-gray-700">Click to upload {label.toLowerCase()}</p>
                  <p className="text-sm text-gray-500">
                    Max size: {maxSizeMB}MB • Formats: PDF, JPG, PNG, DOC
                  </p>
                </>
              )}
            </div>
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}
    </div>
  );
}
