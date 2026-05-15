import os
import smtplib
import re
from typing import Dict
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from jinja2 import Template
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), '.env'))

GMAIL_ADDRESS = os.getenv("GMAIL_ADDRESS", "")
GMAIL_PASSWORD = os.getenv("GMAIL_PASSWORD", "")
GMAIL_SENDER_NAME = os.getenv("GMAIL_SENDER_NAME", "Habitry")
GMAIL_SMTP_SERVER = "smtp.gmail.com"
GMAIL_SMTP_PORT = 587

PASSWORD_RESET_TEMPLATE = """
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reset Your Password</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0B0B14; font-family: -apple-system, BlinkMacSystemFont, Arial, sans-serif; color: #FFFFFF;">
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color: #0B0B14; padding: 40px 0;">
        <tr>
            <td align="center">
                <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width: 500px; background-color: #151522; border-radius: 20px; border: 1px solid #232336; overflow: hidden; margin: 0 auto;">
                    <tr>
                        <td align="center" style="padding: 40px 30px 20px;">
                            <div style="display: inline-block; width: 56px; height: 56px; background-color: #7c3aed; background: linear-gradient(135deg, #7c3aed 0%, #06b6d4 100%); border-radius: 16px; line-height: 56px; font-size: 24px; color: #ffffff; font-weight: bold; text-align: center;">R</div>
                            <h1 style="margin: 20px 0 0; font-size: 24px; font-weight: 700; color: #FFFFFF; letter-spacing: -0.5px;">Reset Password</h1>
                        </td>
                    </tr>
                    <tr>
                        <td align="center" style="padding: 10px 40px 40px;">
                            <p style="font-size: 15px; line-height: 1.6; color: #94A3B8; margin: 0 0 30px;">Hi {{ name }},<br><br>We received a request to reset your Habitry password. Click the button below to set up a new password for your account.</p>
                            <div style="text-align: center; margin-bottom: 40px;">
                                <a href="{{ reset_link }}" style="display: inline-block; padding: 16px 36px; background-color: #7C3AED; color: #FFFFFF; text-decoration: none; font-size: 15px; font-weight: 600; border-radius: 12px;">Reset My Password</a>
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <td align="center" style="background-color: #0E0E1A; padding: 25px 30px; border-top: 1px solid #232336;">
                            <p style="font-size: 13px; color: #64748B; margin: 0;">If you didn't request this, you can safely ignore this email.<br>Your account is secure.</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
"""

WEEKLY_DIGEST_TEMPLATE = """
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Your Weekly Digest</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0B0B14; font-family: -apple-system, BlinkMacSystemFont, Arial, sans-serif; color: #FFFFFF;">
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color: #0B0B14; padding: 40px 0;">
        <tr>
            <td align="center">
                <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width: 500px; background-color: #151522; border-radius: 20px; border: 1px solid #232336; overflow: hidden; margin: 0 auto;">
                    <tr>
                        <td align="center" style="padding: 40px 30px 10px;">
                            <div style="display: inline-block; width: 56px; height: 56px; background-color: #7c3aed; background: linear-gradient(135deg, #7c3aed 0%, #06b6d4 100%); border-radius: 16px; line-height: 56px; font-size: 24px; color: #ffffff; font-weight: bold; text-align: center;">R</div>
                            <h1 style="margin: 20px 0 0; font-size: 24px; font-weight: 700; color: #FFFFFF; letter-spacing: -0.5px;">Weekly Digest</h1>
                        </td>
                    </tr>
                    <tr>
                        <td align="center" style="padding: 10px 30px 40px;">
                            <p style="font-size: 15px; line-height: 1.6; color: #94A3B8; margin: 0 0 30px;">Hi {{ name }}, here's a quick look at your habit progress from this past week. Keep the momentum going!</p>
                            
                            <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom: 35px;">
                                <tr>
                                    <td align="center" width="50%" style="background-color: #1C1C2D; border: 1px solid #2A2A3D; border-radius: 16px; padding: 25px 15px;">
                                        <div style="font-size: 32px; font-weight: 700; color: #FFFFFF; margin-bottom: 8px;">{{ completed_this_week }}</div>
                                        <div style="font-size: 12px; color: #64748B; text-transform: uppercase; font-weight: 600;">Completions</div>
                                    </td>
                                    <td width="15"></td>
                                    <td align="center" width="50%" style="background-color: #1C1C2D; border: 1px solid #2A2A3D; border-radius: 16px; padding: 25px 15px;">
                                        <div style="font-size: 32px; font-weight: 700; color: #06b6d4; margin-bottom: 8px;">{{ completion_rate }}%</div>
                                        <div style="font-size: 12px; color: #64748B; text-transform: uppercase; font-weight: 600;">Success Rate</div>
                                    </td>
                                </tr>
                            </table>

                            <div style="text-align: center;">
                                <a href="{{ app_link }}" style="display: inline-block; padding: 16px 36px; background-color: #7C3AED; color: #FFFFFF; text-decoration: none; font-size: 15px; font-weight: 600; border-radius: 12px;">View Full Analytics</a>
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <td align="center" style="background-color: #0E0E1A; padding: 25px 30px; border-top: 1px solid #232336;">
                            <p style="font-size: 13px; color: #64748B; margin: 0;">You're receiving this because you enabled weekly digests in your Habitry account settings.</p>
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
        app_base_url = os.getenv("FRONTEND_URL", "https://task-habit-tracker-three.vercel.app")
    try:
        reset_link = f"{app_base_url}/reset-password?token={reset_token}"
        template = Template(PASSWORD_RESET_TEMPLATE)
        html_content = template.render(name=user_name, reset_link=reset_link)
        return send_email(user_email, "Reset Your Habitry Password", html_content)
    except Exception as e:
        print(f"❌ Error preparing password reset email: {str(e)}")
        return False


def send_weekly_digest_email(user_email: str, user_name: str, stats: Dict, app_base_url: str = None) -> bool:
    if app_base_url is None:
        app_base_url = os.getenv("FRONTEND_URL", "https://task-habit-tracker-three.vercel.app")
    try:
        template = Template(WEEKLY_DIGEST_TEMPLATE)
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
