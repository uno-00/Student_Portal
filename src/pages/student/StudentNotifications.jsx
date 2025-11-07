import { useState, useEffect } from 'react'
import { Bell, Mail, AlertCircle, CheckCircle, Info, Filter, Check } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

const StudentNotifications = () => {
  const { user } = useAuth()
  const [filter, setFilter] = useState('all')
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    // Load notifications from localStorage
    const storedNotifications = JSON.parse(localStorage.getItem('studentNotifications') || '[]')
    
    // Filter notifications for current user
    const userNotifications = storedNotifications.filter(notif => 
      notif.recipientEmail === user?.email || !notif.recipientEmail
    )
    
    setNotifications(userNotifications)
  }, [user])

  const filters = [
    { value: 'all', label: 'All Notifications' },
    { value: 'grade', label: 'Grades' },
    { value: 'assignment', label: 'Assignments' },
    { value: 'system', label: 'System' }
  ]

  const filteredNotifications = filter === 'all' 
    ? notifications 
    : notifications.filter(n => n.type === filter)

  const unreadCount = notifications.filter(n => !n.read).length

  const markAsRead = (id) => {
    // Update local state
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id 
          ? { ...notification, read: true }
          : notification
      )
    )
    
    // Update localStorage
    const storedNotifications = JSON.parse(localStorage.getItem('studentNotifications') || '[]')
    const updatedNotifications = storedNotifications.map(notification =>
      notification.id === id 
        ? { ...notification, read: true }
        : notification
    )
    localStorage.setItem('studentNotifications', JSON.stringify(updatedNotifications))
  }

  const markAllAsRead = () => {
    // Update local state
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, read: true }))
    )
    
    // Update localStorage
    const storedNotifications = JSON.parse(localStorage.getItem('studentNotifications') || '[]')
    const updatedNotifications = storedNotifications.map(notification => 
      notification.recipientEmail === user?.email || !notification.recipientEmail
        ? { ...notification, read: true }
        : notification
    )
    localStorage.setItem('studentNotifications', JSON.stringify(updatedNotifications))
  }

  const getIcon = (type) => {
    switch (type) {
      case 'grade':
        return <CheckCircle className="h-5 w-5" />
      case 'assignment':
        return <AlertCircle className="h-5 w-5" />
      case 'system':
        return <Info className="h-5 w-5" />
      default:
        return <Bell className="h-5 w-5" />
    }
  }

  const getIconColor = (type, priority) => {
    if (type === 'grade') return 'text-green-600'
    if (type === 'assignment') return 'text-orange-600'
    if (type === 'system') return 'text-blue-600'
    return 'text-gray-600'
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800'
      case 'low':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return 'Just now'
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`
    if (diffInHours < 48) return 'Yesterday'
    return date.toLocaleDateString()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Bell className="h-8 w-8 mr-3" />
            Notifications
          </h1>
          <p className="text-gray-600">
            Stay updated with your academic progress and important announcements
            {unreadCount > 0 && (
              <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                {unreadCount} unread
              </span>
            )}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Check className="h-4 w-4 mr-2" />
            Mark All as Read
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex items-center space-x-4">
          <Filter className="h-5 w-5 text-gray-500" />
          <div className="flex space-x-2">
            {filters.map(filterOption => (
              <button
                key={filterOption.value}
                onClick={() => setFilter(filterOption.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === filterOption.value
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {filterOption.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-4">
        {filteredNotifications.map((notification) => (
          <div
            key={notification.id}
            className={`bg-white rounded-lg shadow transition-all duration-200 ${
              notification.read ? 'opacity-75' : 'border-l-4 border-blue-500'
            }`}
          >
            <div className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4 flex-1">
                  <div className={`flex-shrink-0 ${getIconColor(notification.type, notification.priority)}`}>
                    {getIcon(notification.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className={`text-lg font-semibold ${notification.read ? 'text-gray-600' : 'text-gray-900'}`}>
                        {notification.title}
                      </h3>
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(notification.priority)}`}>
                        {notification.priority}
                      </span>
                      {!notification.read && (
                        <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                      )}
                    </div>
                    <p className={`text-sm ${notification.read ? 'text-gray-500' : 'text-gray-700'}`}>
                      {notification.message}
                    </p>
                    <p className="text-xs text-gray-400 mt-2">
                      {formatTimestamp(notification.timestamp)}
                    </p>
                  </div>
                </div>
                {!notification.read && (
                  <button
                    onClick={() => markAsRead(notification.id)}
                    className="flex-shrink-0 ml-4 px-3 py-1 text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors"
                  >
                    Mark as Read
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredNotifications.length === 0 && (
        <div className="text-center py-12">
          <Mail className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No notifications found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {filter === 'all' 
              ? 'You\'re all caught up! No notifications at this time.'
              : `No ${filter} notifications found.`
            }
          </p>
        </div>
      )}
    </div>
  )
}

export default StudentNotifications
