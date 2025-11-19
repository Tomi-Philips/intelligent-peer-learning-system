// API service for communicating with the backend
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Health check
  async healthCheck() {
    return this.request('/');
  }

  // Student data endpoints
  async submitStudent(studentData) {
    return this.request('/api/submit', {
      method: 'POST',
      body: JSON.stringify(studentData),
    });
  }

  async uploadCSV(file) {
    const formData = new FormData();
    formData.append('file', file);
    
    return this.request('/api/upload-csv', {
      method: 'POST',
      headers: {}, // Remove Content-Type to let browser set it for FormData
      body: formData,
    });
  }

  async getStudents() {
    return this.request('/api/students');
  }

  async deleteStudent(studentId) {
    return this.request(`/api/students/${studentId}`, {
      method: 'DELETE',
    });
  }

  // Clustering endpoints
  async createClusters(params) {
    return this.request('/api/cluster', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  async getGroups() {
    return this.request('/api/groups');
  }

  async getSpecificGroups(resultId) {
    return this.request(`/api/groups/${resultId}`);
  }

  async getDendrogram(resultId) {
    const url = `${this.baseURL}/api/dendrogram/${resultId}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error('Failed to fetch dendrogram');
    }
    
    return response.blob();
  }

  // Analytics endpoints
  async getAnalytics() {
    return this.request('/api/analytics');
  }

  // Template endpoints
  async downloadCSVTemplate() {
    const url = `${this.baseURL}/api/template/csv`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Failed to download template');
    }

    return response.blob();
  }
}

export const apiService = new ApiService();
export default apiService;
