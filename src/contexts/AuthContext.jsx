import { createContext, useContext, useState, useEffect } from 'react'
import apiService from '../services/api'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [userType, setUserType] = useState(null) // 'student' or 'admin'
  const [pendingStudents, setPendingStudents] = useState([])

  useEffect(() => {
    // Check for stored auth data
    const storedUser = localStorage.getItem('user')
    const storedUserType = localStorage.getItem('userType')
    const storedToken = localStorage.getItem('token')
    
    if (storedUser && storedUserType && storedToken) {
      setUser(JSON.parse(storedUser))
      setUserType(storedUserType)
      apiService.setToken(storedToken)
      
      // If admin, fetch pending students from API (only if token exists)
      if (storedUserType === 'admin' && storedToken) {
        fetchPendingStudents()
      }
    }
    
    setLoading(false)
  }, [])

  const fetchPendingStudents = async () => {
    try {
      const response = await apiService.getStudents({ status: 'pending', limit: 1000 })
      if (response.success) {
        // Transform API response to match expected format
        const students = response.data.map(s => ({
          id: s._id,
          name: `${s.firstName} ${s.lastName}`,
          email: s.email,
          studentId: s.studentId,
          phone: s.phone,
          address: s.address?.street || s.address || '',
          yearLevel: s.yearLevel || '',
          department: s.department || '',
          section: s.section || '',
          status: s.status,
          registrationDate: s.createdAt || s.enrollmentDate,
          gpa: 0,
          credits: 0
        }))
        setPendingStudents(students)
      }
    } catch (error) {
      console.error('Error fetching pending students:', error)
      // Don't show error toast for auth errors (user might not be logged in yet)
      if (error.message && error.message.includes('Cannot connect to server')) {
        if (window.showToast) {
          window.showToast({
            type: 'error',
            message: 'Backend server is not running. Please start it with: cd backend && npm run dev',
            duration: 10000
          })
        }
      } else if (error.message && !error.message.includes('Access denied') && !error.message.includes('No token')) {
        // Only show other errors, not auth errors
        console.warn('Failed to fetch pending students:', error.message)
      }
      setPendingStudents([])
    }
  }

  const login = async (email, password, type) => {
    console.log('Login attempt:', { email, password, type })
    
    try {
      let response;
      
      if (type === 'student') {
        response = await apiService.studentLogin({ email, password });
      } else if (type === 'admin') {
        response = await apiService.adminLogin({ email, password });
      } else {
        return { success: false, error: 'Invalid user type' };
      }

      if (response.success) {
        // Check if student is approved (for student logins)
        if (type === 'student' && response.user && response.user.status !== 'approved') {
          return { 
            success: false, 
            error: 'Your account is pending admin approval. Please wait for approval before logging in.' 
          };
        }
        
        const userData = response.user;
        apiService.setToken(response.token);
        
        setUser(userData);
        setUserType(type);
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('userType', type);
        
        console.log('Login successful:', userData);
        return { success: true, user: userData };
      } else {
        // No fallback - API must work
        return { success: false, error: response.message || 'Login failed' };
      }
    } catch (error) {
      console.error('Login error:', error);
      
      // No fallback - return error
      
      return { success: false, error: error.message || 'Login failed' };
    }
  }

  const register = async (userData) => {
    try {
      const response = await apiService.studentRegister(userData);
      
      if (response.success) {
        // Show success toast
        if (window.showToast) {
          window.showToast({
            type: 'success',
            message: 'Registration submitted successfully! Please wait for admin approval.',
            duration: 5000
          });
        }
        
        return { success: true, message: 'Registration submitted for approval' };
      } else {
        // Handle validation errors
        let errorMessage = response.message || 'Registration failed';
        if (response.errors && Array.isArray(response.errors)) {
          const errorMessages = response.errors.map(err => err.msg || err.message || err).join(', ');
          if (errorMessages) {
            errorMessage = errorMessages;
          }
        }
        return { success: false, error: errorMessage };
      }
    } catch (error) {
      console.error('Registration error:', error);
      
      // Extract error message from response if available
      let errorMessage = error.message || 'Registration failed. Please try again.';
      if (error.response && error.response.data) {
        const data = error.response.data;
        if (data.message) {
          errorMessage = data.message;
        } else if (data.errors && Array.isArray(data.errors)) {
          errorMessage = data.errors.map(err => err.msg || err.message || err).join(', ');
        }
      }
      
      return { success: false, error: errorMessage };
    }
  }

  const approveStudent = async (studentId) => {
    try {
      const response = await apiService.approveStudent(studentId)
      if (response.success) {
        // Remove from pending students list
        const updatedPendingStudents = pendingStudents.filter(s => s.id !== studentId)
        setPendingStudents(updatedPendingStudents)
        
        // Show success toast
        if (window.showToast) {
          window.showToast({
            type: 'success',
            message: `${response.data.firstName} ${response.data.lastName} has been approved successfully! They can now login with their credentials.`,
            duration: 5000
          })
        }
        
        return response.data
      }
      return null
    } catch (error) {
      console.error('Error approving student:', error)
      if (window.showToast) {
        window.showToast({
          type: 'error',
          message: error.message || 'Failed to approve student',
          duration: 3000
        })
      }
      return null
    }
  }

  const rejectStudent = async (studentId) => {
    try {
      const response = await apiService.rejectStudent(studentId, 'Application did not meet requirements')
      if (response.success) {
        // Remove from pending students list
        const updatedPendingStudents = pendingStudents.filter(s => s.id !== studentId)
        setPendingStudents(updatedPendingStudents)
        
        // Show info toast
        if (window.showToast) {
          window.showToast({
            type: 'info',
            message: `${response.data.firstName} ${response.data.lastName} has been rejected.`,
            duration: 3000
          })
        }
      }
    } catch (error) {
      console.error('Error rejecting student:', error)
      if (window.showToast) {
        window.showToast({
          type: 'error',
          message: error.message || 'Failed to reject student',
          duration: 3000
        })
      }
    }
  }

  const getAllStudents = async () => {
    try {
      // Fetch all students from API
      const response = await apiService.getStudents({ limit: 1000 })
      if (response.success) {
        // Transform API response to match expected format
        return response.data.map(s => ({
          id: s._id,
          _id: s._id,
          firstName: s.firstName,
          lastName: s.lastName,
          name: `${s.firstName} ${s.lastName}`,
          email: s.email,
          studentId: s.studentId,
          phone: s.phone,
          address: s.address?.street || s.address || '',
          yearLevel: s.yearLevel || '',
          department: s.department || '',
          section: s.section || '',
          status: s.status,
          registrationDate: s.createdAt || s.enrollmentDate,
          createdAt: s.createdAt,
          gpa: 0,
          credits: 0
        }))
      }
      return []
    } catch (error) {
      console.error('Error fetching students:', error)
      if (error.message && error.message.includes('Cannot connect to server')) {
        console.error('Backend server is not running. Please start it with: cd backend && npm run dev')
      }
      // Fallback to pending students from state
      return pendingStudents
    }
  }

  const logout = async () => {
    try {
      await apiService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      apiService.removeToken();
      setUser(null);
      setUserType(null);
      localStorage.removeItem('user');
      localStorage.removeItem('userType');
    }
  }

  const value = {
    user,
    userType,
    loading,
    pendingStudents,
    login,
    register,
    logout,
    approveStudent,
    rejectStudent,
    getAllStudents,
    fetchPendingStudents
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
