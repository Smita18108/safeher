import { env } from "../config/env";
import { mailTransporter } from "../config/mail";

interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export const emailService = {
  async sendEmail(input: SendEmailInput): Promise<void> {
    if (!env.SMTP_HOST) {
      return;
    }

    await mailTransporter.sendMail({
      from: env.SMTP_FROM,
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text
    });
  },

  async sendPasswordResetEmail(email: string, resetToken: string): Promise<void> {
    const resetUrl = `${env.CLIENT_URL}/reset-password?token=${encodeURIComponent(resetToken)}`;

    await this.sendEmail({
      to: email,
      subject: "Reset your SafeHer password",
      text: `Reset your SafeHer password using this link: ${resetUrl}`,
      html: `
        <p>You requested a password reset for your SafeHer account.</p>
        <p><a href="${resetUrl}">Reset your password</a></p>
        <p>This link expires soon. If you did not request this, you can ignore this email.</p>
      `
    });
  },

  async sendEmergencyAlertEmail(input: {
    to: string;
    userName: string;
    alertId: string;
    triggerType: string;
    message?: string;
    latitude?: number;
    longitude?: number;
  }): Promise<void> {
    const mapsUrl =
      input.latitude !== undefined && input.longitude !== undefined
        ? `https://www.google.com/maps/search/?api=1&query=${input.latitude},${input.longitude}`
        : undefined;

    await this.sendEmail({
      to: input.to,
      subject: `SafeHer SOS alert from ${input.userName}`,
      text: [
        `${input.userName} activated an SOS alert.`,
        `Alert ID: ${input.alertId}`,
        `Trigger: ${input.triggerType}`,
        input.message ? `Message: ${input.message}` : undefined,
        mapsUrl ? `Location: ${mapsUrl}` : undefined
      ]
        .filter(Boolean)
        .join("\n"),
      html: `
        <p><strong>${input.userName}</strong> activated an SOS alert.</p>
        <p><strong>Alert ID:</strong> ${input.alertId}</p>
        <p><strong>Trigger:</strong> ${input.triggerType}</p>
        ${input.message ? `<p><strong>Message:</strong> ${input.message}</p>` : ""}
        ${mapsUrl ? `<p><a href="${mapsUrl}">Open live location in Google Maps</a></p>` : ""}
      `
    });
  }
};
