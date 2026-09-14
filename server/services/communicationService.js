const nodemailer = require('nodemailer');
const twilio = require('twilio');

class CommunicationService {
  constructor() {
    this.hasSmtp = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER);
    this.hasTwilio = Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN);

    if (this.hasSmtp) {
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT || 587,
        secure: process.env.SMTP_PORT === '465',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
    }

    if (this.hasTwilio) {
      this.twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    }
  }

  async sendEmail(to, subject, text, html = '') {
    if (!to) return;

    if (this.hasSmtp) {
      try {
        await this.transporter.sendMail({
          from: `"Legal India" <${process.env.SMTP_USER}>`,
          to,
          subject,
          text,
          html: html || undefined
        });
        console.log(`[Email Sent] To: ${to} | Subject: ${subject}`);
      } catch (error) {
        console.error('[Email Error]', error);
      }
    } else {
      console.log(`[MOCK EMAIL] To: ${to} | Subject: ${subject} | Body: ${text}`);
    }
  }

  async sendWhatsApp(toPhone, message) {
    if (!toPhone) return;

    // Twilio WhatsApp numbers require a 'whatsapp:' prefix
    const formattedPhone = toPhone.startsWith('whatsapp:') ? toPhone : `whatsapp:${toPhone}`;

    if (this.hasTwilio) {
      try {
        await this.twilioClient.messages.create({
          body: message,
          from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
          to: formattedPhone,
        });
        console.log(`[WhatsApp Sent] To: ${formattedPhone}`);
      } catch (error) {
        console.error('[WhatsApp Error]', error);
      }
    } else {
      console.log(`[MOCK WHATSAPP] To: ${formattedPhone} | Message: ${message}`);
    }
  }
}

module.exports = new CommunicationService();
