import { useState, type ChangeEvent } from 'react';
import { FileText, IndianRupee, Printer, Settings, Upload, UserPlus, Users } from 'lucide-react';
import apiClient from '@/common/api/apiClient';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/common/components/StatCard';
import { DataTable, type DataTableColumn } from '@/common/components/DataTable';
import { Badge } from '@/common/components/Badge';
import { Button } from '@/common/components/Button';
import { Input } from '@/common/components/Input';
import { Modal } from '@/common/components/Modal';
import { useAppData } from '@/context/AppDataContext';
import { useToast } from '@/context/ToastContext';
import type { MonthlyBillingRecord } from '@/common/types/domain.types';
import { formatCurrencyINR } from '@/common/utils/common.utils';
import {
  DEFAULT_INVOICE_SETTINGS,
  printTaxInvoice,
  TaxInvoice,
  type InvoiceSettings,
} from '@/modules/admin/components/TaxInvoice';

const INVOICE_SETTINGS_KEY = 'spet_invoice_settings';

function resolveMediaUrl(url: string): string {
  if (!url) return '';
  if (/^(https?:|blob:|data:)/i.test(url)) return url;
  const backendOrigin = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace(/\/api\/?$/, '');
  return `${backendOrigin}${url.startsWith('/') ? '' : '/'}${url}`;
}

function loadInvoiceSettings(): InvoiceSettings {
  try {
    const raw = localStorage.getItem(INVOICE_SETTINGS_KEY);
    if (raw) return { ...DEFAULT_INVOICE_SETTINGS, ...JSON.parse(raw) };
  } catch {
    // ignore storage errors
  }
  return DEFAULT_INVOICE_SETTINGS;
}

export function AdminFinancePage() {
  const { billingHistory, markInvoiceGenerated } = useAppData();
  const { showToast } = useToast();
  const [selectedInvoice, setSelectedInvoice] = useState<MonthlyBillingRecord | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [invoiceSettings, setInvoiceSettings] = useState<InvoiceSettings>(loadInvoiceSettings);
  const [draftSettings, setDraftSettings] = useState<InvoiceSettings>(loadInvoiceSettings);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await apiClient.post('/upload?folder=invoices', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const url = res.data?.data?.url;
      if (url) {
        setDraftSettings((s) => ({ ...s, logoUrl: resolveMediaUrl(url) }));
        showToast('Company logo uploaded!', 'success');
      }
    } catch {
      showToast('Failed to upload logo.', 'error');
    } finally {
      setUploadingLogo(false);
    }
  };

  const current = billingHistory[billingHistory.length - 1];

  const columns: DataTableColumn<MonthlyBillingRecord>[] = [
    { key: 'month', header: 'Billing Month', render: (r) => <strong>{r.monthLabel}</strong> },
    { key: 'prev', header: 'Old Students', render: (r) => r.previousStudents },
    { key: 'new', header: 'New This Month', render: (r) => <Badge variant="info">+{r.newStudents}</Badge> },
    { key: 'total', header: 'Total Activated', render: (r) => <strong>{r.totalActiveStudents}</strong> },
    { key: 'rate', header: 'Rate', render: (r) => `₹${r.ratePerStudent}/student` },
    {
      key: 'amount',
      header: invoiceSettings.includeGst ? 'Total (incl. GST)' : 'Total (Without GST)',
      render: (r) => (
        <strong>
          {formatCurrencyINR(invoiceSettings.includeGst ? r.totalAmount : r.subtotal)}
        </strong>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <Badge variant={r.status === 'paid' ? 'success' : 'primary'}>
          {r.status.toUpperCase()}
        </Badge>
      ),
    },
    {
      key: 'action',
      header: 'Invoice',
      render: (r) => (
        <Button
          size="sm"
          variant="secondary"
          leftIcon={<FileText size={14} />}
          onClick={() => {
            markInvoiceGenerated(r.id);
            setSelectedInvoice(r);
          }}
        >
          View Invoice
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Finance & White-Label Billing"
        subtitle={`${invoiceSettings.companyName} → ${invoiceSettings.clientName} (₹25 per cumulative active student/month)`}
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Finance & Billing' }]}
        actions={
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Button
              variant="secondary"
              leftIcon={<Settings size={15} />}
              onClick={() => {
                setDraftSettings(invoiceSettings);
                setSettingsOpen(true);
              }}
            >
              Invoice Settings
            </Button>
            {current && (
              <Button
                onClick={() => setSelectedInvoice(current)}
                leftIcon={<FileText size={16} />}
              >
                Generate Current Month Invoice
              </Button>
            )}
          </div>
        }
      />

      <div className="grid-stats" style={{ marginBottom: 22 }}>
        <StatCard
          title="Old (Carried Forward) Students"
          value={current?.previousStudents ?? 0}
          subtitle="Registered in previous months"
          icon={<Users size={20} />}
          accentColor="#64748b"
        />
        <StatCard
          title="New Students This Month"
          value={`+${current?.newStudents ?? 0}`}
          subtitle={current?.monthLabel}
          icon={<UserPlus size={20} />}
          accentColor="#0ea5e9"
        />
        <StatCard
          title="Total Billable Students"
          value={current?.totalActiveStudents ?? 0}
          subtitle="Old + New cumulative active"
          icon={<Users size={20} />}
          accentColor="#4f46e5"
        />
        <StatCard
          title="Monthly Invoice Total"
          value={formatCurrencyINR(
            invoiceSettings.includeGst ? current?.totalAmount ?? 0 : current?.subtotal ?? 0
          )}
          subtitle={
            invoiceSettings.includeGst
              ? `Subtotal ${formatCurrencyINR(current?.subtotal ?? 0)} + 18% GST`
              : `Without GST (Subtotal ${formatCurrencyINR(current?.subtotal ?? 0)})`
          }
          icon={<IndianRupee size={20} />}
          accentColor="#10b981"
        />
      </div>

      <DataTable columns={columns} data={billingHistory} keyExtractor={(r) => r.id} />

      <Modal
        isOpen={Boolean(selectedInvoice)}
        onClose={() => setSelectedInvoice(null)}
        title={selectedInvoice ? `Tax Invoice — ${selectedInvoice.invoiceNumber}` : 'Tax Invoice'}
        subtitle="A4 layout used for Print / Save PDF"
        maxWidth={920}
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelectedInvoice(null)}>
              Close
            </Button>
            <Button
              leftIcon={<Printer size={15} />}
              onClick={() => {
                if (!selectedInvoice) return;
                const opened = printTaxInvoice(selectedInvoice.invoiceNumber);
                showToast(
                  opened ? 'Invoice sent to the print / PDF dialog.' : 'Could not open the invoice for printing.',
                  opened ? 'success' : 'error'
                );
              }}
            >
              Print / Save PDF
            </Button>
          </>
        }
      >
        {selectedInvoice && <TaxInvoice invoice={selectedInvoice} settings={invoiceSettings} />}
      </Modal>

      {/* Invoice & Billing Settings Modal */}
      <Modal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Invoice & Billing Settings"
        subtitle="Customize company logo, address, GSTIN, and GST calculation"
        maxWidth={640}
        footer={
          <>
            <Button variant="secondary" onClick={() => setSettingsOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setInvoiceSettings(draftSettings);
                try {
                  localStorage.setItem(INVOICE_SETTINGS_KEY, JSON.stringify(draftSettings));
                } catch {
                  // ignore storage errors
                }
                setSettingsOpen(false);
                showToast('Invoice settings saved!', 'success');
              }}
            >
              Save Settings
            </Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label className="form-label">Company Logo</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              {draftSettings.logoUrl && (
                <img
                  src={resolveMediaUrl(draftSettings.logoUrl)}
                  alt="Company Logo"
                  style={{ maxHeight: 48, maxWidth: 160, objectFit: 'contain', borderRadius: 6, border: '1px solid var(--border-color)', padding: 4 }}
                />
              )}
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 14px',
                  borderRadius: 10,
                  border: '1px dashed var(--border-strong)',
                  background: 'var(--bg-surface-alt)',
                  color: 'var(--text-primary)',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Upload size={15} />
                <span>{uploadingLogo ? 'Uploading...' : draftSettings.logoUrl ? 'Replace Logo' : 'Upload Logo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  style={{ display: 'none' }}
                />
              </label>
              {draftSettings.logoUrl && (
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => setDraftSettings((s) => ({ ...s, logoUrl: '' }))}
                >
                  Remove Logo
                </Button>
              )}
            </div>
            {draftSettings.logoUrl && (
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  marginTop: 10,
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={Boolean(draftSettings.hideCompanyNameWithLogo)}
                  onChange={(e) =>
                    setDraftSettings((s) => ({ ...s, hideCompanyNameWithLogo: e.target.checked }))
                  }
                />
                <span>Logo already includes company name (hide text name on invoice)</span>
              </label>
            )}
          </div>

          <div className="grid-2" style={{ gap: 12 }}>
            <Input
              label="Company Name"
              value={draftSettings.companyName}
              onChange={(e) => setDraftSettings((s) => ({ ...s, companyName: e.target.value }))}
            />
            <Input
              label="Client / Trust Name"
              value={draftSettings.clientName}
              onChange={(e) => setDraftSettings((s) => ({ ...s, clientName: e.target.value }))}
            />
          </div>

          <Input
            label="Company Address"
            value={draftSettings.companyAddress}
            onChange={(e) => setDraftSettings((s) => ({ ...s, companyAddress: e.target.value }))}
          />

          <div className="grid-2" style={{ gap: 12, alignItems: 'end' }}>
            <Input
              label="GSTIN"
              value={draftSettings.gstin}
              onChange={(e) => setDraftSettings((s) => ({ ...s, gstin: e.target.value.toUpperCase() }))}
            />

            <div>
              <label className="form-label">GST Option</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button
                  type="button"
                  size="sm"
                  variant={draftSettings.includeGst ? 'primary' : 'secondary'}
                  onClick={() => setDraftSettings((s) => ({ ...s, includeGst: true }))}
                >
                  With 18% GST
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={!draftSettings.includeGst ? 'primary' : 'secondary'}
                  onClick={() => setDraftSettings((s) => ({ ...s, includeGst: false }))}
                >
                  Without GST
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
