export function parseUserAgent(userAgent: string) {
  const ua = userAgent.toLowerCase();

  let device = 'Desktop';
  if (/ipad|tablet|playbook|silk/.test(ua) || (ua.includes('android') && !ua.includes('mobile'))) {
    device = 'Tablet';
  } else if (/mobile|iphone|phone/.test(ua)) {
    device = 'Mobile';
  }

  // Order matters: iOS mentions "mac os", Android mentions "linux".
  let os = 'Unknown OS';
  if (/iphone|ipad/.test(ua)) os = 'iOS';
  else if (ua.includes('android')) os = 'Android';
  else if (ua.includes('windows')) os = 'Windows';
  else if (/macintosh|mac os/.test(ua)) os = 'macOS';
  else if (ua.includes('linux')) os = 'Linux';

  // Edge and Opera also mention "chrome"; Chrome also mentions "safari".
  let browser = 'Unknown Browser';
  if (/edg(e|a|ios)?\//.test(ua)) browser = 'Edge';
  else if (/opr\/|opera/.test(ua)) browser = 'Opera';
  else if (/firefox|fxios/.test(ua)) browser = 'Firefox';
  else if (/chrome|crios/.test(ua)) browser = 'Chrome';
  else if (ua.includes('safari')) browser = 'Safari';

  return { device, os, browser };
}
