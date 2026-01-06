
import { getVaultConfig } from './supabaseClient';

export interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

/**
 * Sends an email via Resend API using the vault's API key.
 * Standard destination: aiolosmedia26@gmail.com
 */
export const sendContactEmail = async (formData: ContactFormData): Promise<{ success: boolean; error?: string }> => {
  const config = getVaultConfig();
  const apiKey = config.resendApiKey;
  
  if (!apiKey || apiKey === 're_ANvKnMaL_K8LYrc4vytGSj2FKaPsxLUtf') {
    // Check if it's the placeholder key or empty
    return { success: false, error: "Email Gateway Key Missing. Configure Vault." };
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from: 'ASASE <onboarding@resend.dev>', // Resend standard testing domain unless verified
        to: ['aiolosmedia26@gmail.com'],
        subject: `[ASASE MISSION] ${formData.subject}`,
        html: `
          <div style="font-family: sans-serif; padding: 20px; color: #333;">
            <h2 style="color: #CE1126; border-bottom: 2px solid #D4AF37; padding-bottom: 10px;">Tactical Communication Received</h2>
            <p><strong>From:</strong> ${formData.name} (${formData.email})</p>
            <p><strong>Subject:</strong> ${formData.subject}</p>
            <div style="background: #f9f9f9; padding: 15px; border-left: 4px solid #CE1126; margin-top: 20px; font-style: italic;">
              ${formData.message}
            </div>
            <hr style="margin-top: 30px; border: 0; border-top: 1px solid #eee;" />
            <p style="font-size: 10px; color: #999;">Grounded via ASASE Intelligence Matrix Dashboard</p>
          </div>
        `,
      }),
    });

    const data = await response.json();

    if (response.ok) {
      return { success: true };
    } else {
      return { success: false, error: data.message || "Failed to establish tunnel." };
    }
  } catch (err: any) {
    console.error("Resend handshake failed:", err);
    return { success: false, error: "Communication node timeout." };
  }
};
