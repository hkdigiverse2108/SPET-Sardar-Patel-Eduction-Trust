import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { ConfirmDialog } from '@/common/components/ConfirmDialog';
import { useToast } from '@/context/ToastContext';
import { SearchInput } from '@/common/components/SearchInput';
import { Select } from '@/common/components/Select';
import { DataTable, type DataTableColumn } from '@/common/components/DataTable';
import { Pagination } from '@/common/components/Pagination';
import { Badge } from '@/common/components/Badge';
import { useAppData } from '@/context/AppDataContext';
import { useDebounce } from '@/common/hooks/useDebounce';
import type { StudentRecord } from '@/common/types/domain.types';

export function AdminUsersPage() {
  const { students, categories, deleteStudent } = useAppData();
  const { showToast } = useToast();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [orgFilter, setOrgFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const debouncedSearch = useDebounce(search, 250);

  const organizations = useMemo(
    () => ['ALL', ...Array.from(new Set(students.map((s) => s.organization)))],
    [students]
  );

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return students.filter((s) => {
      const matchesSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.otrNumber.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q);
      const matchesCat = catFilter === 'ALL' || s.categories.includes(catFilter);
      const matchesOrg = orgFilter === 'ALL' || s.organization === orgFilter;
      return matchesSearch && matchesCat && matchesOrg;
    });
  }, [students, debouncedSearch, catFilter, orgFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const columns: DataTableColumn<StudentRecord>[] = [
    {
      key: 'name',
      header: 'Student',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 700 }}>{row.name}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{row.email}</div>
        </div>
      ),
    },
    {
      key: 'otr',
      header: 'OTR Number',
      render: (row) => <Badge variant="primary">{row.otrNumber}</Badge>,
    },
    {
      key: 'org',
      header: 'Organization & City',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 500 }}>{row.organization}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{row.city}</div>
        </div>
      ),
    },
    {
      key: 'cats',
      header: 'Categories',
      render: (row) => (
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {row.categories.map((c) => (
            <Badge key={c} variant="info">
              {c}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: 'activity',
      header: 'Tests / Lectures',
      render: (row) => (
        <span style={{ fontSize: 13 }}>
          <strong>{row.testsParticipated}</strong> tests • <strong>{row.lecturesCompleted}</strong> lectures
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Action',
      render: (row) => (
        <button
          type="button"
          title="Remove Student"
          onClick={() => setDeleteId(row.id)}
          style={{
            width: 30,
            height: 30,
            borderRadius: 8,
            border: '1px solid var(--border-color)',
            background: '#fef2f2',
            color: '#dc2626',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <Trash2 size={14} />
        </button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Students & Signup Management"
        subtitle="Track registered students, OTR numbers, organizations, and learning activity"
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Students' }]}
      />

      <div className="card" style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <SearchInput
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search by name, email, OTR, city..."
          />
          <div style={{ minWidth: 180 }}>
            <Select
              value={catFilter}
              onChange={(e) => {
                setCatFilter(e.target.value);
                setPage(1);
              }}
              options={[
                { label: 'All Categories', value: 'ALL' },
                ...categories.map((c) => ({ label: c.code, value: c.code })),
              ]}
            />
          </div>
          <div style={{ minWidth: 220 }}>
            <Select
              value={orgFilter}
              onChange={(e) => {
                setOrgFilter(e.target.value);
                setPage(1);
              }}
              options={organizations.map((o) => ({
                label: o === 'ALL' ? 'All Organizations' : o,
                value: o,
              }))}
            />
          </div>
        </div>
      </div>

      <DataTable columns={columns} data={paged} keyExtractor={(r) => r.id} />
      <Pagination page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage} />

      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            deleteStudent(deleteId);
            showToast('Student removed from database.', 'success');
          }
          setDeleteId(null);
        }}
        title="Remove Student"
        message="Are you sure you want to remove this student? They will no longer appear in active students or billing."
        confirmLabel="Remove"
        variant="danger"
      />
    </div>
  );
}
