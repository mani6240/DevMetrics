import { useState } from 'react';
import { X, Upload, Image as ImageIcon, AlertCircle } from 'lucide-react';

const ProfilePictureModal = ({ isOpen, onClose, onUpload, isLoading, currentAvatarUrl }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(currentAvatarUrl || null);
  const [error, setError] = useState('');

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!validTypes.includes(selectedFile.type)) {
      setError('Only JPEG, PNG, WebP, and GIF images are allowed');
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('File size exceeds 5MB limit');
      return;
    }

    setFile(selectedFile);
    setError('');

    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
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
      setPreview(null);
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
            <ImageIcon size={20} className="text-accent-400" />
            <h2 className="text-xl font-bold text-white">Update Profile Picture</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-slate-700 transition"
          >
            <X size={20} className="text-slate-400" />
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-rose-500/10 p-3 text-sm text-rose-300">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        {/* Preview */}
        {preview && (
          <div className="mb-6 flex justify-center">
            <img
              src={preview}
              alt="Preview"
              className="h-32 w-32 rounded-full object-cover shadow-lg ring-2 ring-accent-500/30"
            />
          </div>
        )}

        {/* Upload Area */}
        <label className="mb-6 block cursor-pointer rounded-lg border-2 border-dashed border-slate-700 bg-slate-800/50 p-6 text-center transition hover:border-accent-500/50 hover:bg-slate-800">
          <Upload size={32} className="mx-auto mb-2 text-slate-400" />
          <p className="text-sm text-slate-300">Click to upload or drag and drop</p>
          <p className="text-xs text-slate-500">JPEG, PNG, WebP, or GIF (max 5MB)</p>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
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
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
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

export default ProfilePictureModal;
