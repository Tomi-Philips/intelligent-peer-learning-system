import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Settings, 
  GitBranch, 
  Users, 
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Loader
} from 'lucide-react';
import apiService from '../services/api';
import toast from 'react-hot-toast';

const Clustering = () => {
  const [students, setStudents] = useState([]);
  const [clustering, setClustering] = useState(false);
  const [clusteringResult, setClusteringResult] = useState(null);
  const [parameters, setParameters] = useState({
    n_clusters: 2, // Start with safe default
    linkage: 'ward',
    distance_metric: 'euclidean'
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await apiService.getStudents();
      const studentList = response.students || [];
      setStudents(studentList);

      // Adjust n_clusters if it exceeds student count
      if (parameters.n_clusters > studentList.length && studentList.length > 0) {
        setParameters(prev => ({
          ...prev,
          n_clusters: Math.min(prev.n_clusters, studentList.length)
        }));
      }
    } catch (error) {
      console.error('Failed to fetch students:', error);
      toast.error('Failed to load student data');
    }
  };

  const handleParameterChange = (key, value) => {
    setParameters(prev => {
      const newParams = { ...prev, [key]: value };

      // Ensure n_clusters doesn't exceed student count
      if (key === 'n_clusters' && value > students.length) {
        newParams.n_clusters = students.length;
        toast.warning(`Maximum clusters limited to ${students.length} (number of students)`);
      }

      return newParams;
    });
  };

  const executeClustering = async () => {
    if (students.length < 2) {
      toast.error('At least 2 students are required for clustering');
      return;
    }

    if (parameters.n_clusters > students.length) {
      toast.error(`Cannot create ${parameters.n_clusters} clusters with only ${students.length} students. Maximum clusters: ${students.length}`);
      return;
    }

    try {
      setClustering(true);
      const result = await apiService.createClusters(parameters);
      setClusteringResult(result);
      toast.success('Clustering completed successfully!');
    } catch (error) {
      console.error('Clustering failed:', error);
      toast.error(`Failed to create clusters: ${error.message}`);
    } finally {
      setClustering(false);
    }
  };

  const getOptimalClusters = () => {
    const studentCount = students.length;
    if (studentCount < 4) return 2;
    if (studentCount < 8) return 3;
    if (studentCount < 16) return 4;
    return Math.ceil(studentCount / 4);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Clustering & Group Formation</h1>
          <p className="text-gray-600 mt-1">Configure parameters and execute hierarchical clustering</p>
        </div>
        <button
          onClick={executeClustering}
          disabled={clustering || students.length < 2}
          className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {clustering ? (
            <Loader className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          <span>{clustering ? 'Processing...' : 'Execute Clustering'}</span>
        </button>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center space-x-3">
            <Users className="h-8 w-8 text-blue-600" />
            <div>
              <p className="text-sm font-medium text-gray-600">Available Students</p>
              <p className="text-2xl font-bold text-gray-900">{students.length}</p>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center space-x-3">
            <GitBranch className="h-8 w-8 text-green-600" />
            <div>
              <p className="text-sm font-medium text-gray-600">Target Groups</p>
              <p className="text-2xl font-bold text-gray-900">{parameters.n_clusters}</p>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center space-x-3">
            <TrendingUp className="h-8 w-8 text-purple-600" />
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Group Size</p>
              <p className="text-2xl font-bold text-gray-900">
                {students.length > 0 ? Math.ceil(students.length / parameters.n_clusters) : 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Configuration Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center space-x-2 mb-6">
            <Settings className="h-5 w-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-900">Clustering Parameters</h2>
          </div>
          
          <div className="space-y-6">
            {/* Number of Clusters */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Number of Clusters
              </label>
              <div className="flex items-center space-x-4">
                <input
                  type="range"
                  min="2"
                  max={Math.min(students.length || 2, 10)}
                  value={parameters.n_clusters}
                  onChange={(e) => handleParameterChange('n_clusters', parseInt(e.target.value))}
                  className="flex-1"
                />
                <span className="text-lg font-semibold text-gray-900 w-8">
                  {parameters.n_clusters}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Recommended: {getOptimalClusters()} clusters for {students.length} students
              </p>
            </div>

            {/* Linkage Method */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Linkage Method
              </label>
              <select
                value={parameters.linkage}
                onChange={(e) => handleParameterChange('linkage', e.target.value)}
                className="input-field"
              >
                <option value="ward">Ward (Recommended)</option>
                <option value="complete">Complete</option>
                <option value="average">Average</option>
                <option value="single">Single</option>
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Ward linkage minimizes within-cluster variance
              </p>
            </div>

            {/* Distance Metric */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Distance Metric
              </label>
              <select
                value={parameters.distance_metric}
                onChange={(e) => handleParameterChange('distance_metric', e.target.value)}
                className="input-field"
                disabled={parameters.linkage === 'ward'}
              >
                <option value="euclidean">Euclidean</option>
                <option value="manhattan">Manhattan</option>
                <option value="cosine">Cosine</option>
                <option value="chebyshev">Chebyshev</option>
              </select>
              {parameters.linkage === 'ward' && (
                <p className="text-xs text-gray-500 mt-1">
                  Ward linkage requires Euclidean distance
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Clustering Status */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Clustering Status</h2>
          
          {students.length < 2 ? (
            <div className="flex items-center space-x-3 p-4 bg-red-50 rounded-lg">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <div>
                <p className="font-medium text-red-800">Insufficient Data</p>
                <p className="text-sm text-red-600">At least 2 students required for clustering</p>
              </div>
            </div>
          ) : clustering ? (
            <div className="flex items-center space-x-3 p-4 bg-blue-50 rounded-lg">
              <Loader className="h-5 w-5 text-blue-600 animate-spin" />
              <div>
                <p className="font-medium text-blue-800">Processing</p>
                <p className="text-sm text-blue-600">Executing hierarchical clustering algorithm...</p>
              </div>
            </div>
          ) : clusteringResult ? (
            <div className="space-y-4">
              <div className="flex items-center space-x-3 p-4 bg-green-50 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <div>
                  <p className="font-medium text-green-800">Clustering Complete</p>
                  <p className="text-sm text-green-600">
                    {Object.keys(clusteringResult.groups).length} groups formed successfully
                  </p>
                </div>
              </div>
              
              {clusteringResult.metrics && (
                <div className="space-y-3">
                  <h3 className="font-medium text-gray-900">Quality Metrics</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Silhouette Score</p>
                      <p className="font-semibold">
                        {(clusteringResult.metrics.silhouette_score * 100).toFixed(1)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Davies-Bouldin</p>
                      <p className="font-semibold">
                        {clusteringResult.metrics.davies_bouldin_score?.toFixed(2) || 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
              <GitBranch className="h-5 w-5 text-gray-600" />
              <div>
                <p className="font-medium text-gray-800">Ready to Cluster</p>
                <p className="text-sm text-gray-600">Configure parameters and click execute</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Results Preview */}
      {clusteringResult && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Clustering Results Preview</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(clusteringResult.groups).map(([groupId, members]) => (
              <div key={groupId} className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-2">{groupId}</h3>
                <p className="text-sm text-gray-600 mb-3">{members.length} members</p>
                <div className="space-y-1">
                  {members.slice(0, 3).map((member, index) => (
                    <p key={index} className="text-xs text-gray-700">
                      {member.name}
                    </p>
                  ))}
                  {members.length > 3 && (
                    <p className="text-xs text-gray-500">
                      +{members.length - 3} more...
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Clustering;
