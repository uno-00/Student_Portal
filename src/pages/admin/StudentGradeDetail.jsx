import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import apiService from '../../services/api'
import { 
  ArrowLeft, 
  Save, 
  User, 
  BookOpen, 
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react'
import emailService from '../../services/emailService'

const StudentGradeDetail = () => {
  const { studentId } = useParams()
  const navigate = useNavigate()
  const { user, userType, getAllStudents } = useAuth()
  const [student, setStudent] = useState(null)
  const [grades, setGrades] = useState([])
  const [editingGrades, setEditingGrades] = useState([])
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const isAdminUser = userType === 'admin'
        let targetStudentId = null
        let foundStudent = null
        
        if (studentId === 'my-grades') {
          // Student viewing their own grades
          foundStudent = user
          targetStudentId = user?._id
        } else {
          // Admin viewing specific student - fetch from API
          try {
            const studentResponse = await apiService.getStudent(studentId)
            if (studentResponse.success) {
              foundStudent = {
                id: studentResponse.data._id,
                _id: studentResponse.data._id,
                name: `${studentResponse.data.firstName} ${studentResponse.data.lastName}`,
                email: studentResponse.data.email,
                studentId: studentResponse.data.studentId,
                yearLevel: studentResponse.data.yearLevel,
                department: studentResponse.data.department,
                section: studentResponse.data.section
              }
              targetStudentId = studentResponse.data._id
            }
          } catch (error) {
            console.error('Error fetching student:', error)
          }
        }
        
        if (foundStudent && targetStudentId) {
          setStudent(foundStudent)
          
          // Fetch grades from API (including draft grades - student submissions)
          // Don't filter by status - get all grades (draft and published)
          console.log('Fetching grades for student:', targetStudentId)
          const gradesResponse = await apiService.getStudentGrades(targetStudentId, { limit: 1000 })
          
          console.log('Grades response:', gradesResponse)
          
          if (gradesResponse.success && gradesResponse.data && Array.isArray(gradesResponse.data)) {
            // Transform API response to match expected format
            const studentGrades = gradesResponse.data.map(g => ({
              id: g._id,
              _id: g._id,
              course: g.subject,
              courseCode: g.courseCode || '',
              semester: g.semester,
              units: g.credits || 0,
              prelim: g.grades?.prelim ?? null,
              midterm: g.grades?.midterm ?? null,
              final: g.grades?.final ?? null,
              gpa: g.gpa ?? null,
              status: g.status || 'draft',
              publishedDate: g.publishedAt
            }))
            
            console.log('Transformed grades:', studentGrades)
            setGrades(studentGrades)
            setEditingGrades([...studentGrades])
          } else {
            // No grades found - set empty arrays
            console.log('No grades found or invalid response')
            setGrades([])
            setEditingGrades([])
          }
        }
      } catch (error) {
        console.error('Error fetching grade data:', error)
      } finally {
        setLoading(false)
      }
    }
    
    fetchData()
  }, [studentId, user])

  const isAdmin = userType === 'admin'
  
  // Redirect if not admin and trying to access admin page
  useEffect(() => {
    if (!loading && !isAdmin && studentId !== 'my-grades') {
      navigate('/admin/login')
    }
  }, [loading, isAdmin, studentId, navigate, userType])

  const handleGradeChange = (gradeId, field, value) => {
    if (!isAdmin) return

    setEditingGrades(prev => 
      prev.map(grade => 
        grade.id === gradeId 
          ? { 
              ...grade, 
              [field]: field === 'semester' 
                ? value 
                : (value === '' || value === null || value === undefined ? null : parseInt(value) || null)
            }
          : grade
      )
    )
  }

  const calculateGPA = (prelim, midterm, final) => {
    if (!prelim || !midterm || !final) return null
    
    const average = (prelim + midterm + final) / 3
    
    // Inverse GPA scale: 1.0 is highest
    if (average >= 95) return 1.0
    if (average >= 90) return 1.25
    if (average >= 85) return 1.5
    if (average >= 80) return 1.75
    if (average >= 75) return 2.0
    if (average >= 70) return 2.25
    if (average >= 65) return 2.5
    if (average >= 60) return 2.75
    return 3.0
  }

  const handleSaveAllChanges = async () => {
    if (!isAdmin) return

    try {
      // Update each grade via API
      const updatePromises = editingGrades.map(async (grade) => {
        // Always send all grade values so backend can check and auto-publish
        // Convert to number if valid, otherwise send null
        const convertToNumber = (value) => {
          if (value === null || value === undefined || value === '') return null;
          const num = Number(value);
          return isNaN(num) ? null : num;
        };
        
        const gradeData = {
          grades: {
            prelim: convertToNumber(grade.prelim),
            midterm: convertToNumber(grade.midterm),
            final: convertToNumber(grade.final)
          },
          semester: grade.semester || '1st Sem'
        }
        
        console.log('📤 Sending grade update:', {
          gradeId: grade.id,
          course: grade.course,
          grades: gradeData.grades
        })
        
        return apiService.updateGrade(grade.id, gradeData)
      })

      await Promise.all(updatePromises)
      
      // Refresh grades from API
      const targetStudentId = studentId === 'my-grades' ? user?._id : student?._id
      const gradesResponse = await apiService.getStudentGrades(targetStudentId, { limit: 1000 })
      
      if (gradesResponse.success) {
        const updatedGrades = gradesResponse.data.map(g => ({
          id: g._id,
          _id: g._id,
          course: g.subject,
          courseCode: g.courseCode || '',
          semester: g.semester,
          units: g.credits || 0,
          prelim: g.grades?.prelim || null,
          midterm: g.grades?.midterm || null,
          final: g.grades?.final || null,
          gpa: g.gpa || null,
          status: g.status,
          publishedDate: g.publishedAt
        }))
        
        setGrades(updatedGrades)
        setEditingGrades([...updatedGrades])
      }

      // Send notification to student
      try {
        await emailService.sendSystemNotification(
          [student.email],
          'Grades Updated',
          `Your grades have been updated. Please check your student portal.`,
          'info'
        )
      } catch (error) {
        console.error('Failed to send notification:', error)
      }

      setIsEditing(false)

      if (window.showToast) {
        window.showToast({
          type: 'success',
          message: `All grades for ${student.name} have been saved and notification sent`,
          duration: 3000
        })
      }
    } catch (error) {
      console.error('Error saving grades:', error)
      if (window.showToast) {
        window.showToast({
          type: 'error',
          message: error.message || 'Failed to save grades',
          duration: 3000
        })
      }
    }
  }

  const handlePublishAll = async () => {
    if (!isAdmin) return

    try {
      // Only publish grades that are not already published
      const gradesToPublish = editingGrades.filter(grade => grade.status !== 'published')
      
      if (gradesToPublish.length === 0) {
        if (window.showToast) {
          window.showToast({
            type: 'info',
            message: 'All grades are already published',
            duration: 3000
          })
        }
        return
      }

      // Publish each grade via API (only unpublished ones)
      const publishPromises = gradesToPublish.map(async (grade) => {
        try {
          return await apiService.publishGrade(grade.id)
        } catch (error) {
          // Log error but don't fail the whole operation
          console.error(`Error publishing grade ${grade.id}:`, error)
          return null
        }
      })

      await Promise.all(publishPromises)
      
      // Refresh grades from API
      const targetStudentId = studentId === 'my-grades' ? user?._id : student?._id
      const gradesResponse = await apiService.getStudentGrades(targetStudentId, { limit: 1000 })
      
      if (gradesResponse.success) {
        const updatedGrades = gradesResponse.data.map(g => ({
          id: g._id,
          _id: g._id,
          course: g.subject,
          courseCode: g.courseCode || '',
          semester: g.semester,
          units: g.credits || 0,
          prelim: g.grades?.prelim || null,
          midterm: g.grades?.midterm || null,
          final: g.grades?.final || null,
          gpa: g.gpa || null,
          status: g.status,
          publishedDate: g.publishedAt
        }))
        
        setGrades(updatedGrades)
        setEditingGrades(updatedGrades)
      }

      // Send notification to student
      try {
        await emailService.sendGradeReleaseNotification(
          student.email,
          student.name,
          'All Subjects',
          'Current Semester'
        )
      } catch (error) {
        console.error('Failed to send notification:', error)
      }

      if (window.showToast) {
        window.showToast({
          type: 'success',
          message: `${gradesToPublish.length} grade(s) published successfully for ${student.name}`,
          duration: 3000
        })
      }
    } catch (error) {
      console.error('Error publishing grades:', error)
      if (window.showToast) {
        window.showToast({
          type: 'error',
          message: error.message || 'Failed to publish grades',
          duration: 3000
        })
      }
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'published':
        return 'bg-green-100 text-green-800'
      case 'draft':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'published':
        return <CheckCircle className="h-4 w-4" />
      case 'draft':
        return <Clock className="h-4 w-4" />
      default:
        return <AlertCircle className="h-4 w-4" />
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (!student) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg text-red-600">Student not found</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate(isAdmin ? '/admin/grades' : '/student/grades')}
            className="flex items-center text-gray-600 hover:text-gray-800 transition-colors"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            {isAdmin ? 'Back to Grade Management' : 'Back to Grades'}
          </button>
        </div>
        <div className="flex items-center space-x-4">
          {isAdmin && (
            <>
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                >
                  <BookOpen className="h-4 w-4 mr-2" />
                  Edit Grades
                </button>
              ) : (
                <div className="flex space-x-2">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveAllChanges}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes (Draft)
                  </button>
                  <button
                    onClick={handlePublishAll}
                    className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Publish All Grades
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Student Info */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center space-x-4">
          <div className="bg-blue-100 p-3 rounded-full">
            <User className="h-8 w-8 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{student.name}</h1>
            <div className="text-gray-600 space-y-1">
              <p><span className="font-medium">Student ID:</span> {student.studentId}</p>
              <p><span className="font-medium">Email:</span> {student.email}</p>
              <p><span className="font-medium">Year Level:</span> {student.yearLevel}</p>
              <p><span className="font-medium">Department:</span> {student.department}</p>
              <p><span className="font-medium">Section:</span> {student.section}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Grades Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Subject Grades</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Subject</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">Course Code</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">Units</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">Semester</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">Prelim</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">Midterm</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">Final</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">GPA</th>
                {isAdmin && <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">Status</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {editingGrades.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-8 text-center text-gray-500">
                    No grades found for this student.
                  </td>
                </tr>
              ) : (
                editingGrades.map((grade) => (
                  <tr key={grade.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-900">{grade.course}</div>
                    </td>
                    <td className="px-6 py-4 text-center text-sm text-gray-600">
                      {grade.courseCode || '-'}
                    </td>
                    <td className="px-6 py-4 text-center text-sm text-gray-600">
                      {grade.units || '-'}
                    </td>
                    <td className="px-6 py-4 text-center text-sm text-gray-600">
                      {isAdmin && isEditing ? (
                        <select
                          value="1st Sem"
                          disabled
                          className="px-2 py-1 border border-gray-300 rounded text-center text-sm bg-gray-100 text-gray-700"
                        >
                          <option value="1st Sem">1st Sem</option>
                        </select>
                      ) : (
                        <span className="text-sm font-medium text-gray-900">
                          {grade.semester || '-'}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {isAdmin && isEditing ? (
                        <input
                          type="number"
                          value={grade.prelim ?? ''}
                          onChange={(e) => handleGradeChange(grade.id, 'prelim', e.target.value)}
                          className="w-16 px-2 py-1 border border-gray-300 rounded text-center text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          min="0"
                          max="100"
                        />
                      ) : (
                        <span className="text-sm font-medium text-gray-900">
                          {grade.prelim ?? '-'}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {isAdmin && isEditing ? (
                        <input
                          type="number"
                          value={grade.midterm ?? ''}
                          onChange={(e) => handleGradeChange(grade.id, 'midterm', e.target.value)}
                          className="w-16 px-2 py-1 border border-gray-300 rounded text-center text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          min="0"
                          max="100"
                        />
                      ) : (
                        <span className="text-sm font-medium text-gray-900">
                          {grade.midterm ?? '-'}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {isAdmin && isEditing ? (
                        <input
                          type="number"
                          value={grade.final ?? ''}
                          onChange={(e) => handleGradeChange(grade.id, 'final', e.target.value)}
                          className="w-16 px-2 py-1 border border-gray-300 rounded text-center text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          min="0"
                          max="100"
                        />
                      ) : (
                        <span className="text-sm font-medium text-gray-900">
                          {grade.final ?? '-'}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-sm font-medium text-gray-900">
                        {isAdmin && isEditing ? 
                          calculateGPA(grade.prelim, grade.midterm, grade.final) ?? '-' :
                          grade.gpa ?? '-'
                        }
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(grade.status)}`}>
                          {getStatusIcon(grade.status)}
                          <span className="ml-1">{grade.status}</span>
                        </span>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Grade Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold text-gray-900">
              {editingGrades.length}
            </div>
            <div className="text-sm text-gray-600">Total Subjects</div>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold text-gray-900">
              {editingGrades.filter(g => g.status === 'published').length}
            </div>
            <div className="text-sm text-gray-600">Published</div>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold text-gray-900">
              {editingGrades.filter(g => g.status === 'draft').length}
            </div>
            <div className="text-sm text-gray-600">Draft</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default StudentGradeDetail
