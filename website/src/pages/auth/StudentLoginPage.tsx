import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Hash, Lock } from 'lucide-react';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Button, Input } from '../../components/ui';
import { authService } from '../../services/authService';
import { getApiErrorMessage } from '../../services/apiClient';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';

export default function StudentLoginPage() {
  const navigate = useNavigate();
  const { loginStudent } = useAuth();
  const toast = useToast();

  const [rollNo, setRollNo] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ rollNo?: string; password?: string }>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    const next: { rollNo?: string; password?: string } = {};

    if (!rollNo.trim()) next.rollNo = 'Roll number is required';
    if (!password.trim()) next.password = 'Password is required';

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setLoading(true);
    try {
      const student = await authService.studentLogin({
        roll_no: rollNo.trim(),
        password: password.trim(),
      });
      loginStudent(student);
      toast.success('Login successful');
      navigate('/student/dashboard', { replace: true });
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Invalid roll number or password');
      setFormError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      badge="Student Portal"
      title="Student Sign In"
      subtitle="Use your roll number and password to view your allocated exam seat."
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {formError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {formError}
          </div>
        )}

        <Input
          label="Roll Number"
          placeholder="e.g., 252534022"
          value={rollNo}
          onChange={(e) => setRollNo(e.target.value)}
          error={errors.rollNo}
          leftIcon={<Hash className="h-4 w-4" />}
          autoComplete="username"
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
          New student?{' '}
          <Link to="/student/signup" className="font-bold text-brand-primary hover:underline">
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
