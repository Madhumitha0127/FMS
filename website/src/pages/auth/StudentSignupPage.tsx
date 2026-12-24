import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Hash, Mail, Lock, Building2, Calendar } from 'lucide-react';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Button, Input, Select } from '../../components/ui';
import { authService } from '../../services/authService';
import { getApiErrorMessage } from '../../services/apiClient';
import { useToast } from '../../store/ToastContext';
import { DEPARTMENTS, EMAIL_REGEX, PASSWORD_REGEX, YEARS } from '../../utils/constants';

export default function StudentSignupPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const [fullName, setFullName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    const next: Record<string, string> = {};

    if (!fullName.trim()) next.fullName = 'Full name is required';
    if (!rollNo.trim()) next.rollNo = 'Roll number is required';
    if (!email.trim()) next.email = 'Email is required';
    else if (!EMAIL_REGEX.test(email.trim())) next.email = 'Enter a valid email';
    if (!department) next.department = 'Select a department';
    if (!year) next.year = 'Select your year';
    if (!password.trim()) next.password = 'Password is required';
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
      const msg = await authService.studentSignup({
        full_name: fullName.trim(),
        roll_no: rollNo.trim(),
        email: email.trim(),
        department,
        year,
        password: password.trim(),
      });
      toast.success(msg);
      navigate('/student/login', { replace: true });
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
      badge="Student Portal"
      title="Create Student Account"
      subtitle="Register once and use the same account on both web and Android."
      backTo="/student/login"
      backLabel="Back to Student login"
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
            placeholder="Your full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            error={errors.fullName}
            leftIcon={<User className="h-4 w-4" />}
          />
          <Input
            label="Roll Number"
            placeholder="e.g., 252534022"
            value={rollNo}
            onChange={(e) => setRollNo(e.target.value)}
            error={errors.rollNo}
            leftIcon={<Hash className="h-4 w-4" />}
          />
        </div>

        <Input
          label="Email Address"
          type="email"
          placeholder="student@gmail.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          leftIcon={<Mail className="h-4 w-4" />}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Department"
            placeholder="Select Department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            error={errors.department}
            leftIcon={<Building2 className="h-4 w-4" />}
            options={DEPARTMENTS.map((d) => ({ value: d, label: d }))}
          />
          <Select
            label="Year"
            placeholder="Select Year"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            error={errors.year}
            leftIcon={<Calendar className="h-4 w-4" />}
            options={YEARS.map((y) => ({ value: y, label: y }))}
          />
        </div>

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
          Already registered?{' '}
          <Link to="/student/login" className="font-bold text-brand-primary hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
