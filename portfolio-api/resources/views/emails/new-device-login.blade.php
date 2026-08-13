<h2>Hi {{ $userName }},</h2>

<p>Kami mendeteksi login baru ke akun kamu dari device/lokasi yang belum dikenali:</p>

<table style="border-collapse: collapse; width: 100%; margin: 15px 0;">
    <tr>
        <td style="padding: 8px; border: 1px solid #ddd;"><strong>Waktu</strong></td>
        <td style="padding: 8px; border: 1px solid #ddd;">{{ $time }}</td>
    </tr>
    <tr>
        <td style="padding: 8px; border: 1px solid #ddd;"><strong>IP Address</strong></td>
        <td style="padding: 8px; border: 1px solid #ddd;">{{ $ip }}</td>
    </tr>
    <tr>
        <td style="padding: 8px; border: 1px solid #ddd;"><strong>Device</strong></td>
        <td style="padding: 8px; border: 1px solid #ddd;">{{ $userAgent }}</td>
    </tr>
</table>

<p>Kalau ini bukan kamu, segera ganti password kamu dan logout dari semua device.</p>

<p>
    Regards,<br>
    Template App
</p>