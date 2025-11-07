// Email notification service
// In a real application, this would integrate with email providers like SendGrid, AWS SES, etc.

class EmailService {
  constructor() {
    this.templates = {
      accountApproved: {
        subject: 'Account Approved - Student Portal Access Granted',
        template: (studentName) => `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
              <h1 style="color: white; margin: 0;">Student Portal</h1>
            </div>
            <div style="padding: 30px; background: #f8f9fa;">
              <h2 style="color: #333; margin-bottom: 20px;">Welcome, ${studentName}!</h2>
              <p style="color: #666; line-height: 1.6;">
                Great news! Your student account has been approved and you now have full access to the Student Portal.
              </p>
              <div style="background: #d4edda; border: 1px solid #c3e6cb; border-radius: 8px; padding: 20px; margin: 20px 0;">
                <h3 style="color: #155724; margin: 0 0 10px 0;">✅ Account Status: Approved</h3>
                <p style="color: #155724; margin: 0;">You can now access all portal features including grades, notifications, and profile management.</p>
              </div>
              <p style="color: #666; line-height: 1.6;">
                <strong>Next Steps:</strong><br>
                • Log in to your account using your registered email and password<br>
                • Complete your profile information<br>
                • Check your dashboard for any pending assignments or announcements
              </p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="https://studentportal.com/student/login" 
                   style="background: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">
                  Access Student Portal
                </a>
              </div>
              <p style="color: #999; font-size: 14px; text-align: center; margin-top: 30px;">
                If you have any questions, please contact the registrar's office.
              </p>
            </div>
          </div>
        `
      },
      
      gradeRelease: {
        subject: 'New Grades Available - Student Portal',
        template: (studentName, courseName, semester) => `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
              <h1 style="color: white; margin: 0;">Student Portal</h1>
            </div>
            <div style="padding: 30px; background: #f8f9fa;">
              <h2 style="color: #333; margin-bottom: 20px;">New Grades Posted, ${studentName}!</h2>
              <p style="color: #666; line-height: 1.6;">
                Your grades for the ${semester} semester have been posted and are now available in your student portal.
              </p>
              <div style="background: #d1ecf1; border: 1px solid #bee5eb; border-radius: 8px; padding: 20px; margin: 20px 0;">
                <h3 style="color: #0c5460; margin: 0 0 10px 0;">📊 Grade Release Notification</h3>
                <p style="color: #0c5460; margin: 0;">${courseName} grades are now available for viewing.</p>
              </div>
              <p style="color: #666; line-height: 1.6;">
                <strong>What you can do:</strong><br>
                • View your detailed grade breakdown<br>
                • Check your updated GPA<br>
                • Download grade reports<br>
                • Contact instructors if you have questions
              </p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="https://studentportal.com/student/grades" 
                   style="background: #28a745; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">
                  View My Grades
                </a>
              </div>
              <p style="color: #999; font-size: 14px; text-align: center; margin-top: 30px;">
                Keep checking the portal for updates on other courses.
              </p>
            </div>
          </div>
        `
      },
      
      accountRejected: {
        subject: 'Account Registration Update - Student Portal',
        template: (studentName, reason) => `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
              <h1 style="color: white; margin: 0;">Student Portal</h1>
            </div>
            <div style="padding: 30px; background: #f8f9fa;">
              <h2 style="color: #333; margin-bottom: 20px;">Registration Update, ${studentName}</h2>
              <p style="color: #666; line-height: 1.6;">
                We have reviewed your student account registration and need to provide you with an update.
              </p>
              <div style="background: #f8d7da; border: 1px solid #f5c6cb; border-radius: 8px; padding: 20px; margin: 20px 0;">
                <h3 style="color: #721c24; margin: 0 0 10px 0;">⚠️ Registration Requires Attention</h3>
                <p style="color: #721c24; margin: 0;">${reason || 'Please contact the registrar\'s office for more information.'}</p>
              </div>
              <p style="color: #666; line-height: 1.6;">
                <strong>Next Steps:</strong><br>
                • Contact the registrar's office to discuss your application<br>
                • Submit any required additional documentation<br>
                • Reapply if necessary after addressing the issues
              </p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="https://studentportal.com/student/register" 
                   style="background: #6c757d; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">
                  Reapply for Account
                </a>
              </div>
              <p style="color: #999; font-size: 14px; text-align: center; margin-top: 30px;">
                We appreciate your interest in joining our institution.
              </p>
            </div>
          </div>
        `
      }
    }
  }

  // Mock email sending function
  async sendEmail(to, subject, htmlContent) {
    // In a real application, this would integrate with an email service
    console.log('📧 Email sent:', {
      to,
      subject,
      htmlContent: htmlContent.substring(0, 100) + '...'
    })
    
    // Simulate email sending delay
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    return {
      success: true,
      messageId: `msg_${Date.now()}`,
      timestamp: new Date().toISOString()
    }
  }

  // Send account approval notification
  async sendAccountApprovedNotification(studentEmail, studentName) {
    const template = this.templates.accountApproved
    const htmlContent = template.template(studentName)
    
    return await this.sendEmail(
      studentEmail,
      template.subject,
      htmlContent
    )
  }

  // Send grade release notification
  async sendGradeReleaseNotification(studentEmail, studentName, courseName, semester) {
    // Store notification in localStorage for in-app display
    const existingNotifications = JSON.parse(localStorage.getItem('studentNotifications') || '[]')
    
    const notification = {
      id: Date.now() + Math.random(),
      type: 'grade',
      title: 'New Grades Released!',
      message: `New grades for ${courseName} (${semester}) have been released. Check your grades section.`,
      timestamp: new Date().toISOString(),
      read: false,
      recipientEmail: studentEmail
    }
    
    existingNotifications.push(notification)
    localStorage.setItem('studentNotifications', JSON.stringify(existingNotifications))
    
    // Also send email
    const template = this.templates.gradeRelease
    const htmlContent = template.template(studentName, courseName, semester)
    
    return await this.sendEmail(
      studentEmail,
      template.subject,
      htmlContent
    )
  }

  // Send account rejection notification
  async sendAccountRejectedNotification(studentEmail, studentName, reason) {
    const template = this.templates.accountRejected
    const htmlContent = template.template(studentName, reason)
    
    return await this.sendEmail(
      studentEmail,
      template.subject,
      htmlContent
    )
  }

  // Send bulk notifications (for grade releases to multiple students)
  async sendBulkNotifications(notifications) {
    const results = []
    
    for (const notification of notifications) {
      try {
        const result = await this.sendEmail(
          notification.email,
          notification.subject,
          notification.htmlContent
        )
        results.push({ ...result, email: notification.email, success: true })
      } catch (error) {
        results.push({ 
          email: notification.email, 
          success: false, 
          error: error.message 
        })
      }
    }
    
    return results
  }

  // Send system notification (for admin announcements)
  async sendSystemNotification(recipients, subject, message) {
    // Store notification in localStorage for in-app display
    const existingNotifications = JSON.parse(localStorage.getItem('studentNotifications') || '[]')
    
    // Add notification for each recipient
    recipients.forEach(email => {
      const notification = {
        id: Date.now() + Math.random(),
        type: 'system',
        title: subject,
        message: message,
        timestamp: new Date().toISOString(),
        read: false,
        recipientEmail: email
      }
      existingNotifications.push(notification)
    })
    
    localStorage.setItem('studentNotifications', JSON.stringify(existingNotifications))
    
    // Also send email (mock)
    const notifications = recipients.map(email => ({
      email,
      subject,
      htmlContent: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0;">Student Portal</h1>
          </div>
          <div style="padding: 30px; background: #f8f9fa;">
            <h2 style="color: #333; margin-bottom: 20px;">${subject}</h2>
            <div style="background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 8px; padding: 20px; margin: 20px 0;">
              <p style="color: #856404; margin: 0; line-height: 1.6;">${message}</p>
            </div>
            <div style="text-align: center; margin: 30px 0;">
              <a href="https://studentportal.com/student/dashboard" 
                 style="background: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">
                View Portal
              </a>
            </div>
          </div>
        </div>
      `
    }))
    
    return await this.sendBulkNotifications(notifications)
  }
}

// Create singleton instance
const emailService = new EmailService()

export default emailService
