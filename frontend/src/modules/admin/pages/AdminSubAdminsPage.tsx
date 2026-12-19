import { ShieldCheck } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/common/components/Badge';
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
  const { subAdmins, updateSubAdminModules } = useAppData();
  const { showToast } = useToast();

  const toggleModule = (adminId: string, currentModules: AdminModuleKey[], modKey: AdminModuleKey) => {
    const next = currentModules.includes(modKey)
      ? currentModules.filter((m) => m !== modKey)
      : [...currentModules, modKey];
    updateSubAdminModules(adminId, next);
    showToast('Sub-Admin module permissions updated!', 'success');
  };

  return (
    <div>
      <PageHeader
        title="Sub-Admin Role & Module Access"
        subtitle="Super Admin controls which modules each Sub-Admin can view and manage"
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Sub-Admins' }]}
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {subAdmins.map((adm) => (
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
    </div>
  );
}
