import logging
import smtplib
from email.message import EmailMessage

from app.core.config import settings

logger = logging.getLogger("sneha.email")


def send_password_reset_email(recipient: str, reset_url: str) -> None:
    if not settings.SMTP_HOST:
        if not settings.is_production:
            logger.info(
                "SMTP not configured — password reset link for %s: %s",
                recipient,
                reset_url,
            )
        return

    msg = EmailMessage()
    msg["Subject"] = "Reset your Sneha Family Restaurant Admin password"
    msg["From"] = settings.SMTP_FROM_EMAIL
    msg["To"] = recipient
    msg.set_content(
        f"Click the link below to set a new password "
        f"(valid for {settings.PASSWORD_RESET_EXPIRE_MINUTES} minutes):\n\n{reset_url}\n"
    )
    with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as smtp:
        smtp.starttls()
        if settings.SMTP_USER and settings.SMTP_PASSWORD:
            smtp.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
        smtp.send_message(msg)
