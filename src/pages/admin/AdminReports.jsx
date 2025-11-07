import { useState } from 'react'
import { 
  FileText, 
  Download, 
  Calendar, 
  TrendingUp, 
  Users, 
  BookOpen,
  BarChart3,
  PieChart,
  Filter
} from 'lucide-react'

const AdminReports = () => {
  const [selectedReport, setSelectedReport] = useState('overview')
  const [selectedPeriod, setSelectedPeriod] = useState('current-semester')
  const [selectedFormat, setSelectedFormat] = useState('pdf')

  // Mock data - replace with real API calls
  const reportData = {
    overview: {
      totalStudents: 1247,
      activeStudents: 1189,
      pendingApprovals: 23,
      totalCourses: 45,
      averageGPA: 3.2,
      gradeDistribution: {
        'A': 285,
        'B': 456,
        'C': 312,
        'D': 134,
        'F': 60
      }
    },
    enrollment: {
      bySemester: [
        { semester: '1st Sem 2024', students: 1247 },
        { semester: '2nd Sem 2024', students: 1189 },
        { semester: '1st Sem 2023', students: 1156 },
        { semester: '2nd Sem 2023', students: 1098 }
      ],
      byDepartment: [
        { department: 'Mathematics', students: 234 },
        { department: 'Physics', students: 189 },
        { department: 'English', students: 156 },
        { department: 'Computer Science', students: 298 },
        { department: 'Biology', students: 201 },
        { department: 'Chemistry', students: 169 }
      ]
    },
    grades: {
      averageByCourse: [
        { course: 'Mathematics 101', average: 78.5, students: 145 },
        { course: 'Physics 201', average: 82.3, students: 98 },
        { course: 'English 102', average: 85.7, students: 134 },
        { course: 'Computer Science 101', average: 79.2, students: 156 },
        { course: 'Biology 101', average: 81.1, students: 112 }
      ],
      trends: [
        { month: 'Sep', average: 79.2 },
        { month: 'Oct', average: 81.5 },
        { month: 'Nov', average: 82.8 },
        { month: 'Dec', average: 83.1 }
      ]
    }
  }

  const reportTypes = [
    { value: 'overview', label: 'Overview Report', icon: BarChart3 },
    { value: 'enrollment', label: 'Enrollment Report', icon: Users },
    { value: 'grades', label: 'Grade Analysis', icon: BookOpen },
    { value: 'students', label: 'Student Performance', icon: TrendingUp }
  ]

  const periods = [
    { value: 'current-semester', label: 'Current Semester' },
    { value: 'last-semester', label: 'Last Semester' },
    { value: 'current-year', label: 'Current Academic Year' },
    { value: 'custom', label: 'Custom Period' }
  ]

  const formats = [
    { value: 'pdf', label: 'PDF' },
    { value: 'excel', label: 'Excel' },
    { value: 'csv', label: 'CSV' }
  ]

  const generateReport = () => {
    // Mock report generation - replace with real API call
    console.log('Generating report:', {
      type: selectedReport,
      period: selectedPeriod,
      format: selectedFormat
    })
    
    // Simulate download
    alert(`Report generated successfully! Downloading ${selectedFormat.toUpperCase()} report.`)
  }

  const renderOverviewReport = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Students</p>
              <p className="text-2xl font-bold text-gray-900">{reportData.overview.totalStudents}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <BookOpen className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Students</p>
              <p className="text-2xl font-bold text-gray-900">{reportData.overview.activeStudents}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Calendar className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending Approvals</p>
              <p className="text-2xl font-bold text-gray-900">{reportData.overview.pendingApprovals}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <BookOpen className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Courses</p>
              <p className="text-2xl font-bold text-gray-900">{reportData.overview.totalCourses}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-indigo-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Average GPA</p>
              <p className="text-2xl font-bold text-gray-900">{reportData.overview.averageGPA}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Grade Distribution</h3>
        <div className="grid grid-cols-5 gap-4">
          {Object.entries(reportData.overview.gradeDistribution).map(([grade, count]) => (
            <div key={grade} className="text-center">
              <div className="text-2xl font-bold text-gray-900">{count}</div>
              <div className="text-sm text-gray-600">Grade {grade}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  const renderEnrollmentReport = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Enrollment by Semester</h3>
        <div className="space-y-3">
          {reportData.enrollment.bySemester.map((item, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-900">{item.semester}</span>
              <span className="text-lg font-bold text-blue-600">{item.students} students</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Enrollment by Department</h3>
        <div className="space-y-3">
          {reportData.enrollment.byDepartment.map((item, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-900">{item.department}</span>
              <span className="text-lg font-bold text-green-600">{item.students} students</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  const renderGradesReport = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Average Grades by Course</h3>
        <div className="space-y-3">
          {reportData.grades.averageByCourse.map((item, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <span className="font-medium text-gray-900">{item.course}</span>
                <span className="ml-2 text-sm text-gray-600">({item.students} students)</span>
              </div>
              <span className="text-lg font-bold text-purple-600">{item.average}%</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Grade Trends</h3>
        <div className="space-y-3">
          {reportData.grades.trends.map((item, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-900">{item.month}</span>
              <span className="text-lg font-bold text-indigo-600">{item.average}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  const renderReportContent = () => {
    switch (selectedReport) {
      case 'overview':
        return renderOverviewReport()
      case 'enrollment':
        return renderEnrollmentReport()
      case 'grades':
        return renderGradesReport()
      default:
        return (
          <div className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Select a report type</h3>
            <p className="mt-1 text-sm text-gray-500">
              Choose from the available report types to view detailed analytics.
            </p>
          </div>
        )
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <FileText className="h-8 w-8 mr-3" />
            Reports & Analytics
          </h1>
          <p className="text-gray-600">Generate comprehensive reports and view analytics</p>
        </div>
        <button
          onClick={generateReport}
          className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Download className="h-4 w-4 mr-2" />
          Generate Report
        </button>
      </div>

      {/* Report Configuration */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Report Type</label>
            <select
              value={selectedReport}
              onChange={(e) => setSelectedReport(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
            >
              {reportTypes.map(report => (
                <option key={report.value} value={report.value}>
                  {report.label}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Time Period</label>
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
            >
              {periods.map(period => (
                <option key={period.value} value={period.value}>
                  {period.label}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Export Format</label>
            <select
              value={selectedFormat}
              onChange={(e) => setSelectedFormat(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
            >
              {formats.map(format => (
                <option key={format.value} value={format.value}>
                  {format.label}
                </option>
              ))}
            </select>
          </div>
          
          <div className="flex items-end">
            <button
              onClick={generateReport}
              className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Download className="h-4 w-4 mr-2" />
              Generate
            </button>
          </div>
        </div>
      </div>

      {/* Report Content */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center">
            {(() => {
              const reportType = reportTypes.find(r => r.value === selectedReport)
              const Icon = reportType?.icon || FileText
              return <Icon className="h-5 w-5 mr-2 text-gray-500" />
            })()}
            <h2 className="text-lg font-semibold text-gray-900">
              {reportTypes.find(r => r.value === selectedReport)?.label || 'Report'}
            </h2>
          </div>
        </div>
        <div className="p-6">
          {renderReportContent()}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <BarChart3 className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Reports Generated</p>
              <p className="text-2xl font-bold text-gray-900">24</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Download className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Downloads This Month</p>
              <p className="text-2xl font-bold text-gray-900">156</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <PieChart className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Data Points</p>
              <p className="text-2xl font-bold text-gray-900">12,847</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminReports
