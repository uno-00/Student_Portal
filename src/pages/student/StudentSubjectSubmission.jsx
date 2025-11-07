import { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import apiService from '../../services/api'
import { 
  BookOpen, 
  Plus, 
  Trash2, 
  Save,
  CheckCircle,
  AlertCircle
} from 'lucide-react'

const StudentSubjectSubmission = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [subjects, setSubjects] = useState([])
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    const fetchSubmittedSubjects = async () => {
      try {
        if (!user?._id) {
          setSubjects([{ id: 1, name: '', units: '' }])
          return
        }

        // Check if student has already submitted subjects by checking for draft grades
        // Students can see their own draft grades
        const gradesResponse = await apiService.getStudentGrades(user._id, { limit: 1000 })
        if (gradesResponse.success && gradesResponse.data.length > 0) {
          // Filter for draft grades (student submissions)
          const draftGrades = gradesResponse.data.filter(g => g.status === 'draft')
          
          if (draftGrades.length > 0) {
            // Get unique subjects from draft grades
            const submittedSubjects = draftGrades.map(g => ({
              id: g._id,
              name: g.subject,
              units: g.credits || 0,
              submittedDate: g.createdAt
            }))
            
            setSubmitted(true)
            setSubjects(submittedSubjects)
            return
          }
        }
        // Initialize with empty subject if no submissions found
        setSubjects([{ id: 1, name: '', units: '' }])
      } catch (error) {
        console.error('Error fetching submitted subjects:', error)
        // No fallback - initialize with empty subject
        setSubjects([{ id: 1, name: '', units: '' }])
      }
    }
    
    fetchSubmittedSubjects()
  }, [user])

  const addSubject = () => {
    const newId = Math.max(...subjects.map(s => s.id), 0) + 1
    setSubjects([...subjects, { id: newId, name: '', units: '' }])
  }

  const removeSubject = (id) => {
    if (subjects.length > 1) {
      setSubjects(subjects.filter(s => s.id !== id))
    }
  }

  const updateSubject = (id, field, value) => {
    setSubjects(subjects.map(subject => 
      subject.id === id ? { ...subject, [field]: value } : subject
    ))
  }

  const handleSubmit = async () => {
    setLoading(true)

    // Validate all subjects
    const validSubjects = subjects.filter(s => s.name.trim() && s.units && s.units.toString().trim())
    
    if (validSubjects.length === 0) {
      if (window.showToast) {
        window.showToast({
          type: 'error',
          message: 'Please add at least one subject with name and units',
          duration: 3000
        })
      }
      setLoading(false)
      return
    }

    // Validate units are numbers
    const invalidUnits = validSubjects.filter(s => isNaN(parseInt(s.units)) || parseInt(s.units) <= 0)
    if (invalidUnits.length > 0) {
      if (window.showToast) {
        window.showToast({
          type: 'error',
          message: 'Please enter valid unit numbers (positive integers)',
          duration: 3000
        })
      }
      setLoading(false)
      return
    }

    // Prepare subjects to save
    const subjectsToSave = validSubjects.map(s => ({
      ...s,
      units: parseInt(s.units),
      submittedDate: new Date().toISOString()
    }))

    // Create grade entries via API for each subject
    const currentYear = new Date().getFullYear()
    const createdGrades = []
    
    for (const subject of subjectsToSave) {
      try {
        // Generate course code from subject name
        const courseCode = subject.name.replace(/\s+/g, '').toUpperCase().substring(0, 8)
        
        // Create grade entry via API
        const gradeData = {
          student: user._id,
          subject: subject.name,
          courseCode: courseCode,
          semester: '1st Sem', // Default to 1st Sem, admin can change
          year: currentYear,
          credits: subject.units,
          grades: {
            prelim: null,
            midterm: null,
            final: null
          },
          status: 'draft' // Draft status so admin can see and input grades
        }

        const response = await apiService.createGrade(gradeData)
        if (response.success) {
          createdGrades.push(response.data)
        }
      } catch (error) {
        console.error(`Error creating grade for subject ${subject.name}:`, error)
        if (window.showToast) {
          window.showToast({
            type: 'error',
            message: `Failed to submit subject: ${subject.name}`,
            duration: 3000
          })
        }
      }
    }

    if (createdGrades.length === 0) {
      if (window.showToast) {
        window.showToast({
          type: 'error',
          message: 'Failed to submit subjects. Please try again.',
          duration: 3000
        })
      }
      setLoading(false)
      return
    }

    setSubmitted(true)

    if (window.showToast) {
      window.showToast({
        type: 'success',
        message: 'Subject submission completed successfully! Admin can now input your grades.',
        duration: 5000
      })
    }

    setLoading(false)
  }

  const handleEdit = () => {
    setSubmitted(false)
  }

  const totalUnits = subjects.reduce((sum, subject) => {
    const units = parseInt(subject.units) || 0
    return sum + units
  }, 0)

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <div className="bg-green-100 p-3 rounded-full">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Subject Submission Complete</h1>
            <p className="text-gray-600">Your subjects have been submitted to the admin for grade input.</p>
          </div>

          {/* Submitted Subjects */}
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Submitted Subjects</h2>
            <div className="space-y-4">
              {subjects.map((subject) => (
                <div key={subject.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">{subject.name}</h3>
                    <p className="text-sm text-gray-600">{subject.units} units</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex justify-between items-center">
                <span className="font-medium text-gray-900">Total Units:</span>
                <span className="font-bold text-blue-600">{totalUnits}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-center space-x-4">
            <button
              onClick={handleEdit}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
            >
              <BookOpen className="h-4 w-4 mr-2" />
              Edit Subjects
            </button>
            <button
              onClick={() => navigate('/student/grades')}
              className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              View Grades
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-blue-100 p-3 rounded-full">
              <BookOpen className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Subject & Unit Submission</h1>
          <p className="text-gray-600">Please submit your enrolled subjects and their corresponding units.</p>
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-start">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
            <div>
              <h3 className="font-medium text-blue-900 mb-1">Instructions</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Add all subjects you are currently enrolled in</li>
                <li>• Enter the correct number of units for each subject</li>
                <li>• You can add or remove subjects as needed</li>
                <li>• Once submitted, the admin will input your grades</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Subject Form */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Your Subjects</h2>
            <button
              onClick={addSubject}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Subject
            </button>
          </div>

          <div className="space-y-4">
            {subjects.map((subject, index) => (
              <div key={subject.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Subject Name
                  </label>
                  <input
                    type="text"
                    value={subject.name}
                    onChange={(e) => updateSubject(subject.id, 'name', e.target.value)}
                    placeholder="e.g., Mathematics 101"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Units
                  </label>
                  <input
                    type="number"
                    value={subject.units}
                    onChange={(e) => updateSubject(subject.id, 'units', e.target.value)}
                    placeholder="e.g., 3"
                    min="1"
                    max="6"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div className="flex items-end">
                  {subjects.length > 1 && (
                    <button
                      onClick={() => removeSubject(subject.id)}
                      className="px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors flex items-center"
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Total Units */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="flex justify-between items-center">
              <span className="font-medium text-gray-900">Total Units:</span>
              <span className="font-bold text-blue-600">{totalUnits}</span>
            </div>
          </div>

          {/* Submit Button */}
          <div className="mt-6 flex justify-center">
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Submitting...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Submit Subjects
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default StudentSubjectSubmission
