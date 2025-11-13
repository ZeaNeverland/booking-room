import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { sendTestEmail, sendBookingStatusEmail } from '@/lib/emailService';
import { toast } from 'sonner';
import { Mail, CheckCircle, XCircle } from 'lucide-react';

const EmailTest: React.FC = () => {
  const [testEmail, setTestEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [testBookingData, setTestBookingData] = useState({
    user_name: 'John Doe',
    user_email: '',
    room_name: 'Ruang Meeting A',
    booking_date: '15 November 2025',
    start_time: '09:00',
    end_time: '11:00',
    event_name: 'Team Meeting',
    status: 'approved' as 'approved' | 'rejected'
  });

  const handleTestSimpleEmail = async () => {
    if (!testEmail) {
      toast.error('Please enter an email address');
      return;
    }

    setLoading(true);
    try {
      const success = await sendTestEmail(testEmail);
      if (success) {
        toast.success('Test email sent successfully! Check your inbox.');
      } else {
        toast.error('Failed to send test email. Check console for details.');
      }
    } catch (error) {
      console.error('Error sending test email:', error);
      toast.error('Error sending test email');
    } finally {
      setLoading(false);
    }
  };

  const handleTestBookingEmail = async (status: 'approved' | 'rejected') => {
    if (!testBookingData.user_email) {
      toast.error('Please enter an email address');
      return;
    }

    setLoading(true);
    try {
      const success = await sendBookingStatusEmail({
        ...testBookingData,
        status
      });
      
      if (success) {
        toast.success(`${status === 'approved' ? 'Approval' : 'Rejection'} email sent successfully!`);
      } else {
        toast.error('Failed to send booking email. Check console for details.');
      }
    } catch (error) {
      console.error('Error sending booking email:', error);
      toast.error('Error sending booking email');
    } finally {
      setLoading(false);
    }
  };

  // Check if EmailJS is configured
  const isEmailJSConfigured = () => {
    return !!(
      import.meta.env.VITE_EMAILJS_SERVICE_ID &&
      import.meta.env.VITE_EMAILJS_TEMPLATE_ID &&
      import.meta.env.VITE_EMAILJS_PUBLIC_KEY
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Email Configuration Test
          </CardTitle>
          <CardDescription>
            Test your EmailJS configuration and send sample emails
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isEmailJSConfigured() ? (
            <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span className="text-sm text-green-700 dark:text-green-400">
                EmailJS is configured correctly
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <XCircle className="h-5 w-5 text-red-600" />
              <div className="flex-1 text-sm text-red-700 dark:text-red-400">
                <p className="font-semibold">EmailJS is not configured</p>
                <p className="mt-1">
                  Please set the following environment variables in your .env file:
                </p>
                <ul className="mt-2 ml-4 list-disc space-y-1">
                  <li>VITE_EMAILJS_SERVICE_ID</li>
                  <li>VITE_EMAILJS_TEMPLATE_ID</li>
                  <li>VITE_EMAILJS_PUBLIC_KEY</li>
                </ul>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Test Simple Email</CardTitle>
          <CardDescription>
            Send a basic test email to verify EmailJS setup
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="test-email">Email Address</Label>
            <Input
              id="test-email"
              type="email"
              placeholder="your.email@example.com"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
            />
          </div>
          <Button 
            onClick={handleTestSimpleEmail} 
            disabled={loading || !isEmailJSConfigured()}
          >
            {loading ? 'Sending...' : 'Send Test Email'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Test Booking Status Email</CardTitle>
          <CardDescription>
            Send a sample booking approval/rejection email
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="booking-email">Email Address</Label>
              <Input
                id="booking-email"
                type="email"
                placeholder="user@example.com"
                value={testBookingData.user_email}
                onChange={(e) => setTestBookingData({ 
                  ...testBookingData, 
                  user_email: e.target.value 
                })}
              />
            </div>
            <div>
              <Label htmlFor="user-name">User Name</Label>
              <Input
                id="user-name"
                value={testBookingData.user_name}
                onChange={(e) => setTestBookingData({ 
                  ...testBookingData, 
                  user_name: e.target.value 
                })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="room-name">Room Name</Label>
              <Input
                id="room-name"
                value={testBookingData.room_name}
                onChange={(e) => setTestBookingData({ 
                  ...testBookingData, 
                  room_name: e.target.value 
                })}
              />
            </div>
            <div>
              <Label htmlFor="event-name">Event Name</Label>
              <Input
                id="event-name"
                value={testBookingData.event_name}
                onChange={(e) => setTestBookingData({ 
                  ...testBookingData, 
                  event_name: e.target.value 
                })}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="booking-date">Date</Label>
              <Input
                id="booking-date"
                value={testBookingData.booking_date}
                onChange={(e) => setTestBookingData({ 
                  ...testBookingData, 
                  booking_date: e.target.value 
                })}
              />
            </div>
            <div>
              <Label htmlFor="start-time">Start Time</Label>
              <Input
                id="start-time"
                value={testBookingData.start_time}
                onChange={(e) => setTestBookingData({ 
                  ...testBookingData, 
                  start_time: e.target.value 
                })}
              />
            </div>
            <div>
              <Label htmlFor="end-time">End Time</Label>
              <Input
                id="end-time"
                value={testBookingData.end_time}
                onChange={(e) => setTestBookingData({ 
                  ...testBookingData, 
                  end_time: e.target.value 
                })}
              />
            </div>
          </div>

          <div className="flex gap-2">
            <Button 
              onClick={() => handleTestBookingEmail('approved')} 
              disabled={loading || !isEmailJSConfigured()}
              className="bg-green-600 hover:bg-green-700"
            >
              {loading ? 'Sending...' : 'Send Approval Email'}
            </Button>
            <Button 
              onClick={() => handleTestBookingEmail('rejected')} 
              disabled={loading || !isEmailJSConfigured()}
              variant="destructive"
            >
              {loading ? 'Sending...' : 'Send Rejection Email'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Configuration Guide</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p><strong>Step 1:</strong> Sign up at <a href="https://www.emailjs.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">emailjs.com</a></p>
          <p><strong>Step 2:</strong> Create an email service (Gmail, Outlook, etc.)</p>
          <p><strong>Step 3:</strong> Create an email template with these variables:</p>
          <ul className="ml-6 list-disc space-y-1">
            <li><code>to_email</code> - Recipient email</li>
            <li><code>user_name</code> - User's name</li>
            <li><code>room_name</code> - Room name</li>
            <li><code>booking_date</code> - Booking date</li>
            <li><code>start_time</code> - Start time</li>
            <li><code>end_time</code> - End time</li>
            <li><code>event_name</code> - Event name</li>
            <li><code>status_text</code> - Status (APPROVED/REJECTED)</li>
            <li><code>message</code> - Additional message</li>
          </ul>
          <p><strong>Step 4:</strong> Add the credentials to your <code>.env</code> file</p>
          <p><strong>Step 5:</strong> Restart your development server</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default EmailTest;
