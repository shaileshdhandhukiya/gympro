<?php

namespace App\Http\Controllers;

use App\Mail\ContactMail;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class ContactController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'    => 'required|string|max:100',
            'email'   => 'required|email|max:255',
            'phone'   => 'nullable|string|max:20',
            'subject' => 'required|string|max:150',
            'message' => 'required|string|max:2000',
        ]);

        $to = Setting::get('business_email');

        if (!$to) {
            return back()->with('error', 'Contact email is not configured yet.');
        }

        Mail::mailer('smtp')->to($to)->send(new ContactMail(
            senderName:  $validated['name'],
            senderEmail: $validated['email'],
            senderPhone: $validated['phone'] ?? '',
            subject:     $validated['subject'],
            messageBody: $validated['message'],
        ));

        return back()->with('success', 'Your message has been sent! We will get back to you soon.');
    }
}
