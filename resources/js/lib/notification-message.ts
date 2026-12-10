const notificationMessages: Record<string, string> = {
    'A reset link will be sent if the account exists.': 'A reset link will be sent if the account exists.',
    'Please wait before retrying.': 'Please wait before retrying.',
    'This password reset token is invalid.': 'This password reset token is invalid.',
    'We have emailed your password reset link.': 'We have emailed your password reset link.',
    "We can't find a user with that email address.": "We can't find a user with that email address.",
    'Your password has been reset.': 'Your password has been reset.',
    'passwords.reset': 'Your password has been reset.',
    'passwords.sent': 'We have emailed your password reset link.',
    'passwords.throttled': 'Please wait before retrying.',
    'passwords.token': 'This password reset token is invalid.',
    'passwords.user': "We can't find a user with that email address.",
    'verification-link-sent': 'A new verification link has been sent to your email address.',
};

export function notificationMessage(status: string): string {
    return notificationMessages[status] ?? 'Your request was completed.';
}
