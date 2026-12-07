<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ContactMail extends Mailable
{
    use Queueable, SerializesModels;

    public string $senderName;
    public string $senderEmail;
    public string $senderPhone;
    public string $messageBody;
    public string $contactSubject;

    public function __construct(
        string $senderName,
        string $senderEmail,
        string $senderPhone,
        string $subject,
        string $messageBody,
    ) {
        $this->senderName     = $senderName;
        $this->senderEmail    = $senderEmail;
        $this->senderPhone    = $senderPhone;
        $this->contactSubject = $subject;
        $this->messageBody    = $messageBody;
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            replyTo: [$this->senderEmail],
            subject: 'Contact Form: ' . $this->contactSubject,
        );
    }

    public function content(): Content
    {
        return new Content(markdown: 'emails.contact');
    }
}
