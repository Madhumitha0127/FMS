import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Edit3, Save, Search, ChevronRight, X } from 'lucide-react';
import { AppShell } from '../../layouts/AppShell';
import { Avatar, Button, Card, Input, Skeleton } from '../../components/ui';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { profileService } from '../../services/profileService';
import { getApiErrorMessage } from '../../services/apiClient';
import { EMAIL_REGEX } from '../../utils/constants';
import { readFileAsDataUrl } from '../../utils/helpers';
import type { StudentUser } from '../../types';

export default function StudentProfilePage() {
  const { session, updateStudentUser } = useAuth();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const student = session?.user as StudentUser;

  const [isEditing, setIsEditing] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState(student?.full_name || '');
  const [email, setEmail] = useState(student?.email || '');
  const [department, setDepartment] = useState(student?.department || '');
  const [rollNo, setRollNo] = useState(student?.roll_no || '');
  const [year, setYear] = useState(student?.year || '');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(student?.profile_image || null);
  const [avatarVersion, setAvatarVersion] = useState(Date.now());
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!student?.roll_no) {
        setFetching(false);
        return;
      }
      try {
        const fresh = await profileService.getStudentProfile(student.roll_no);
        if (!active) return;
        setFullName(fresh.full_name);
        setEmail(fresh.email);
        setDepartment(fresh.department);
        setRollNo(fresh.roll_no);
        setYear(fresh.year);
        setAvatarUrl(fresh.profile_image);
        updateStudentUser(fresh);
      } catch {
        // Keep session values if server temporarily unavailable
      } finally {
        if (active) setFetching(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFileChange = async (file: File | null) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/gif'].includes(file.type)) {
      toast.error('Invalid file type. Only JPG, PNG, GIF allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size exceeds 5 MB limit');
      return;
    }
    setSelectedFile(file);
    try {
      setPreviewUrl(await readFileAsDataUrl(file));
    } catch {
      toast.error('Could not preview selected image');
    }
  };

  const handleSave = async () => {
    if (!fullName.trim() || !email.trim() || !department.trim()) {
      toast.warning('All editable fields are required');
      return;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      toast.error('Enter a valid email address');
      return;
    }

    // Preserve relative path for existing image when no new file uploaded
    let existingRelative = '';
    if (avatarUrl) {
      const idx = avatarUrl.indexOf('uploads/');
      existingRelative = idx !== -1 ? avatarUrl.slice(idx) : avatarUrl;
    }

    setSaving(true);
    try {
      const resp = await profileService.updateStudentProfile({
        id: student.id,
        full_name: fullName.trim(),
        email: email.trim(),
        department: department.trim(),
        year: year.trim(),
        existingImage: existingRelative,
        profileImageFile: selectedFile,
      });

      const nextImg = resp.profile_image || avatarUrl;
      setAvatarUrl(nextImg);
      setPreviewUrl(null);
      setSelectedFile(null);
      setAvatarVersion(Date.now());
      updateStudentUser({
        full_name: fullName.trim(),
        email: email.trim(),
        department: department.trim(),
        profile_image: nextImg,
      });
      setIsEditing(false);
      toast.success(resp.message);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update profile'));
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFullName(student?.full_name || '');
    setEmail(student?.email || '');
    setDepartment(student?.department || '');
    setSelectedFile(null);
    setPreviewUrl(null);
    setIsEditing(false);
  };

  return (
    <AppShell title="Profile" subtitle="Manage your account">
      <div className="mx-auto max-w-2xl space-y-6 animate-fade-in-up">
        <Card padding="lg">
          <div className="flex items-center justify-between gap-3 mb-6">
            <h2 className="text-lg font-extrabold text-brand-navy">Student Details</h2>
            {isEditing ? (
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={handleCancel} leftIcon={<X className="h-4 w-4" />}>
                  Cancel
                </Button>
                <Button size="sm" loading={saving} onClick={handleSave} leftIcon={<Save className="h-4 w-4" />}>
                  Save
                </Button>
              </div>
            ) : (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setIsEditing(true)}
                leftIcon={<Edit3 className="h-4 w-4" />}
              >
                Edit
              </Button>
            )}
          </div>

          {fetching ? (
            <div className="space-y-4">
              <Skeleton className="mx-auto h-24 w-24 rounded-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-col items-center">
                <div className="relative">
                  <Avatar
                    src={previewUrl || avatarUrl}
                    name={fullName}
                    size="xl"
                    version={previewUrl ? undefined : avatarVersion}
                  />
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/gif"
                    className="hidden"
                    onChange={(e) => void handleFileChange(e.target.files?.[0] || null)}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!isEditing) {
                        toast.info('Click Edit to change profile picture');
                        return;
                      }
                      fileRef.current?.click();
                    }}
                    className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-brand-primary text-white shadow-md ring-2 ring-white hover:bg-brand-primary-hover transition"
                    aria-label="Upload profile image"
                  >
                    <Camera className="h-4 w-4" />
                  </button>
                </div>
                <span className="mt-3 text-sm font-bold text-brand-primary">Student</span>
              </div>

              <Input
                label="Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={!isEditing}
              />
              <Input label="Roll Number" value={rollNo} disabled hint="Roll number cannot be changed" />
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={!isEditing}
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Department"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  disabled={!isEditing}
                />
                <Input label="Year" value={year} disabled />
              </div>
            </div>
          )}
        </Card>

        <Link to={`/student/result?roll=${encodeURIComponent(rollNo)}`} className="block">
          <Card hover padding="sm" className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-bg-tint text-brand-primary">
                <Search className="h-5 w-5" />
              </div>
              <span className="text-sm font-bold text-brand-navy">View My Seat</span>
            </div>
            <ChevronRight className="h-5 w-5 text-brand-secondary" />
          </Card>
        </Link>
      </div>
    </AppShell>
  );
}
