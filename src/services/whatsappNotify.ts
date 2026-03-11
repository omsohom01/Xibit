/**
 * WhatsApp Notification Service
 *
 * Sends WhatsApp notifications to farmers when deal events occur
 * (buyer accepts, rejects, or counters a deal).
 *
 * This calls the RAG backend's /notify/whatsapp endpoint, which in turn
 * sends the WhatsApp message via the WhatsApp Cloud API.
 */

import Constants from 'expo-constants';

const RAG_BASE_URL =
  Constants.expoConfig?.extra?.RAG_BASE_URL ||
  process.env.EXPO_PUBLIC_RAG_BASE_URL ||
  '';

type NotificationType = 'deal_accepted' | 'deal_rejected' | 'new_offer' | 'counter_offer';

interface WhatsAppNotificationPayload {
  farmerPhone: string;
  buyerName: string;
  buyerPhone: string;
  productName: string;
  quantity: number;
  unit: string;
  price: number;
  buyerLocation?: string;
  type: NotificationType;
}

/**
 * Send a WhatsApp notification to a farmer about a deal event.
 *
 * @param payload - Notification details
 * @returns true if notification was sent successfully, false otherwise
 */
export const sendWhatsAppDealNotification = async (
  payload: WhatsAppNotificationPayload
): Promise<boolean> => {
  if (!RAG_BASE_URL) {
    console.warn('[WhatsApp Notify] RAG_BASE_URL not configured, skipping WhatsApp notification');
    return false;
  }

  try {
    const url = `${RAG_BASE_URL}/notify/whatsapp`;
    console.log(`[WhatsApp Notify] Sending ${payload.type} notification to ${payload.farmerPhone}`);

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (data.success) {
      console.log(`[WhatsApp Notify] ✅ Notification sent to ${payload.farmerPhone}`);
      return true;
    } else {
      console.warn(`[WhatsApp Notify] ⚠️ Notification not sent: ${data.message}`);
      return false;
    }
  } catch (error: any) {
    // Non-critical — don't crash the app if notification fails
    console.error('[WhatsApp Notify] ❌ Failed to send notification:', error.message);
    return false;
  }
};

/**
 * Convenience: Notify farmer that a buyer accepted a deal.
 */
export const notifyFarmerDealAccepted = (params: {
  farmerPhone: string;
  buyerName: string;
  buyerPhone: string;
  productName: string;
  quantity: number;
  unit: string;
  price: number;
  buyerLocation?: string;
}) =>
  sendWhatsAppDealNotification({
    ...params,
    type: 'deal_accepted',
  });

/**
 * Convenience: Notify farmer that a new offer was received.
 */
export const notifyFarmerNewOffer = (params: {
  farmerPhone: string;
  buyerName: string;
  buyerPhone: string;
  productName: string;
  quantity: number;
  unit: string;
  price: number;
  buyerLocation?: string;
}) =>
  sendWhatsAppDealNotification({
    ...params,
    type: 'new_offer',
  });

/**
 * Convenience: Notify farmer that a counter offer was made.
 */
export const notifyFarmerCounterOffer = (params: {
  farmerPhone: string;
  buyerName: string;
  buyerPhone: string;
  productName: string;
  quantity: number;
  unit: string;
  price: number;
  buyerLocation?: string;
}) =>
  sendWhatsAppDealNotification({
    ...params,
    type: 'counter_offer',
  });
