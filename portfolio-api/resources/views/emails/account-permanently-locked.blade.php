<h2>Hi {{ $userName }},</h2>

<p>Akun kamu telah <strong>dibekukan</strong> karena terdeteksi banyak percobaan login gagal berulang kali, bahkan setelah masa lockout sebelumnya berakhir.</p>

<p>Untuk keamanan, akun kamu tidak bisa digunakan untuk login sampai kamu mengaktifkannya kembali dan mengganti password lewat link di bawah:</p>

<p>
    <a href="{{ $unlockUrl }}" style="background-color: #d32f2f; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
        Aktifkan Kembali Akun
    </a>
</p>

<p>Kalau kamu tidak melakukan percobaan login ini, ada kemungkinan akun kamu jadi target serangan. Segera aktifkan kembali dan gunakan password baru yang kuat.</p>

<p>
    Regards,<br>
    Template App
</p>