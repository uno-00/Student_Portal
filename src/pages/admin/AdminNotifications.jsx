import { useState } from 'react'
import { 
  Bell, 
  Send, 
  Plus, 
  Edit, 
  Trash2, 
  Users, 
  Mail,
  Calendar,
  Eye,
  Save,
  X
} from 'lucide-react'
import emailService from '../../services/emailService'

const AdminNotifications = () => {
  const [activeTab, setActiveTab] = useState('compose')
  const [showComposeModal, setShowComposeModal] = useState(false)
  const [editingNotification, setEditingNotification] = useState(null)

  // Mock data - replace with real API calls
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: 'Grade Release Notification',
      message: 'Grades for 1st Sem 2024 semester have been posted. Students can now view their final grades in the portal.',
      type: 'grade_release',
      recipients: 'all_students',
      sentDate: '2024-12-01T10:30:00Z',
      status: 'sent',
      readCount: 1247,
      totalRecipients: 1247
    },
    {
      id: 2,
      title: 'Registration Opens Soon',
      message: 'Registration for 2nd Sem 2025 semester will open on December 15th at 8:00 AM. Please prepare your course selections.',
      type: 'registration',
      recipients: 'all_students',
      sentDate: '2024-11-30T14:20:00Z',
      status: 'sent',
      readCount: 1189,
      totalRecipients: 1247
    },
    {
      id: 3,
      title: 'Maintenance Notice',
      message: 'The student portal will undergo maintenance on Sunday, December 8th from 2:00 AM to 6:00 AM EST.',
      type: 'system',
      recipients: 'all_students',
      sentDate: '2024-11-29T11:00:00Z',
      status: 'sent',
      readCount: 1156,
      totalRecipients: 1247
    },
    {
      id: 4,
      title: 'Draft: Assignment Due Reminder',
      message: 'This is a draft notification for upcoming assignment deadlines.',
      type: 'assignment',
      recipients: 'specific_students',
      sentDate: null,
      status: 'draft',
      readCount: 0,
      totalRecipients: 0
    }
  ])

  const [newNotification, setNewNotification] = useState({
    title: '',
    message: '',
    type: 'general',
    recipients: 'all_students',
    scheduledDate: '',
    immediate: true
  })

  const notificationTypes = [
    { value: 'general', label: 'General' },
    { value: 'grade_release', label: 'Grade Release' },
    { value: 'registration', label: 'Registration' },
    { value: 'assignment', label: 'Assignment' },
    { value: 'system', label: 'System' }
  ]

  const recipientTypes = [
    { value: 'all_students', label: 'All Students' },
    { value: 'specific_students', label: 'Specific Students' },
    { value: 'pending_students', label: 'Pending Students Only' },
    { value: 'approved_students', label: 'Approved Students Only' }
  ]

  const tabs = [
    { value: 'compose', label: 'Compose', icon: Plus },
    { value: 'sent', label: 'Sent', icon: Send },
    { value: 'drafts', label: 'Drafts', icon: Edit }
  ]

  const getStatusColor = (status) => {
    switch (status) {
      case 'sent':
        return 'bg-green-100 text-green-800'
      case 'draft':
        return 'bg-yellow-100 text-yellow-800'
      case 'scheduled':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getTypeColor = (type) => {
    switch (type) {
      case 'grade_release':
        return 'bg-purple-100 text-purple-800'
      case 'registration':
        return 'bg-blue-100 text-blue-800'
      case 'assignment':
        return 'bg-orange-100 text-orange-800'
      case 'system':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'Not sent'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const handleSendNotification = async () => {
    if (newNotification.title && newNotification.message) {
      const notification = {
        id: Date.now(),
        ...newNotification,
        sentDate: new Date().toISOString(),
        status: 'sent',
        readCount: 0,
        totalRecipients: 1247 // Mock count
      }
      
      // Send email notification
      try {
        // Get all approved students from localStorage
        const approvedStudents = JSON.parse(localStorage.getItem('approvedStudents') || '[]')
        const recipients = approvedStudents.map(student => student.email)
        
        if (recipients.length === 0) {
          // Fallback to mock recipients if no approved students
          recipients.push('student@example.com')
        }
        
        await emailService.sendSystemNotification(
          recipients,
          newNotification.title,
          newNotification.message
        )
        
        // Store notification in student notifications localStorage
        const studentNotifications = JSON.parse(localStorage.getItem('studentNotifications') || '[]')
        const notificationForStudents = {
          id: Date.now() + Math.random(),
          title: newNotification.title,
          message: newNotification.message,
          type: newNotification.type,
          priority: 'high',
          timestamp: new Date().toISOString(),
          read: false,
          recipientEmail: null // null means all students
        }
        
        // Add to all approved students
        const notificationsToAdd = approvedStudents.map(student => ({
          ...notificationForStudents,
          id: Date.now() + Math.random() + student.id,
          recipientEmail: student.email
        }))
        
        const updatedStudentNotifications = [...studentNotifications, ...notificationsToAdd]
        localStorage.setItem('studentNotifications', JSON.stringify(updatedStudentNotifications))
        
        // Show success message
        if (window.showToast) {
          window.showToast({
            type: 'success',
            message: `Notification sent to ${recipients.length} students successfully!`,
            duration: 5000
          })
        }
      } catch (error) {
        console.error('Failed to send email notification:', error)
        if (window.showToast) {
          window.showToast({
            type: 'error',
            message: 'Failed to send notification. Please try again.',
            duration: 5000
          })
        }
      }
      
      setNotifications(prev => [notification, ...prev])
      setNewNotification({
        title: '',
        message: '',
        type: 'general',
        recipients: 'all_students',
        scheduledDate: '',
        immediate: true
      })
      setShowComposeModal(false)
    }
  }

  const handleSaveDraft = () => {
    if (newNotification.title && newNotification.message) {
      const notification = {
        id: Date.now(),
        ...newNotification,
        sentDate: null,
        status: 'draft',
        readCount: 0,
        totalRecipients: 0
      }
      setNotifications(prev => [notification, ...prev])
      setNewNotification({
        title: '',
        message: '',
        type: 'general',
        recipients: 'all_students',
        scheduledDate: '',
        immediate: true
      })
      setShowComposeModal(false)
    }
  }

  const handleDeleteNotification = (id) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id))
  }

  const filteredNotifications = notifications.filter(notification => {
    if (activeTab === 'sent') return notification.status === 'sent'
    if (activeTab === 'drafts') return notification.status === 'draft'
    return true
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Bell className="h-8 w-8 mr-3" />
            Notifications
          </h1>
          <p className="text-gray-600">Send notifications and manage communication with students</p>
        </div>
        <button
          onClick={() => setShowComposeModal(true)}
          className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus className="h-4 w-4 mr-2" />
          Compose
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {tabs.map(tab => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.value}
                  onClick={() => setActiveTab(tab.value)}
                  className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.value
                      ? 'border-green-500 text-green-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {tab.label}
                </button>
              )
            })}
          </nav>
        </div>

        <div className="p-6">
          {/* Notifications List */}
          <div className="space-y-4">
            {filteredNotifications.map((notification) => (
              <div key={notification.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{notification.title}</h3>
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(notification.status)}`}>
                        {notification.status}
                      </span>
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${getTypeColor(notification.type)}`}>
                        {notification.type.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-3">{notification.message}</p>
                    <div className="flex items-center space-x-6 text-sm text-gray-500">
                      <div className="flex items-center">
                        <Users className="h-4 w-4 mr-1" />
                        {notification.recipients.replace('_', ' ')}
                      </div>
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {formatDate(notification.sentDate)}
                      </div>
                      {notification.status === 'sent' && (
                        <div className="flex items-center">
                          <Mail className="h-4 w-4 mr-1" />
                          {notification.readCount}/{notification.totalRecipients} read
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => setEditingNotification(notification)}
                      className="text-blue-600 hover:text-blue-900"
                      title="View Details"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    {notification.status === 'draft' && (
                      <button
                        onClick={() => setEditingNotification(notification)}
                        className="text-green-600 hover:text-green-900"
                        title="Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteNotification(notification.id)}
                      className="text-red-600 hover:text-red-900"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredNotifications.length === 0 && (
            <div className="text-center py-12">
              <Bell className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No notifications found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {activeTab === 'compose' 
                  ? 'Start by composing a new notification.'
                  : `No ${activeTab} notifications found.`
                }
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Compose Modal */}
      {showComposeModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-2/3 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Compose Notification</h3>
                <button
                  onClick={() => setShowComposeModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Title</label>
                  <input
                    type="text"
                    value={newNotification.title}
                    onChange={(e) => setNewNotification({...newNotification, title: e.target.value})}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                    placeholder="Enter notification title"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Message</label>
                  <textarea
                    rows={4}
                    value={newNotification.message}
                    onChange={(e) => setNewNotification({...newNotification, message: e.target.value})}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                    placeholder="Enter notification message"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Type</label>
                    <select
                      value={newNotification.type}
                      onChange={(e) => setNewNotification({...newNotification, type: e.target.value})}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                    >
                      {notificationTypes.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Recipients</label>
                    <select
                      value={newNotification.recipients}
                      onChange={(e) => setNewNotification({...newNotification, recipients: e.target.value})}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                    >
                      {recipientTypes.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={newNotification.immediate}
                      onChange={(e) => setNewNotification({...newNotification, immediate: e.target.checked})}
                      className="rounded border-gray-300 text-green-600 shadow-sm focus:border-green-300 focus:ring focus:ring-green-200 focus:ring-opacity-50"
                    />
                    <span className="ml-2 text-sm text-gray-700">Send immediately</span>
                  </label>
                </div>
                
                {!newNotification.immediate && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Schedule Date</label>
                    <input
                      type="datetime-local"
                      value={newNotification.scheduledDate}
                      onChange={(e) => setNewNotification({...newNotification, scheduledDate: e.target.value})}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t mt-6">
                <button
                  onClick={() => setShowComposeModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveDraft}
                  className="px-4 py-2 border border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50 transition-colors"
                >
                  Save Draft
                </button>
                <button
                  onClick={handleSendNotification}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Send Notification
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Send className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Sent</p>
              <p className="text-2xl font-bold text-gray-900">
                {notifications.filter(n => n.status === 'sent').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Edit className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Drafts</p>
              <p className="text-2xl font-bold text-gray-900">
                {notifications.filter(n => n.status === 'draft').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Mail className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Recipients</p>
              <p className="text-2xl font-bold text-gray-900">
                {notifications.reduce((sum, n) => sum + n.totalRecipients, 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Eye className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Read Rate</p>
              <p className="text-2xl font-bold text-gray-900">
                {(() => {
                  const sentNotifications = notifications.filter(n => n.status === 'sent')
                  if (sentNotifications.length === 0) return '0%'
                  const totalRead = sentNotifications.reduce((sum, n) => sum + n.readCount, 0)
                  const totalSent = sentNotifications.reduce((sum, n) => sum + n.totalRecipients, 0)
                  return totalSent > 0 ? Math.round((totalRead / totalSent) * 100) + '%' : '0%'
                })()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminNotifications
