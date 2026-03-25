import React, { useState, useRef } from 'react';
import { Loader, Upload, X, FileText, AlertCircle } from 'lucide-react';

const ResumeUploadSection = ({ resume, onUpload, onDelete, isLoading = false }) => {
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    // Validate file type
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/msword'];
    if (!validTypes.includes(selectedFile.type)) {
      setError('Only PDF and Word documents are allowed');
      return;
    }

    // Validate file size (5MB)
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
    } catch (err) {
      setError(err.message || 'Upload failed');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete your resume?')) {
      try {
        await onDelete();
      } catch (err) {
        setError(err.message || 'Delete failed');
      }
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold mb-4">Resume</h2>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {resume?.fileKey ? (
        <div className="space-y-4">
          {/* Current Resume */}
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3 flex-1">
                <FileText className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{resume.fileName}</p>
                  <p className="text-sm text-gray-600 mt-1">
                    Uploaded {new Date(resume.uploadedAt).toLocaleDateString()}
                  </p>
                  <a
                    href={resume.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline mt-2 inline-block"
                  >
                    View Resume
                  </a>
                </div>
              </div>
              <button
                onClick={handleDelete}
                className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors"
                title="Delete resume"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* ATS Score */}
          {resume.atsScore && (
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-3">ATS Evaluation</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <ATSScoreCard
                  label="Overall"
                  score={resume.atsScore.overall}
                  color="blue"
                />
                <ATSScoreCard
                  label="Skills Match"
                  score={resume.atsScore.skills}
                  color="green"
                />
                <ATSScoreCard
                  label="Soft Skills"
                  score={resume.atsScore.softSkills}
                  color="purple"
                />
                <ATSScoreCard
                  label="Keywords"
                  score={resume.atsScore.keywordMatch}
                  color="orange"
                />
              </div>
              <div className="mt-3 pt-3 border-t">
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Experience Level:</span> <span className="capitalize">{resume.atsScore.experience}</span>
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Evaluated {new Date(resume.atsScore.lastEvaluatedAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          )}

          {/* Upload New Resume */}
          <div className="border-t pt-4">
            <p className="text-sm text-gray-600 mb-3">Upload a new resume to replace the current one</p>
            <div className="flex gap-2">
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileSelect}
                accept=".pdf,.docx,.doc"
                hidden
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Choose File
              </button>
              {file && (
                <>
                  <span className="px-3 py-2 bg-gray-50 rounded-lg text-sm text-gray-600 truncate">
                    {file.name}
                  </span>
                  <button
                    onClick={handleUpload}
                    disabled={isLoading}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                  >
                    {isLoading ? (
                      <Loader className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    Upload
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 font-medium mb-2">Upload Your Resume</p>
          <p className="text-sm text-gray-500 mb-4">PDF or Word documents only, max 5MB</p>
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileSelect}
            accept=".pdf,.docx,.doc"
            hidden
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-2"
          >
            {isLoading ? (
              <Loader className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            Select Resume
          </button>
        </div>
      )}
    </div>
  );
};

const ATSScoreCard = ({ label, score, color = 'blue' }) => {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200 text-blue-600',
    green: 'bg-green-50 border-green-200 text-green-600',
    purple: 'bg-purple-50 border-purple-200 text-purple-600',
    orange: 'bg-orange-50 border-orange-200 text-orange-600',
  };

  return (
    <div className={`border rounded-lg p-3 ${colorClasses[color]}`}>
      <div className="text-2xl font-bold">{Math.round(score)}</div>
      <div className="text-xs font-medium mt-1">{label}</div>
      <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
        <div
          className={`h-full rounded-full bg-${color}-600`}
          style={{ width: `${Math.min(score, 100)}%` }}
        />
      </div>
    </div>
  );
};

export default ResumeUploadSection;
