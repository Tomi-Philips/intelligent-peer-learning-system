# 🎓 Intelligent Peer Learning Group Formation System

A sophisticated web-based application that creates optimal peer learning groups using advanced machine learning algorithms. The system analyzes comprehensive student data to form balanced, diverse groups that maximize learning outcomes and collaboration effectiveness.

## ✨ Key Features

### 🧠 Intelligent Clustering
- **Hierarchical Clustering**: Advanced algorithms for optimal group formation
- **Multi-factor Analysis**: Considers academic performance, learning styles, and demographics
- **Quality Validation**: Silhouette score, Davies-Bouldin index, and Dunn index metrics
- **Visual Analytics**: Interactive dendrograms and clustering visualizations

### 📊 Data Management
- **CSV Upload**: Bulk import student data with validation
- **Manual Entry**: Individual student data input with real-time validation
- **Data Export**: Download results and analytics in multiple formats
- **Data Integrity**: Comprehensive validation and error handling

### 🎨 Modern Interface
- **React 19**: Latest React with modern hooks and features
- **Tailwind CSS**: Beautiful, responsive design system
- **Interactive Charts**: Rich visualizations with Recharts
- **Mobile Responsive**: Seamless experience across all devices
- **Real-time Updates**: Live feedback and progress indicators

### 🔧 Robust Backend
- **Flask REST API**: Scalable, well-documented API endpoints
- **Machine Learning**: Scikit-learn powered clustering algorithms
- **Firebase Integration**: Cloud storage with local fallback
- **Error Handling**: Comprehensive validation and error management
- **Performance Optimized**: Efficient data processing and caching

## 🏗️ System Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │   Storage       │
│   (React 19)    │◄──►│   (Flask)       │◄──►│  (Firebase)     │
│                 │    │                 │    │                 │
│ • Dashboard     │    │ • REST API      │    │ • Student Data  │
│ • Data Mgmt     │    │ • ML Pipeline   │    │ • Group Results │
│ • Clustering    │    │ • Validation    │    │ • Analytics     │
│ • Analytics     │    │ • Processing    │    │ • Visualizations│
│ • Results       │    │ • Export        │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Python 3.8+** - Backend runtime
- **Node.js 16+** - Frontend runtime
- **npm** - Package manager (comes with Node.js)
- **Git** - Version control (optional)

## 🚀 Quick Start

### Option 1: One-Click Setup (Recommended)

**Windows:**
```bash
# Double-click or run in Command Prompt
start.bat
```

**Linux/Mac:**
```bash
# Make executable and run
chmod +x start.sh
./start.sh
```

This will automatically:
1. Check system requirements
2. Install all dependencies
3. Start both backend and frontend servers
4. Open the application in your browser

### Option 2: Manual Setup

If you prefer to set up manually or need more control:

**Step 1: Install Dependencies Only**
```bash
# Windows
setup.bat

# Linux/Mac
chmod +x setup.sh
./setup.sh
```

**Step 2: Start Servers Manually**
```bash
# Backend (Terminal 1)
cd backend
python app.py

# Frontend (Terminal 2)
cd frontend
npm run dev
```

## 🛠️ Detailed Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd intelligent-peer-learning
```

### 2. Backend Setup

#### Install Python Dependencies
```bash
cd backend
pip install -r requirements.txt
```

#### Start Backend Server
```bash
python app.py
```
✅ Backend will start on `http://localhost:5000`

### 3. Frontend Setup

#### Install Node.js Dependencies
```bash
cd frontend
npm install --legacy-peer-deps
```

#### Start Frontend Server
```bash
npm run dev
```
✅ Frontend will start on `http://localhost:5173`

### 4. Access the Application

Open your browser and navigate to:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000

## 📖 Usage Guide

### Getting Started

1. **Upload Student Data**
   - Navigate to "Data Management" page
   - Upload a CSV file with student information
   - Or manually add students one by one

2. **Create Groups**
   - Go to "Clustering" page
   - Configure clustering parameters:
     - Number of groups
     - Clustering algorithm
     - Distance metric
   - Click "Create Groups"

3. **View Results**
   - Check "Results" page for group formations
   - Download group assignments as CSV
   - View detailed group statistics

4. **Analyze Performance**
   - Visit "Analytics" page for insights
   - View clustering quality metrics
   - Examine group balance and diversity

### CSV Data Format

Your CSV file should include the following columns:

```csv
Name,Age,Gender,Study_Hours_per_Week,Preferred_Learning_Style,Online_Courses_Completed,Participation_in_Discussions,Assignment_Completion_Rate,Exam_Score,Attendance_Rate,Use_of_Educational_Tech,Self_Reported_Stress_Level,Time_Spent_on_Social_Media,Sleep_Hours_per_Night
John Doe,20,Male,25,Visual,5,Yes,85,78,90,Yes,Medium,15,7
Jane Smith,19,Female,30,Auditory,8,Yes,92,85,95,Yes,Low,10,8
```

**Required Fields:**
- Name, Age, Gender
- Academic metrics (Exam_Score, Assignment_Completion_Rate, Attendance_Rate)
- Learning preferences (Preferred_Learning_Style, Study_Hours_per_Week)
- Additional factors (Stress_Level, Sleep_Hours, etc.)

## 🎯 Application Pages

### 📊 Dashboard
- System overview and quick stats
- Recent clustering results
- Quick action buttons
- System health indicators

### 📁 Data Management
- Upload CSV files with validation
- Manual student data entry
- View and edit existing data
- Data export functionality

### 🔬 Clustering
- Configure clustering parameters
- Select algorithms and metrics
- Real-time clustering execution
- Progress tracking and feedback

### 👥 Results
- View group formations
- Detailed group statistics
- Member lists and profiles
- Export group assignments

### 📈 Analytics
- Clustering quality metrics
- Data distribution insights
- Performance visualizations
- Historical trend analysis

## 📁 Project Structure

```
intelligent-peer-learning/
├── backend/
│   ├── app.py                 # Main Flask application
│   ├── requirements.txt       # Python dependencies
│   ├── services/             # Business logic modules
│   │   ├── data_processor.py # Data preprocessing
│   │   ├── clustering_service.py # ML algorithms
│   │   └── firebase_service.py # Database operations
│   ├── utils/                # Utility functions
│   │   └── validators.py     # Input validation
│   └── static/               # Static files (dendrograms)
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/           # Main application pages
│   │   ├── services/        # API communication
│   │   └── App.jsx          # Main application component
│   ├── package.json         # Node.js dependencies
│   └── tailwind.config.js   # Styling configuration
└── README.md               # This file
```

## 🔧 API Endpoints

### Student Data
- `POST /api/submit` - Submit individual student data
- `POST /api/upload-csv` - Upload student data via CSV
- `GET /api/students` - Retrieve all student records

### Clustering
- `POST /api/cluster` - Execute clustering algorithm
- `GET /api/groups` - Get latest clustering results
- `GET /api/groups/{id}` - Get specific clustering results

### Analytics
- `GET /api/analytics` - System analytics and statistics
- `GET /api/dendrogram/{id}` - Download dendrogram image

## 🧪 Testing

### System Verification
After starting the system, verify everything is working:

1. **Backend Health Check**
   ```bash
   curl http://localhost:5000/
   # Should return: {"status": "healthy", "message": "Intelligent Peer Learning System API"}
   ```

2. **Frontend Access**
   - Open http://localhost:5173 in your browser
   - You should see the dashboard with navigation menu

3. **End-to-End Test**
   - Upload sample CSV data via Data Management page
   - Create groups using the Clustering page
   - View results and analytics

## 🚨 Troubleshooting

### Common Issues

**Backend won't start:**
- Check Python version: `python --version` (need 3.8+)
- Install dependencies: `pip install -r backend/requirements.txt`
- Check port 5000 is available

**Frontend won't start:**
- Check Node.js version: `node --version` (need 16+)
- Install dependencies: `npm install --legacy-peer-deps`
- Clear npm cache: `npm cache clean --force`

**Tailwind CSS not working:**
- Ensure PostCSS is configured correctly
- Check `tailwind.config.js` and `postcss.config.js`
- Restart the development server

**API connection issues:**
- Verify backend is running on port 5000
- Check CORS configuration in Flask app
- Ensure frontend API URL is correct in `src/services/api.js`

### Performance Tips

- Use Chrome DevTools to monitor network requests
- Check browser console for JavaScript errors
- Monitor backend logs for API errors
- Use smaller datasets for testing clustering algorithms

## 🚀 Production Deployment

### Backend Deployment
```bash
# Install production dependencies
pip install gunicorn

# Start with Gunicorn
cd backend
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Frontend Deployment
```bash
# Build for production
cd frontend
npm run build

# Deploy the 'dist' folder to your hosting service
# (Netlify, Vercel, AWS S3, etc.)
```

### Environment Variables
Create `.env` files for production configuration:

**Backend (.env):**
```
FLASK_ENV=production
FIREBASE_CREDENTIALS_PATH=/path/to/credentials.json
```

**Frontend (.env):**
```
VITE_API_URL=https://your-backend-domain.com
```

## 🔒 Security & Best Practices

- ✅ Input validation on all API endpoints
- ✅ CORS configuration for secure cross-origin requests
- ✅ Environment variables for sensitive data
- ✅ Firebase security rules (when using cloud storage)
- ✅ Rate limiting for API endpoints
- ✅ Data sanitization and validation

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

## 📞 Support & Community

- 🐛 **Bug Reports**: Create an issue with detailed reproduction steps
- 💡 **Feature Requests**: Open an issue with your suggestion
- 📖 **Documentation**: Check this README and inline code comments
- 💬 **Questions**: Use GitHub Discussions for general questions

---

## 🎉 Acknowledgments

- **Scikit-learn** for machine learning algorithms
- **React** and **Tailwind CSS** for the modern UI
- **Flask** for the robust backend framework
- **Firebase** for cloud storage capabilities

**Built with ❤️ for creating better learning experiences through intelligent group formation**
