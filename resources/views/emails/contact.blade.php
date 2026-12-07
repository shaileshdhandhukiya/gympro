@component('mail::message')
# New Contact Form Message

Someone reached out via the contact form on your website.

@component('mail::table')
| Field   | Details |
|:--------|:--------|
| **Name** | {{ $senderName }} |
| **Email** | {{ $senderEmail }} |
| **Phone** | {{ $senderPhone ?: '—' }} |
| **Subject** | {{ $contactSubject }} |
@endcomponent

**Message:**

{{ $messageBody }}

@component('mail::panel')
💡 Reply directly to this email to respond to {{ $senderName }}.
@endcomponent

Thanks,
{{ config('app.name') }}
@endcomponent
