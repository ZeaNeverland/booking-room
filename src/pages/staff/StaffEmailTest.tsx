import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { sendBookingStatusEmail } from '@/lib/emailService';
import { toast } from 'sonner';
import { Mail, Send, CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

const StaffEmailTest: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [testData, setTestData] = useState({
    user_name: 'John Doe',
    user_email: '',
    room_name: 'Ruang Meeting A',
    booking_date: '15 November 2025',
    start_time: '09:00',
    end_time: '11:00',
    event_name: 'Team Meeting'
  });
  const [rejectionReason, setRejectionReason] = useState('Ruangan sudah dibooking untuk waktu tersebut.');

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'staff') {
      navigate('/');
    }
  }, [isAuthenticated, user, navigate]);

  const handleSendApprovalEmail = async () => {
    if (!testData.user_email) {
      toast.error('Please enter an email address');
      return;
    }

    setLoading(true);
    try {
      const success = await sendBookingStatusEmail({
        ...testData,
        status: 'approved'
      });

      if (success) {
        toast.success('Approval email sent successfully! Check your inbox.');
      } else {
        toast.error('Failed to send email. Check console for details.');
      }
    } catch (error) {
      console.error('Error sending email:', error);
      toast.error('Error sending email');
    } finally {
      setLoading(false);
    }
  };

  const handleSendRejectionEmail = async () => {
    if (!testData.user_email) {
      toast.error('Please enter an email address');
      return;
    }

    if (!rejectionReason.trim()) {
      toast.error('Please enter a rejection reason');
      return;
    }

    setLoading(true);
    try {
      const success = await sendBookingStatusEmail({
        ...testData,
        status: 'rejected',
        rejection_reason: rejectionReason
      });

      if (success) {
        toast.success('Rejection email sent successfully! Check your inbox.');
      } else {
        toast.error('Failed to send email. Check console for details.');
      }
    } catch (error) {
      console.error('Error sending email:', error);
      toast.error('Error sending email');
    } finally {
      setLoading(false);
    }
  };

  const isEmailJSConfigured = () => {
    return !!(
      import.meta.env.VITE_EMAILJS_SERVICE_ID &&
      import.meta.env.VITE_EMAILJS_TEMPLATE_ID &&
      import.meta.env.VITE_EMAILJS_PUBLIC_KEY
    );
  };

  if (!isAuthenticated || user?.role !== 'staff') {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Test Email Notification</h1>
        <p className="text-muted-foreground">Test email notifications for booking approvals and rejections</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Email Configuration Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isEmailJSConfigured() ? (
            <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span className="text-sm text-green-700 dark:text-green-400">
                EmailJS is configured and ready to use
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <XCircle className="h-5 w-5 text-red-600" />
              <div className="flex-1 text-sm text-red-700 dark:text-red-400">
                <p className="font-semibold">EmailJS is not configured</p>
                <p className="mt-1">Please contact your administrator to set up email notifications.</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Test Booking Details</CardTitle>
          <CardDescription>
            Fill in the test booking details to send sample emails
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="user-email">User Email Address *</Label>
              <Input
                id="user-email"
                type="email"
                placeholder="user@example.com"
                value={testData.user_email}
                onChange={(e) => setTestData({ ...testData, user_email: e.target.value })}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Use your own email to test
              </p>
            </div>
            <div>
              <Label htmlFor="user-name">User Name</Label>
              <Input
                id="user-name"
                value={testData.user_name}
                onChange={(e) => setTestData({ ...testData, user_name: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="room-name">Room Name</Label>
              <Input
                id="room-name"
                value={testData.room_name}
                onChange={(e) => setTestData({ ...testData, room_name: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="event-name">Event Name</Label>
              <Input
                id="event-name"
                value={testData.event_name}
                onChange={(e) => setTestData({ ...testData, event_name: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="booking-date">Date</Label>
              <Input
                id="booking-date"
                value={testData.booking_date}
                onChange={(e) => setTestData({ ...testData, booking_date: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="start-time">Start Time</Label>
              <Input
                id="start-time"
                value={testData.start_time}
                onChange={(e) => setTestData({ ...testData, start_time: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="end-time">End Time</Label>
              <Input
                id="end-time"
                value={testData.end_time}
                onChange={(e) => setTestData({ ...testData, end_time: e.target.value })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-green-600">Test Approval Email</CardTitle>
            <CardDescription>
              Send a test approval notification email
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
              <p className="text-sm text-green-700 dark:text-green-400">
                This will send an email notifying the user that their booking has been <strong>approved</strong>.
              </p>
            </div>
            <Button
              onClick={handleSendApprovalEmail}
              disabled={loading || !isEmailJSConfigured() || !testData.user_email}
              className="w-full bg-green-600 hover:bg-green-700"
            >
              <Send className="h-4 w-4 mr-2" />
              {loading ? 'Sending...' : 'Send Approval Email'}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-red-600">Test Rejection Email</CardTitle>
            <CardDescription>
              Send a test rejection notification email
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="rejection-reason">Rejection Reason</Label>
              <Textarea
                id="rejection-reason"
                rows={3}
                placeholder="Enter reason for rejection..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
              />
            </div>
            <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
              <p className="text-sm text-red-700 dark:text-red-400">
                This will send an email notifying the user that their booking has been <strong>rejected</strong> with the reason above.
              </p>
            </div>
            <Button
              onClick={handleSendRejectionEmail}
              disabled={loading || !isEmailJSConfigured() || !testData.user_email}
              variant="destructive"
              className="w-full"
            >
              <Send className="h-4 w-4 mr-2" />
              {loading ? 'Sending...' : 'Send Rejection Email'}
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Email Template Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="border rounded-lg p-4 bg-gray-50 dark:bg-gray-900">
              <p className="text-sm font-mono">
                <strong>Subject:</strong> Booking [Status] - {testData.room_name}
              </p>
              <hr className="my-3" />
              <div className="text-sm space-y-2">
                <p>Hi {testData.user_name},</p>
                <p>Booking Anda untuk:</p>
                <ul className="list-disc list-inside ml-4 space-y-1">
                  <li>Ruangan: {testData.room_name}</li>
                  <li>Tanggal: {testData.booking_date}</li>
                  <li>Waktu: {testData.start_time} - {testData.end_time}</li>
                  <li>Acara: {testData.event_name}</li>
                </ul>
                <p className="font-semibold mt-3">Status: [DISETUJUI ✓ / DITOLAK ✗]</p>
                <p className="text-muted-foreground italic">[Rejection reason if applicable]</p>
                <p className="mt-4">Terima kasih,<br />Tim Booking Room</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Quick Guide</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p><strong>Step 1:</strong> Enter the recipient email address (use your own for testing)</p>
          <p><strong>Step 2:</strong> Customize the booking details if needed</p>
          <p><strong>Step 3:</strong> Click "Send Approval Email" or "Send Rejection Email"</p>
          <p><strong>Step 4:</strong> Check your email inbox (including spam folder)</p>
          <p className="pt-2 text-muted-foreground">
            💡 <strong>Tip:</strong> After testing here, try the full flow in "Process Bookings" page
          </p>
        </CardContent>
      </Card>

      <div className="flex gap-2">
        <Button variant="outline" onClick={() => navigate(-1)}>
          Back
        </Button>
        <Button variant="outline" onClick={() => navigate('/staff/process-bookings')}>
          Go to Process Bookings
        </Button>
      </div>
    </div>
  );
};

export default StaffEmailTest;
