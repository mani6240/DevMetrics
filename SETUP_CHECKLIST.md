# Quick Setup Checklist for Resume Upload & ATS Feature

## ✅ Files Created/Modified

### Backend

#### New Files Created:
- ✅ `backend/src/config/storage.js` - Storage abstraction layer
- ✅ `backend/src/services/resume/resumeParser.service.js` - PDF/Word parsing
- ✅ `backend/src/services/resume/atsEvaluation.service.js` - ATS evaluation engine
- ✅ `backend/src/middleware/upload.middleware.js` - File upload middleware

#### Modified Files:
- ✅ `backend/package.json` - Added 4 new dependencies
- ✅ `backend/src/models/User.js` - Added resume schema
- ✅ `backend/src/controllers/user.controller.js` - Added 4 new endpoints
- ✅ `backend/src/routes/users.routes.js` - Added resume routes
- ✅ `backend/src/app.js` - Added static file serving
- ✅ `backend/.env` - Added S3 configuration variables

### Frontend

#### New Files Created:
- ✅ `frontend/src/components/profile/ResumeUploadSection.jsx` - Upload UI
- ✅ `frontend/src/components/profile/ResumeATSEvaluator.jsx` - Job matcher
- ✅ `frontend/src/hooks/useResume.js` - Custom hook

#### Modified Files:
- ✅ `frontend/src/pages/ProfilePage.jsx` - Integrated resume components

### Documentation
- ✅ `RESUME_ATS_GUIDE.md` - Complete technical guide
- ✅ `IMPLEMENTATION_SUMMARY.md` - What was implemented
- ✅ `SETUP_CHECKLIST.md` - This file

---

## 🔧 Step-by-Step Setup

### Step 1: Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

**Dependencies Added:**
- `@aws-sdk/client-s3` (AWS S3 support)
- `multer` (File uploads)
- `pdf-parse` (PDF text extraction)
- `mammoth` (Word document parsing)

### Step 2: Create Upload Directory (Local Storage)

```bash
# Create directory for file uploads
mkdir -p backend/uploads
chmod 755 backend/uploads
```

### Step 3: Verify Environment Configuration

**Check `backend/.env`** - Should have these lines:

```env
# Resume Upload Configuration
USE_S3=false                    # Keep as false for local storage
BACKEND_URL=http://localhost:5000

# AWS S3 Configuration (not needed for local)
# AWS_REGION=us-east-1
# AWS_ACCESS_KEY_ID=your-access-key
# AWS_SECRET_ACCESS_KEY=your-secret-key
# S3_BUCKET=devmetrics-resumes
```

### Step 4: Start Development Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Step 5: Test the Feature

1. Open browser: `http://localhost:5173` (or your frontend URL)
2. Navigate to **Profile** page (must be logged in)
3. Scroll to **Resume** section
4. Upload a PDF or Word resume
5. View ATS scores
6. Try **Job Description Evaluator** with a sample job posting

---

## 🧪 Testing Checklist

### Resume Upload Test
- [ ] Can upload PDF file
- [ ] Can upload Word (.docx) file
- [ ] Rejects files > 5MB
- [ ] Rejects non-PDF/DOCX files
- [ ] Shows ATS scores after upload
- [ ] Can re-upload new resume
- [ ] Can delete resume

### ATS Evaluation Test
- [ ] Overall score appears (0-100)
- [ ] Skills score calculated correctly
- [ ] Soft skills identified
- [ ] Experience level detected
- [ ] Recommendations displayed

### Job Description Matching Test
- [ ] Can paste job description
- [ ] Keywords highlighted correctly
- [ ] Keyword match score updates
- [ ] Matched keywords shown
- [ ] Missing keywords identified

### File Operations Test
- [ ] Resume URL is accessible
- [ ] Can download resume
- [ ] Resume deletion clears data
- [ ] Upload creates new entry

---

## 🔍 Verification Steps

### 1. Check Backend Started
```
Should see: "DevMetrics API is running"
```

### 2. Verify Database Connection
```bash
# Check mongo logs - should show User.resume schema exists
```

### 3. Verify Uploads Directory
```bash
# Should exist and be writable
ls -la backend/uploads
```

### 4. Test API Directly (Optional)
```bash
# Get your JWT token first, then:

# Upload resume
curl -X POST \
  http://localhost:5000/api/users/resume \
  -H "Cookie: token=YOUR_TOKEN" \
  -F "resume=@your_resume.pdf"

# Get resume
curl http://localhost:5000/api/users/resume \
  -H "Cookie: token=YOUR_TOKEN"
```

---

## ⚙️ Configuration Options

### Local Storage (Default)
**No additional setup needed!**
- Files stored in `backend/uploads`
- Accessible via `http://localhost:5000/uploads/[userId]/[filename]`

### AWS S3 (Production)

**Step 1: Create S3 Bucket**
- Bucket name: `devmetrics-resumes` (or custom name)
- Region: `us-east-1` (or your preference)
- Block public access: ON

**Step 2: Create IAM User**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:DeleteObject"
      ],
      "Resource": "arn:aws:s3:::devmetrics-resumes/*"
    }
  ]
}
```

**Step 3: Update `.env`**
```env
USE_S3=true
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=XXXXXXXXXXXXX
AWS_SECRET_ACCESS_KEY=XXXXXXXXXXXXXXXXXXXXXX
S3_BUCKET=devmetrics-resumes
```

**Step 4: Restart Backend**
```bash
npm run dev
```

---

## 📋 File Structure

```
backend/
├── src/
│   ├── config/
│   │   └── storage.js (NEW)
│   ├── services/
│   │   └── resume/ (NEW)
│   │       ├── resumeParser.service.js
│   │       └── atsEvaluation.service.js
│   ├── middleware/
│   │   └── upload.middleware.js (NEW)
│   ├── models/
│   │   └── User.js (UPDATED)
│   ├── controllers/
│   │   └── user.controller.js (UPDATED)
│   ├── routes/
│   │   └── users.routes.js (UPDATED)
│   └── app.js (UPDATED)
├── uploads/ (CREATE THIS)
├── package.json (UPDATED)
└── .env (UPDATED)

frontend/
├── src/
│   ├── components/
│   │   └── profile/
│   │       ├── ResumeUploadSection.jsx (NEW)
│   │       └── ResumeATSEvaluator.jsx (NEW)
│   ├── hooks/
│   │   └── useResume.js (NEW)
│   └── pages/
│       └── ProfilePage.jsx (UPDATED)
```

---

## 🚀 Deployment Considerations

### Development
- Use local storage (default)
- No external services needed
- Files stored on server

### Production
- Use AWS S3 for scalability
- Configure proper IAM permissions
- Enable bucket encryption
- Set up CloudFront for CDN (optional)
- Implement backup strategy

---

## 🐛 Troubleshooting

### "Cannot find module multer"
```bash
cd backend
npm install
npm run dev
```

### Uploads directory permission error
```bash
mkdir -p backend/uploads
chmod 755 backend/uploads
```

### Resume upload returns 404
- Check `/uploads` endpoint is accessible in `app.js`
- Verify `uploads` directory exists
- Check file permissions

### ATS scores showing as 0
- Ensure resume was parsed correctly
- Check resume has enough content (200+ words)
- Verify skills detection is working

### S3 upload fails
- Verify `USE_S3=true` in `.env`
- Check AWS credentials are correct
- Ensure S3 bucket exists
- Verify IAM permissions

---

## 📖 Documentation Files

| File | Purpose |
|------|---------|
| `RESUME_ATS_GUIDE.md` | Complete technical reference |
| `IMPLEMENTATION_SUMMARY.md` | What was built |
| `SETUP_CHECKLIST.md` | This setup guide |

---

## ✨ What's Next?

After setup is complete, you can:

1. Upload your first resume ✓
2. View ATS evaluation scores ✓
3. Test job description matching ✓
4. Explore recommendations ✓
5. Configure AWS S3 (optional) ✓
6. Deploy to production ✓

---

## 📞 Quick Reference

| Action | Command |
|--------|---------|
| Start backend | `cd backend && npm run dev` |
| Start frontend | `cd frontend && npm run dev` |
| Install deps | `npm install` |
| Create uploads | `mkdir -p backend/uploads` |
| Reset data | `rm -rf backend/uploads/*` |

---

**All set! Start the servers and test the resume upload feature.** 🎉
