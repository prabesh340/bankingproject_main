import nodemailer from "nodemailer"
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    type: "OAuth2",
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

transporter.verify((error, success) => {
  if (error) {
    console.error("Error connecting to email server:", error);
  } else {
    console.log("Email server is ready to send messages");
  }
});

// Function to send email
const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"Bankend Bank" <${process.env.EMAIL_USER}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      text, // plain text body
      html, // html body
    });

    console.log("Message sent: %s", info.messageId);
    console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error("Error sending email:", error);
  }
};

const sendRegisterEmail = async (UserEmail, name) => {
  const subject = "Welcome to Bankend Bank - Account Registration Successful";

  const text = `Dear ${name},\n\nWe are pleased to confirm that your account registration with Bankend Bank has been successfully completed.\n\nYour account is now active and ready to use. You can access all our banking services through your registered credentials.\n\nShould you require any assistance, please do not hesitate to contact our customer service team.\n\nThank you for choosing Bankend Bank.\n\nWarm regards,\nCustomer Service Department\nBankend Bank`;

const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.8; color: #333; margin: 0; padding: 0; background-color: #f4f4f4; }
            .container { max-width: 650px; margin: 20px auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
            .header { background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%); color: white; padding: 30px 20px; text-align: center; }
            .header h1 { margin: 0; font-size: 28px; font-weight: 600; letter-spacing: 1px; }
            .header p { margin: 5px 0 0 0; font-size: 14px; opacity: 0.9; }
            .content { padding: 40px 30px; background-color: #ffffff; }
            .content p { margin: 0 0 15px 0; color: #444; font-size: 15px; }
            .content .greeting { font-weight: 600; color: #1e3c72; }
            .content .message { margin: 20px 0; }
            .divider { height: 1px; background-color: #e0e0e0; margin: 25px 0; }
            .signature { margin-top: 30px; }
            .signature p { margin: 3px 0; }
            .footer { background-color: #f8f9fa; padding: 20px; text-align: center; border-top: 1px solid #e0e0e0; }
            .footer p { margin: 5px 0; color: #666; font-size: 12px; line-height: 1.6; }
            .footer .disclaimer { font-style: italic; margin-top: 15px; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>BANKEND BANK</h1>
                <p>Your Trusted Banking Partner</p>
            </div>
            <div class="content">
                <p class="greeting">Dear ${name},</p>
                <div class="message">
                    <p>We are pleased to confirm that your account registration with Bankend Bank has been successfully completed.</p>
                    <p>Your account is now active and ready to use. You can access all our banking services through your registered credentials.</p>
                    <p>Should you require any assistance, please do not hesitate to contact our customer service team.</p>
                    <p>Thank you for choosing Bankend Bank.</p>
                </div>
                <div class="divider"></div>
                <div class="signature">
                    <p>Warm regards,</p>
                    <p><strong>Customer Service Department</strong></p>
                    <p>Bankend Bank</p>
                </div>
            </div>
            <div class="footer">
                <p><strong>Bankend Bank</strong></p>
                <p>Email: support@bankendbank.com | Phone: +977-1-XXXXXXX</p>
                <p class="disclaimer">This is an automated message. Please do not reply to this email.</p>
                <p>&copy; 2024 Bankend Bank. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
`;
  await sendEmail(UserEmail, subject, text, html);
};
const sendTransactionEmail = async (UserEmail, name, amount, toAccount) => {
  const subject = "Transaction Confirmation - Bankend Bank";

  const text = `Dear ${name},\n\nThis is to confirm that your transaction has been processed successfully.\n\nTransaction Details:\nAmount Transferred: NPR ${amount}\nRecipient Account: ${toAccount}\nDate & Time: ${new Date().toLocaleString('en-NP', { timeZone: 'Asia/Kathmandu' })}\n\nIf you did not authorize this transaction, please contact our customer service immediately.\n\nThank you for banking with us.\n\nWarm regards,\nTransaction Services Department\nBankend Bank`;

  const html = `
  <!DOCTYPE html>
  <html>
  <head>
      <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.8; color: #333; margin: 0; padding: 0; background-color: #f4f4f4; }
          .container { max-width: 650px; margin: 20px auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%); color: white; padding: 30px 20px; text-align: center; }
          .header h1 { margin: 0; font-size: 28px; font-weight: 600; letter-spacing: 1px; }
          .header p { margin: 5px 0 0 0; font-size: 14px; opacity: 0.9; }
          .content { padding: 40px 30px; background-color: #ffffff; }
          .content p { margin: 0 0 15px 0; color: #444; font-size: 15px; }
          .content .greeting { font-weight: 600; color: #1e3c72; }
          .transaction-box { background-color: #f8f9fa; border-left: 4px solid #1e3c72; padding: 20px; margin: 25px 0; border-radius: 4px; }
          .transaction-box h3 { margin: 0 0 15px 0; color: #1e3c72; font-size: 16px; }
          .transaction-detail { display: flex; justify-content: space-between; margin: 10px 0; padding: 8px 0; border-bottom: 1px solid #e0e0e0; }
          .transaction-detail:last-child { border-bottom: none; }
          .detail-label { color: #666; font-weight: 500; }
          .detail-value { color: #1e3c72; font-weight: 600; }
          .amount { font-size: 18px; color: #27ae60; }
          .alert-box { background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 4px; }
          .alert-box p { margin: 0; color: #856404; font-size: 13px; }
          .divider { height: 1px; background-color: #e0e0e0; margin: 25px 0; }
          .signature { margin-top: 30px; }
          .signature p { margin: 3px 0; }
          .footer { background-color: #f8f9fa; padding: 20px; text-align: center; border-top: 1px solid #e0e0e0; }
          .footer p { margin: 5px 0; color: #666; font-size: 12px; line-height: 1.6; }
          .footer .disclaimer { font-style: italic; margin-top: 15px; }
      </style>
  </head>
  <body>
      <div class="container">
          <div class="header">
              <h1>BANKEND BANK</h1>
              <p>Transaction Confirmation</p>
          </div>

          <div class="content">
              <p class="greeting">Dear ${name},</p>
              <p>This is to confirm that your transaction has been processed successfully.</p>
              
              <div class="transaction-box">
                  <h3>Transaction Details</h3>
                  <div class="transaction-detail">
                      <span class="detail-label">Amount Transferred:</span>
                      <span class="detail-value amount">NPR ${amount}</span>
                  </div>
                  <div class="transaction-detail">
                      <span class="detail-label">Recipient Account:</span>
                      <span class="detail-value">${toAccount}</span>
                  </div>
                  <div class="transaction-detail">
                      <span class="detail-label">Date & Time:</span>
                      <span class="detail-value">${new Date().toLocaleString('en-NP', { timeZone: 'Asia/Kathmandu' })}</span>
                  </div>
              </div>

              <div class="alert-box">
                  <p><strong>Security Notice:</strong> If you did not authorize this transaction, please contact our customer service immediately.</p>
              </div>

              <p>Thank you for banking with us.</p>

              <div class="divider"></div>
              <div class="signature">
                  <p>Warm regards,</p>
                  <p><strong>Transaction Services Department</strong></p>
                  <p>Bankend Bank</p>
              </div>
          </div>

          <div class="footer">
              <p><strong>Bankend Bank</strong></p>
              <p>Email: support@bankendbank.com | Phone: +977-1-XXXXXXX</p>
              <p>24/7 Customer Service: +977-1-XXXXXXX</p>
              <p class="disclaimer">This is an automated message. Please do not reply to this email.</p>
              <p>&copy; 2024 Bankend Bank. All rights reserved.</p>
          </div>
      </div>
  </body>
  </html>
  `;

  await sendEmail(UserEmail, subject, text, html);
};

export {
    sendRegisterEmail,
    sendTransactionEmail
}