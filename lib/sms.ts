/**
 * SMS delivery hook used when OTP_MODE=sms.
 * Plug in your provider here (e.g. MSG91, Twilio Verify, AWS SNS). Until then it only logs,
 * which is enough for a supervised pilot where an operator reads codes from the server log.
 */
export async function sendSms(phone: string, message: string) {
  console.info(`[sms] to +91${phone}: ${message}`);
}
