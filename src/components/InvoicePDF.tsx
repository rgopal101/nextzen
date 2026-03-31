import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Download, Printer } from "lucide-react";

interface InvoiceItem {
  service_name: string; description?: string | null; qty: number; rate: number; amount: number;
}

interface Invoice {
  invoice_number: string; client_name: string; client_email?: string | null;
  client_phone?: string | null; client_gst?: string | null; company_gst?: string | null;
  subtotal: number; tax: number; total: number; gst_percent: number;
  invoice_date?: string | null; due_date?: string | null; notes?: string | null; status: string;
}

interface CompanyInfo {
  company_name?: string; gst_number?: string; mobile?: string; email?: string;
  address?: string; website?: string; logo?: string;
}

const printStyles = `
* { margin: 0; padding: 0; box-sizing: border-box; }
@page { size: A4; margin: 20mm 15mm; }
body { font-family: Arial, sans-serif; color: #1a1a1a; font-size: 13px; line-height: 1.5; }
.invoice-wrap { max-width: 750px; margin: 0 auto; }

/* Header */
.inv-header { display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 16px; border-bottom: 2px solid #2563eb; margin-bottom: 20px; }
.inv-header-left { max-width: 55%; }
.inv-header-right { text-align: right; max-width: 45%; }
.company-logo { height: 48px; margin-bottom: 8px; }
.company-name { font-size: 20px; font-weight: 700; color: #2563eb; margin-bottom: 2px; }
.company-detail { font-size: 11px; color: #666; line-height: 1.6; }
.inv-title { font-size: 26px; font-weight: 800; color: #2563eb; letter-spacing: 1px; }
.inv-number { font-size: 12px; color: #666; margin-top: 2px; }
.inv-status { display: inline-block; padding: 3px 12px; border-radius: 12px; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; margin-top: 6px; }
.status-paid { background: #dcfce7; color: #15803d; }
.status-pending { background: #fef3c7; color: #b45309; }
.status-overdue { background: #fee2e2; color: #dc2626; }

/* Info row */
.inv-info-row { display: flex; justify-content: space-between; margin-bottom: 20px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 14px 18px; }
.inv-info-row div { font-size: 12px; }
.inv-info-row .label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.8px; color: #94a3b8; font-weight: 600; margin-bottom: 3px; }
.inv-info-row .value { font-weight: 600; color: #1e293b; }

/* Bill section */
.inv-bill-section { display: flex; justify-content: space-between; margin-bottom: 22px; }
.inv-bill-block { }
.inv-bill-block.right { text-align: right; }
.bill-label { font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: #94a3b8; font-weight: 700; margin-bottom: 8px; }
.bill-name { font-size: 15px; font-weight: 700; color: #1e293b; margin-bottom: 2px; }
.bill-detail { font-size: 11px; color: #64748b; line-height: 1.7; }
.bill-gst { font-size: 11px; color: #334155; font-weight: 600; }

/* Table */
.inv-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
.inv-table th { background: #1e293b; color: #fff; padding: 9px 12px; font-size: 10px; text-transform: uppercase; letter-spacing: 0.6px; font-weight: 700; }
.inv-table th:first-child { border-radius: 4px 0 0 0; }
.inv-table th:last-child { border-radius: 0 4px 0 0; }
.inv-table td { padding: 9px 12px; font-size: 12px; border-bottom: 1px solid #e2e8f0; }
.inv-table tr:nth-child(even) td { background: #f8fafc; }
.inv-table .text-center { text-align: center; }
.inv-table .text-right { text-align: right; }
.inv-table .sr { color: #94a3b8; width: 40px; }
.inv-table .svc { font-weight: 600; color: #1e293b; }
.inv-table .desc { color: #64748b; }

/* Totals */
.inv-totals-wrap { display: flex; justify-content: flex-end; }
.inv-totals { width: 260px; }
.inv-total-row { display: flex; justify-content: space-between; padding: 5px 0; font-size: 12px; color: #64748b; }
.inv-total-row .val { color: #1e293b; font-weight: 500; }
.inv-total-grand { display: flex; justify-content: space-between; padding: 10px 0 4px; font-size: 15px; font-weight: 800; color: #2563eb; border-top: 2px solid #2563eb; margin-top: 6px; }

/* Notes */
.inv-notes { margin-top: 20px; padding: 12px 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; font-size: 11px; color: #64748b; }
.inv-notes strong { color: #334155; }

/* Footer */
.inv-footer { margin-top: 32px; text-align: center; font-size: 10px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 14px; }

@media print { body { padding: 0; } }
`;

const InvoicePDF = ({ invoice, items, companyInfo }: { invoice: Invoice; items: InvoiceItem[]; companyInfo: CompanyInfo }) => {
  const ref = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow || !ref.current) return;
    printWindow.document.write(`<!DOCTYPE html><html><head><title>Invoice ${invoice.invoice_number}</title><style>${printStyles}</style></head><body><div class="invoice-wrap">${ref.current.innerHTML}</div></body></html>`);
    printWindow.document.close();
    printWindow.print();
  };

  const statusCls = invoice.status === "paid" ? "status-paid" : invoice.status === "overdue" ? "status-overdue" : "status-pending";

  return (
    <div>
      <div className="flex gap-2 mb-4">
        <Button variant="outline" size="sm" onClick={handlePrint}><Printer size={14} className="mr-1" /> Print</Button>
        <Button variant="outline" size="sm" onClick={handlePrint}><Download size={14} className="mr-1" /> Download PDF</Button>
      </div>

      <div ref={ref} style={{ fontFamily: "Arial, sans-serif", fontSize: 13, color: "#1a1a1a", lineHeight: 1.5, background: "#fff", padding: 24, borderRadius: 8 }}>
        {/* Header: Company left, Invoice title right */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", paddingBottom: 16, borderBottom: "2px solid #2563eb", marginBottom: 20 }}>
          <div style={{ maxWidth: "55%" }}>
            {companyInfo.logo && <img src={companyInfo.logo} alt="Logo" style={{ height: 48, marginBottom: 8 }} />}
            <div style={{ fontSize: 20, fontWeight: 700, color: "#2563eb" }}>{companyInfo.company_name || "Your Company"}</div>
            {companyInfo.address && <div style={{ fontSize: 11, color: "#666", lineHeight: 1.6, maxWidth: 280 }}>{companyInfo.address}</div>}
            {companyInfo.mobile && <div style={{ fontSize: 11, color: "#666" }}>Phone: {companyInfo.mobile}</div>}
            {companyInfo.email && <div style={{ fontSize: 11, color: "#666" }}>Email: {companyInfo.email}</div>}
            {companyInfo.website && <div style={{ fontSize: 11, color: "#666" }}>Web: {companyInfo.website}</div>}
            {(companyInfo.gst_number || invoice.company_gst) && (
              <div style={{ fontSize: 11, color: "#334155", fontWeight: 600, marginTop: 2 }}>GSTIN: {companyInfo.gst_number || invoice.company_gst}</div>
            )}
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: "#2563eb", letterSpacing: 1 }}>INVOICE</div>
            <div style={{ fontSize: 12, color: "#666", marginTop: 2 }}>{invoice.invoice_number}</div>
            <div style={{ marginTop: 6 }}>
              <span style={{
                display: "inline-block", padding: "3px 12px", borderRadius: 12, fontSize: 10, fontWeight: 700, textTransform: "uppercase" as const, letterSpacing: 0.5,
                ...(invoice.status === "paid" ? { background: "#dcfce7", color: "#15803d" } : invoice.status === "overdue" ? { background: "#fee2e2", color: "#dc2626" } : { background: "#fef3c7", color: "#b45309" })
              }}>{invoice.status}</span>
            </div>
          </div>
        </div>

        {/* Invoice Info Row */}
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20, background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 6, padding: "14px 18px" }}>
          <div>
            <div style={{ fontSize: 10, textTransform: "uppercase" as const, letterSpacing: 0.8, color: "#94a3b8", fontWeight: 600, marginBottom: 3 }}>Invoice Number</div>
            <div style={{ fontWeight: 600, color: "#1e293b" }}>{invoice.invoice_number}</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 10, textTransform: "uppercase" as const, letterSpacing: 0.8, color: "#94a3b8", fontWeight: 600, marginBottom: 3 }}>Invoice Date</div>
            <div style={{ fontWeight: 600, color: "#1e293b" }}>{invoice.invoice_date ? new Date(invoice.invoice_date).toLocaleDateString() : "—"}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 10, textTransform: "uppercase" as const, letterSpacing: 0.8, color: "#94a3b8", fontWeight: 600, marginBottom: 3 }}>Due Date</div>
            <div style={{ fontWeight: 600, color: "#1e293b" }}>{invoice.due_date ? new Date(invoice.due_date).toLocaleDateString() : "—"}</div>
          </div>
        </div>

        {/* Bill To section: Company left, Client right */}
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 22 }}>
          <div>
            <div style={{ fontSize: 10, textTransform: "uppercase" as const, letterSpacing: 1, color: "#94a3b8", fontWeight: 700, marginBottom: 8 }}>From</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#1e293b", marginBottom: 2 }}>{companyInfo.company_name || "Your Company"}</div>
            {companyInfo.address && <div style={{ fontSize: 11, color: "#64748b", lineHeight: 1.7, maxWidth: 260 }}>{companyInfo.address}</div>}
            {companyInfo.mobile && <div style={{ fontSize: 11, color: "#64748b" }}>Phone: {companyInfo.mobile}</div>}
            {companyInfo.email && <div style={{ fontSize: 11, color: "#64748b" }}>Email: {companyInfo.email}</div>}
            {(companyInfo.gst_number || invoice.company_gst) && (
              <div style={{ fontSize: 11, color: "#334155", fontWeight: 600 }}>GSTIN: {companyInfo.gst_number || invoice.company_gst}</div>
            )}
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 10, textTransform: "uppercase" as const, letterSpacing: 1, color: "#94a3b8", fontWeight: 700, marginBottom: 8 }}>Bill To</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#1e293b", marginBottom: 2 }}>{invoice.client_name}</div>
            {invoice.client_email && <div style={{ fontSize: 11, color: "#64748b" }}>{invoice.client_email}</div>}
            {invoice.client_phone && <div style={{ fontSize: 11, color: "#64748b" }}>Phone: {invoice.client_phone}</div>}
            {invoice.client_gst && <div style={{ fontSize: 11, color: "#334155", fontWeight: 600 }}>GSTIN: {invoice.client_gst}</div>}
          </div>
        </div>

        {/* Items Table */}
        <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 20 }}>
          <thead>
            <tr>
              <th style={{ background: "#1e293b", color: "#fff", padding: "9px 12px", fontSize: 10, textTransform: "uppercase" as const, letterSpacing: 0.6, fontWeight: 700, textAlign: "left", borderRadius: "4px 0 0 0" }}>#</th>
              <th style={{ background: "#1e293b", color: "#fff", padding: "9px 12px", fontSize: 10, textTransform: "uppercase" as const, letterSpacing: 0.6, fontWeight: 700, textAlign: "left" }}>Service</th>
              <th style={{ background: "#1e293b", color: "#fff", padding: "9px 12px", fontSize: 10, textTransform: "uppercase" as const, letterSpacing: 0.6, fontWeight: 700, textAlign: "left" }}>Description</th>
              <th style={{ background: "#1e293b", color: "#fff", padding: "9px 12px", fontSize: 10, textTransform: "uppercase" as const, letterSpacing: 0.6, fontWeight: 700, textAlign: "center" }}>Qty</th>
              <th style={{ background: "#1e293b", color: "#fff", padding: "9px 12px", fontSize: 10, textTransform: "uppercase" as const, letterSpacing: 0.6, fontWeight: 700, textAlign: "right" }}>Rate</th>
              <th style={{ background: "#1e293b", color: "#fff", padding: "9px 12px", fontSize: 10, textTransform: "uppercase" as const, letterSpacing: 0.6, fontWeight: 700, textAlign: "right", borderRadius: "0 4px 0 0" }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.length > 0 ? items.map((item, i) => (
              <tr key={i}>
                <td style={{ padding: "9px 12px", fontSize: 12, borderBottom: "1px solid #e2e8f0", color: "#94a3b8", ...(i % 2 === 1 ? { background: "#f8fafc" } : {}) }}>{i + 1}</td>
                <td style={{ padding: "9px 12px", fontSize: 12, borderBottom: "1px solid #e2e8f0", fontWeight: 600, color: "#1e293b", ...(i % 2 === 1 ? { background: "#f8fafc" } : {}) }}>{item.service_name}</td>
                <td style={{ padding: "9px 12px", fontSize: 12, borderBottom: "1px solid #e2e8f0", color: "#64748b", ...(i % 2 === 1 ? { background: "#f8fafc" } : {}) }}>{item.description || "—"}</td>
                <td style={{ padding: "9px 12px", fontSize: 12, borderBottom: "1px solid #e2e8f0", textAlign: "center", ...(i % 2 === 1 ? { background: "#f8fafc" } : {}) }}>{item.qty}</td>
                <td style={{ padding: "9px 12px", fontSize: 12, borderBottom: "1px solid #e2e8f0", textAlign: "right", ...(i % 2 === 1 ? { background: "#f8fafc" } : {}) }}>₹{Number(item.rate).toLocaleString()}</td>
                <td style={{ padding: "9px 12px", fontSize: 12, borderBottom: "1px solid #e2e8f0", textAlign: "right", fontWeight: 600, ...(i % 2 === 1 ? { background: "#f8fafc" } : {}) }}>₹{Number(item.amount).toLocaleString()}</td>
              </tr>
            )) : (
              <tr><td colSpan={6} style={{ padding: 16, textAlign: "center", fontSize: 12, color: "#94a3b8" }}>No items</td></tr>
            )}
          </tbody>
        </table>

        {/* Totals - right aligned */}
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <div style={{ width: 260 }}>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", fontSize: 12, color: "#64748b" }}>
              <span>Subtotal</span><span style={{ color: "#1e293b", fontWeight: 500 }}>₹{Number(invoice.subtotal).toLocaleString()}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", fontSize: 12, color: "#64748b" }}>
              <span>GST ({invoice.gst_percent}%)</span><span style={{ color: "#1e293b", fontWeight: 500 }}>₹{Number(invoice.tax).toLocaleString()}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0 4px", fontSize: 15, fontWeight: 800, color: "#2563eb", borderTop: "2px solid #2563eb", marginTop: 6 }}>
              <span>Total</span><span>₹{Number(invoice.total).toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Notes */}
        {invoice.notes && (
          <div style={{ marginTop: 20, padding: "12px 16px", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 6, fontSize: 11, color: "#64748b" }}>
            <strong style={{ color: "#334155" }}>Notes: </strong>{invoice.notes}
          </div>
        )}

        {/* Footer */}
        <div style={{ marginTop: 32, textAlign: "center", fontSize: 10, color: "#94a3b8", borderTop: "1px solid #e2e8f0", paddingTop: 14 }}>
          {companyInfo.website && <div>{companyInfo.website}</div>}
          <div>Thank you for your business!</div>
        </div>
      </div>
    </div>
  );
};

export default InvoicePDF;
