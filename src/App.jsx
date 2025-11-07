import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import StudentLayout from './layouts/StudentLayout'
import AdminLayout from './layouts/AdminLayout'
import StudentLandingPage from './pages/StudentLandingPage'
import AdminLandingPage from './pages/AdminLandingPage'

// Student Pages
import StudentLogin from './pages/student/StudentLogin'
import StudentRegister from './pages/student/StudentRegister'
import StudentDashboard from './pages/student/StudentDashboard'
import StudentGrades from './pages/student/StudentGrades'
import StudentNotifications from './pages/student/StudentNotifications'
import StudentProfile from './pages/student/StudentProfile'
import StudentSubjectSubmission from './pages/student/StudentSubjectSubmission'

// Admin Pages
import AdminLogin from './pages/admin/AdminLogin'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminStudents from './pages/admin/AdminStudents'
import AdminGrades from './pages/admin/AdminGrades'
import AdminUploadGrades from './pages/admin/AdminUploadGrades'
import AdminReports from './pages/admin/AdminReports'
import AdminNotifications from './pages/admin/AdminNotifications'
import StudentGradeDetail from './pages/admin/StudentGradeDetail'
import ToastContainer from './components/ToastContainer'

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            {/* Student Portal Landing */}
            <Route path="/" element={<StudentLandingPage />} />
            
            {/* Student Routes */}
            <Route path="/student/register" element={<StudentRegister />} />
            <Route path="/student/login" element={<StudentLogin />} />
            
            <Route path="/student" element={<StudentLayout />}>
              <Route index element={<Navigate to="/student/subject-submission" replace />} />
              <Route path="dashboard" element={<StudentDashboard />} />
              <Route path="subject-submission" element={<StudentSubjectSubmission />} />
              <Route path="grades" element={<StudentGrades />} />
              <Route path="grades/my-grades" element={<StudentGradeDetail />} />
              <Route path="notifications" element={<StudentNotifications />} />
              <Route path="profile" element={<StudentProfile />} />
            </Route>
            
            {/* Admin Routes */}
            <Route path="/admin" element={<AdminLandingPage />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            
            <Route path="/admin/approvals" element={<AdminLayout />}>
              <Route index element={<AdminStudents />} />
            </Route>
            
            <Route path="/admin/grades" element={<AdminLayout />}>
              <Route index element={<AdminGrades />} />
              <Route path="student/:studentId" element={<StudentGradeDetail />} />
            </Route>
            
            <Route path="/admin/notifications" element={<AdminLayout />}>
              <Route index element={<AdminNotifications />} />
            </Route>
            
            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        <ToastContainer />
      </Router>
    </AuthProvider>
  )
}

export default App