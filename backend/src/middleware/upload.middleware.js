import multer from 'multer';

// Configure multer for resume uploads
const storage = multer.memoryStorage(); // Store in memory for S3/local processing

const resumeFileFilter = (req, file, cb) => {
  const allowedMimes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword'
  ];

  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

  if (!allowedMimes.includes(file.mimetype)) {
    return cb(new Error('Only PDF and Word documents are allowed'));
  }

  if (file.size > MAX_FILE_SIZE) {
    return cb(new Error('File size exceeds 5MB limit'));
  }

  cb(null, true);
};

const profilePictureFileFilter = (req, file, cb) => {
  const allowedMimes = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif'
  ];

  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

  if (!allowedMimes.includes(file.mimetype)) {
    return cb(new Error('Only JPEG, PNG, WebP, and GIF images are allowed'));
  }

  if (file.size > MAX_FILE_SIZE) {
    return cb(new Error('File size exceeds 5MB limit'));
  }

  cb(null, true);
};

export const uploadResume = multer({
  storage,
  fileFilter: resumeFileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

export const uploadProfilePicture = multer({
  storage,
  fileFilter: profilePictureFileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

export default uploadResume;
