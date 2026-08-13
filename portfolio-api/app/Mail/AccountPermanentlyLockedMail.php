<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class AccountPermanentlyLockedMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public string $userName,
        public string $unlockUrl
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Account Suspended - Action Required - Template App');
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.account-permanently-locked',
            with: [
                'userName'  => $this->userName,
                'unlockUrl' => $this->unlockUrl,
            ],
        );
    }
}