import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Building2 } from 'lucide-react';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Button, Input } from '../../components/ui';
import { authService } from '../../services/authService';
import { getApiErrorMessage } from '../../services/apiClient';
import { useToast } from '../../store/ToastContext';
import { EMAIL_REGEX, PASSWORD_REGEX } from '../../utils/constants';

export default function FacultySignupPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    const next: Record<string, string> = {};

    if (!fullName.trim()) next.fullName = 'Enter full name';
    if (!email.trim()) next.email = 'Enter email address';
    else if (!EMAIL_REGEX.test(email.trim())) next.email = 'Enter a valid email';
    if (!password.trim()) next.password = 'Enter password';
    else if (!PASSWORD_REGEX.test(password.trim())) {
      next.password = 'Password must be at least 4 letters or numbers';
    }
    if (password.trim() !== confirmPassword.trim()) {
      next.confirmPassword = 'Passwords do not match';
    }

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setLoading(true);
    try {
      const msg = await authService.teacherSignup({
        full_name: fullName.trim(),
        department: department.trim() || 'General',
        email: email.trim(),
        password: password.trim(),
      });
      toast.success(msg);
      navigate('/faculty/login', { replace: true });
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Registration failed');
      setFormError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      badge="Faculty Portal"
      title="Create Faculty Account"
      subtitle="Register to upload exam seating lists and manage invigilation."
      backTo="/faculty/login"
      backLabel="Back to Faculty login"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {formError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Full Name"
            placeholder="e.g., Dr. Johnson"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            error={errors.fullName}
            leftIcon={<User className="h-4 w-4" />}
          />
          <Input
            label="Department"
            placeholder="e.g., MCA, BCA, General"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            leftIcon={<Building2 className="h-4 w-4" />}
          />
        </div>

        <Input
          label="Email Address"
          type="email"
          placeholder="teacher@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          leftIcon={<Mail className="h-4 w-4" />}
          autoComplete="email"
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Password"
            placeholder="Min 4 letters/numbers"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            leftIcon={<Lock className="h-4 w-4" />}
            showPasswordToggle
          />
          <Input
            label="Confirm Password"
            placeholder="Re-enter password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={errors.confirmPassword}
            leftIcon={<Lock className="h-4 w-4" />}
            showPasswordToggle
          />
        </div>

        <Button type="submit" size="lg" fullWidth loading={loading}>
          Create Account
        </Button>

        <p className="pt-1 text-center text-sm text-brand-subtext">
          Already have an account?{' '}
          <Link to="/faculty/login" className="font-bold text-brand-primary hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
