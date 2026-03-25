import React, { useState, useRef } from 'react';
import { Loader, Upload, X, Image as ImageIcon, AlertCircle } from 'lucide-react';

const ProfilePictureUploadSection = ({ avatarUrl, onUpload, onDelete, isLoading = false }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(avatarUrl || null);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!validTypes.includes(selectedFile.type)) {
      setError('Only JPEG, PNG, WebP, and GIF images are allowed');
      return;
    }

    // Validate file size (5MB)
    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('File size exceeds 5MB limit');
      return;
    }

    setFile(selectedFile);
    setError('');

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target.result);
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select an image');
      return;
    }

    const formData = new FormData();
    formData.append('profilePicture', file);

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
    try {
      await onDelete();
      setPreview(null);
      setFile(null);
    } catch (err) {
      setError(err.message || 'Delete failed');
    }
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-6">
      <div className="mb-4 flex items-center gap-2">
        <ImageIcon size={20} className="text-accent-400" />
        <h3 className="text-lg font-semibold text-white">Profile Picture</h3>
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-lg bg-rose-500/10 p-3 text-sm text-rose-300">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      <div className="space-y-4">
        {/* Current Avatar Preview */}
        {preview && (
          <div className="flex items-center gap-4">
            <img
              src={preview}
              alt="Preview"
              className="h-24 w-24 rounded-full object-cover shadow-lg"
            />
            <div className="flex-1">
              <p className="text-sm text-slate-300">
                {file ? 'New image selected' : 'Current profile picture'}
              </p>
              {file && (
                <p className="text-xs text-slate-400 mt-1">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              )}
            </div>
          </div>
        )}

        {/* Upload Area */}
        <div
          onClick={() => fileInputRef.current?.click()}
          className="cursor-pointer rounded-lg border-2 border-dashed border-slate-700 bg-slate-900/50 p-6 text-center transition hover:border-accent-500/50 hover:bg-slate-900"
        >
          <Upload
            size={32}
            className="mb-2 inline-block text-slate-400"
          />
          <p className="text-sm text-slate-300">
            Click to upload or drag and drop
          </p>
          <p className="text-xs text-slate-500">
            JPEG, PNG, WebP, or GIF (max 5MB)
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          {file && (
            <button
              onClick={handleUpload}
              disabled={isLoading}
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
                  Upload Picture
                </>
              )}
            </button>
          )}
          {preview && !file && (
            <button
              onClick={handleDelete}
              disabled={isLoading}
              className="flex items-center justify-center gap-2 rounded-lg bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-50"
            >
              <X size={16} />
              Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePictureUploadSection;
