<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class ForgotPasswordMail extends Mailable
{
    use Queueable, SerializesModels;

    public $resetLink;
    public $name;

    public function __construct($resetLink, $name)
    {
        $this->resetLink = $resetLink;
        $this->name = $name;
    }

    public function build()
    {
        $appName = config('app.name', 'Your App');

        $htmlMessage = "<p>Hello {$this->name},</p>"
            . "<p>You recently requested to reset your password for your {$appName} account.</p>"
            . "<p><a href='{$this->resetLink}'>Click here to reset your password</a></p>"
            . "<p>This password reset link will expire in 60 minutes.</p>"
            . "<p>If you did not request this, please ignore this email.</p>"
            . "<p>Thanks,<br>The {$appName} Team</p>";

        return $this->subject('Reset Your Password')
                    ->html($htmlMessage);
    }
}
