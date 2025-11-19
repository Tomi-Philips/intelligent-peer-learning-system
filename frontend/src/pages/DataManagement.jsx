import React, { useState, useEffect } from 'react';
import {
  Upload,
  UserPlus,
  Download,
  Trash2,
  Eye,
  FileText,
  Users,
  X
} from 'lucide-react';
import apiService from '../services/api';
import toast from 'react-hot-toast';

const DataManagement = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [formData, setFormData] = useState({
    Name: '',
    Age: '',
    Gender: '',
    Study_Hours_per_Week: '',
    Preferred_Learning_Style: '',
    Online_Courses_Completed: '',
    Participation_in_Discussions: '',
    Assignment_Completion_Rate: '',
    Exam_Score: '',
    Attendance_Rate: '',
    Use_of_Educational_Tech: '',
    Self_Reported_Stress_Level: '',
    Time_Spent_on_Social_Media: '',
    Sleep_Hours_per_Night: ''
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await apiService.getStudents();
      setStudents(response.students || []);
    } catch (error) {
      console.error('Failed to fetch students:', error);
      toast.error('Failed to load student data');
    } finally {
      setLoading(false);
    }
  };

  const downloadTemplate = async () => {
    try {
      const blob = await apiService.downloadCSVTemplate();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'student_data_template.csv';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('Template downloaded successfully!');
    } catch (error) {
      console.error('Failed to download template:', error);
      toast.error('Failed to download template');
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await apiService.submitStudent(formData);
      toast.success('Student added successfully!');
      setShowAddForm(false);
      setFormData({
        Name: '',
        Age: '',
        Gender: '',
        Study_Hours_per_Week: '',
        Preferred_Learning_Style: '',
        Online_Courses_Completed: '',
        Participation_in_Discussions: '',
        Assignment_Completion_Rate: '',
        Exam_Score: '',
        Attendance_Rate: '',
        Use_of_Educational_Tech: '',
        Self_Reported_Stress_Level: '',
        Time_Spent_on_Social_Media: '',
        Sleep_Hours_per_Night: ''
      });
      fetchStudents(); // Refresh the list
    } catch (error) {
      console.error('Failed to add student:', error);
      toast.error('Failed to add student');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileUpload = async (file) => {
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      toast.error('Please upload a CSV file');
      return;
    }

    try {
      setLoading(true);
      const response = await apiService.uploadCSV(file);
      toast.success(`Successfully uploaded ${response.processed_count} students`);
      fetchStudents();
    } catch (error) {
      console.error('Upload failed:', error);
      toast.error('Failed to upload CSV file');
    } finally {
      setLoading(false);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const downloadSampleCSV = () => {
    const sampleData = [
      'Name,Age,Gender,Study_Hours_per_Week,Preferred_Learning_Style,Online_Courses_Completed,Participation_in_Discussions,Assignment_Completion_Rate,Exam_Score,Attendance_Rate,Use_of_Educational_Tech,Self_Reported_Stress_Level,Time_Spent_on_Social_Media,Sleep_Hours_per_Night',
      'John Doe,20,Male,25,Visual,5,Yes,85,78,90,Yes,Medium,15,7',
      'Jane Smith,19,Female,30,Auditory,8,Yes,92,85,95,Yes,Low,10,8',
      'Mike Johnson,21,Male,20,Kinesthetic,3,No,75,70,80,No,High,25,6'
    ].join('\n');

    const blob = new Blob([sampleData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_student_data.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Data Management</h1>
          <p className="text-gray-600 mt-1">Upload and manage student data for clustering</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={downloadSampleCSV}
            className="btn-secondary flex items-center space-x-2"
          >
            <Download className="h-4 w-4" />
            <span>Sample CSV</span>
          </button>
          <button
            onClick={() => setShowAddForm(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <UserPlus className="h-4 w-4" />
            <span>Add Student</span>
          </button>
        </div>
      </div>

      {/* Add Student Form Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Add New Student</h2>
              <button
                onClick={() => setShowAddForm(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="input-label">Name *</label>
                  <input
                    type="text"
                    name="Name"
                    value={formData.Name}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="input-label">Age *</label>
                  <input
                    type="number"
                    name="Age"
                    value={formData.Age}
                    onChange={handleInputChange}
                    className="input-field"
                    min="16"
                    max="100"
                    required
                  />
                </div>
                <div>
                  <label className="input-label">Gender *</label>
                  <select
                    name="Gender"
                    value={formData.Gender}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="input-label">Study Hours per Week *</label>
                  <input
                    type="number"
                    name="Study_Hours_per_Week"
                    value={formData.Study_Hours_per_Week}
                    onChange={handleInputChange}
                    className="input-field"
                    min="0"
                    max="168"
                    required
                  />
                </div>
                <div>
                  <label className="input-label">Preferred Learning Style *</label>
                  <select
                    name="Preferred_Learning_Style"
                    value={formData.Preferred_Learning_Style}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  >
                    <option value="">Select Learning Style</option>
                    <option value="Visual">Visual</option>
                    <option value="Auditory">Auditory</option>
                    <option value="Kinesthetic">Kinesthetic</option>
                    <option value="Reading/Writing">Reading/Writing</option>
                  </select>
                </div>
                <div>
                  <label className="input-label">Online Courses Completed</label>
                  <input
                    type="number"
                    name="Online_Courses_Completed"
                    value={formData.Online_Courses_Completed}
                    onChange={handleInputChange}
                    className="input-field"
                    min="0"
                  />
                </div>
                <div>
                  <label className="input-label">Participation in Discussions</label>
                  <select
                    name="Participation_in_Discussions"
                    value={formData.Participation_in_Discussions}
                    onChange={handleInputChange}
                    className="input-field"
                  >
                    <option value="">Select</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>
                <div>
                  <label className="input-label">Assignment Completion Rate (%)</label>
                  <input
                    type="number"
                    name="Assignment_Completion_Rate"
                    value={formData.Assignment_Completion_Rate}
                    onChange={handleInputChange}
                    className="input-field"
                    min="0"
                    max="100"
                  />
                </div>
                <div>
                  <label className="input-label">Exam Score</label>
                  <input
                    type="number"
                    name="Exam_Score"
                    value={formData.Exam_Score}
                    onChange={handleInputChange}
                    className="input-field"
                    min="0"
                    max="100"
                  />
                </div>
                <div>
                  <label className="input-label">Attendance Rate (%)</label>
                  <input
                    type="number"
                    name="Attendance_Rate"
                    value={formData.Attendance_Rate}
                    onChange={handleInputChange}
                    className="input-field"
                    min="0"
                    max="100"
                  />
                </div>
                <div>
                  <label className="input-label">Use of Educational Tech</label>
                  <select
                    name="Use_of_Educational_Tech"
                    value={formData.Use_of_Educational_Tech}
                    onChange={handleInputChange}
                    className="input-field"
                  >
                    <option value="">Select</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>
                <div>
                  <label className="input-label">Self Reported Stress Level</label>
                  <select
                    name="Self_Reported_Stress_Level"
                    value={formData.Self_Reported_Stress_Level}
                    onChange={handleInputChange}
                    className="input-field"
                  >
                    <option value="">Select</option>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
                <div>
                  <label className="input-label">Time Spent on Social Media (hours/day)</label>
                  <input
                    type="number"
                    name="Time_Spent_on_Social_Media"
                    value={formData.Time_Spent_on_Social_Media}
                    onChange={handleInputChange}
                    className="input-field"
                    min="0"
                    max="24"
                  />
                </div>
                <div>
                  <label className="input-label">Sleep Hours per Night</label>
                  <input
                    type="number"
                    name="Sleep_Hours_per_Night"
                    value={formData.Sleep_Hours_per_Night}
                    onChange={handleInputChange}
                    className="input-field"
                    min="0"
                    max="24"
                    step="0.5"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-6">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? 'Adding...' : 'Add Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upload Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CSV Upload */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Upload CSV File</h2>
            <button
              onClick={downloadTemplate}
              className="btn-secondary inline-flex items-center space-x-2 text-sm"
            >
              <Download className="h-4 w-4" />
              <span>Download Template</span>
            </button>
          </div>
          <div
            className={`
              border-2 border-dashed rounded-lg p-8 text-center transition-colors duration-200
              ${dragActive 
                ? 'border-primary-500 bg-primary-50' 
                : 'border-gray-300 hover:border-gray-400'
              }
            `}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-medium text-gray-900 mb-2">
              Drop your CSV file here
            </p>
            <p className="text-sm text-gray-600 mb-4">
              or click to browse files
            </p>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => handleFileUpload(e.target.files[0])}
              className="hidden"
              id="csv-upload"
            />
            <label
              htmlFor="csv-upload"
              className="btn-primary cursor-pointer inline-flex items-center space-x-2"
            >
              <FileText className="h-4 w-4" />
              <span>Choose File</span>
            </label>
          </div>

          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Need help?</strong> Download the template above to see the required format and sample data.
            </p>
          </div>
        </div>

        {/* Statistics */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Data Overview</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <Users className="h-5 w-5 text-blue-600" />
                <span className="font-medium text-gray-900">Total Students</span>
              </div>
              <span className="text-2xl font-bold text-blue-600">{students.length}</span>
            </div>
            
            <div className="text-sm text-gray-600">
              <p className="mb-2"><strong>Required Fields:</strong></p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>Name, Age, Gender</li>
                <li>Study Hours per Week, Learning Style</li>
                <li>Academic Performance Metrics</li>
                <li>Engagement and Lifestyle Data</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Students Table */}
      <div className="card">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Student Records</h2>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Users className="h-4 w-4" />
            <span>{students.length} students</span>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        ) : students.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Age
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Learning Style
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Performance
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {students.slice(0, 10).map((student, index) => (
                  <tr key={student.id || index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {student.name || 'Unknown'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {student.age || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {student.preferred_learning_style || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {student.performance_score ? 
                        `${student.performance_score.toFixed(1)}%` : 
                        'N/A'
                      }
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button className="text-primary-600 hover:text-primary-900 mr-3">
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        className="text-red-600 hover:text-red-900"
                        onClick={async () => {
                          if (!student.id) return toast.error('Cannot delete: missing ID');
                          if (!confirm(`Delete ${student.name || 'this student'}?`)) return;
                          try {
                            await apiService.deleteStudent(student.id);
                            toast.success('Student deleted');
                            fetchStudents();
                          } catch (e) {
                            console.error(e);
                            toast.error('Failed to delete student');
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {students.length > 10 && (
              <div className="px-6 py-3 bg-gray-50 text-sm text-gray-600">
                Showing 10 of {students.length} students
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No student data available</p>
            <p className="text-sm text-gray-500 mt-1">
              Upload a CSV file or add students manually to get started
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DataManagement;
