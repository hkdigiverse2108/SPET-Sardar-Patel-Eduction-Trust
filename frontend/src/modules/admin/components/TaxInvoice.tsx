import { APP_CONFIG } from '@/common/constants/app.constants';
import type { MonthlyBillingRecord } from '@/common/types/domain.types';

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function twoDigits(n: number): string {
  if (n < 20) return ONES[n];
  const ten = Math.floor(n / 10);
  const one = n % 10;
  return one ? `${TENS[ten]} ${ONES[one]}` : TENS[ten];
}

function threeDigits(n: number): string {
  if (n < 100) return twoDigits(n);
  const hundred = Math.floor(n / 100);
  const rest = n % 100;
  return rest ? `${ONES[hundred]} Hundred ${twoDigits(rest)}` : `${ONES[hundred]} Hundred`;
}

export function amountInWordsINR(amount: number): string {
  const rupees = Math.round(Math.abs(amount));
  if (rupees === 0) return 'Zero Rupees Only';

  const crore = Math.floor(rupees / 10000000);
  const lakh = Math.floor((rupees % 10000000) / 100000);
  const thousand = Math.floor((rupees % 100000) / 1000);
  const rest = rupees % 1000;
  const parts: string[] = [];
  if (crore) parts.push(`${threeDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (rest) parts.push(threeDigits(rest));
  return `${parts.join(' ')} Rupees Only`;
}

function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatInvoiceDate(monthKey: string): string {
  const [year, month] = monthKey.split('-').map(Number);
  if (!year || !month) return monthKey;
  const lastDay = new Date(year, month, 0);
  return lastDay.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatDueDate(monthKey: string): string {
  const [year, month] = monthKey.split('-').map(Number);
  if (!year || !month) return '';
  const due = new Date(year, month, 0);
  due.setDate(due.getDate() + 15);
  return due.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function splitGst(gstAmount: number) {
  const cgst = Math.round((gstAmount / 2) * 100) / 100;
  const sgst = Math.round((gstAmount - cgst) * 100) / 100;
  return { cgst, sgst };
}

export const INVOICE_PRINT_CSS = `
  .inv-sheet {
    box-sizing: border-box;
    width: 100%;
    background: #ffffff;
    color: #1c1917;
    font-family: "Segoe UI", Calibri, Arial, sans-serif;
    font-size: 12px;
    line-height: 1.45;
    border: 1px solid #d6d3d1;
  }
  .inv-sheet * { box-sizing: border-box; }
  .inv-accent { height: 8px; background: #0f2744; }
  .inv-accent-line { height: 3px; background: #c2410c; }
  .inv-header {
    display: flex;
    justify-content: space-between;
    gap: 24px;
    padding: 22px 28px 18px;
  }
  .inv-kicker {
    margin: 0 0 4px;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: #78716c;
  }
  .inv-brand {
    margin: 0;
    font-size: 22px;
    line-height: 1.15;
    font-weight: 750;
    color: #0f2744;
  }
  .inv-address {
    margin: 8px 0 0;
    max-width: 340px;
    color: #44403c;
    font-size: 12px;
  }
  .inv-gstin {
    margin-top: 8px;
    font-size: 12px;
    color: #1c1917;
  }
  .inv-title-block { text-align: right; min-width: 210px; }
  .inv-title {
    margin: 0;
    font-size: 28px;
    line-height: 1;
    font-weight: 750;
    letter-spacing: 0.14em;
    color: #0f2744;
  }
  .inv-copy {
    margin-top: 8px;
    font-size: 11px;
    color: #57534e;
  }
  .inv-meta {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    background: #f6f5f4;
    border-top: 1px solid #e7e5e4;
    border-bottom: 1px solid #e7e5e4;
  }
  .inv-meta-item { padding: 10px 14px 11px; border-right: 1px solid #e7e5e4; }
  .inv-meta-item:last-child { border-right: none; }
  .inv-label {
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #78716c;
  }
  .inv-value { margin-top: 3px; font-size: 12.5px; font-weight: 700; color: #1c1917; }
  .inv-parties { display: grid; grid-template-columns: 1fr 1fr; }
  .inv-party { padding: 16px 28px 14px; }
  .inv-party + .inv-party { border-left: 1px solid #e7e5e4; }
  .inv-party h3 { margin: 4px 0 0; font-size: 14px; color: #0f2744; }
  .inv-party p { margin: 4px 0 0; color: #44403c; }
  .inv-table-wrap { padding: 0 0 2px; }
  table.inv-lines { width: 100%; border-collapse: collapse; }
  table.inv-lines th {
    background: #0f2744;
    color: #ffffff;
    font-size: 10px;
    font-weight: 650;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    text-align: left;
    padding: 9px 10px;
  }
  table.inv-lines td {
    padding: 11px 10px;
    border-bottom: 1px solid #e7e5e4;
    vertical-align: top;
    color: #1c1917;
  }
  table.inv-lines tbody tr:nth-child(even) td { background: #fafaf9; }
  table.inv-lines .num { text-align: right; white-space: nowrap; }
  table.inv-lines .desc-sub { display: block; margin-top: 2px; color: #78716c; font-size: 11px; }
  .inv-summary {
    display: grid;
    grid-template-columns: 1.35fr 0.85fr;
    border-bottom: 1px solid #e7e5e4;
  }
  .inv-words { padding: 16px 22px 18px; }
  .inv-words strong { display: block; margin-top: 4px; font-size: 13px; color: #0f2744; }
  .inv-totals { border-left: 1px solid #e7e5e4; }
  .inv-total-row {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    padding: 8px 16px;
    border-bottom: 1px solid #f0eeec;
    font-size: 12.5px;
  }
  .inv-total-row span:last-child { font-weight: 650; }
  .inv-grand {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    padding: 12px 16px;
    background: #0f2744;
    color: #ffffff;
    font-size: 15px;
    font-weight: 750;
  }
  .inv-foot {
    display: grid;
    grid-template-columns: 1.35fr 0.85fr;
    gap: 20px;
    padding: 16px 22px 22px;
  }
  .inv-terms { margin: 6px 0 0; padding-left: 16px; color: #44403c; }
  .inv-terms li { margin: 2px 0; }
  .inv-sign { text-align: right; padding-top: 4px; }
  .inv-sign-for { font-weight: 700; color: #0f2744; }
  .inv-sign-line {
    display: inline-block;
    min-width: 190px;
    margin-top: 52px;
    padding-top: 6px;
    border-top: 1px solid #1c1917;
    font-size: 11px;
    color: #44403c;
  }
  .inv-disclaimer {
    margin: 0;
    padding: 8px 22px 12px;
    border-top: 1px solid #e7e5e4;
    font-size: 10.5px;
    color: #78716c;
    text-align: center;
  }
`;

interface TaxInvoiceProps {
  invoice: MonthlyBillingRecord;
}

export interface InvoiceSettings {
  companyName: string;
  companyAddress: string;
  gstin: string;
  clientName: string;
  logoUrl: string;
  hideCompanyNameWithLogo?: boolean;
  includeGst: boolean;
}

export const DEFAULT_INVOICE_SETTINGS: InvoiceSettings = {
  companyName: APP_CONFIG.WHITE_LABEL_PARTNER,
  companyAddress: APP_CONFIG.PARTNER_ADDRESS,
  gstin: APP_CONFIG.PARTNER_GSTIN,
  clientName: APP_CONFIG.TRUST_NAME,
  logoUrl: '',
  hideCompanyNameWithLogo: false,
  includeGst: true,
};

interface TaxInvoiceProps {
  invoice: MonthlyBillingRecord;
  settings?: InvoiceSettings;
}

export function TaxInvoice({ invoice, settings }: TaxInvoiceProps) {
  const cfg = settings ?? DEFAULT_INVOICE_SETTINGS;
  const includeGst = cfg.includeGst;
  const effectiveGst = includeGst ? invoice.gstAmount : 0;
  const effectiveTotal = invoice.subtotal + effectiveGst;
  const { cgst, sgst } = splitGst(effectiveGst);
  const existingAmount = invoice.previousStudents * invoice.ratePerStudent;
  const newAmount = invoice.newStudents * invoice.ratePerStudent;
  const gstin = cfg.gstin || APP_CONFIG.PARTNER_GSTIN;
  const pan = gstin.length >= 12 ? gstin.slice(2, 12) : '';
  const stateCode = gstin.length >= 2 ? gstin.slice(0, 2) : '24';

  return (
    <div id="tax-invoice-root">
      <style>{INVOICE_PRINT_CSS}</style>
      <article className="inv-sheet" id="tax-invoice">
        <div className="inv-accent" />
        <div className="inv-accent-line" />

        <header className="inv-header">
          <div>
            {cfg.logoUrl && (
              <img
                src={
                  /^(https?:|blob:|data:)/i.test(cfg.logoUrl)
                    ? cfg.logoUrl
                    : `${(import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace(/\/api\/?$/, '')}${cfg.logoUrl.startsWith('/') ? '' : '/'}${cfg.logoUrl}`
                }
                alt={cfg.companyName}
                style={{ maxHeight: 48, maxWidth: 180, objectFit: 'contain', marginBottom: 8, display: 'block' }}
              />
            )}
            <p className="inv-kicker">Supplier</p>
            {!(cfg.logoUrl && cfg.hideCompanyNameWithLogo) && (
              <h2 className="inv-brand">{cfg.companyName}</h2>
            )}
            <p className="inv-address">{cfg.companyAddress}</p>
            {includeGst && (
              <div className="inv-gstin">
                <strong>GSTIN</strong> {gstin}
                {pan && (
                  <>
                    <span> &nbsp;·&nbsp; </span>
                    <strong>PAN</strong> {pan}
                  </>
                )}
                <span> &nbsp;·&nbsp; </span>
                <strong>State</strong> Gujarat ({stateCode})
              </div>
            )}
          </div>
          <div className="inv-title-block">
            <p className="inv-kicker">Original for recipient</p>
            <h1 className="inv-title">{includeGst ? 'TAX INVOICE' : 'INVOICE'}</h1>
            <div className="inv-copy">White-label education portal</div>
          </div>
        </header>

        <section className="inv-meta">
          <div className="inv-meta-item">
            <div className="inv-label">Invoice number</div>
            <div className="inv-value">{invoice.invoiceNumber}</div>
          </div>
          <div className="inv-meta-item">
            <div className="inv-label">Invoice date</div>
            <div className="inv-value">{formatInvoiceDate(invoice.monthKey)}</div>
          </div>
          <div className="inv-meta-item">
            <div className="inv-label">Billing period</div>
            <div className="inv-value">{invoice.monthLabel}</div>
          </div>
          <div className="inv-meta-item">
            <div className="inv-label">Due date</div>
            <div className="inv-value">{formatDueDate(invoice.monthKey)}</div>
          </div>
        </section>

        <section className="inv-parties">
          <div className="inv-party">
            <div className="inv-label">Billed to</div>
            <h3>{cfg.clientName}</h3>
            <p>Place of supply: Gujarat ({stateCode})</p>
            <p>Service: Monthly white-label portal access</p>
          </div>
          <div className="inv-party">
            <div className="inv-label">Billing basis</div>
            <h3>₹{invoice.ratePerStudent.toFixed(2)} per active student</h3>
            <p>Cumulative active students this period: {invoice.totalActiveStudents}</p>
            <p>{includeGst ? 'Tax: CGST 9% + SGST 9%' : 'Tax: Without GST'}</p>
          </div>
        </section>

        <div className="inv-table-wrap">
          <table className="inv-lines">
            <thead>
              <tr>
                <th style={{ width: 36 }}>#</th>
                <th>Description</th>
                <th style={{ width: 78 }}>SAC</th>
                <th className="num" style={{ width: 88 }}>Students</th>
                <th className="num" style={{ width: 88 }}>Rate</th>
                <th className="num" style={{ width: 120 }}>Taxable value</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>1</td>
                <td>
                  Existing activated students
                  <span className="desc-sub">Carried forward into {invoice.monthLabel}</span>
                </td>
                <td>998315</td>
                <td className="num">{invoice.previousStudents}</td>
                <td className="num">{formatInr(invoice.ratePerStudent)}</td>
                <td className="num">{formatInr(existingAmount)}</td>
              </tr>
              <tr>
                <td>2</td>
                <td>
                  Newly registered students
                  <span className="desc-sub">Activated during {invoice.monthLabel}</span>
                </td>
                <td>998315</td>
                <td className="num">{invoice.newStudents}</td>
                <td className="num">{formatInr(invoice.ratePerStudent)}</td>
                <td className="num">{formatInr(newAmount)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <section className="inv-summary">
          <div className="inv-words">
            <div className="inv-label">Amount in words</div>
            <strong>{amountInWordsINR(effectiveTotal)}</strong>
          </div>
          <div className="inv-totals">
            <div className="inv-total-row">
              <span>{includeGst ? 'Taxable value' : 'Subtotal'}</span>
              <span>{formatInr(invoice.subtotal)}</span>
            </div>
            {includeGst && (
              <>
                <div className="inv-total-row">
                  <span>CGST @ 9%</span>
                  <span>{formatInr(cgst)}</span>
                </div>
                <div className="inv-total-row">
                  <span>SGST @ 9%</span>
                  <span>{formatInr(sgst)}</span>
                </div>
              </>
            )}
            <div className="inv-grand">
              <span>Invoice total</span>
              <span>{formatInr(effectiveTotal)}</span>
            </div>
          </div>
        </section>

        <footer className="inv-foot">
          <div>
            <div className="inv-label">Terms</div>
            <ol className="inv-terms">
              <li>Charge is ₹{invoice.ratePerStudent} for each cumulative active student in the billing month.</li>
              <li>Payment is due within 15 days of the invoice date.</li>
              <li>Please quote the invoice number on the payment advice.</li>
            </ol>
          </div>
          <div className="inv-sign">
            <div className="inv-sign-for">For {cfg.companyName}</div>
            <div className="inv-sign-line">Authorised signatory</div>
          </div>
        </footer>
        <p className="inv-disclaimer">
          Computer-generated tax invoice. Valid without a physical signature.
        </p>
      </article>
    </div>
  );
}

export function printTaxInvoice(invoiceNumber: string) {
  const root = document.getElementById('tax-invoice-root');
  if (!root) return false;

  const iframe = document.createElement('iframe');
  iframe.setAttribute('title', `Invoice ${invoiceNumber}`);
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument;
  const win = iframe.contentWindow;
  if (!doc || !win) {
    iframe.remove();
    return false;
  }

  const sheet = root.querySelector('#tax-invoice');
  doc.open();
  doc.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Invoice ${invoiceNumber}</title>
  <style>
    @page { size: A4; margin: 12mm; }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    ${INVOICE_PRINT_CSS}
  </style>
</head>
<body>${sheet ? sheet.outerHTML : ''}</body>
</html>`);
  doc.close();

  const cleanup = () => window.setTimeout(() => iframe.remove(), 400);
  win.onafterprint = cleanup;
  window.setTimeout(() => {
    win.focus();
    win.print();
    window.setTimeout(cleanup, 1500);
  }, 200);
  return true;
}
