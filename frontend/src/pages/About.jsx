import React from 'react';
import { 
  GraduationCap, 
  Users, 
  BarChart3, 
  Brain, 
  Target, 
  Zap,
  CheckCircle,
  TrendingUp,
  Clock,
  Database
} from 'lucide-react';

const About = () => {
  const performanceData = [
    { students: 20, silhouette: 0.62, dbi: 0.41, dunn: 0.58, time: 1.2 },
    { students: 50, silhouette: 0.59, dbi: 0.44, dunn: 0.55, time: 2.8 },
    { students: 75, silhouette: 0.57, dbi: 0.46, dunn: 0.53, time: 4.3 },
    { students: 100, silhouette: 0.55, dbi: 0.48, dunn: 0.51, time: 6.0 }
  ];

  const features = [
    {
      icon: Brain,
      title: "Advanced Machine Learning",
      description: "Utilizes hierarchical clustering algorithms with Scikit-learn, Pandas, and NumPy for intelligent group formation."
    },
    {
      icon: BarChart3,
      title: "Dendrogram Visualization",
      description: "Provides interpretable clustering structures through interactive dendrograms for meaningful insights."
    },
    {
      icon: Database,
      title: "Flexible Data Input",
      description: "Supports CSV and Excel file uploads with robust data validation and preprocessing mechanisms."
    },
    {
      icon: Target,
      title: "Customizable Parameters",
      description: "Adjust distance metrics, linkage criteria, and group count to meet specific educational requirements."
    },
    {
      icon: Users,
      title: "Multi-Factor Analysis",
      description: "Considers skills, academic performance, interests, and learning preferences for optimal grouping."
    },
    {
      icon: Zap,
      title: "Real-time Processing",
      description: "Fast processing with detailed performance metrics and quality evaluation indices."
    }
  ];

  return (
    <div className="space-y-8 fade-in">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-purple-700 rounded-2xl shadow-2xl p-8 text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20 backdrop-blur-sm"></div>
        <div className="relative z-10">
          <div className="flex items-center space-x-4 mb-6">
            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
              <GraduationCap className="h-10 w-10 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold mb-2">Intelligent Peer Learning System</h1>
              <p className="text-blue-100 text-lg font-medium">
                Advanced AI-powered group formation for optimal learning outcomes
              </p>
            </div>
          </div>
        </div>
        <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
        <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-purple-500/20 rounded-full blur-2xl"></div>
      </div>

      {/* System Implementation Section */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">System Implementation</h2>
            <p className="card-subtitle">Advanced machine learning integration for educational excellence</p>
          </div>
          <div className="p-3 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl">
            <Brain className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="prose max-w-none">
          <p className="text-gray-700 leading-relaxed mb-6">
            The intelligent peer learning group formation system was developed by integrating advanced machine learning 
            algorithms within an accessible software framework. <strong>Python</strong> served as the core programming environment, 
            utilizing established libraries such as <strong>Scikit-learn</strong>, <strong>Pandas</strong>, and <strong>NumPy</strong> to 
            facilitate data preprocessing, clustering, and visualization tasks.
          </p>

          <p className="text-gray-700 leading-relaxed mb-6">
            For group assignment, <strong>hierarchical clustering</strong> was selected due to its ability to produce interpretable 
            structures in the form of dendrograms. This approach allows educators and administrators to gain meaningful 
            insights into student groupings, considering variables such as skills, academic performance, interests, and 
            learning preferences.
          </p>

          <p className="text-gray-700 leading-relaxed">
            On the frontend, a streamlined web application was constructed using modern frameworks for optimal user experience. 
            The platform enables users—primarily teachers and administrators—to upload student data in common formats 
            (e.g., CSV or Excel), adjust clustering parameters (including distance metrics, linkage criteria, and group count), 
            and initiate the analysis process. Results are presented through dendrogram visualizations and detailed cluster 
            reports, ensuring interpretability for users with varying technical backgrounds. Additionally, the system includes 
            robust data validation mechanisms to minimize errors during data upload and preprocessing.
          </p>
        </div>
      </div>

      {/* Key Features Grid */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Key Features & Capabilities</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div key={index} className="card group hover:scale-105 transition-transform duration-200">
                <div className="flex items-start space-x-4">
                  <div className="p-3 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl group-hover:from-blue-100 group-hover:to-blue-200 transition-colors">
                    <Icon className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                    <p className="text-sm text-gray-600 leading-relaxed">{feature.description}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Performance Evaluation Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Performance Evaluation</h2>
            <p className="card-subtitle">System performance metrics across different dataset sizes</p>
          </div>
          <div className="p-3 bg-gradient-to-br from-green-50 to-green-100 rounded-xl">
            <TrendingUp className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-900">
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4 text-blue-600" />
                    <span>Dataset Size</span>
                  </div>
                </th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900">
                  <div className="flex items-center space-x-2">
                    <BarChart3 className="h-4 w-4 text-green-600" />
                    <span>Silhouette Score</span>
                  </div>
                </th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900">
                  <div className="flex items-center space-x-2">
                    <Target className="h-4 w-4 text-purple-600" />
                    <span>Davies-Bouldin Index</span>
                  </div>
                </th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-orange-600" />
                    <span>Dunn Index</span>
                  </div>
                </th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4 text-red-600" />
                    <span>Processing Time</span>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {performanceData.map((row, index) => (
                <tr key={index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="py-3 px-4">
                    <span className="font-medium text-gray-900">{row.students} students</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      {row.silhouette}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                      {row.dbi}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                      {row.dunn}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      {row.time}s
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h4 className="font-semibold text-blue-900 mb-2">Performance Insights:</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• <strong>Silhouette Score:</strong> Higher values (closer to 1) indicate better-defined clusters</li>
            <li>• <strong>Davies-Bouldin Index:</strong> Lower values indicate better clustering quality</li>
            <li>• <strong>Dunn Index:</strong> Higher values indicate better separation between clusters</li>
            <li>• <strong>Processing Time:</strong> Scales efficiently with dataset size</li>
          </ul>
        </div>
      </div>

      {/* Technology Stack */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Technology Stack</h2>
            <p className="card-subtitle">Modern technologies powering the intelligent learning system</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Backend Technologies</h3>
            <div className="space-y-2">
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className="text-gray-700"><strong>Python:</strong> Core programming language</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-gray-700"><strong>Flask:</strong> Web framework and REST API</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span className="text-gray-700"><strong>Scikit-learn:</strong> Machine learning algorithms</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                <span className="text-gray-700"><strong>Pandas & NumPy:</strong> Data processing</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Frontend Technologies</h3>
            <div className="space-y-2">
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-2 h-2 bg-cyan-500 rounded-full"></div>
                <span className="text-gray-700"><strong>React 19:</strong> Modern UI framework</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                <span className="text-gray-700"><strong>Tailwind CSS:</strong> Utility-first styling</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                <span className="text-gray-700"><strong>Vite:</strong> Fast build tool</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-2 h-2 bg-pink-500 rounded-full"></div>
                <span className="text-gray-700"><strong>Recharts:</strong> Data visualization</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
