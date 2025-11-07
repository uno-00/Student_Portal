import { useState } from 'react'
import { 
  Upload, 
  FileSpreadsheet, 
  Download, 
  CheckCircle, 
  AlertCircle,
  X,
  FileText,
  Users,
  BookOpen
} from 'lucide-react'

const AdminUploadGrades = () => {
  const [uploadStep, setUploadStep] = useState('upload') // upload, preview, confirm
  const [uploadedFile, setUploadedFile] = useState(null)
  const [fileData, setFileData] = useState([])
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  // Mock data for preview
  const [previewData] = useState([
    {
      studentId: 'S001',
      studentName: 'John Doe',
      course: 'Mathematics 101',
      assignment: 'Midterm Exam',
      points: 85,
      maxPoints: 100,
      grade: 'B'
    },
    {
      studentId: 'S002',
      studentName: 'Jane Smith',
      course: 'Physics 201',
      assignment: 'Lab Report',
      points: 92,
      maxPoints: 100,
      grade: 'A-'
    },
    {
      studentId: 'S003',
      studentName: 'Mike Johnson',
      course: 'English 102',
      assignment: 'Research Paper',
      points: 78,
      maxPoints: 100,
      grade: 'C+'
    }
  ])

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      // Validate file type
      const validTypes = [
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'text/csv'
      ]
      
      if (!validTypes.includes(file.type)) {
        setError('Please select a valid Excel (.xlsx, .xls) or CSV file')
        return
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB')
        return
      }

      setUploadedFile(file)
      setError('')
      
      // Simulate file processing
      setLoading(true)
      setTimeout(() => {
        setFileData(previewData)
        setUploadStep('preview')
        setLoading(false)
        setSuccess('File uploaded and processed successfully!')
      }, 2000)
    }
  }

  const handleConfirmUpload = () => {
    setLoading(true)
    setUploadProgress(0)
    
    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          setLoading(false)
          setUploadStep('confirm')
          setSuccess('Grades uploaded successfully!')
          return 100
        }
        return prev + 10
      })
    }, 200)
  }

  const handleReset = () => {
    setUploadStep('upload')
    setUploadedFile(null)
    setFileData([])
    setUploadProgress(0)
    setError('')
    setSuccess('')
  }

  const downloadTemplate = () => {
    // Create CSV template
    const csvContent = [
      'Student ID,Student Name,Course,Assignment,Points,Max Points',
      'S001,John Doe,Mathematics 101,Midterm Exam,85,100',
      'S002,Jane Smith,Physics 201,Lab Report,92,100',
      'S003,Mike Johnson,English 102,Research Paper,78,100'
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'grade_template.csv'
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const getGradeColor = (grade) => {
    if (grade.startsWith('A')) return 'text-green-600 bg-green-100'
    if (grade.startsWith('B')) return 'text-blue-600 bg-blue-100'
    if (grade.startsWith('C')) return 'text-yellow-600 bg-yellow-100'
    if (grade.startsWith('D')) return 'text-orange-600 bg-orange-100'
    return 'text-red-600 bg-red-100'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Upload className="h-8 w-8 mr-3" />
            Upload Grades
          </h1>
          <p className="text-gray-600">Batch upload grades from Excel or CSV files</p>
        </div>
        <button
          onClick={downloadTemplate}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Download className="h-4 w-4 mr-2" />
          Download Template
        </button>
      </div>

      {/* Progress Steps */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex items-center justify-between">
          {[
            { step: 'upload', label: 'Upload File', icon: Upload },
            { step: 'preview', label: 'Preview Data', icon: FileText },
            { step: 'confirm', label: 'Confirm Upload', icon: CheckCircle }
          ].map((item, index) => {
            const Icon = item.icon
            const isActive = uploadStep === item.step
            const isCompleted = ['upload', 'preview', 'confirm'].indexOf(uploadStep) > index
            
            return (
              <div key={item.step} className="flex items-center">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                  isActive || isCompleted
                    ? 'bg-green-600 border-green-600 text-white'
                    : 'bg-gray-100 border-gray-300 text-gray-500'
                }`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="ml-3">
                  <p className={`text-sm font-medium ${
                    isActive ? 'text-green-600' : isCompleted ? 'text-green-600' : 'text-gray-500'
                  }`}>
                    {item.label}
                  </p>
                </div>
                {index < 2 && (
                  <div className={`w-16 h-0.5 mx-4 ${
                    isCompleted ? 'bg-green-600' : 'bg-gray-300'
                  }`} />
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Upload Step */}
      {uploadStep === 'upload' && (
        <div className="bg-white p-8 rounded-lg shadow">
          <div className="text-center">
            <FileSpreadsheet className="mx-auto h-16 w-16 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Upload Grade File</h3>
            <p className="text-gray-600 mb-6">
              Select an Excel (.xlsx, .xls) or CSV file containing student grades
            </p>
            
            {error && (
              <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                {error}
              </div>
            )}

            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8">
              <input
                type="file"
                id="gradeFile"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileUpload}
                className="hidden"
              />
              <label
                htmlFor="gradeFile"
                className="cursor-pointer flex flex-col items-center"
              >
                <Upload className="h-12 w-12 text-gray-400 mb-4" />
                <span className="text-lg font-medium text-gray-900 mb-2">
                  Click to upload or drag and drop
                </span>
                <span className="text-sm text-gray-500">
                  Excel (.xlsx, .xls) or CSV files up to 10MB
                </span>
              </label>
            </div>

            {loading && (
              <div className="mt-6">
                <div className="bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
                </div>
                <p className="text-sm text-gray-600 mt-2">Processing file...</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Preview Step */}
      {uploadStep === 'preview' && (
        <div className="space-y-6">
          {success && (
            <div className="p-4 bg-green-100 border border-green-400 text-green-700 rounded">
              {success}
            </div>
          )}

          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Preview Data</h3>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500">
                    {fileData.length} records found
                  </span>
                  <button
                    onClick={handleReset}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Student
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Course
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Assignment
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Score
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {fileData.map((row, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{row.studentName}</div>
                          <div className="text-sm text-gray-500">{row.studentId}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {row.course}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {row.assignment}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {row.points}/{row.maxPoints}
                          </div>
                          <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getGradeColor(row.grade)}`}>
                            {row.grade}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Valid
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="p-6 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <Users className="h-4 w-4 mr-1" />
                    {fileData.length} students
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <BookOpen className="h-4 w-4 mr-1" />
                    {new Set(fileData.map(row => row.course)).size} courses
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={handleReset}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmUpload}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Upload Grades
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Step */}
      {uploadStep === 'confirm' && (
        <div className="bg-white p-8 rounded-lg shadow">
          <div className="text-center">
            <CheckCircle className="mx-auto h-16 w-16 text-green-600 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Upload Complete!</h3>
            <p className="text-gray-600 mb-6">
              Grades have been successfully uploaded and processed.
            </p>
            
            <div className="bg-green-50 p-4 rounded-lg mb-6">
              <div className="flex items-center justify-center space-x-4 text-sm">
                <div className="flex items-center text-green-700">
                  <Users className="h-4 w-4 mr-1" />
                  {fileData.length} students updated
                </div>
                <div className="flex items-center text-green-700">
                  <BookOpen className="h-4 w-4 mr-1" />
                  {new Set(fileData.map(row => row.course)).size} courses affected
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center space-x-3">
              <button
                onClick={handleReset}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Upload Another File
              </button>
              <button
                onClick={() => window.location.href = '/admin/grades'}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                View Grades
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="bg-blue-50 p-6 rounded-lg">
        <h3 className="text-lg font-semibold text-blue-900 mb-4">File Format Requirements</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
          <div>
            <h4 className="font-medium mb-2">Required Columns:</h4>
            <ul className="space-y-1">
              <li>• Student ID</li>
              <li>• Student Name</li>
              <li>• Course</li>
              <li>• Assignment</li>
              <li>• Points</li>
              <li>• Max Points</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-2">Tips:</h4>
            <ul className="space-y-1">
              <li>• Use the template for correct format</li>
              <li>• Ensure Student IDs match existing records</li>
              <li>• Points should be numeric values</li>
              <li>• Max 1000 records per upload</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminUploadGrades
