import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import apiService from '../../services/api'
import { 
  BookOpen, 
  TrendingUp, 
  Award,
  Calendar,
  Filter,
  Download,
  Eye
} from 'lucide-react'

const StudentGrades = () => {
  const { user } = useAuth()
  const selectedSemester = '1st Sem'
  const [studentGrades, setStudentGrades] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchGrades = async () => {
      if (!user?._id) return
      
      try {
        setLoading(true)
        // Fetch grades from API - API automatically filters to published grades for students
        const response = await apiService.getGrades({ 
          semester: selectedSemester,
          limit: 1000 
        })
        
        if (response.success) {
          // Transform API response to match expected format
          const grades = response.data.map(g => ({
            id: g._id,
            course: g.subject,
            courseCode: g.courseCode || '',
            semester: g.semester,
            units: g.credits || 0,
            prelim: g.grades?.prelim || null,
            midterm: g.grades?.midterm || null,
            final: g.grades?.final || null,
            gpa: g.gpa || null,
            status: g.status
          }))
          setStudentGrades(grades)
        }
      } catch (error) {
        console.error('Error fetching grades:', error)
        setStudentGrades([])
      } finally {
        setLoading(false)
      }
    }

    fetchGrades()
  }, [user])

  const currentGrades = studentGrades.filter(grade => grade.semester === '1st Sem') || []
  
  console.log('StudentGrades - currentGrades:', currentGrades)

  const calculateSemesterGPA = (grades) => {
    if (grades.length === 0) return 0
    const totalPoints = grades.reduce((sum, grade) => sum + grade.gpa, 0)
    return (totalPoints / grades.length).toFixed(2)
  }

  const calculateSemesterUnits = (grades) => {
    return grades.reduce((sum, grade) => sum + grade.units, 0)
  }

  const getGradeColor = (gpa) => {
    if (gpa <= 1.0) return 'text-green-600 bg-green-100'
    if (gpa <= 1.25) return 'text-blue-600 bg-blue-100'
    if (gpa <= 1.75) return 'text-yellow-600 bg-yellow-100'
    return 'text-red-600 bg-red-100'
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

  const semesterGPA = calculateSemesterGPA(currentGrades)
  const semesterUnits = calculateSemesterUnits(currentGrades)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">

      {/* Header */}
      <div className="bg-white/80 backdrop-blur-md shadow-sm border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-3 rounded-xl">
                <BookOpen className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">My Grades</h1>
                <p className="text-gray-600">Track your academic performance</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                <Download className="h-4 w-4 mr-2" />
                Export Grades
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Semester Display */}
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-6 mb-8">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Current Semester</h3>
            <div className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium">
              1st Sem
            </div>
          </div>
        </div>

        {/* Semester Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Semester GPA</p>
                <p className="text-3xl font-bold text-gray-900">{semesterGPA}</p>
                <p className="text-sm text-blue-600 flex items-center mt-1">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  {getGradeLetter(semesterGPA)} Grade
                </p>
              </div>
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-3 rounded-xl">
                <Award className="h-8 w-8 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Units</p>
                <p className="text-3xl font-bold text-gray-900">{semesterUnits}</p>
                <p className="text-sm text-green-600 flex items-center mt-1">
                  <BookOpen className="h-4 w-4 mr-1" />
                  {currentGrades.length} Courses
                </p>
              </div>
              <div className="bg-gradient-to-r from-green-500 to-green-600 p-3 rounded-xl">
                <BookOpen className="h-8 w-8 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Overall GPA</p>
                <p className="text-3xl font-bold text-gray-900">{user?.gpa || '3.7'}</p>
                <p className="text-sm text-purple-600 flex items-center mt-1">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  Cumulative
                </p>
              </div>
              <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-3 rounded-xl">
                <TrendingUp className="h-8 w-8 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Grades Table */}
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Course Grades - {selectedSemester}</h3>
              <div className="bg-white/20 p-2 rounded-lg">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Course</th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Units</th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Prelim</th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Midterm</th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Final</th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">GPA</th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {currentGrades.map((grade) => (
                  <tr key={grade.id} className="hover:bg-gray-50 transition-colors duration-200">
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-semibold text-gray-900">{grade.course}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center text-sm text-gray-600">{grade.units}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-sm font-medium text-gray-900">{grade.prelim ?? '-'}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-sm font-medium text-gray-900">{grade.midterm ?? '-'}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-sm font-medium text-gray-900">{grade.final ?? '-'}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-sm font-medium text-gray-900">{grade.gpa ?? '-'}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="px-3 py-1 rounded-full text-sm font-semibold bg-green-100 text-green-800">
                        Published
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {loading && (
            <div className="p-8 text-center text-gray-500">
              Loading grades...
            </div>
          )}
          {!loading && currentGrades.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              No grades available for {selectedSemester} semester.
            </div>
          )}
        </div>

      </div>
    </div>
  )
}

export default StudentGrades