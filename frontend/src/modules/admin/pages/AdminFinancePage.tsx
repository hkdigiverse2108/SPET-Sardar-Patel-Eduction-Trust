import { useState } from 'react';
import { FileText, IndianRupee, Printer, UserPlus, Users } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/common/components/StatCard';
import { DataTable, type DataTableColumn } from '@/common/components/DataTable';
import { Badge } from '@/common/components/Badge';
import { Button } from '@/common/components/Button';
import { Modal } from '@/common/components/Modal';
import { useAppData } from '@/context/AppDataContext';
import { useToast } from '@/context/ToastContext';
import { APP_CONFIG } from '@/common/constants/app.constants';
import type { MonthlyBillingRecord } from '@/common/types/domain.types';
import { formatCurrencyINR } from '@/common/utils/common.utils';

export function AdminFinancePage() {
  const { billingHistory, markInvoiceGenerated } = useAppData();
  const { showToast } = useToast();
  const [selectedInvoice, setSelectedInvoice] = useState<MonthlyBillingRecord | null>(null);

  const current = billingHistory[billingHistory.length - 1];

  const columns: DataTableColumn<MonthlyBillingRecord>[] = [
    { key: 'month', header: 'Billing Month', render: (r) => <strong>{r.monthLabel}</strong> },
    { key: 'prev', header: 'Old Students', render: (r) => r.previousStudents },
    { key: 'new', header: 'New This Month', render: (r) => <Badge variant="info">+{r.newStudents}</Badge> },
    { key: 'total', header: 'Total Activated', render: (r) => <strong>{r.totalActiveStudents}</strong> },
    { key: 'rate', header: 'Rate', render: (r) => `₹${r.ratePerStudent}/student` },
    { key: 'amount', header: 'Total (incl. GST)', render: (r) => <strong>{formatCurrencyINR(r.totalAmount)}</strong> },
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
        subtitle={`${APP_CONFIG.WHITE_LABEL_PARTNER} → ${APP_CONFIG.TRUST_NAME} (₹25 per cumulative active student/month)`}
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Finance & Billing' }]}
        actions={
          current && (
            <Button
              onClick={() => setSelectedInvoice(current)}
              leftIcon={<FileText size={16} />}
            >
              Generate Current Month Invoice
            </Button>
          )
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
          value={formatCurrencyINR(current?.totalAmount ?? 0)}
          subtitle={`Subtotal ${formatCurrencyINR(current?.subtotal ?? 0)} + 18% GST`}
          icon={<IndianRupee size={20} />}
          accentColor="#10b981"
        />
      </div>

      <DataTable columns={columns} data={billingHistory} keyExtractor={(r) => r.id} />

      <Modal
        isOpen={Boolean(selectedInvoice)}
        onClose={() => setSelectedInvoice(null)}
        title={`Tax Invoice — ${selectedInvoice?.invoiceNumber}`}
        maxWidth={680}
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelectedInvoice(null)}>
              Close
            </Button>
            <Button
              leftIcon={<Printer size={15} />}
              onClick={() => {
                window.print();
                showToast('Invoice sent to print/PDF dialog.', 'success');
              }}
            >
              Print / Save PDF
            </Button>
          </>
        }
      >
        {selectedInvoice && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
                paddingBottom: 14,
                borderBottom: '1px solid var(--border-color)',
              }}
            >
              <div>
                <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--primary)' }}>
                  {APP_CONFIG.WHITE_LABEL_PARTNER}
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)', maxWidth: 300 }}>
                  {APP_CONFIG.PARTNER_ADDRESS}
                </div>
                <div style={{ fontSize: 12.5, fontWeight: 600, marginTop: 4 }}>
                  GSTIN: {APP_CONFIG.PARTNER_GSTIN}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Billed To</div>
                <div style={{ fontSize: 15, fontWeight: 700 }}>{APP_CONFIG.TRUST_NAME}</div>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                  Period: {selectedInvoice.monthLabel}
                </div>
              </div>
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Description</th>
                    <th>Students</th>
                    <th>Rate</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Existing Activated Students (Carried Forward)</td>
                    <td>{selectedInvoice.previousStudents}</td>
                    <td>₹{selectedInvoice.ratePerStudent}</td>
                    <td>{formatCurrencyINR(selectedInvoice.previousStudents * selectedInvoice.ratePerStudent)}</td>
                  </tr>
                  <tr>
                    <td>New Registered Students ({selectedInvoice.monthLabel})</td>
                    <td>{selectedInvoice.newStudents}</td>
                    <td>₹{selectedInvoice.ratePerStudent}</td>
                    <td>{formatCurrencyINR(selectedInvoice.newStudents * selectedInvoice.ratePerStudent)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6, fontSize: 13.5 }}>
              <div>Subtotal: <strong>{formatCurrencyINR(selectedInvoice.subtotal)}</strong></div>
              <div>GST (18%): <strong>{formatCurrencyINR(selectedInvoice.gstAmount)}</strong></div>
              <div style={{ fontSize: 17, fontWeight: 800, color: 'var(--primary)' }}>
                Grand Total: {formatCurrencyINR(selectedInvoice.totalAmount)}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
