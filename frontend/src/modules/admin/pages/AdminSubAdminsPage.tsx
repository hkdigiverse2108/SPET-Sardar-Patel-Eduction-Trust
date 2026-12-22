import { useState, type FormEvent } from 'react';
import { Copy, Eye, EyeOff, Plus, ShieldCheck } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/common/components/Badge';
import { Button } from '@/common/components/Button';
import { Input } from '@/common/components/Input';
import { Modal } from '@/common/components/Modal';
import { SearchInput } from '@/common/components/SearchInput';
import { useAppData } from '@/context/AppDataContext';
import { useToast } from '@/context/ToastContext';
import type { AdminModuleKey } from '@/common/types/common.types';

const ALL_MODULES: { key: AdminModuleKey; label: string }[] = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'users', label: 'Students & Signups' },
  { key: 'categories', label: 'Exam Categories' },
  { key: 'contests', label: 'Contest Management' },
  { key: 'questions', label: 'Question Bank & AI' },
  { key: 'courses', label: 'Course & Lectures' },
  { key: 'finance', label: 'Finance & Billing' },
  { key: 'sub_admins', label: 'Sub-Admin Access' },
];

export function AdminSubAdminsPage() {
  const { subAdmins, addSubAdmin, updateSubAdminModules } = useAppData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedModules, setSelectedModules] = useState<AdminModuleKey[]>(['dashboard']);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [lastCreatedCreds, setLastCreatedCreds] = useState<{
    name: string;
    email: string;
    password: string;
  } | null>(null);

  const toggleModule = (adminId: string, currentModules: AdminModuleKey[], modKey: AdminModuleKey) => {
    const next = currentModules.includes(modKey)
      ? currentModules.filter((m) => m !== modKey)
      : [...currentModules, modKey];
    updateSubAdminModules(adminId, next);
    showToast('Sub-Admin module permissions updated!', 'success');
  };

  const toggleNewModule = (modKey: AdminModuleKey) => {
    setSelectedModules((prev) =>
      prev.includes(modKey) ? prev.filter((m) => m !== modKey) : [...prev, modKey]
    );
  };

  const handleCreateSubAdmin = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || password.length < 6) {
      showToast('Enter name, valid email, and password (min 6 characters).', 'warning');
      return;
    }
    setIsSubmitting(true);
    try {
      await addSubAdmin({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        roleTitle: roleTitle.trim() || 'Sub-Admin',
        allowedModules: selectedModules,
      });
      setLastCreatedCreds({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
      setIsModalOpen(false);
      setName('');
      setRoleTitle('');
      setEmail('');
      setPassword('');
      setSelectedModules(['dashboard']);
      showToast('Sub-Admin created! Credentials ready to share.', 'success');
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Failed to create sub-admin.';
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Sub-Admin Role & Module Access"
        subtitle="Super Admin creates sub-admin login credentials and controls which modules each Sub-Admin can view and manage"
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Sub-Admins' }]}
        actions={
          <Button onClick={() => setIsModalOpen(true)} leftIcon={<Plus size={16} />}>
            Add Sub-Admin
          </Button>
        }
      />

      {lastCreatedCreds && (
        <div
          className="card"
          style={{
            marginBottom: 18,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            borderColor: 'var(--success)',
            background: 'var(--success-soft)',
          }}
        >
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text-primary)' }}>
              Sub-Admin Account Created: {lastCreatedCreds.name}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
              Email: <strong>{lastCreatedCreds.email}</strong> • Password:{' '}
              <strong>{lastCreatedCreds.password}</strong>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Copy size={14} />}
            onClick={() => {
              navigator.clipboard.writeText(
                `SPET Portal Login\nEmail: ${lastCreatedCreds.email}\nPassword: ${lastCreatedCreds.password}`
              );
              showToast('Credentials copied to clipboard!', 'success');
            }}
          >
            Copy Credentials
          </Button>
        </div>
      )}

      <div className="card" style={{ marginBottom: 18, display: 'flex', gap: 12, alignItems: 'center' }}>
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search sub-admins by name, email, or role..."
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {subAdmins
          .filter((adm) => {
            const q = search.trim().toLowerCase();
            return (
              !q ||
              adm.name.toLowerCase().includes(q) ||
              adm.email.toLowerCase().includes(q) ||
              adm.roleTitle.toLowerCase().includes(q)
            );
          })
          .map((adm) => (
            <div key={adm.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <ShieldCheck size={22} style={{ color: 'var(--primary)' }} />
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 700 }}>{adm.name}</h3>
                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                      {adm.email} • {adm.roleTitle}
                    </div>
                  </div>
                </div>
                <Badge variant="success">{adm.allowedModules.length} Modules Enabled</Badge>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {ALL_MODULES.map((mod) => {
                  const enabled = adm.allowedModules.includes(mod.key);
                  return (
                    <button
                      key={mod.key}
                      type="button"
                      onClick={() => toggleModule(adm.id, adm.allowedModules, mod.key)}
                      className={enabled ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                    >
                      {mod.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add New Sub-Admin"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="create-subadmin-form" loading={isSubmitting}>
              Create Sub-Admin
            </Button>
          </>
        }
      >
        <form id="create-subadmin-form" onSubmit={handleCreateSubAdmin} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input
            label="Full Name"
            placeholder="e.g. Rohan Patel"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            label="Role / Designation"
            placeholder="e.g. Contest & Exam Manager"
            value={roleTitle}
            onChange={(e) => setRoleTitle(e.target.value)}
          />
          <Input
            label="Login Email"
            type="email"
            placeholder="e.g. rohan.admin@spet.edu.in"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <div className="form-field">
            <label htmlFor="subadmin-password" className="form-label">
              Login Password <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="subadmin-password"
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                style={{ paddingRight: 40 }}
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  display: 'flex',
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <div className="form-label" style={{ marginBottom: 8 }}>
              Allowed Modules
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {ALL_MODULES.map((mod) => {
                const enabled = selectedModules.includes(mod.key);
                return (
                  <button
                    key={mod.key}
                    type="button"
                    onClick={() => toggleNewModule(mod.key)}
                    className={enabled ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                  >
                    {mod.label}
                  </button>
                );
              })}
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
