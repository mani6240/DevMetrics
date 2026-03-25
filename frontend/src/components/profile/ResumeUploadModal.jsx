import { useState, useRef } from 'react';
import { X, Upload, FileText, AlertCircle, Loader } from 'lucide-react';

const ResumeUploadModal = ({ isOpen, onClose, onUpload, isLoading, hasResume }) => {
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const validTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword'
    ];

    if (!validTypes.includes(selectedFile.type)) {
      setError('Only PDF and Word documents are allowed');
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('File size exceeds 5MB limit');
      return;
    }

    setFile(selectedFile);
    setError('');
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file');
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);

    try {
      await onUpload(formData);
      setFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Upload failed');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText size={20} className="text-accent-400" />
            <h2 className="text-xl font-bold text-white">Upload Resume</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-slate-700 transition"
          >
            <X size={20} className="text-slate-400" />
          </button>
        </div>

        {/* Info */}
        <div className="mb-4 rounded-lg bg-slate-800/50 p-3 text-xs text-slate-300">
          {hasResume ? (
            <p>✓ You have a resume. Upload a new one to replace it.</p>
          ) : (
            <p>Boost your recruiter readiness with an ATS-optimized resume</p>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-rose-500/10 p-3 text-sm text-rose-300">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        {/* File Info */}
        {file && (
          <div className="mb-4 rounded-lg border border-slate-700 bg-slate-800/50 p-3">
            <p className="text-sm font-medium text-slate-300">{file.name}</p>
            <p className="text-xs text-slate-400 mt-1">
              {(file.size / 1024 / 1024).toFixed(2)} MB
            </p>
          </div>
        )}

        {/* Upload Area */}
        <label className="mb-6 block cursor-pointer rounded-lg border-2 border-dashed border-slate-700 bg-slate-800/50 p-6 text-center transition hover:border-accent-500/50 hover:bg-slate-800">
          <Upload size={32} className="mx-auto mb-2 text-slate-400" />
          <p className="text-sm text-slate-300">Click to upload or drag and drop</p>
          <p className="text-xs text-slate-500">PDF or Word document (max 5MB)</p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={handleFileSelect}
            className="hidden"
          />
        </label>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-700"
          >
            Cancel
          </button>
          <button
            onClick={handleUpload}
            disabled={!file || isLoading}
            className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-accent-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-accent-600 disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader size={16} className="animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload size={16} />
                Upload
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResumeUploadModal;
