const nodemailer = require('nodemailer');
const twilio = require('twilio');
const axios = require('axios'); // For Telegram API calls
const User = require('../models/User'); // To look up chat ID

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

    // INTERCEPT: Send a mirror copy to Telegram if the user has connected it
    try {
      const user = await User.findOne({ email: to });
      if (user && user.telegramChatId) {
        await this.sendTelegram(user.telegramChatId, `*${subject}*\n\n${text}`);
      }
    } catch (err) {
      console.error('[Telegram Intercept Error]', err);
    }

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

  async sendTelegram(chatId, message) {
    if (!chatId) return;
    
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    if (!botToken) {
      console.log(`[MOCK TELEGRAM] To: ${chatId} | Message: ${message}`);
      return;
    }

    try {
      await axios.post(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        chat_id: chatId,
        text: message,
        parse_mode: 'Markdown'
      });
      console.log(`[Telegram Sent] To: ${chatId}`);
    } catch (error) {
      console.error('[Telegram Error]', error.response?.data || error.message);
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
