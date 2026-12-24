import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, CheckCircle2 } from 'lucide-react';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Button, Input } from '../../components/ui';
import { authService } from '../../services/authService';
import { getApiErrorMessage } from '../../services/apiClient';
import { useToast } from '../../store/ToastContext';
import { useAuth } from '../../store/AuthContext';
import { EMAIL_REGEX, PASSWORD_REGEX } from '../../utils/constants';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { session } = useAuth();
  const toast = useToast();

  const [email, setEmail] = useState(session?.user?.email || '');
  const [newPassword, setNewPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const backTo = session
    ? session.role === 'faculty'
      ? '/faculty/profile'
      : '/student/profile'
    : '/role-select';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSuccessMsg('');
    const next: { email?: string; password?: string } = {};

    if (!email.trim()) next.email = 'Email is required';
    else if (!EMAIL_REGEX.test(email.trim())) next.email = 'Enter a valid email address';
    if (!newPassword.trim()) next.password = 'New password is required';
    else if (!PASSWORD_REGEX.test(newPassword.trim())) {
      next.password = 'Password must be at least 4 letters or numbers';
    }

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setLoading(true);
    try {
      const msg = await authService.forgotPassword({
        email: email.trim(),
        password: newPassword.trim(),
      });
      setSuccessMsg(msg);
      toast.success(msg);
      setNewPassword('');
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Failed to reset password');
      setFormError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      badge="Account Recovery"
      title="Forgot Password"
      subtitle="Enter your registered email (faculty or student) and choose a new password."
      backTo={backTo}
      backLabel={session ? 'Back to Profile' : 'Back to role selection'}
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {formError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {formError}
          </div>
        )}

        {successMsg && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              {successMsg}
            </span>
            <button
              type="button"
              onClick={() => navigate(backTo)}
              className="text-xs font-bold underline shrink-0"
            >
              Go back
            </button>
          </div>
        )}

        <Input
          label="Registered Email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          leftIcon={<Mail className="h-4 w-4" />}
          autoComplete="email"
        />

        <Input
          label="New Password"
          placeholder="Enter new password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          error={errors.password}
          leftIcon={<Lock className="h-4 w-4" />}
          showPasswordToggle
          hint="No OTP verification is configured on the backend — resets directly by email."
        />

        <Button type="submit" size="lg" fullWidth loading={loading}>
          Reset Password
        </Button>
      </form>
    </AuthLayout>
  );
}
