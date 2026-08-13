<h2>Hi {{ $userName }},</h2>

<p>Kamu meminta untuk reset password. Klik link di bawah untuk set password baru:</p>

<p>
    <a href="{{ $resetUrl }}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
        Reset Password
    </a>
</p>

<p>Link ini berlaku 1 jam.</p>

<p>Jika kamu tidak meminta reset password, abaikan email ini.</p>

<p>
    Regards,<br>
    Template App
</p>