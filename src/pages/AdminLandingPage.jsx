import { Link } from 'react-router-dom'
import { Users, LogIn, Star, Shield, Zap, ArrowRight, GraduationCap, UserCheck, BookOpen, BarChart3, Mail, Target } from 'lucide-react'

const AdminLandingPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-green-600 to-emerald-600 p-2 rounded-xl">
                <Users className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                  Admin Portal
                </h1>
                <p className="text-xs text-gray-500">Administrative Management System</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                to="/student"
                className="text-sm text-gray-600 hover:text-blue-600 transition-colors"
              >
                Student Portal
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Star className="h-4 w-4 mr-2" />
            Administrative Control Center
          </div>
          <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Manage Your
            <span className="bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent"> Institution</span>
            <br />Efficiently
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8 leading-relaxed">
            Streamline student management, grade administration, and academic oversight with our comprehensive administrative platform.
          </p>
          <div className="flex justify-center">
            <Link
              to="/admin/login"
              className="group bg-gradient-to-r from-green-600 to-emerald-600 text-white px-8 py-4 rounded-xl font-semibold hover:from-green-700 hover:to-emerald-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center"
            >
              Admin Login
              <ArrowRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Features Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Star className="h-4 w-4 mr-2" />
            Administrative Features
          </div>
          <h3 className="text-4xl font-bold text-gray-900 mb-4">Powerful Management Tools</h3>
          <p className="text-gray-600 max-w-2xl mx-auto mb-12">
            Everything you need to efficiently manage your institution and student records.
          </p>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="group bg-white/70 backdrop-blur-sm rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-white/20">
              <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-4 w-16 h-16 mx-auto mb-6 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <UserCheck className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-xl font-bold text-gray-900 mb-3">Student Management</h4>
              <p className="text-gray-600 leading-relaxed">Approve student registrations, manage accounts, and oversee student records with powerful filtering tools.</p>
            </div>
            <div className="group bg-white/70 backdrop-blur-sm rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-white/20">
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-4 w-16 h-16 mx-auto mb-6 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <BookOpen className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-xl font-bold text-gray-900 mb-3">Grade Administration</h4>
              <p className="text-gray-600 leading-relaxed">Upload and manage Prelim, Midterm, and Final grades with Excel/CSV import and automated GPA calculations.</p>
            </div>
            <div className="group bg-white/70 backdrop-blur-sm rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-white/20">
              <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-4 w-16 h-16 mx-auto mb-6 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <BarChart3 className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-xl font-bold text-gray-900 mb-3">Reports & Analytics</h4>
              <p className="text-gray-600 leading-relaxed">Generate comprehensive reports, view analytics, and track institutional performance metrics.</p>
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 md:p-12 shadow-xl border border-white/20 mb-16">
          <div className="text-center mb-8">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">Administrative Workflow</h3>
            <p className="text-gray-600 text-lg">Streamlined processes for efficient management</p>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <UserCheck className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-lg font-bold text-gray-900 mb-2">1. Review</h4>
              <p className="text-gray-600">Review new student registrations and applications</p>
            </div>
            <div className="text-center">
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <BookOpen className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-lg font-bold text-gray-900 mb-2">2. Approve</h4>
              <p className="text-gray-600">Approve qualified students and activate accounts</p>
            </div>
            <div className="text-center">
              <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Target className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-lg font-bold text-gray-900 mb-2">3. Manage</h4>
              <p className="text-gray-600">Upload grades and manage academic records</p>
            </div>
            <div className="text-center">
              <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Mail className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-lg font-bold text-gray-900 mb-2">4. Notify</h4>
              <p className="text-gray-600">Send notifications and updates to students</p>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-3xl p-8 md:p-12 text-white">
          <div className="text-center mb-8">
            <h3 className="text-3xl font-bold mb-4">Trusted by Administrators</h3>
            <p className="text-green-100 text-lg">Join hundreds of institutions using our platform</p>
          </div>
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold mb-2">500+</div>
              <div className="text-green-100">Administrators</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">50+</div>
              <div className="text-green-100">Institutions</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">10K+</div>
              <div className="text-green-100">Students Managed</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">99.9%</div>
              <div className="text-green-100">Uptime</div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="bg-gradient-to-r from-green-600 to-emerald-600 p-2 rounded-xl">
                <Users className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-2xl font-bold">Admin Portal</h4>
            </div>
            <p className="text-gray-400 mb-6">Empowering administrators through technology</p>
            <div className="border-t border-gray-800 pt-6">
              <p className="text-gray-500">&copy; 2024 Admin Portal. All rights reserved.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default AdminLandingPage
