import os
import smtplib
import re
from typing import Dict
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from jinja2 import Environment, select_autoescape
from dotenv import load_dotenv

_jinja_env = Environment(autoescape=select_autoescape(["html", "xml"]))

load_dotenv(os.path.join(os.path.dirname(__file__), '.env'))

GMAIL_ADDRESS = os.getenv("GMAIL_ADDRESS", "")
GMAIL_PASSWORD = os.getenv("GMAIL_PASSWORD", "")
GMAIL_SENDER_NAME = os.getenv("GMAIL_SENDER_NAME", "Habitry")
GMAIL_SMTP_SERVER = "smtp.gmail.com"
GMAIL_SMTP_PORT = 587

PASSWORD_RESET_TEMPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <title>Reset Your Password</title>
    <style>
        body { margin: 0; padding: 0; background-color: #F8FAFC; font-family: 'Inter', -apple-system, BlinkMacSystemFont, Arial, sans-serif; }
        table { border-collapse: collapse; }
        td { vertical-align: top; }
        
        .container { max-width: 540px; margin: 0 auto; }
        .header { padding: 40px 20px 20px; text-align: center; }
        .content { padding: 40px 30px; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 16px; }
        .footer { padding: 30px 20px; text-align: center; color: #64748B; font-size: 13px; }
        
        h1 { color: #9333EA; font-size: 28px; font-weight: 700; margin: 0 0 16px 0; letter-spacing: -0.5px; }
        p { color: #475569; font-size: 15px; line-height: 1.6; margin: 0 0 16px 0; }
        .strong { color: #1E293B; font-weight: 600; }
        
        .cta-btn { display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #9333EA 0%, #7e22ce 100%); color: #FFFFFF; text-decoration: none; font-size: 15px; font-weight: 600; border-radius: 10px; margin: 24px 0; box-shadow: 0 8px 20px rgba(147, 51, 234, 0.35); }
        .cta-btn:hover { text-decoration: none; opacity: 0.95; }
        
        .security-grid { margin: 30px 0; }
        .security-item { display: inline-block; width: 48%; padding: 14px 12px; margin: 4px 1%; background: #F1F5F9; border: 1px solid #E2E8F0; border-radius: 10px; vertical-align: top; font-size: 12px; }
        .security-icon { color: #9333EA; font-weight: 600; margin-bottom: 6px; }
        .security-title { color: #1E293B; font-weight: 600; margin: 6px 0 3px 0; }
        .security-desc { color: #64748B; font-size: 11px; margin: 0; }
        
        .divider { border-top: 1px solid #E2E8F0; margin: 20px 0; }
        .footer-link { color: #9333EA; text-decoration: none; font-weight: 500; }
        
        @media (max-width: 600px) {
            .content { padding: 30px 20px; }
            .security-item { width: 100%; margin: 8px 0; }
            h1 { font-size: 24px; }
        }
    </style>
</head>
<body>
    <table width="100%" style="background-color: #F8FAFC; padding: 20px 0;">
        <tr>
            <td align="center">
                <table class="container" width="100%">
                    <!-- Header (No logo per request) -->
                    <tr>
                        <td class="header"></td>
                    </tr>
                    
                    <!-- Main Content -->
                    <tr>
                        <td>
                            <table class="content" width="100%">
                                <tr>
                                    <td>
                                        <h1>🔐 Reset Your Password</h1>
                                        
                                        <p>Hi <span class="strong">{{ name }}</span>,</p>
                                        
                                        <p>We received a request to reset your password. Click the button below to create a new secure password. This link expires in <span class="strong">10 minutes</span>.</p>
                                        
                                        <div style="text-align: center;">
                                            <a href="{{ reset_link }}" class="cta-btn">Reset Password</a>
                                        </div>
                                        
                                        <p style="font-size: 13px; color: #64748B; margin-top: 20px;">
                                            <strong>Or copy this link:</strong><br>
                                            <span style="word-break: break-all; background: #F1F5F9; padding: 8px; border-radius: 6px; display: inline-block; margin-top: 8px; font-size: 12px;">{{ reset_link }}</span>
                                        </p>
                                        
                                        <!-- Security Features -->
                                        <div class="security-grid">
                                            <div class="security-item">
                                                <div class="security-icon">⏱️ Link Expiration</div>
                                                <div class="security-title">Valid for 10 minutes</div>
                                                <div class="security-desc">Keep your account secure</div>
                                            </div>
                                            <div class="security-item">
                                                <div class="security-icon">🔒 Privacy First</div>
                                                <div class="security-title">End-to-end encrypted</div>
                                                <div class="security-desc">Your data is protected</div>
                                            </div>
                                        </div>
                                        
                                        <div class="divider"></div>
                                        
                                        <p style="font-size: 13px; margin: 0; color: #64748B;">
                                            <strong>Didn't request this?</strong> No problem! You can safely ignore this email. Your account is still secure.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td class="footer">
                            <p>Need help? <a href="mailto:support@habitry.app" class="footer-link">Contact Support</a></p>
                            <p style="margin-top: 16px; font-size: 12px;">© 2026 Rhythm. All rights reserved.</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
"""


WEEKLY_DIGEST_TEMPLATE = """<!DOCTYPE html>
<html lang="en" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="color-scheme" content="light dark">
    <meta name="supported-color-schemes" content="light dark">
    <title>Your Weekly Habitry Digest</title>
    <!--[if mso]>
    <xml>
      <o:OfficeDocumentSettings>
        <o:AllowPNG/>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
    <![endif]-->
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        
        body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
        table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
        img { -ms-interpolation-mode: bicubic; }
        
        /* Light Theme (Default) */
        body { margin: 0; padding: 0; width: 100% !important; background-color: #F8FAFC; }
        body, p, h1, h2, h3, h4, h5, h6, a, td { font-family: 'Inter', -apple-system, BlinkMacSystemFont, Arial, sans-serif; }

        @keyframes gradientShift { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
        @keyframes float { 0% { transform: translateY(0px); } 50% { transform: translateY(-6px); } 100% { transform: translateY(0px); } }
        
        .animated-gradient { background-size: 200% 200% !important; animation: gradientShift 4s ease infinite; }
        .floating-icon { animation: float 4s ease-in-out infinite; }
        
        .cta-button { transition: all 0.3s ease; }
        .cta-button:hover { transform: translateY(-2px); box-shadow: 0 12px 28px rgba(6, 182, 212, 0.3) !important; filter: brightness(1.05); }
        
        .feature-card { transition: all 0.3s ease; }
        .feature-card:hover { transform: translateY(-2px); box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05); }

        /* Light mode classes */
        .wrapper { background-color: #F8FAFC; background-image: radial-gradient(circle at 50% 0%, #E0E7FF 0%, #F8FAFC 60%); }
        .logo-bg { background-color: #FFFFFF; }
        .logo-text { color: #0F172A; }
        .card-bg { background-color: #FFFFFF; border: 1px solid #E2E8F0; box-shadow: 0 20px 40px -10px rgba(0,0,0,0.05); }
        .hero-glow { background: radial-gradient(ellipse at top, rgba(6, 182, 212, 0.08) 0%, transparent 70%); }
        .icon-bg { background: linear-gradient(135deg, rgba(6, 182, 212, 0.05) 0%, rgba(124, 58, 237, 0.05) 100%); border: 1px solid rgba(6, 182, 212, 0.1); box-shadow: inset 0 0 20px rgba(6, 182, 212, 0.05), 0 10px 20px rgba(6,182,212,0.05); }
        .title-text { color: #0F172A; }
        .body-text { color: #475569; }
        .strong-text { color: #0F172A; font-weight: 600; }
        .feature-card-bg { background-color: #F8FAFC; border: 1px solid #E2E8F0; }
        .feature-title-1 { color: #1E293B; }
        .feature-title-2 { color: #06B6D4; }
        .feature-desc { color: #64748B; }
        .footer-text { color: #64748B; }
        .divider { border-top: 1px solid #E2E8F0; }

        @media screen and (max-width: 600px) {
            .container { width: 100% !important; padding: 0 15px !important; }
            .hero-title { font-size: 28px !important; }
            .mobile-stack { display: block !important; width: 100% !important; padding-bottom: 15px !important; }
            .mobile-padding { padding: 20px 20px 30px !important; }
            .content-padding { padding: 40px 20px 20px !important; }
        }
        
        /* Dark Mode Overrides */
        @media (prefers-color-scheme: dark) {
            body, .bg-wrapper { background-color: #030305 !important; background-image: radial-gradient(circle at 50% 0%, #1a103c 0%, #030305 60%) !important; }
            .logo-bg { background-color: #030305 !important; }
            .logo-text { color: #FFFFFF !important; }
            .card-bg { background-color: rgba(15, 15, 20, 0.8) !important; border: 1px solid rgba(255,255,255,0.05) !important; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5), 0 0 0 1px rgba(6, 182, 212, 0.1) inset !important; }
            .hero-glow { background: radial-gradient(ellipse at top, rgba(6, 182, 212, 0.15) 0%, transparent 70%) !important; }
            .icon-bg { background: linear-gradient(135deg, rgba(6, 182, 212, 0.1) 0%, rgba(124, 58, 237, 0.1) 100%) !important; border: 1px solid rgba(6, 182, 212, 0.2) !important; box-shadow: inset 0 0 20px rgba(6, 182, 212, 0.1), 0 10px 20px rgba(0,0,0,0.2) !important; }
            .title-text { color: #FFFFFF !important; }
            .body-text { color: #A1A1AA !important; }
            .strong-text { color: #FFFFFF !important; }
            .feature-card-bg { background-color: rgba(25, 25, 35, 0.4) !important; border: 1px solid rgba(255,255,255,0.03) !important; }
            .feature-title-1 { color: #FFFFFF !important; }
            .feature-desc { color: #71717A !important; }
            .footer-text { color: #52525B !important; }
            .divider { border-top: 1px solid #1F1F2E !important; }
            .feature-card:hover { background-color: #12121A !important; border-color: rgba(6, 182, 212, 0.3) !important; }
        }
    </style>
</head>
<body style="margin: 0; padding: 0; background-color: #F8FAFC; -webkit-font-smoothing: antialiased;">
    <div style="display: none; font-size: 1px; color: #F8FAFC; line-height: 1px; max-height: 0px; max-width: 0px; opacity: 0; overflow: hidden;">
        Here is your weekly progress on Habitry! Keep building your streaks and stay consistent.
        &zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;
    </div>

    <table border="0" cellpadding="0" cellspacing="0" width="100%" class="bg-wrapper" style="background-color: #F8FAFC; background-image: radial-gradient(circle at 50% 0%, #E0E7FF 0%, #F8FAFC 60%);">
        <tr>
            <td align="center" valign="top" style="padding: 60px 10px;">
                <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 520px;" class="container">
                    
                    <!-- Header -->
                    <tr>
                        <td align="center" style="padding-bottom: 40px;">
                            <div class="animated-gradient" style="background: linear-gradient(135deg, rgba(6, 182, 212, 0.8) 0%, rgba(124, 58, 237, 0.8) 100%); padding: 1px; border-radius: 16px; display: inline-block; box-shadow: 0 0 20px rgba(6, 182, 212, 0.1);">
                                <div class="logo-bg" style="background-color: #FFFFFF; padding: 12px 18px; border-radius: 15px; display: flex; align-items: center; justify-content: center;">
                                    <span class="logo-text" style="font-size: 22px; font-weight: 800; color: #0F172A; letter-spacing: -0.5px; margin: 0; line-height: 1;">
                                        <span style="color: #06B6D4;">H</span>abitry
                                    </span>
                                </div>
                            </div>
                        </td>
                    </tr>
                    
                    <!-- Main Card -->
                    <tr>
                        <td align="center" class="card-bg" style="background-color: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 24px; box-shadow: 0 20px 40px -10px rgba(0,0,0,0.05); overflow: hidden;">
                            <!-- Hero -->
                            <table border="0" cellpadding="0" cellspacing="0" width="100%">
                                <tr>
                                    <td align="center" class="hero-glow content-padding" style="padding: 50px 40px 20px; background: radial-gradient(ellipse at top, rgba(6, 182, 212, 0.08) 0%, transparent 70%);">
                                        <div class="floating-icon icon-bg" style="width: 72px; height: 72px; background: linear-gradient(135deg, rgba(6, 182, 212, 0.05) 0%, rgba(124, 58, 237, 0.05) 100%); border: 1px solid rgba(6, 182, 212, 0.1); border-radius: 20px; display: inline-block; position: relative; margin-bottom: 24px; box-shadow: 0 10px 20px rgba(6, 182, 212, 0.05);">
                                            <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);">
                                                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <path d="M12 20V10" stroke="url(#paint0_linear_wd)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                                                    <path d="M18 20V4" stroke="url(#paint1_linear_wd)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                                                    <path d="M6 20V14" stroke="#7C3AED" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                                                    <defs>
                                                        <linearGradient id="paint0_linear_wd" x1="12" y1="10" x2="12" y2="20" gradientUnits="userSpaceOnUse"><stop stop-color="#06B6D4"/><stop offset="1" stop-color="#7C3AED"/></linearGradient>
                                                        <linearGradient id="paint1_linear_wd" x1="18" y1="4" x2="18" y2="20" gradientUnits="userSpaceOnUse"><stop stop-color="#06B6D4"/><stop offset="1" stop-color="#7C3AED"/></linearGradient>
                                                    </defs>
                                                </svg>
                                            </div>
                                        </div>
                                        <h1 class="hero-title title-text" style="margin: 0; font-size: 32px; font-weight: 700; color: #0F172A; letter-spacing: -0.5px; line-height: 1.2;">Weekly Digest</h1>
                                    </td>
                                </tr>
                            </table>

                            <!-- Text Content -->
                            <table border="0" cellpadding="0" cellspacing="0" width="100%">
                                <tr>
                                    <td align="center" class="mobile-padding" style="padding: 10px 40px 30px;">
                                        <p class="body-text" style="margin: 0 0 12px; font-size: 16px; line-height: 1.6; color: #475569;">
                                            Hello <span class="strong-text" style="color: #0F172A; font-weight: 600;">{{ name }}</span>,
                                        </p>
                                        <p class="body-text" style="margin: 0; font-size: 16px; line-height: 1.6; color: #475569;">
                                            Here is a quick look at your habit progress from this past week. Keep the momentum going!
                                        </p>
                                    </td>
                                </tr>
                            </table>

                            <!-- Stats Grid -->
                            <table border="0" cellpadding="0" cellspacing="0" width="100%" style="padding: 0 30px 40px;">
                                <tr>
                                    <td align="center">
                                        <table border="0" cellpadding="0" cellspacing="0" width="100%">
                                            <tr>
                                                <td valign="top" width="48%" class="mobile-stack" style="padding: 6px;">
                                                    <table border="0" cellpadding="0" cellspacing="0" width="100%">
                                                        <tr>
                                                            <td align="center" class="feature-card feature-card-bg" style="padding: 30px 20px; border-radius: 16px;">
                                                                <h2 class="feature-title-1" style="margin: 0 0 8px; font-size: 36px; font-weight: 800; letter-spacing: -1px;">{{ completed_this_week }}</h2>
                                                                <p class="feature-desc" style="margin: 0; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;">Completions</p>
                                                            </td>
                                                        </tr>
                                                    </table>
                                                </td>
                                                <td width="4%" class="mobile-stack"></td>
                                                <td valign="top" width="48%" class="mobile-stack" style="padding: 6px;">
                                                    <table border="0" cellpadding="0" cellspacing="0" width="100%">
                                                        <tr>
                                                            <td align="center" class="feature-card feature-card-bg" style="padding: 30px 20px; border-radius: 16px;">
                                                                <h2 class="feature-title-2" style="margin: 0 0 8px; font-size: 36px; font-weight: 800; color: #06B6D4; letter-spacing: -1px;">{{ completion_rate }}<span style="font-size: 24px;">%</span></h2>
                                                                <p class="feature-desc" style="margin: 0; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;">Success Rate</p>
                                                            </td>
                                                        </tr>
                                                    </table>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>

                            <!-- CTA Button -->
                            <table border="0" cellpadding="0" cellspacing="0" width="100%">
                                <tr>
                                    <td align="center" style="padding: 0 40px 45px;">
                                        <a href="{{ app_link }}" class="cta-button animated-gradient" style="display: inline-block; padding: 16px 36px; background: linear-gradient(135deg, #06B6D4 0%, #7C3AED 100%); color: #FFFFFF; text-decoration: none; font-size: 16px; font-weight: 600; border-radius: 12px; box-shadow: 0 8px 20px rgba(6, 182, 212, 0.25); text-align: center; border: 1px solid rgba(6, 182, 212, 0.5);">
                                            View Full Analytics
                                        </a>
                                    </td>
                                </tr>
                            </table>

                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td align="center" style="padding: 30px 20px;">
                            <p class="footer-text" style="margin: 0 0 8px; font-size: 13px;">You're receiving this because you enabled weekly digests in Habitry.</p>
                            <p class="footer-text" style="margin: 0 0 20px; font-size: 13px;"><a href="{{ app_link }}/settings" style="color: #06B6D4; text-decoration: none; font-weight: 500;">Manage Preferences</a></p>
                            <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 120px; margin: 0 auto;">
                                <tr><td class="divider" style="border-top: 1px solid #E2E8F0;"></td></tr>
                            </table>
                            <p class="footer-text" style="margin: 20px 0 0; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 500;">&copy; 2026 Habitry Inc. All rights reserved.</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
"""

def send_email(recipient: str, subject: str, html_content: str) -> bool:
    if not GMAIL_ADDRESS or not GMAIL_PASSWORD:
        print("Email sending is disabled: GMAIL_ADDRESS or GMAIL_PASSWORD is not configured")
        return False
    
    try:
        msg = MIMEMultipart('alternative')
        msg['Subject'] = subject
        msg['From'] = f"{GMAIL_SENDER_NAME} <{GMAIL_ADDRESS}>"
        msg['To'] = recipient
        
        text_content = re.sub('<[^<]+?>', '', html_content)
        
        part1 = MIMEText(text_content, 'plain')
        part2 = MIMEText(html_content, 'html')
        msg.attach(part1)
        msg.attach(part2)
        
        with smtplib.SMTP(GMAIL_SMTP_SERVER, GMAIL_SMTP_PORT, timeout=10) as server:
            server.starttls()
            server.login(GMAIL_ADDRESS, GMAIL_PASSWORD)
            server.send_message(msg)
        
        print(f"✓ Email sent successfully to {recipient}")
        return True
    
    except Exception as e:
        print(f"❌ Failed to send email to {recipient}: {str(e)}")
        return False


def send_password_reset_email(user_email: str, user_name: str, reset_token: str, app_base_url: str = None) -> bool:
    if app_base_url is None:
        app_base_url = os.getenv("FRONTEND_URL", "https://habitry-app.vercel.app")
    try:
        reset_link = f"{app_base_url}/reset-password?token={reset_token}"
        template = _jinja_env.from_string(PASSWORD_RESET_TEMPLATE)
        html_content = template.render(name=user_name, reset_link=reset_link)
        return send_email(user_email, "Reset Your Habitry Password", html_content)
    except Exception as e:
        print(f"❌ Error preparing password reset email: {str(e)}")
        return False


def send_weekly_digest_email(user_email: str, user_name: str, stats: Dict, app_base_url: str = None) -> bool:
    if app_base_url is None:
        app_base_url = os.getenv("FRONTEND_URL", "https://habitry-app.vercel.app")
    try:
        template = _jinja_env.from_string(WEEKLY_DIGEST_TEMPLATE)
        html_content = template.render(
            name=user_name,
            completed_this_week=stats.get('completed_this_week', 0),
            completion_rate=stats.get('completion_rate', 0),
            app_link=f"{app_base_url}/analytics"
        )
        return send_email(user_email, "Your Weekly Habitry Digest", html_content)
    except Exception as e:
        print(f"❌ Error preparing weekly digest email: {str(e)}")
        return False
