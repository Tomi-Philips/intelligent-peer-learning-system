import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Download, 
  Eye, 
  BarChart3,
  TrendingUp,
  Award,
  RefreshCw,
  Image as ImageIcon
} from 'lucide-react';
import apiService from '../services/api';
import toast from 'react-hot-toast';

const Results = () => {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [dendrogramUrl, setDendrogramUrl] = useState(null);

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    try {
      setLoading(true);
      const data = await apiService.getGroups();
      setResults(data);
      
      // Fetch dendrogram if available
      if (data && data.id) {
        try {
          const dendrogramBlob = await apiService.getDendrogram(data.id);
          const url = URL.createObjectURL(dendrogramBlob);
          setDendrogramUrl(url);
        } catch (error) {
          console.log('No dendrogram available');
        }
      }
    } catch (error) {
      console.error('Failed to fetch results:', error);
      toast.error('Failed to load clustering results');
    } finally {
      setLoading(false);
    }
  };

  const exportResults = () => {
    if (!results || !results.groups) return;

    const csvContent = [
      ['Group', 'Student Name', 'Index'].join(','),
      ...Object.entries(results.groups).flatMap(([groupId, members]) =>
        members.map(member => [groupId, member.name, member.index].join(','))
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `clustering_results_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const getGroupStats = (members) => {
    if (!members || members.length === 0) return null;
    
    return {
      size: members.length,
      // Add more statistics here when student data is available
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!results || !results.groups) {
    return (
      <div className="text-center py-12">
        <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">No Clustering Results</h2>
        <p className="text-gray-600 mb-6">
          Run the clustering algorithm to see group formation results
        </p>
        <button
          onClick={() => window.location.href = '/clustering'}
          className="btn-primary"
        >
          Go to Clustering
        </button>
      </div>
    );
  }

  const groups = Object.entries(results.groups);
  const totalStudents = groups.reduce((sum, [, members]) => sum + members.length, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Group Results</h1>
          <p className="text-gray-600 mt-1">
            Clustering completed on {results.timestamp ? new Date(results.timestamp).toLocaleString() : 'Unknown time'}
          </p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={fetchResults}
            className="btn-secondary flex items-center space-x-2"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh</span>
          </button>
          <button
            onClick={exportResults}
            className="btn-primary flex items-center space-x-2"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center space-x-3">
            <Users className="h-8 w-8 text-blue-600" />
            <div>
              <p className="text-sm font-medium text-gray-600">Total Students</p>
              <p className="text-2xl font-bold text-gray-900">{totalStudents}</p>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center space-x-3">
            <BarChart3 className="h-8 w-8 text-green-600" />
            <div>
              <p className="text-sm font-medium text-gray-600">Groups Formed</p>
              <p className="text-2xl font-bold text-gray-900">{groups.length}</p>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center space-x-3">
            <TrendingUp className="h-8 w-8 text-purple-600" />
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Group Size</p>
              <p className="text-2xl font-bold text-gray-900">
                {totalStudents > 0 ? (totalStudents / groups.length).toFixed(1) : 0}
              </p>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center space-x-3">
            <Award className="h-8 w-8 text-orange-600" />
            <div>
              <p className="text-sm font-medium text-gray-600">Quality Score</p>
              <p className="text-2xl font-bold text-gray-900">
                {results.metrics?.silhouette_score ? 
                  `${(results.metrics.silhouette_score * 100).toFixed(1)}%` : 
                  'N/A'
                }
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Groups Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Groups List */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Formed Groups</h2>
          {groups.map(([groupId, members]) => {
            const stats = getGroupStats(members);
            return (
              <div 
                key={groupId} 
                className={`
                  card cursor-pointer transition-all duration-200 hover:shadow-lg
                  ${selectedGroup === groupId ? 'ring-2 ring-primary-500 bg-primary-50' : ''}
                `}
                onClick={() => setSelectedGroup(selectedGroup === groupId ? null : groupId)}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{groupId}</h3>
                    <p className="text-sm text-gray-600">{members.length} members</p>
                  </div>
                  <button className="text-primary-600 hover:text-primary-800">
                    <Eye className="h-5 w-5" />
                  </button>
                </div>
                
                <div className="space-y-2">
                  {members.slice(0, 4).map((member, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-primary-600 rounded-full"></div>
                      <span className="text-sm text-gray-700">{member.name}</span>
                    </div>
                  ))}
                  {members.length > 4 && (
                    <p className="text-sm text-gray-500 ml-4">
                      +{members.length - 4} more members
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Group Details / Dendrogram */}
        <div className="space-y-4">
          {selectedGroup ? (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                {selectedGroup} Details
              </h2>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Group Size</p>
                    <p className="font-semibold">{results.groups[selectedGroup].length}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Percentage</p>
                    <p className="font-semibold">
                      {((results.groups[selectedGroup].length / totalStudents) * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Members</h3>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {results.groups[selectedGroup].map((member, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span className="text-sm font-medium">{member.name}</span>
                        <span className="text-xs text-gray-500">Index: {member.index}</span>
                      </div>
                    ))}
                  </div>

                  {results.group_analysis && results.group_analysis[selectedGroup] && (
                    <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-3 bg-gray-50 rounded">
                        <p className="text-xs text-gray-600">Performance (min / mean / max)</p>
                        <p className="font-semibold text-sm">
                          {results.group_analysis[selectedGroup].performance_stats.min?.toFixed(1)}% /
                          {results.group_analysis[selectedGroup].performance_stats.mean?.toFixed(1)}% /
                          {results.group_analysis[selectedGroup].performance_stats.max?.toFixed(1)}%
                        </p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded">
                        <p className="text-xs text-gray-600">Learning Styles</p>
                        <p className="font-semibold text-sm break-words">
                          {Object.entries(results.group_analysis[selectedGroup].learning_style_distribution)
                            .map(([style, count]) => `${style}: ${count}`).join(', ')}
                        </p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded">
                        <p className="text-xs text-gray-600">Diversity</p>
                        <p className="font-semibold text-sm">
                          Perf σ: {results.group_analysis[selectedGroup].diversity_metrics.performance_diversity?.toFixed(2)} |
                          Styles: {results.group_analysis[selectedGroup].diversity_metrics.learning_style_diversity} |
                          Gender: {results.group_analysis[selectedGroup].diversity_metrics.gender_diversity}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : dendrogramUrl ? (
            <div className="card">
              <div className="flex items-center space-x-2 mb-4">
                <ImageIcon className="h-5 w-5 text-gray-600" />
                <h2 className="text-lg font-semibold text-gray-900">Dendrogram</h2>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <img 
                  src={dendrogramUrl} 
                  alt="Clustering Dendrogram" 
                  className="w-full h-auto rounded"
                />
              </div>
            </div>
          ) : (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Group Analysis</h2>
              <div className="text-center py-8">
                <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Select a group to view details</p>
                <p className="text-sm text-gray-500 mt-1">
                  Click on any group card to see member information
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Clustering Metrics */}
      {results.metrics && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Clustering Quality Metrics</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {(results.metrics.silhouette_score * 100).toFixed(1)}%
              </div>
              <p className="text-sm font-medium text-gray-900">Silhouette Score</p>
              <p className="text-xs text-gray-600 mt-1">
                Higher is better (0-100%)
              </p>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {results.metrics.davies_bouldin_score?.toFixed(2) || 'N/A'}
              </div>
              <p className="text-sm font-medium text-gray-900">Davies-Bouldin Index</p>
              <p className="text-xs text-gray-600 mt-1">
                Lower is better
              </p>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {results.metrics.dunn_index?.toFixed(2) || 'N/A'}
              </div>
              <p className="text-sm font-medium text-gray-900">Dunn Index</p>
              <p className="text-xs text-gray-600 mt-1">
                Higher is better
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Results;
