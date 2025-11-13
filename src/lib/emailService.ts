import emailjs from '@emailjs/browser';

// Initialize EmailJS
emailjs.init(import.meta.env.VITE_EMAILJS_PUBLIC_KEY);

interface BookingEmailData {
  user_name: string;
  user_email: string;
  room_name: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  event_name: string;
  status: 'approved' | 'rejected' | 'cancelled';
  rejection_reason?: string;
  admin_notes?: string;
}

/**
 * Kirim email notifikasi ke user ketika booking di-approve/reject
 */
export async function sendBookingStatusEmail(data: BookingEmailData): Promise<boolean> {
  try {
    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      console.error('EmailJS configuration missing. Please set environment variables.');
      return false;
    }

    // Format status text
    const statusText = {
      approved: 'DISETUJUI ✓',
      rejected: 'DITOLAK ✗',
      cancelled: 'DIBATALKAN'
    }[data.status];

    // Prepare email parameters
    const templateParams = {
      to_email: data.user_email,
      to_name: data.user_name,
      user_name: data.user_name,
      room_name: data.room_name,
      booking_date: data.booking_date,
      start_time: data.start_time,
      end_time: data.end_time,
      event_name: data.event_name,
      status: data.status.toUpperCase(),
      status_text: statusText,
      message: data.rejection_reason || data.admin_notes || '',
      subject: `Booking ${statusText} - ${data.room_name}`,
    };

    // Send email
    const response = await emailjs.send(
      serviceId,
      templateId,
      templateParams,
      publicKey
    );

    console.log('Email sent successfully:', response.status, response.text);
    return response.status === 200;
  } catch (error) {
    console.error('Failed to send email:', error);
    return false;
  }
}

/**
 * Kirim email konfirmasi booking (ketika user membuat booking baru)
 */
export async function sendBookingConfirmationEmail(data: BookingEmailData): Promise<boolean> {
  try {
    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const confirmationTemplateId = import.meta.env.VITE_EMAILJS_CONFIRMATION_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !confirmationTemplateId || !publicKey) {
      console.error('EmailJS configuration missing for confirmation email.');
      return false;
    }

    const templateParams = {
      to_email: data.user_email,
      to_name: data.user_name,
      user_name: data.user_name,
      room_name: data.room_name,
      booking_date: data.booking_date,
      start_time: data.start_time,
      end_time: data.end_time,
      event_name: data.event_name,
      subject: `Konfirmasi Booking - ${data.room_name}`,
    };

    const response = await emailjs.send(
      serviceId,
      confirmationTemplateId,
      templateParams,
      publicKey
    );

    console.log('Confirmation email sent successfully:', response.status);
    return response.status === 200;
  } catch (error) {
    console.error('Failed to send confirmation email:', error);
    return false;
  }
}

/**
 * Test email function untuk debugging
 */
export async function sendTestEmail(toEmail: string): Promise<boolean> {
  try {
    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    const templateParams = {
      to_email: toEmail,
      to_name: 'Test User',
      user_name: 'Test User',
      room_name: 'Ruang Meeting A',
      booking_date: '15 Nov 2025',
      start_time: '09:00',
      end_time: '11:00',
      event_name: 'Test Event',
      status: 'APPROVED',
      status_text: 'DISETUJUI ✓',
      message: 'This is a test email from booking system.',
      subject: 'Test Email - Booking System',
    };

    const response = await emailjs.send(
      serviceId,
      templateId,
      templateParams,
      publicKey
    );

    return response.status === 200;
  } catch (error) {
    console.error('Test email failed:', error);
    return false;
  }
}
