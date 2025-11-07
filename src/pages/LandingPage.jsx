import { Link } from 'react-router-dom'
import { BookOpen, Users, GraduationCap, ArrowRight, Star, Shield, Zap, LogIn, UserPlus } from 'lucide-react'

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-2 rounded-xl">
                <GraduationCap className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Academic Portal
                </h1>
                <p className="text-xs text-gray-500">Choose Your Portal</p>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-6 text-sm">
              <span className="flex items-center text-green-600">
                <Shield className="h-4 w-4 mr-1" />
                Secure
              </span>
              <span className="flex items-center text-blue-600">
                <Zap className="h-4 w-4 mr-1" />
                Fast
              </span>
              <span className="flex items-center text-purple-600">
                <Star className="h-4 w-4 mr-1" />
                Reliable
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Star className="h-4 w-4 mr-2" />
            Choose Your Portal
          </div>
          <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Welcome to
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent"> Academic Portal</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8 leading-relaxed">
            Access your academic journey through our dedicated portals designed for students and administrators.
          </p>
        </div>

        {/* Portal Selection */}
        <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto mb-20">
          {/* Student Portal */}
          <div className="group bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border border-white/20">
            <div className="text-center">
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-6 w-20 h-20 mx-auto mb-6 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <BookOpen className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-4">Student Portal</h3>
              <p className="text-gray-600 mb-8">Access your grades, track your progress, and manage your academic journey.</p>
              <ul className="text-gray-600 space-y-3 mb-8 text-left">
                <li className="flex items-center group/item">
                  <div className="bg-blue-100 rounded-full p-1 mr-3 group-hover/item:bg-blue-200 transition-colors">
                    <BookOpen className="h-4 w-4 text-blue-600" />
                  </div>
                  View Prelim, Midterm, and Final grades
                </li>
                <li className="flex items-center group/item">
                  <div className="bg-blue-100 rounded-full p-1 mr-3 group-hover/item:bg-blue-200 transition-colors">
                    <GraduationCap className="h-4 w-4 text-blue-600" />
                  </div>
                  Track your GPA and academic progress
                </li>
                <li className="flex items-center group/item">
                  <div className="bg-blue-100 rounded-full p-1 mr-3 group-hover/item:bg-blue-200 transition-colors">
                    <Users className="h-4 w-4 text-blue-600" />
                  </div>
                  Manage your profile and information
                </li>
              </ul>
              <div className="space-y-3">
                <Link
                  to="/student/register"
                  className="group/btn w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all duration-300 flex items-center justify-center transform hover:scale-105 shadow-lg"
                >
                  <UserPlus className="h-5 w-5 mr-2" />
                  Create Student Account
                </Link>
                <Link
                  to="/student/login"
                  className="group/btn w-full border-2 border-blue-600 text-blue-600 px-6 py-4 rounded-xl font-semibold hover:bg-blue-600 hover:text-white transition-all duration-300 flex items-center justify-center transform hover:scale-105"
                >
                  <LogIn className="h-5 w-5 mr-2" />
                  Student Login
                </Link>
              </div>
            </div>
          </div>

          {/* Admin Portal */}
          <div className="group bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border border-white/20">
            <div className="text-center">
              <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-2xl p-6 w-20 h-20 mx-auto mb-6 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <Users className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-4">Admin Portal</h3>
              <p className="text-gray-600 mb-8">Manage students, upload grades, and oversee academic administration.</p>
              <ul className="text-gray-600 space-y-3 mb-8 text-left">
                <li className="flex items-center group/item">
                  <div className="bg-green-100 rounded-full p-1 mr-3 group-hover/item:bg-green-200 transition-colors">
                    <Users className="h-4 w-4 text-green-600" />
                  </div>
                  Approve student registrations
                </li>
                <li className="flex items-center group/item">
                  <div className="bg-green-100 rounded-full p-1 mr-3 group-hover/item:bg-green-200 transition-colors">
                    <BookOpen className="h-4 w-4 text-green-600" />
                  </div>
                  Upload and manage grades
                </li>
                <li className="flex items-center group/item">
                  <div className="bg-green-100 rounded-full p-1 mr-3 group-hover/item:bg-green-200 transition-colors">
                    <GraduationCap className="h-4 w-4 text-green-600" />
                  </div>
                  Generate reports and analytics
                </li>
              </ul>
              <Link
                to="/admin/login"
                className="group/btn w-full bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-4 rounded-xl font-semibold hover:from-green-700 hover:to-green-800 transition-all duration-300 flex items-center justify-center transform hover:scale-105 shadow-lg"
              >
                <LogIn className="h-5 w-5 mr-2" />
                Admin Login
              </Link>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center bg-purple-100 text-purple-800 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Star className="h-4 w-4 mr-2" />
            Why Choose Our Platform
          </div>
          <h3 className="text-4xl font-bold text-gray-900 mb-4">Powerful Features</h3>
          <p className="text-gray-600 max-w-2xl mx-auto mb-12">
            Everything you need to manage your academic journey efficiently and effectively.
          </p>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="group bg-white/70 backdrop-blur-sm rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-white/20">
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-4 w-16 h-16 mx-auto mb-6 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <GraduationCap className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-xl font-bold text-gray-900 mb-3">Grade Management</h4>
              <p className="text-gray-600 leading-relaxed">Track academic progress with detailed grade reports, semester filters, and comprehensive analytics.</p>
            </div>
            <div className="group bg-white/70 backdrop-blur-sm rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-white/20">
              <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-4 w-16 h-16 mx-auto mb-6 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <Users className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-xl font-bold text-gray-900 mb-3">Student Administration</h4>
              <p className="text-gray-600 leading-relaxed">Efficiently manage student registrations, approvals, and academic records with powerful tools.</p>
            </div>
            <div className="group bg-white/70 backdrop-blur-sm rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-white/20">
              <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-4 w-16 h-16 mx-auto mb-6 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <BookOpen className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-xl font-bold text-gray-900 mb-3">Smart Notifications</h4>
              <p className="text-gray-600 leading-relaxed">Stay updated with intelligent email and in-app notifications for important academic updates.</p>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-8 md:p-12 text-white">
          <div className="text-center mb-8">
            <h3 className="text-3xl font-bold mb-4">Trusted by Thousands</h3>
            <p className="text-blue-100 text-lg">Join the growing community of students and administrators</p>
          </div>
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold mb-2">10K+</div>
              <div className="text-blue-100">Active Students</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">500+</div>
              <div className="text-blue-100">Administrators</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">50+</div>
              <div className="text-blue-100">Institutions</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">99.9%</div>
              <div className="text-blue-100">Uptime</div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-2 rounded-xl">
                <GraduationCap className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-2xl font-bold">Academic Portal</h4>
            </div>
            <p className="text-gray-400 mb-6">Empowering education through technology</p>
            <div className="border-t border-gray-800 pt-6">
              <p className="text-gray-500">&copy; 2024 Academic Portal. All rights reserved.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage