# Resume Upload & ATS Evaluation

## Overview

DevMetrics now includes a powerful resume upload feature with automatic **ATS (Applicant Tracking System)** evaluation. Developers can upload their resumes (PDF or Word), which are parsed and evaluated using an intelligent ATS scoring system.

## Features

### 1. **Resume Upload**
- Upload resumes in PDF or DOCX format
- File size limit: 5MB
- Automatic parsing and text extraction
- Secure cloud storage (S3) or local storage

### 2. **ATS Scoring**
Resume evaluation across multiple dimensions:

| Score | Measures |
|-------|----------|
| **Overall Score** | Combined ATS compatibility (0-100) |
| **Skills Match** | Technical skills detected (0-100) |
| **Soft Skills** | Communication, leadership, team skills |
| **Keywords** | Match against job descriptions |
| **Experience Level** | Entry, Mid, or Senior level detection |

### 3. **Job Description Matching**
- Evaluate resume against specific job postings
- See keyword alignment
- Get improvement recommendations
- Track matched vs. missing keywords

## Technical Architecture

### Backend

#### Services
- **`resumeParser.service.js`** - PDF/DOCX text extraction
- **`atsEvaluation.service.js`** - ATS scoring engine with 500+ tech skills database
- **`storage.js`** - AWS S3 and local file management

#### Database Schema
```javascript
resume: {
  fileKey: String,              // S3 key or local path
  fileName: String,
  url: String,
  storage: 's3' | 'local',
  uploadedAt: Date,
  atsScore: {
    overall: Number,            // 0-100
    skills: Number,
    softSkills: Number,
    keywordMatch: Number,
    experience: 'entry'|'mid'|'senior',
    lastEvaluatedAt: Date
  },
  parsedData: {
    wordCount: Number,
    characterCount: Number,
    softSkills: String[],
    hardSkills: String[]
  }
}
```

#### Endpoints

**Upload Resume**
```
POST /api/users/resume
Content-Type: multipart/form-data

Request:
  - resume: File (PDF or DOCX)

Response: {
  resume: {...},
  atsEvaluation: {
    overallScore: 78,
    skillsScore: {...},
    softSkillsScore: {...},
    experienceLevel: {...},
    recommendations: [...]
  }
}
```

**Get Resume**
```
GET /api/users/resume

Response: {
  resume: {
    fileKey: "resumes/user123/1234567890-resume.pdf",
    fileName: "resume.pdf",
    url: "http://...",
    atsScore: {...},
    parsedData: {...}
  }
}
```

**Evaluate Job Description**
```
POST /api/users/resume/evaluate-job-description
Content-Type: application/json

Request: {
  jobDescription: "Senior React Developer with 5+ years..."
}

Response: {
  atsEvaluation: {
    keywordMatch: {
      score: 85,
      matchedKeywords: ["react", "typescript", "node.js", ...],
      keywords: [...]
    },
    recommendations: [...]
  }
}
```

**Delete Resume**
```
DELETE /api/users/resume

Response: {}
```

### Frontend

#### Components

**ResumeUploadSection.jsx**
- Drag-and-drop upload UI
- File validation
- ATS score display with visual indicators
- Re-upload capability

**ResumeATSEvaluator.jsx**
- Job description input widget
- Match analysis
- Keyword highlighting
- Improvement recommendations

#### Hook

**useResume.js**
```javascript
const {
  uploadResume,                    // Upload resume file
  getResume,                       // Fetch current resume
  deleteResume,                    // Delete resume
  evaluateWithJobDescription,      // Evaluate against job
  loading,                         // Loading state
  error                            // Error message
} = useResume();
```

## Configuration

### Environment Variables

**`.env` (Backend)**
```env
# Resume Upload Configuration
USE_S3=false                       # Set to true for AWS S3
BACKEND_URL=http://localhost:5000

# AWS S3 (only if USE_S3=true)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
S3_BUCKET=devmetrics-resumes
```

### Setup

#### 1. **Install Dependencies**
```bash
cd backend
npm install
```

#### 2. **Local Storage Setup**
Default configuration uses local storage:
```bash
mkdir -p backend/uploads
```

#### 3. **AWS S3 Setup (Optional)**
1. Create S3 bucket: `devmetrics-resumes`
2. Set up IAM credentials with S3 access
3. Update `.env`:
   ```env
   USE_S3=true
   AWS_REGION=us-east-1
   AWS_ACCESS_KEY_ID=xxx
   AWS_SECRET_ACCESS_KEY=xxx
   S3_BUCKET=devmetrics-resumes
   ```

#### 4. **Start Development Server**
```bash
npm run dev
```

## ATS Evaluation Engine

### Scoring Breakdown

#### 1. Skills Score (40% weight)
- Detects 100+ programming languages
- Finds 50+ frontend technologies
- Identifies 40+ backend frameworks
- Recognizes 20+ databases
- Scores cloud platforms and DevOps tools

#### 2. Soft Skills Score (20% weight)
- Communication, leadership, teamwork
- Project management, agile, scrum
- Problem-solving, documentation skills

#### 3. Keyword Match (30% weight)
- Custom job description parsing
- Fuzzy matching algorithm
- Technical term extraction
- Role-specific keyword detection

#### 4. Format/Structure (10% weight)
- Document length validation (200-1500 words optimal)
- Section detection (experience, education, skills)
- Formatting bonus points

### Experience Level Detection
- **Entry**: < 2 years, "fresher", "junior", "intern"
- **Mid**: 3-7 years, "senior" (without lead/architect)
- **Senior**: 7+ years, "lead", "architect", "principal"

## Usage Examples

### React Component Integration
```jsx
import { useResume } from "../hooks/useResume";
import ResumeUploadSection from "../components/profile/ResumeUploadSection";

function ProfilePage() {
  const { uploadResume, deleteResume, getResume } = useResume();
  const [resume, setResume] = useState(null);

  const handleUpload = async (formData) => {
    const result = await uploadResume(formData);
    setResume(result.resume);
  };

  return (
    <ResumeUploadSection
      resume={resume}
      onUpload={handleUpload}
      onDelete={deleteResume}
    />
  );
}
```

### API Usage (cURL)
```bash
# Upload resume
curl -X POST \
  http://localhost:5000/api/users/resume \
  -H "Cookie: token=xxx" \
  -F "resume=@resume.pdf"

# Evaluate against job description
curl -X POST \
  http://localhost:5000/api/users/resume/evaluate-job-description \
  -H "Cookie: token=xxx" \
  -H "Content-Type: application/json" \
  -d '{
    "jobDescription": "We are hiring a Senior React Developer with 5+ years..."
  }'

# Get resume
curl http://localhost:5000/api/users/resume \
  -H "Cookie: token=xxx"

# Delete resume
curl -X DELETE \
  http://localhost:5000/api/users/resume \
  -H "Cookie: token=xxx"
```

## Best Practices

### For Developers
1. **Include relevant keywords** - List technologies you've used
2. **Quantify achievements** - Use metrics and numbers
3. **Use standard sections** - Experience, Education, Skills
4. **Keep it concise** - Aim for 250-1000 words
5. **Add relevant skills** - Include all tech stack items

### For ATS Optimization
- Use standard formatting (avoid special fonts/images)
- Include full technology names (not abbreviations)
- Mention specific tools and frameworks
- List certifications explicitly
- Use industry-standard job titles

## Storage Formats

### Local Storage
- Location: `backend/uploads/[userId]/[filename]`
- Access: `http://localhost:5000/uploads/[userId]/[filename]`
- Persistence: File system (not replicated)

### AWS S3
- Path: `resumes/[userId]/[filename]`
- URL: `https://[bucket].s3.amazonaws.com/resumes/[userId]/[filename]`
- Persistence: Durable cloud storage with backup

## Security Considerations

1. **File Validation**
   - MIME type checking (PDF, DOCX only)
   - 5MB file size limit
   - Content scanning on upload

2. **Access Control**
   - Authentication required
   - Users can only access their own resumes
   - Private bucket configuration for S3

3. **Data Privacy**
   - Resumes encrypted in transit (HTTPS/S3 SSL)
   - Extracted text not permanently stored (unless needed)
   - Delete support for GDPR compliance

## Troubleshooting

### Upload Fails
- Check file format (PDF/DOCX only)
- Verify file size < 5MB
- Check authentication token
- Verify `uploads` directory permissions

### ATS Score Low
1. Add more technical skills
2. Include soft skills
3. Expand resume content
4. Use standard formatting
5. Add specific technologies

### Storage Issues
- **Local**: Ensure `backend/uploads` directory exists
- **S3**: Verify IAM credentials and bucket policy
- Check disk space for local storage

## Future Enhancements

- [ ] Resume templates
- [ ] Cover letter support
- [ ] Bulk resume evaluation
- [ ] Historical score tracking
- [ ] Industry-specific scoring
- [ ] Interview question suggestions
- [ ] Salary expectation analysis
- [ ] Competitor resume comparison

## Support

For issues or feature requests, contact the DevMetrics team or create an issue in the repository.
