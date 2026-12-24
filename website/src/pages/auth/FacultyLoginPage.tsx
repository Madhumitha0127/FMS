import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock } from 'lucide-react';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Button, Input } from '../../components/ui';
import { authService } from '../../services/authService';
import { getApiErrorMessage } from '../../services/apiClient';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { EMAIL_REGEX } from '../../utils/constants';

export default function FacultyLoginPage() {
  const navigate = useNavigate();
  const { loginFaculty } = useAuth();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    const nextErrors: { email?: string; password?: string } = {};
    const cleanEmail = email.trim();
    const cleanPass = password.trim();

    if (!cleanEmail) nextErrors.email = 'Email is required';
    else if (!EMAIL_REGEX.test(cleanEmail)) nextErrors.email = 'Enter a valid email address';
    if (!cleanPass) nextErrors.password = 'Password is required';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      const teacher = await authService.teacherLogin({ email: cleanEmail, password: cleanPass });
      loginFaculty(teacher);
      toast.success(`Welcome back, ${teacher.full_name}`);
      navigate('/faculty/dashboard', { replace: true });
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Login failed');
      setFormError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      badge="Faculty Portal"
      title="Faculty Sign In"
      subtitle="Sign in with your existing FIND MY SEAT faculty account."
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {formError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {formError}
          </div>
        )}

        <Input
          label="Email Address"
          type="email"
          placeholder="faculty@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          leftIcon={<Mail className="h-4 w-4" />}
          autoComplete="email"
        />

        <Input
          label="Password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          leftIcon={<Lock className="h-4 w-4" />}
          showPasswordToggle
          autoComplete="current-password"
        />

        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-sm font-semibold text-brand-primary hover:text-brand-primary-dark"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" size="lg" fullWidth loading={loading}>
          Login
        </Button>

        <p className="pt-2 text-center text-sm text-brand-subtext">
          New here?{' '}
          <Link to="/faculty/signup" className="font-bold text-brand-primary hover:underline">
            Sign up now
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
