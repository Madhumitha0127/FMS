import { LogOut } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';

interface LogoutDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function LogoutDialog({ open, onClose, onConfirm }: LogoutDialogProps) {
  return (
    <Modal open={open} onClose={onClose} maxWidth="sm" hideClose>
      <div className="flex flex-col items-center text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
          <LogOut className="h-7 w-7" />
        </div>
        <h3 className="text-lg font-bold text-brand-navy">Sign out of FIND MY SEAT?</h3>
        <p className="mt-1.5 text-sm text-brand-subtext">
          You will be returned to role selection and your local session will be cleared.
        </p>
        <div className="mt-6 flex w-full gap-3">
          <Button variant="outline" fullWidth onClick={onClose}>
            Cancel
          </Button>
          <Button variant="danger" fullWidth onClick={onConfirm}>
            Yes, Logout
          </Button>
        </div>
      </div>
    </Modal>
  );
}
