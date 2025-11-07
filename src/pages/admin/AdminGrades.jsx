import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  BookOpen, 
  Upload, 
  Plus, 
  Edit, 
  Trash2, 
  Search,
  Filter,
  Download,
  Eye,
  CheckCircle,
  Clock,
  AlertCircle,
  User
} from 'lucide-react'
import emailService from '../../services/emailService'
import { useAuth } from '../../contexts/AuthContext'
import apiService from '../../services/api'

const AdminGrades = () => {
  const { getAllStudents } = useAuth()
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedGrade, setSelectedGrade] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [grades, setGrades] = useState([])
  const [approvedStudents, setApprovedStudents] = useState([])
  const [selectedStudentForGrade, setSelectedStudentForGrade] = useState('')
  const [newGradeCourse, setNewGradeCourse] = useState('')
  const [newGradeCourseCode, setNewGradeCourseCode] = useState('')
  const [newGradeSemester, setNewGradeSemester] = useState('1st Sem')
  const [editingGrade, setEditingGrade] = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch all approved students from API
        const studentsResponse = await getAllStudents()
        const approvedStudentsList = studentsResponse.filter(s => s.status === 'approved')
        setApprovedStudents(approvedStudentsList)

        // Fetch all grades from API (including draft grades from student submissions)
        const gradesResponse = await apiService.getGrades({ limit: 1000 })
        if (gradesResponse.success) {
          // Transform API response to match expected format
          const transformedGrades = gradesResponse.data.map(g => {
            // Handle student ID - can be ObjectId, string, or populated object
            let studentId = null
            if (g.student) {
              if (typeof g.student === 'object' && g.student._id) {
                // Populated student object
                studentId = g.student._id.toString()
              } else if (typeof g.student === 'string') {
                // String ID
                studentId = g.student
              } else {
                // ObjectId or other
                studentId = g.student.toString()
              }
            }
            
            return {
              id: g._id,
              studentId: studentId,
              studentName: g.student && typeof g.student === 'object' 
                ? `${g.student.firstName || ''} ${g.student.lastName || ''}`.trim() 
                : 'Unknown',
              course: g.subject,
              courseCode: g.courseCode || '',
              semester: g.semester,
              prelim: g.grades?.prelim || null,
              midterm: g.grades?.midterm || null,
              final: g.grades?.final || null,
              gpa: g.gpa || null,
              status: g.status,
              publishedDate: g.publishedAt
            }
          })
          setGrades(transformedGrades)
        }
      } catch (error) {
        console.error('Error fetching data:', error)
      }
    }
    
    fetchData()
  }, [getAllStudents])

  const handleAddGrade = async () => {
    if (!selectedStudentForGrade || !newGradeCourse || !newGradeCourseCode) {
      if (window.showToast) {
        window.showToast({
          type: 'error',
          message: 'Please fill in all required fields.',
          duration: 3000
        })
      }
      return
    }

    const student = approvedStudents.find(s => s.id === selectedStudentForGrade || s._id === selectedStudentForGrade)
    if (!student) {
      if (window.showToast) {
        window.showToast({
          type: 'error',
          message: 'Selected student not found.',
          duration: 3000
        })
      }
      return
    }

    try {
      // Use semester directly (1st Sem or 2nd Sem)
      const dbSemester = newGradeSemester
      const currentYear = new Date().getFullYear()

      // Create grade via API
      const gradeData = {
        student: student.id || student._id,
        subject: newGradeCourse,
        courseCode: newGradeCourseCode,
        semester: dbSemester,
        year: currentYear,
        grades: {
          prelim: null,
          midterm: null,
          final: null
        },
        status: 'draft',
        credits: 3 // Default credits
      }

      const response = await apiService.createGrade(gradeData)
      
      if (response.success) {
        // Refresh grades list
        const gradesResponse = await apiService.getGrades({ limit: 1000 })
        if (gradesResponse.success) {
          const transformedGrades = gradesResponse.data.map(g => ({
            id: g._id,
            studentId: g.student?._id || g.student,
            studentName: g.student ? `${g.student.firstName || ''} ${g.student.lastName || ''}`.trim() : 'Unknown',
            course: g.subject,
            courseCode: g.courseCode || '',
            semester: g.semester,
            prelim: g.grades?.prelim || null,
            midterm: g.grades?.midterm || null,
            final: g.grades?.final || null,
            gpa: g.gpa || null,
            status: g.status,
            publishedDate: g.publishedAt
          }))
          setGrades(transformedGrades)
        }

        // Send notification to student
        try {
          await emailService.sendSystemNotification(
            [student.email],
            'New Grade Entry Added',
            `A new grade entry for ${newGradeCourse} has been added to your records.`,
            'info'
          )
        } catch (error) {
          console.error('Failed to send notification:', error)
        }

        if (window.showToast) {
          window.showToast({
            type: 'success',
            message: `Grade entry added for ${student.name || `${student.firstName} ${student.lastName}`} and notification sent`,
            duration: 3000
          })
        }

        // Clear form and close modal
        setSelectedStudentForGrade('')
        setNewGradeCourse('')
        setNewGradeCourseCode('')
        setNewGradeSemester('1st Sem')
        setShowAddModal(false)
      }
    } catch (error) {
      console.error('Error adding grade:', error)
      if (window.showToast) {
        window.showToast({
          type: 'error',
          message: error.message || 'Failed to add grade',
          duration: 3000
        })
      }
    }
  }

  const statusOptions = [
    { value: 'all', label: 'All Statuses' },
    { value: 'submitted', label: 'Subjects Submitted' },
    { value: 'pending', label: 'Pending Submission' }
  ]

  // Create student summary data
  const studentSummary = approvedStudents.map(student => {
    const studentDbId = (student.id || student._id)?.toString()
    // Match grades by student MongoDB _id (normalize to strings for comparison)
    const studentGradesList = grades.filter(g => {
      const gradeStudentId = g.studentId?.toString()
      const studentIdStr = studentDbId?.toString()
      return gradeStudentId === studentIdStr || 
             gradeStudentId === (student._id?.toString()) || 
             gradeStudentId === (student.id?.toString())
    })

    // Calculate overall GPA
    const validGrades = studentGradesList.filter(g => g.gpa !== null && g.gpa !== undefined)
    const overallGPA = validGrades.length > 0 
      ? (validGrades.reduce((sum, g) => sum + (g.gpa || 0), 0) / validGrades.length).toFixed(2)
      : null

    return {
      studentId: studentDbId, // Use MongoDB _id for navigation
      studentDbId: studentDbId, // Keep for reference
      studentName: student.name || `${student.firstName || ''} ${student.lastName || ''}`.trim(),
      email: student.email,
      studentIdNumber: student.studentId || '', // The actual student ID number for display
      yearLevel: student.yearLevel,
      department: student.department,
      section: student.section,
      totalSubjects: studentGradesList.length,
      overallGPA: overallGPA,
      status: studentGradesList.length > 0 ? 'submitted' : 'pending'
    }
  })

  const filteredStudents = studentSummary.filter(student => {
    const matchesSearch = student.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (student.studentIdNumber && student.studentIdNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         student.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesSemester = true // Only 1st Sem available
    const matchesStatus = statusFilter === 'all' || student.status === statusFilter
    return matchesSearch && matchesSemester && matchesStatus
  })

  const handlePublishGrade = async (gradeId) => {
    try {
      const response = await apiService.publishGrade(gradeId)
      if (response.success) {
        // Refresh grades list
        const gradesResponse = await apiService.getGrades({ limit: 1000 })
        if (gradesResponse.success) {
          const transformedGrades = gradesResponse.data.map(g => ({
            id: g._id,
            studentId: g.student?._id || g.student,
            studentName: g.student ? `${g.student.firstName || ''} ${g.student.lastName || ''}`.trim() : 'Unknown',
            course: g.subject,
            courseCode: g.courseCode || '',
            semester: g.semester,
            prelim: g.grades?.prelim || null,
            midterm: g.grades?.midterm || null,
            final: g.grades?.final || null,
            gpa: g.gpa || null,
            status: g.status,
            publishedDate: g.publishedAt
          }))
          setGrades(transformedGrades)
        }

        const grade = response.data
        const student = approvedStudents.find(s => 
          (s.id === grade.student?._id) || (s._id === grade.student?._id)
        )
        
        if (student) {
          try {
            await emailService.sendGradeReleaseNotification(
              student.email, 
              student.name || `${student.firstName} ${student.lastName}`, 
              grade.subject, 
              grade.semester
            )
          } catch (error) {
            console.error('Failed to send email notification:', error)
          }
        }
        
        if (window.showToast) {
          window.showToast({
            type: 'success',
            message: `Grade published successfully`,
            duration: 3000
          })
        }
      }
    } catch (error) {
      console.error('Error publishing grade:', error)
      if (window.showToast) {
        window.showToast({
          type: 'error',
          message: error.message || 'Failed to publish grade',
          duration: 3000
        })
      }
    }
  }

  const handleDeleteGrade = async (gradeId) => {
    try {
      await apiService.deleteGrade(gradeId)
      
      // Refresh grades list
      const gradesResponse = await apiService.getGrades({ limit: 1000 })
      if (gradesResponse.success) {
        const transformedGrades = gradesResponse.data.map(g => ({
          id: g._id,
          studentId: g.student?._id || g.student,
          studentName: g.student ? `${g.student.firstName || ''} ${g.student.lastName || ''}`.trim() : 'Unknown',
          course: g.subject,
          courseCode: g.courseCode || '',
          semester: g.semester,
          prelim: g.grades?.prelim || null,
          midterm: g.grades?.midterm || null,
          final: g.grades?.final || null,
          gpa: g.gpa || null,
          status: g.status,
          publishedDate: g.publishedAt
        }))
        setGrades(transformedGrades)
      }
      
      if (window.showToast) {
        window.showToast({
          type: 'info',
          message: 'Grade deleted successfully',
          duration: 3000
        })
      }
    } catch (error) {
      console.error('Error deleting grade:', error)
      if (window.showToast) {
        window.showToast({
          type: 'error',
          message: error.message || 'Failed to delete grade',
          duration: 3000
        })
      }
    }
  }

  const handleEditGrade = (grade) => {
    setEditingGrade({ ...grade })
  }

  const handleSaveEdit = async () => {
    if (!editingGrade) return

    try {
      const gradeData = {
        grades: {
          prelim: editingGrade.prelim || undefined,
          midterm: editingGrade.midterm || undefined,
          final: editingGrade.final || undefined
        },
        status: editingGrade.status || 'draft'
      }

      await apiService.updateGrade(editingGrade.id, gradeData)
      
      // Refresh grades list
      const gradesResponse = await apiService.getGrades({ limit: 1000 })
      if (gradesResponse.success) {
        const transformedGrades = gradesResponse.data.map(g => ({
          id: g._id,
          studentId: g.student?._id || g.student,
          studentName: g.student ? `${g.student.firstName || ''} ${g.student.lastName || ''}`.trim() : 'Unknown',
          course: g.subject,
          courseCode: g.courseCode || '',
          semester: g.semester,
          prelim: g.grades?.prelim || null,
          midterm: g.grades?.midterm || null,
          final: g.grades?.final || null,
          gpa: g.gpa || null,
          status: g.status,
          publishedDate: g.publishedAt
        }))
        setGrades(transformedGrades)
      }
      
      setEditingGrade(null)
      
      // Send notification to student
      try {
        const student = approvedStudents.find(s => 
          (s.id === editingGrade.studentId) || (s._id === editingGrade.studentId)
        )
        if (student) {
          await emailService.sendSystemNotification(
            [student.email],
            'Grade Updated',
            `Your grade for ${editingGrade.course} has been updated. Please check your grades.`,
            'info'
          )
        }
      } catch (error) {
        console.error('Failed to send notification:', error)
      }
      
      if (window.showToast) {
        window.showToast({
          type: 'success',
          message: 'Grade updated successfully and notification sent',
          duration: 3000
        })
      }
    } catch (error) {
      console.error('Error updating grade:', error)
      if (window.showToast) {
        window.showToast({
          type: 'error',
          message: error.message || 'Failed to update grade',
          duration: 3000
        })
      }
    }
  }

  const handleCancelEdit = () => {
    setEditingGrade(null)
  }

  const handleStudentClick = (studentDbId) => {
    // studentDbId is already the MongoDB _id from studentSummary
    // Use it directly for navigation
    navigate(`/admin/grades/student/${studentDbId}`)
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'submitted':
        return 'bg-green-100 text-green-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'submitted':
        return <CheckCircle className="h-4 w-4" />
      case 'pending':
        return <Clock className="h-4 w-4" />
      default:
        return <AlertCircle className="h-4 w-4" />
    }
  }

  const getGradeLetter = (gpa) => {
    if (gpa <= 1.0) return 'A'
    if (gpa <= 1.25) return 'A-'
    if (gpa <= 1.5) return 'B+'
    if (gpa <= 1.75) return 'B'
    if (gpa <= 2.0) return 'C+'
    if (gpa <= 2.25) return 'C'
    return 'F'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Grade Management</h1>
            <p className="text-gray-600">Manage and publish student grades</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add Grade</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <div className="relative">
              <Search className="h-5 w-5 absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search students or courses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {statusOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Actions</label>
            <button className="w-full bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center">
              <Download className="h-4 w-4 mr-2" />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Grades Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Student</th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Year Level</th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Department</th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Total Subjects</th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Overall GPA</th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Status</th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="9" className="px-6 py-8 text-center text-gray-500">
                    No students found.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr key={student.studentId} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleStudentClick(student.studentId)}
                        className="flex items-center space-x-2 text-left hover:bg-gray-50 p-2 rounded-lg transition-colors w-full"
                      >
                        <User className="h-4 w-4 text-blue-600" />
                        <div>
                          <div className="font-semibold text-gray-900 hover:text-blue-600">{student.studentName}</div>
                          <div className="text-sm text-gray-600">{student.studentIdNumber || student.studentId}</div>
                        </div>
                      </button>
                    </td>
                    <td className="px-6 py-4 text-center text-sm text-gray-600">{student.yearLevel}</td>
                    <td className="px-6 py-4 text-center text-sm text-gray-600">{student.department}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-sm font-medium text-gray-900">{student.totalSubjects}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-sm font-medium text-gray-900">{student.overallGPA || '-'}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold flex items-center justify-center ${getStatusColor(student.status)}`}>
                        {getStatusIcon(student.status)}
                        <span className="ml-1">{student.status}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          onClick={() => handleStudentClick(student.studentId)}
                          className="text-blue-600 hover:text-blue-800 transition-colors"
                          title="View Student Grades"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grade Detail Modal */}
      {selectedGrade && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Grade Details</h3>
              <button
                onClick={() => setSelectedGrade(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Student Name</label>
                  <p className="text-gray-900">{selectedGrade.studentName}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Student ID</label>
                  <p className="text-gray-900">{selectedGrade.studentId}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Course</label>
                  <p className="text-gray-900">{selectedGrade.course}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Course Code</label>
                  <p className="text-gray-900">{selectedGrade.courseCode}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Prelim</label>
                  <p className="text-gray-900">{selectedGrade.prelim}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Midterm</label>
                  <p className="text-gray-900">{selectedGrade.midterm}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Final</label>
                  <p className="text-gray-900">{selectedGrade.final}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">GPA</label>
                  <p className="text-gray-900">{selectedGrade.gpa}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(selectedGrade.status)}`}>
                    {selectedGrade.status}
                  </span>
                </div>
              </div>
              {selectedGrade.publishedDate && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Published Date</label>
                  <p className="text-gray-900">{selectedGrade.publishedDate}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Grade Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Add New Grade</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); handleAddGrade(); }}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Student</label>
                  <select
                    value={selectedStudentForGrade}
                    onChange={(e) => setSelectedStudentForGrade(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="">Select a student</option>
                    {approvedStudents.map(student => {
                      const studentId = student.id || student._id
                      const studentName = student.name || `${student.firstName || ''} ${student.lastName || ''}`.trim()
                      return (
                        <option key={studentId} value={studentId}>
                          {studentName} ({student.studentId || studentId})
                        </option>
                      )
                    })}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Course</label>
                  <input
                    type="text"
                    value={newGradeCourse}
                    onChange={(e) => setNewGradeCourse(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter course name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Course Code</label>
                  <input
                    type="text"
                    value={newGradeCourseCode}
                    onChange={(e) => setNewGradeCourseCode(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter course code"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Semester</label>
                  <select
                    value={newGradeSemester}
                    onChange={(e) => setNewGradeSemester(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="1st Sem">1st Sem</option>
                  </select>
                </div>
                <div className="flex space-x-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Add Grade
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminGrades