
import { getSupabase } from './supabaseClient';

export interface CheckoutSession {
  orderId: string;
  approvalUrl: string;
}

/**
 * Initiates a PayPal checkout session via Supabase Edge Function
 */
export const initiatePayPalCheckout = async (nodeId: string, price: string): Promise<CheckoutSession> => {
  const supabase = getSupabase();
  
  // If no database connection, return a mock for UI testing
  if (!supabase) {
    console.warn("Supabase Hub Offline. Returning simulated checkout session.");
    return {
      orderId: `MOCK_${Date.now()}`,
      approvalUrl: `https://www.paypal.com/checkoutnow?token=MOCK_TOKEN_${nodeId}`
    };
  }

  try {
    // Calling your Edge Function: 'paypal-handler'
    const { data, error } = await supabase.functions.invoke('paypal-handler', {
      body: { 
        action: 'create-order',
        nodeId, 
        amount: price,
        currency: 'USD'
      }
    });

    if (error || !data) {
      console.warn("Edge Function 'paypal-handler' not found or failed. Falling back to mock session.");
      return {
        orderId: `MOCK_${Date.now()}`,
        approvalUrl: `https://www.paypal.com/checkoutnow?token=MOCK_TOKEN_${nodeId}`
      };
    }
    
    return data; 
  } catch (err) {
    console.error("Monetization Handshake Error:", err);
    // Return mock so user isn't stuck
    return {
      orderId: `MOCK_${Date.now()}`,
      approvalUrl: `https://www.paypal.com/checkoutnow?token=MOCK_TOKEN_${nodeId}`
    };
  }
};

/**
 * Verifies if a user has already unlocked a specific node
 */
export const checkUnlockStatus = async (userEmail: string, nodeId: string): Promise<boolean> => {
  const supabase = getSupabase();
  if (!supabase) return false;

  try {
    const { data, error } = await supabase
      .from('user_unlocks')
      .select('id')
      .eq('user_email', userEmail)
      .eq('node_id', nodeId)
      .single();

    return !!data;
  } catch (e) {
    return false;
  }
};
