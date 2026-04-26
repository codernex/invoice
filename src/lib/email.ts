import nodemailer from 'nodemailer';

export async function sendInvoiceEmail(invoiceId: string, email: string, pdfDataUri: string) {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.ethereal.email',
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || '"Invoice System" <no-reply@example.com>',
      to: email,
      subject: `Invoice #${invoiceId.slice(-6).toUpperCase()}`,
      text: `Hello! Please find your invoice attached.`,
      html: `<p>Hello!</p><p>Please find your invoice attached.</p>`,
      attachments: [
        {
          path: pdfDataUri,
          filename: `invoice-${invoiceId.slice(-6).toUpperCase()}.pdf`,
        }
      ]
    });

    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Nodemailer error:", error);
    return { success: false, error };
  }
}
