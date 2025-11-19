import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  GitBranch,
  TrendingUp,
  Clock,
  Upload,
  Play,
  Eye,
  BarChart3,
} from "lucide-react";
import apiService from "../services/api";
import toast from "react-hot-toast";

const Dashboard = () => {
  const [analytics, setAnalytics] = useState({
    total_students: 0,
    total_clustering_sessions: 0,
    last_clustering: null,
    average_group_size: 0,
    clustering_history: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const data = await apiService.getAnalytics();
      setAnalytics(data);
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, description, gradient }) => (
    <div className={`stat-card group hover:scale-105 transition-transform duration-200 ${gradient ? `bg-gradient-to-br ${gradient}` : ''}`}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="stat-label">{title}</p>
          <p className={`stat-value ${color}`}>{value}</p>
          {description && (
            <p className="text-sm text-gray-600 mt-2 font-medium">{description}</p>
          )}
        </div>
        <div className={`p-4 rounded-xl bg-gradient-to-br from-white to-gray-50 border-2 border-gray-100 group-hover:border-blue-200 transition-colors`}>
          <Icon className={`h-8 w-8 ${color} group-hover:scale-110 transition-transform duration-200`} />
        </div>
      </div>
    </div>
  );

  const QuickAction = ({ title, description, icon: Icon, to, color, gradient }) => (
    <Link
      to={to}
      className={`block card group hover:scale-105 transition-all duration-200 ${gradient ? `bg-gradient-to-br ${gradient}` : ''}`}
    >
      <div className="flex items-center space-x-4">
        <div className={`p-4 rounded-xl bg-gradient-to-br from-white to-gray-50 border-2 border-gray-100 group-hover:border-blue-200 transition-colors`}>
          <Icon className={`h-7 w-7 ${color} group-hover:scale-110 transition-transform duration-200`} />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-700 transition-colors">{title}</h3>
          <p className="text-sm text-gray-600 font-medium">{description}</p>
        </div>
        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
        </div>
      </div>
    </Link>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 fade-in">
      {/* Welcome Hero Section */}
      <div className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-purple-700 rounded-2xl shadow-2xl p-8 text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20 backdrop-blur-sm"></div>
        <div className="relative z-10">
          <div className="flex items-center space-x-4 mb-4">
            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
              <Users className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold mb-2">Welcome to PeerLearn</h1>
              <p className="text-blue-100 text-lg font-medium">
                AI-powered intelligent peer learning group formation
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
              <div className="flex items-center space-x-3">
                <GitBranch className="h-5 w-5 text-blue-200" />
                <span className="text-sm font-medium">Hierarchical Clustering</span>
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
              <div className="flex items-center space-x-3">
                <TrendingUp className="h-5 w-5 text-green-200" />
                <span className="text-sm font-medium">Optimal Group Formation</span>
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
              <div className="flex items-center space-x-3">
                <BarChart3 className="h-5 w-5 text-purple-200" />
                <span className="text-sm font-medium">Real-time Analytics</span>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
        <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-purple-500/20 rounded-full blur-2xl"></div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Students"
          value={analytics.total_students}
          icon={Users}
          color="text-blue-600"
          description="Registered in system"
          gradient="from-blue-50 to-blue-100"
        />
        <StatCard
          title="Clustering Sessions"
          value={analytics.total_clustering_sessions}
          icon={GitBranch}
          color="text-green-600"
          description="Groups formed"
          gradient="from-green-50 to-green-100"
        />
        <StatCard
          title="Average Group Size"
          value={
            analytics.average_group_size
              ? analytics.average_group_size.toFixed(1)
              : "0"
          }
          icon={TrendingUp}
          color="text-purple-600"
          description="Students per group"
          gradient="from-purple-50 to-purple-100"
        />
        <StatCard
          title="Last Clustering"
          value={analytics.last_clustering ? "Recent" : "None"}
          icon={Clock}
          color="text-orange-600"
          description={
            analytics.last_clustering
              ? new Date(analytics.last_clustering).toLocaleDateString()
              : "No sessions yet"
          }
          gradient="from-orange-50 to-orange-100"
        />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <QuickAction
            title="Upload Data"
            description="Add student data via CSV or form"
            icon={Upload}
            to="/data"
            color="text-blue-600"
            gradient="from-blue-50 to-blue-100"
          />
          <QuickAction
            title="Create Groups"
            description="Run clustering algorithm"
            icon={Play}
            to="/clustering"
            color="text-green-600"
            gradient="from-green-50 to-green-100"
          />
          <QuickAction
            title="View Results"
            description="See formed groups"
            icon={Eye}
            to="/results"
            color="text-purple-600"
            gradient="from-purple-50 to-purple-100"
          />
          <QuickAction
            title="Analytics"
            description="View detailed reports"
            icon={BarChart3}
            to="/analytics"
            color="text-orange-600"
            gradient="from-orange-50 to-orange-100"
          />
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Recent Clustering Sessions</h2>
            <p className="card-subtitle">Latest group formation activities</p>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-600">Live Updates</span>
          </div>
        </div>
        <div className="p-6">
          {analytics.clustering_history &&
          analytics.clustering_history.length > 0 ? (
            <div className="space-y-4">
              {analytics.clustering_history
                .slice(0, 5)
                .map((session, index) => (
                  <div
                    key={session.id || index}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="p-2 bg-primary-100 rounded-full">
                        <GitBranch className="h-4 w-4 text-primary-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {session.num_groups} groups formed
                        </p>
                        <p className="text-sm text-gray-600">
                          {session.timestamp
                            ? new Date(session.timestamp).toLocaleString()
                            : "Unknown time"}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      {session.metrics && session.metrics.silhouette_score && (
                        <p className="text-sm font-medium text-gray-900">
                          Quality:{" "}
                          {(session.metrics.silhouette_score * 100).toFixed(1)}%
                        </p>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <GitBranch className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No clustering sessions yet</p>
              <p className="text-sm text-gray-500 mt-1">
                Upload student data and create your first groups
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
