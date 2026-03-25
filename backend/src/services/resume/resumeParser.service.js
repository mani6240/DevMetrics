import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';

/**
 * Extract text from PDF
 */
const extractTextFromPDF = async (buffer) => {
  try {
    const data = await pdfParse(buffer);
    return data.text;
  } catch (error) {
    throw new Error(`Failed to parse PDF: ${error.message}`);
  }
};

/**
 * Extract text from Word document (.docx)
 */
const extractTextFromDocx = async (buffer) => {
  try {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  } catch (error) {
    throw new Error(`Failed to parse DOCX: ${error.message}`);
  }
};

/**
 * Parse resume based on file type
 */
export const parseResume = async (file) => {
  const mimeType = file.mimetype.toLowerCase();
  let extractedText = '';

  if (mimeType === 'application/pdf') {
    extractedText = await extractTextFromPDF(file.buffer);
  } else if (
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    mimeType === 'application/msword'
  ) {
    extractedText = await extractTextFromDocx(file.buffer);
  } else {
    throw new Error('Unsupported file format. Please upload PDF or DOCX files only.');
  }

  // Clean and normalize text
  const cleanedText = extractedText
    .replace(/\s+/g, ' ')
    .trim();

  return {
    rawText: cleanedText,
    wordCount: cleanedText.split(/\s+/).length,
    characterCount: cleanedText.length,
  };
};

export default { parseResume, extractTextFromPDF, extractTextFromDocx };
