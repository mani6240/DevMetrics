import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, '../../uploads');

// Ensure uploads directory exists
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const useS3 = process.env.USE_S3 === 'true';
let s3Client;

if (useS3) {
  s3Client = new S3Client({
    region: process.env.AWS_REGION || 'us-east-1',
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
  });
}

const S3_BUCKET = process.env.S3_BUCKET || 'devmetrics-resumes';
const LOCAL_URL_PATH = process.env.BACKEND_URL || 'http://localhost:3000';

/**
 * Upload file to S3 or local storage
 */
export const uploadFile = async (file, userId) => {
  const fileName = `${Date.now()}-${file.originalname}`;
  const s3Key = `resumes/${userId}/${fileName}`;

  if (useS3) {
    try {
      const command = new PutObjectCommand({
        Bucket: S3_BUCKET,
        Key: s3Key,
        Body: file.buffer,
        ContentType: file.mimetype,
        Metadata: {
          uploadedAt: new Date().toISOString(),
          userId: userId,
        },
      });

      await s3Client.send(command);

      return {
        success: true,
        storage: 's3',
        fileKey: s3Key,
        fileName: fileName,
        url: `https://${S3_BUCKET}.s3.amazonaws.com/${s3Key}`,
      };
    } catch (error) {
      console.error('S3 upload error:', error);
      throw new Error(`Failed to upload to S3: ${error.message}`);
    }
  } else {
    // Local storage fallback
    try {
      const userDir = path.join(uploadsDir, userId);
      if (!fs.existsSync(userDir)) {
        fs.mkdirSync(userDir, { recursive: true });
      }

      const filePath = path.join(userDir, fileName);
      fs.writeFileSync(filePath, file.buffer);

      return {
        success: true,
        storage: 'local',
        fileKey: path.join(userId, fileName),
        fileName: fileName,
        url: `${LOCAL_URL_PATH}/uploads/${userId}/${fileName}`,
      };
    } catch (error) {
      console.error('Local upload error:', error);
      throw new Error(`Failed to upload locally: ${error.message}`);
    }
  }
};

/**
 * Get file contents from S3 or local storage
 */
export const getFileBuffer = async (fileKey) => {
  if (useS3) {
    try {
      const command = new GetObjectCommand({
        Bucket: S3_BUCKET,
        Key: fileKey,
      });

      const response = await s3Client.send(command);
      const chunks = [];

      for await (const chunk of response.Body) {
        chunks.push(chunk);
      }

      return Buffer.concat(chunks);
    } catch (error) {
      console.error('S3 get error:', error);
      throw new Error(`Failed to retrieve file from S3: ${error.message}`);
    }
  } else {
    // Local storage
    try {
      const filePath = path.join(uploadsDir, fileKey);
      return fs.readFileSync(filePath);
    } catch (error) {
      console.error('Local get error:', error);
      throw new Error(`Failed to retrieve local file: ${error.message}`);
    }
  }
};

/**
 * Delete file from S3 or local storage
 */
export const deleteFile = async (fileKey) => {
  if (useS3) {
    try {
      const command = new DeleteObjectCommand({
        Bucket: S3_BUCKET,
        Key: fileKey,
      });

      await s3Client.send(command);
      return { success: true };
    } catch (error) {
      console.error('S3 delete error:', error);
      throw new Error(`Failed to delete from S3: ${error.message}`);
    }
  } else {
    // Local storage
    try {
      const filePath = path.join(uploadsDir, fileKey);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      return { success: true };
    } catch (error) {
      console.error('Local delete error:', error);
      throw new Error(`Failed to delete local file: ${error.message}`);
    }
  }
};

export default { uploadFile, getFileBuffer, deleteFile };
