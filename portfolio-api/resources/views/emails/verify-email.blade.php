<h2>Hi {{ $userName }},</h2>

<p>Terima kasih sudah mendaftar! Klik link di bawah untuk verifikasi email kamu:</p>

<p>
    <a href="{{ $verifyUrl }}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
        Verifikasi Email
    </a>
</p>

<p>Jika kamu tidak mendaftar di aplikasi ini, abaikan email ini.</p>

<p>
    Regards,<br>
    Template App
</p>