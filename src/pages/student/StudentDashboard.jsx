import { useAuth } from '../../contexts/AuthContext'
import { 
  GraduationCap, 
  BookOpen, 
  TrendingUp, 
  Calendar,
  Award,
  Clock,
  CheckCircle,
  AlertCircle,
  Star,
  Trophy,
  Target,
  Zap,
  Bell,
  User,
  ArrowRight
} from 'lucide-react'

const StudentDashboard = () => {
  const { user } = useAuth()

  // Mock data - replace with real API calls
  const mockData = {
    currentSemester: '1st Sem 2024',
    totalCredits: 45,
    completedCredits: 36,
    recentGrades: [
      { id: 1, course: 'Mathematics 101', grade: 'A-', points: 92, maxPoints: 100, date: '2024-11-28' },
      { id: 2, course: 'Physics 201', grade: 'B+', points: 87, maxPoints: 100, date: '2024-11-25' },
      { id: 3, course: 'English 102', grade: 'A', points: 95, maxPoints: 100, date: '2024-11-20' }
    ],
    notifications: [
      { id: 1, type: 'grade', message: 'New grade posted for Mathematics 101', time: '2 hours ago', read: false },
      { id: 2, type: 'assignment', message: 'Assignment due tomorrow: Physics Lab Report', time: '1 day ago', read: true },
      { id: 3, type: 'system', message: 'Registration for 2nd Sem 2025 opens next week', time: '3 days ago', read: true }
    ]
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getGradeColor = (grade) => {
    if (grade.startsWith('A')) return 'text-green-600 bg-green-100'
    if (grade.startsWith('B')) return 'text-blue-600 bg-blue-100'
    if (grade.startsWith('C')) return 'text-yellow-600 bg-yellow-100'
    return 'text-red-600 bg-red-100'
  }

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'grade':
        return <Trophy className="h-5 w-5 text-green-600" />
      case 'assignment':
        return <Clock className="h-5 w-5 text-blue-600" />
      case 'system':
        return <Bell className="h-5 w-5 text-purple-600" />
      default:
        return <AlertCircle className="h-5 w-5 text-gray-600" />
    }
  }

  const progressPercentage = (mockData.completedCredits / mockData.totalCredits) * 100

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-md shadow-sm border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-3 rounded-xl">
                <GraduationCap className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name}!</h1>
                <p className="text-gray-600">Here's your academic overview</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-gray-500">Current Semester</p>
                <p className="font-semibold text-gray-900">{mockData.currentSemester}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* GPA Card */}
          <div className="group bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Current GPA</p>
                <p className="text-3xl font-bold text-gray-900">3.7</p>
                <p className="text-sm text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  +0.2 this semester
                </p>
              </div>
              <div className="bg-gradient-to-r from-green-500 to-green-600 p-3 rounded-xl group-hover:scale-110 transition-transform duration-300">
                <Trophy className="h-8 w-8 text-white" />
              </div>
            </div>
          </div>

          {/* Credits Card */}
          <div className="group bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Credits Completed</p>
                <p className="text-3xl font-bold text-gray-900">{mockData.completedCredits}/{mockData.totalCredits}</p>
                <div className="mt-2">
                  <div className="bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${progressPercentage}%` }}
                    ></div>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{Math.round(progressPercentage)}% complete</p>
                </div>
              </div>
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-3 rounded-xl group-hover:scale-110 transition-transform duration-300">
                <Target className="h-8 w-8 text-white" />
              </div>
            </div>
          </div>


          {/* Notifications Card */}
          <div className="group bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">New Notifications</p>
                <p className="text-3xl font-bold text-gray-900">
                  {mockData.notifications.filter(n => !n.read).length}
                </p>
                <p className="text-sm text-purple-600 flex items-center mt-1">
                  <Bell className="h-4 w-4 mr-1" />
                  Unread messages
                </p>
              </div>
              <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-3 rounded-xl group-hover:scale-110 transition-transform duration-300">
                <Bell className="h-8 w-8 text-white" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Recent Grades */}
          <div className="lg:col-span-2">
            <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-white">Recent Grades</h3>
                  <div className="bg-white/20 p-2 rounded-lg">
                    <BookOpen className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {mockData.recentGrades.map((grade) => (
                    <div key={grade.id} className="group flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors duration-200">
                      <div className="flex items-center space-x-4">
                        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-2 rounded-lg group-hover:scale-110 transition-transform duration-300">
                          <BookOpen className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">{grade.course}</h4>
                          <p className="text-sm text-gray-600">{grade.points}/{grade.maxPoints} points</p>
                          <p className="text-xs text-gray-500">{grade.date}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getGradeColor(grade.grade)}`}>
                          {grade.grade}
                        </span>
                        <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-gray-600 group-hover:translate-x-1 transition-all duration-200" />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-6">
                  <button className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 transform hover:scale-105 flex items-center justify-center">
                    View All Grades
                    <ArrowRight className="h-5 w-5 ml-2" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Notifications */}
          <div className="space-y-6">
            {/* Recent Notifications */}
            <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 overflow-hidden">
              <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">Recent Notifications</h3>
                  <Bell className="h-5 w-5 text-white" />
                </div>
              </div>
              <div className="p-4">
                <div className="space-y-3">
                  {mockData.notifications.slice(0, 3).map((notification) => (
                    <div key={notification.id} className={`group p-3 rounded-lg transition-colors duration-200 ${
                      notification.read ? 'bg-gray-50' : 'bg-blue-50 border-l-4 border-blue-500'
                    }`}>
                      <div className="flex items-start space-x-3">
                        {getNotificationIcon(notification.type)}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-900">{notification.message}</p>
                          <p className="text-xs text-gray-500 mt-1">{notification.time}</p>
                        </div>
                        {!notification.read && (
                          <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

export default StudentDashboard