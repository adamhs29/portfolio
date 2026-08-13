<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class AccountLockedMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public string $userName,
        public string $ip,
        public string $userAgent,
        public string $unlockTime
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Account Temporarily Locked - Template App');
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.account-locked',
            with: [
                'userName'   => $this->userName,
                'ip'         => $this->ip,
                'userAgent'  => $this->userAgent,
                'unlockTime' => $this->unlockTime,
            ],
        );
    }
}