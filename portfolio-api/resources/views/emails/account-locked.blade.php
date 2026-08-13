<!DOCTYPE html>
<html>
<body style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">

<h2 style="color: #d32f2f;">⚠️ Security Alert: Failed Login Attempts Detected</h2>

<p>Hi <strong>{{ $userName }}</strong>,</p>

<p>
    We detected <strong>5 consecutive failed login attempts</strong> on your account.
    Your account has been <strong>temporarily locked for 15 minutes</strong> as a security precaution.
</p>

<h3 style="margin-top: 20px;">Login Attempt Details</h3>
<table style="border-collapse: collapse; width: 100%; margin: 10px 0;">
    <tr>
        <td style="padding: 8px 12px; border: 1px solid #ddd; background: #f9f9f9; width: 35%;"><strong>Time</strong></td>
        <td style="padding: 8px 12px; border: 1px solid #ddd;">{{ $unlockTime }}</td>
    </tr>
    <tr>
        <td style="padding: 8px 12px; border: 1px solid #ddd; background: #f9f9f9;"><strong>IP Address</strong></td>
        <td style="padding: 8px 12px; border: 1px solid #ddd;">{{ $ip }}</td>
    </tr>
    <tr>
        <td style="padding: 8px 12px; border: 1px solid #ddd; background: #f9f9f9;"><strong>Device / Browser</strong></td>
        <td style="padding: 8px 12px; border: 1px solid #ddd;">{{ $userAgent }}</td>
    </tr>
</table>

<div style="background: #fff3e0; border-left: 4px solid #ff9800; padding: 12px 16px; margin: 20px 0; border-radius: 4px;">
    <p style="margin: 0 0 8px 0; font-weight: bold; color: #e65100;">⚡ If this wasn't you, act immediately:</p>
    <ul style="margin: 0; padding-left: 20px; color: #bf360c;">
        <li>Change your password immediately using the <strong>Forgot Password</strong> feature</li>
        <li>Make sure your email account is also secure</li>
        <li>Do not share your login credentials with anyone</li>
    </ul>
</div>

<p style="color: #d32f2f;">
    <strong>Warning:</strong> If failed login attempts continue after the lock period ends,
    your account will be <strong>permanently suspended</strong> and will require email reactivation.
</p>

<p>If this was you and you simply forgot your password, please use the link below:</p>

<p>
    <a href="{{ env('APP_URL_FRONTEND') }}/forgot-password"
       style="background-color: #1976d2; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
        Reset My Password
    </a>
</p>

<hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;">
<p style="font-size: 12px; color: #999;">
    This is an automated security alert from Template App. Please do not reply to this email.
</p>

</body>
</html>