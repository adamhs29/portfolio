<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class NewDeviceLoginMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public string $userName,
        public string $ip,
        public string $userAgent,
        public string $time
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'New Login Detected - Template App',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.new-device-login',
            with: [
                'userName'  => $this->userName,
                'ip'        => $this->ip,
                'userAgent' => $this->userAgent,
                'time'      => $this->time,
            ],
        );
    }
}