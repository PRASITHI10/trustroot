import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Camera, Upload, X, CheckCircle2, Loader2, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { toast } from 'sonner';

export default function GuardianUpload() {
  const { state, actions } = useApp();
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [notes, setNotes] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const onDrop = useCallback((acceptedFiles) => {
    const filesWithPreview = acceptedFiles.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      id: Math.random().toString(36).substr(2, 9),
    }));
    setSelectedFiles(prev => [...prev, ...filesWithPreview]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp']
    },
    maxSize: 5242880, // 5MB
  });

  const removeFile = (id) => {
    setSelectedFiles(prev => {
      const updated = prev.filter(f => f.id !== id);
      // Revoke preview URL to prevent memory leaks
      const removed = prev.find(f => f.id === id);
      if (removed) URL.revokeObjectURL(removed.preview);
      return updated;
    });
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      toast.error('Please select at least one photo');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) return prev;
          return prev + 10;
        });
      }, 200);

      // Upload each file
      for (let i = 0; i < selectedFiles.length; i++) {
        await actions.uploadEvidence(selectedFiles[i].file, notes);
      }

      clearInterval(progressInterval);
      setUploadProgress(100);

      // Success
      setTimeout(() => {
        toast.success(`${selectedFiles.length} photo(s) uploaded successfully!`);
        setSelectedFiles([]);
        setNotes('');
        setUploadProgress(0);
      }, 500);

    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Upload failed. Please try again.');
    } finally {
      setTimeout(() => setUploading(false), 600);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Upload Evidence</h1>
        <p className="text-gray-600">
          Document your forest's progress. Photos are geo-tagged and stored on IPFS with blockchain proof.
        </p>
      </div>

      {/* Upload Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl p-4 shadow-md">
          <div className="text-2xl font-bold text-gray-900">12</div>
          <div className="text-sm text-gray-600">This Month</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-md">
          <div className="text-2xl font-bold text-gray-900">87</div>
          <div className="text-sm text-gray-600">Total Photos</div>
        </div>
        <div className="bg-emerald-50 rounded-xl p-4 shadow-md">
          <div className="text-2xl font-bold text-emerald-600">✓</div>
          <div className="text-sm text-emerald-700">All Verified</div>
        </div>
      </div>

      {/* Dropzone */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div
          {...getRootProps()}
          className={`relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all ${isDragActive
              ? 'border-emerald-500 bg-emerald-50'
              : 'border-gray-300 bg-white hover:border-emerald-400 hover:bg-emerald-50/50'
            }`}
        >
          <input {...getInputProps()} />

          <motion.div
            animate={isDragActive ? { scale: 1.1 } : { scale: 1 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              {isDragActive ? (
                <Upload className="w-8 h-8 text-emerald-600" />
              ) : (
                <Camera className="w-8 h-8 text-emerald-600" />
              )}
            </div>
          </motion.div>

          {isDragActive ? (
            <p className="text-lg font-medium text-emerald-600">Drop your photos here</p>
          ) : (
            <>
              <p className="text-lg font-medium text-gray-900 mb-2">
                Drag & drop photos here
              </p>
              <p className="text-sm text-gray-500 mb-4">
                or click to browse from your device
              </p>
              <button className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2 px-6 rounded-xl transition-colors">
                Select Files
              </button>
              <p className="text-xs text-gray-400 mt-4">
                Supports: JPG, PNG, WEBP • Max 5MB per file
              </p>
            </>
          )}
        </div>
      </motion.div>

      {/* Selected Files Preview */}
      <AnimatePresence>
        {selectedFiles.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-8"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Selected Photos ({selectedFiles.length})
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {selectedFiles.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="relative group"
                >
                  <img
                    src={item.preview}
                    alt="Preview"
                    className="w-full h-32 object-cover rounded-xl shadow-md"
                  />
                  <button
                    onClick={() => removeFile(item.id)}
                    className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <div className="absolute bottom-2 left-2 right-2 bg-black/50 backdrop-blur-sm text-white text-xs p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                    {(item.file.size / 1024 / 1024).toFixed(2)} MB
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Notes */}
      {selectedFiles.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Add Notes (Optional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Describe what you observed in your forest today..."
            rows={4}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
          />
          <p className="text-xs text-gray-500 mt-2">
            These notes will be stored on blockchain alongside your photos
          </p>
        </motion.div>
      )}

      {/* Upload Button */}
      {selectedFiles.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <button
            onClick={handleUpload}
            disabled={uploading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white font-semibold py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-3 shadow-lg hover:shadow-xl"
          >
            {uploading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Uploading... {uploadProgress}%
              </>
            ) : (
              <>
                <Upload className="w-5 h-5" />
                Upload {selectedFiles.length} Photo{selectedFiles.length > 1 ? 's' : ''}
              </>
            )}
          </button>

          {/* Progress Bar */}
          {uploading && (
            <div className="mt-4 h-2 bg-gray-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${uploadProgress}%` }}
                className="h-full bg-gradient-to-r from-emerald-500 to-emerald-600"
              />
            </div>
          )}
        </motion.div>
      )}

      {/* Recent Uploads */}
      <div className="mt-12">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Uploads</h3>
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <div className="space-y-4">
            {[
              { date: 'Today, 10:30 AM', count: 2, status: 'Verified', hash: 'Qm7x8Y...' },
              { date: 'Yesterday', count: 4, status: 'Verified', hash: 'Qm3a1B...' },
              { date: 'Feb 5, 2026', count: 2, status: 'Verified', hash: 'Qm9c4D...' },
            ].map((upload, index) => (
              <div key={index} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-xl transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                    <Camera className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">{upload.count} photos</div>
                    <div className="text-sm text-gray-500">{upload.date}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="flex items-center gap-1 text-emerald-600">
                      <CheckCircle2 className="w-4 h-4" />
                      <span className="text-sm font-medium">{upload.status}</span>
                    </div>
                    <div className="text-xs text-gray-400 font-mono">{upload.hash}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Info Card */}
      <div className="mt-8 bg-blue-50 border border-blue-100 rounded-2xl p-6">
        <div className="flex gap-4">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <MapPin className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-1">Auto-Geotagging Enabled</h4>
            <p className="text-sm text-gray-600">
              All uploaded photos are automatically tagged with GPS coordinates and timestamp.
              This ensures authenticity and helps satellite verification.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
