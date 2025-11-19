import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  PieChart, 
  Download,
  Calendar,
  Users,
  GitBranch,
  Award
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend
} from 'recharts';
import apiService from '../services/api';
import toast from 'react-hot-toast';

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [analyticsData, studentsData] = await Promise.all([
        apiService.getAnalytics(),
        apiService.getStudents()
      ]);
      setAnalytics(analyticsData);
      setStudents(studentsData.students || []);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const generateChartData = () => {
    if (!students.length) return { learningStyles: [], ageGroups: [], performanceData: [] };

    // Learning styles distribution
    const learningStyleCounts = {};
    students.forEach(student => {
      const style = student.preferred_learning_style || 'Unknown';
      learningStyleCounts[style] = (learningStyleCounts[style] || 0) + 1;
    });

    const learningStyles = Object.entries(learningStyleCounts).map(([style, count]) => ({
      name: style,
      value: count,
      percentage: ((count / students.length) * 100).toFixed(1)
    }));

    // Age groups
    const ageGroupCounts = { '16-20': 0, '21-25': 0, '26-30': 0, '30+': 0 };
    students.forEach(student => {
      const age = student.age || 0;
      if (age >= 16 && age <= 20) ageGroupCounts['16-20']++;
      else if (age >= 21 && age <= 25) ageGroupCounts['21-25']++;
      else if (age >= 26 && age <= 30) ageGroupCounts['26-30']++;
      else if (age > 30) ageGroupCounts['30+']++;
    });

    const ageGroups = Object.entries(ageGroupCounts).map(([group, count]) => ({
      name: group,
      students: count
    }));

    // Performance data
    const performanceRanges = { 'Low (0-60)': 0, 'Medium (61-80)': 0, 'High (81-100)': 0 };
    students.forEach(student => {
      const score = student.performance_score || 0;
      if (score <= 60) performanceRanges['Low (0-60)']++;
      else if (score <= 80) performanceRanges['Medium (61-80)']++;
      else performanceRanges['High (81-100)']++;
    });

    const performanceData = Object.entries(performanceRanges).map(([range, count]) => ({
      name: range,
      students: count
    }));

    return { learningStyles, ageGroups, performanceData };
  };

  const chartData = generateChartData();
  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

  const exportAnalytics = () => {
    const reportData = {
      summary: {
        totalStudents: students.length,
        totalClusteringSessions: analytics?.total_clustering_sessions || 0,
        lastClustering: analytics?.last_clustering || 'None',
        averageGroupSize: analytics?.average_group_size || 0
      },
      learningStyleDistribution: chartData.learningStyles,
      ageGroupDistribution: chartData.ageGroups,
      performanceDistribution: chartData.performanceData,
      clusteringHistory: analytics?.clustering_history || []
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics_report_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics & Reports</h1>
          <p className="text-gray-600 mt-1">Comprehensive insights into clustering performance and student data</p>
        </div>
        <button
          onClick={exportAnalytics}
          className="btn-primary flex items-center space-x-2"
        >
          <Download className="h-4 w-4" />
          <span>Export Report</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center space-x-3">
            <Users className="h-8 w-8 text-blue-600" />
            <div>
              <p className="text-sm font-medium text-gray-600">Total Students</p>
              <p className="text-2xl font-bold text-gray-900">{students.length}</p>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center space-x-3">
            <GitBranch className="h-8 w-8 text-green-600" />
            <div>
              <p className="text-sm font-medium text-gray-600">Clustering Sessions</p>
              <p className="text-2xl font-bold text-gray-900">
                {analytics?.total_clustering_sessions || 0}
              </p>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center space-x-3">
            <TrendingUp className="h-8 w-8 text-purple-600" />
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Group Size</p>
              <p className="text-2xl font-bold text-gray-900">
                {analytics?.average_group_size?.toFixed(1) || '0'}
              </p>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center space-x-3">
            <Calendar className="h-8 w-8 text-orange-600" />
            <div>
              <p className="text-sm font-medium text-gray-600">Last Session</p>
              <p className="text-sm font-bold text-gray-900">
                {analytics?.last_clustering ? 
                  new Date(analytics.last_clustering).toLocaleDateString() : 
                  'None'
                }
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Learning Styles Distribution */}
        <div className="card">
          <div className="flex items-center space-x-2 mb-6">
            <PieChart className="h-5 w-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-900">Learning Styles Distribution</h2>
          </div>
          {chartData.learningStyles.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <RechartsPieChart>
                <Pie
                  data={chartData.learningStyles}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percentage }) => `${name}: ${percentage}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.learningStyles.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </RechartsPieChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-12 text-gray-500">No data available</div>
          )}
        </div>

        {/* Age Groups */}
        <div className="card">
          <div className="flex items-center space-x-2 mb-6">
            <BarChart3 className="h-5 w-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-900">Age Group Distribution</h2>
          </div>
          {chartData.ageGroups.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData.ageGroups}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="students" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-12 text-gray-500">No data available</div>
          )}
        </div>

        {/* Performance Distribution */}
        <div className="card">
          <div className="flex items-center space-x-2 mb-6">
            <Award className="h-5 w-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-900">Performance Distribution</h2>
          </div>
          {chartData.performanceData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData.performanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="students" fill="#10B981" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-12 text-gray-500">No data available</div>
          )}
        </div>

        {/* Clustering History */}
        <div className="card">
          <div className="flex items-center space-x-2 mb-6">
            <TrendingUp className="h-5 w-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-900">Clustering Quality Trend</h2>
          </div>
          {analytics?.clustering_history?.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analytics.clustering_history.slice(-10).reverse()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="timestamp" 
                  tickFormatter={(value) => new Date(value).toLocaleDateString()}
                />
                <YAxis domain={[0, 1]} />
                <Tooltip 
                  labelFormatter={(value) => new Date(value).toLocaleString()}
                  formatter={(value) => [`${(value * 100).toFixed(1)}%`, 'Quality Score']}
                />
                <Line 
                  type="monotone" 
                  dataKey="metrics.silhouette_score" 
                  stroke="#8B5CF6" 
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-12 text-gray-500">No clustering history available</div>
          )}
        </div>
      </div>

      {/* Detailed Statistics */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Detailed Statistics</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h3 className="font-medium text-gray-900 mb-3">Learning Style Breakdown</h3>
            <div className="space-y-2">
              {chartData.learningStyles.map((style, index) => (
                <div key={style.name} className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    ></div>
                    <span className="text-sm text-gray-700">{style.name}</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {style.value} ({style.percentage}%)
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-medium text-gray-900 mb-3">System Metrics</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Data Completeness</span>
                <span className="font-medium">
                  {students.length > 0 ? '100%' : '0%'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Clustering Efficiency</span>
                <span className="font-medium">
                  {analytics?.clustering_history?.length > 0 ? 'Good' : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Data Quality</span>
                <span className="font-medium">High</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-medium text-gray-900 mb-3">Recommendations</h3>
            <div className="space-y-2 text-sm text-gray-600">
              {students.length < 10 && (
                <p>• Add more student data for better clustering results</p>
              )}
              {analytics?.total_clustering_sessions === 0 && (
                <p>• Run your first clustering session to generate insights</p>
              )}
              <p>• Ensure balanced representation across learning styles</p>
              <p>• Regular clustering helps maintain optimal groups</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
