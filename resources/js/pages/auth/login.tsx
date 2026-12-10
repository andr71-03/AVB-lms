import { Head, useForm } from '@inertiajs/react';
import { Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { type FormEventHandler, useState } from 'react';

import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';
import { notificationMessage } from '@/lib/notification-message';

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
}

export default function Login({ status, canResetPassword }: LoginProps) {
    const [showPassword, setShowPassword] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm<{
        email: string;
        password: string;
        remember: boolean;
    }>({
        email: '',
        password: '',
        remember: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <AuthLayout title="Log in to your account">
            <Head title="Log in" />

            <form className="flex flex-col gap-4" onSubmit={submit}>
                <div className="grid gap-4">
                    <div className="grid gap-1.5">
                        <Label htmlFor="email" className="text-muted-foreground text-[0.72rem] font-medium tracking-[0.12em] uppercase">
                            Email address
                        </Label>
                        <Input
                            id="email"
                            type="email"
                            required
                            autoFocus
                            tabIndex={1}
                            autoComplete="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="email@example.com"
                            className="auth-field focus-visible:ring-ring h-10 rounded-xl px-3.5 text-sm shadow-inner shadow-slate-200/60"
                        />
                        <InputError message={errors.email} />
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="password" className="text-muted-foreground text-[0.72rem] font-medium tracking-[0.12em] uppercase">
                            Password
                        </Label>
                        <div className="relative">
                            <Input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                required
                                tabIndex={2}
                                autoComplete="current-password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder="Password"
                                className="auth-field auth-password-toggle focus-visible:ring-ring h-10 rounded-xl px-3.5 pr-11 text-sm shadow-inner shadow-slate-200/60"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((visible) => !visible)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                aria-pressed={showPassword}
                                aria-controls="password"
                                tabIndex={3}
                                className="text-muted-foreground hover:text-foreground focus-visible:outline-ring absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2"
                            >
                                {showPassword ? <Eye className="size-4" aria-hidden="true" /> : <EyeOff className="size-4" aria-hidden="true" />}
                            </button>
                        </div>
                        <InputError message={errors.password} />
                        {canResetPassword && (
                            <TextLink href={route('password.request')} className="text-primary justify-self-end text-xs font-medium" tabIndex={4}>
                                Forgot password?
                            </TextLink>
                        )}
                    </div>

                    <div className="border-border bg-muted/60 flex items-center space-x-3 rounded-xl border px-3 py-2">
                        <Checkbox
                            id="remember"
                            name="remember"
                            tabIndex={5}
                            checked={data.remember}
                            onCheckedChange={(checked) => setData('remember', checked)}
                            className="border-primary bg-background text-primary data-checked:border-primary data-checked:bg-primary"
                        />
                        <Label htmlFor="remember" className="text-foreground text-sm">
                            Remember me
                        </Label>
                    </div>

                    <Button
                        type="submit"
                        className="bg-primary text-primary-foreground shadow-primary/20 hover:bg-primary/90 h-10 w-full rounded-xl text-sm font-medium shadow-md transition"
                        tabIndex={6}
                        disabled={processing}
                    >
                        {processing && <LoaderCircle className="h-4 w-4 animate-spin" />}
                        Log in
                    </Button>
                </div>

                <div className="text-muted-foreground text-center text-sm">
                    Don't have an account?{' '}
                    <TextLink href={route('register')} tabIndex={7} className="text-primary font-semibold">
                        Sign up
                    </TextLink>
                </div>
            </form>

            {status && <div className="mb-4 text-center text-sm font-medium text-green-600">{notificationMessage(status)}</div>}
        </AuthLayout>
    );
}
