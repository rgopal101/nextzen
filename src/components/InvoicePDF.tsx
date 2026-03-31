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

const InvoicePDF = ({ invoice, items, companyInfo }: { invoice: Invoice; items: InvoiceItem[]; companyInfo: CompanyInfo }) => {
  const ref = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow || !ref.current) return;
    printWindow.document.write(`
      <html><head><title>Invoice ${invoice.invoice_number}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', sans-serif; color: #1a1a1a; padding: 40px; }
        .invoice-container { max-width: 800px; margin: 0 auto; }
        .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; border-bottom: 3px solid #2563eb; padding-bottom: 20px; }
        .company-name { font-size: 22px; font-weight: 700; color: #2563eb; }
        .invoice-title { font-size: 28px; font-weight: 800; color: #2563eb; text-align: right; }
        .invoice-number { font-size: 14px; color: #666; margin-top: 4px; text-align: right; }
        .info-section { display: flex; justify-content: space-between; margin-bottom: 24px; }
        .info-block { }
        .info-label { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #999; font-weight: 600; margin-bottom: 6px; }
        .info-text { font-size: 13px; line-height: 1.6; }
        table { width: 100%; border-collapse: collapse; margin: 24px 0; }
        th { background: #2563eb; color: white; padding: 10px 12px; text-align: left; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; }
        td { padding: 10px 12px; border-bottom: 1px solid #e5e7eb; font-size: 13px; }
        tr:nth-child(even) { background: #f9fafb; }
        .totals { margin-left: auto; width: 280px; }
        .total-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 13px; }
        .total-row.grand { font-size: 16px; font-weight: 700; border-top: 2px solid #2563eb; padding-top: 10px; margin-top: 6px; color: #2563eb; }
        .notes { margin-top: 24px; padding: 12px; background: #f9fafb; border-radius: 6px; font-size: 12px; color: #666; }
        .status-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 600; text-transform: uppercase; }
        .status-paid { background: #dcfce7; color: #15803d; }
        .status-pending { background: #fef3c7; color: #b45309; }
        .status-overdue { background: #fee2e2; color: #dc2626; }
        .footer { margin-top: 40px; text-align: center; font-size: 11px; color: #999; border-top: 1px solid #e5e7eb; padding-top: 16px; }
        @media print { body { padding: 20px; } }
      </style></head><body>
      <div class="invoice-container">${ref.current.innerHTML}</div>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const statusClass = invoice.status === "paid" ? "status-paid" : invoice.status === "overdue" ? "status-overdue" : "status-pending";

  return (
    <div>
      <div className="flex gap-2 mb-4">
        <Button variant="outline" size="sm" onClick={handlePrint}><Printer size={14} className="mr-1" /> Print</Button>
        <Button variant="outline" size="sm" onClick={handlePrint}><Download size={14} className="mr-1" /> Download PDF</Button>
      </div>

      <div ref={ref} className="bg-white text-gray-900 p-6 rounded-lg text-sm" style={{ fontFamily: "'Segoe UI', sans-serif" }}>
        {/* Header */}
        <div className="flex justify-between items-start mb-6 border-b-[3px] border-blue-600 pb-4">
          <div>
            {companyInfo.logo && <img src={companyInfo.logo} alt="Logo" className="h-10 mb-2" />}
            <div className="text-xl font-bold text-blue-600">{companyInfo.company_name || "Your Company"}</div>
            {companyInfo.address && <div className="text-xs text-gray-500 mt-1 max-w-[250px]">{companyInfo.address}</div>}
            {companyInfo.mobile && <div className="text-xs text-gray-500">Phone: {companyInfo.mobile}</div>}
            {companyInfo.email && <div className="text-xs text-gray-500">Email: {companyInfo.email}</div>}
            {companyInfo.gst_number && <div className="text-xs text-gray-500 font-medium">GSTIN: {companyInfo.gst_number}</div>}
          </div>
          <div className="text-right">
            <div className="text-2xl font-extrabold text-blue-600">INVOICE</div>
            <div className="text-xs text-gray-500 mt-1">{invoice.invoice_number}</div>
            <span className={`inline-block mt-2 px-3 py-1 rounded-full text-[10px] font-semibold uppercase ${
              invoice.status === "paid" ? "bg-green-100 text-green-700" :
              invoice.status === "overdue" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"
            }`}>{invoice.status}</span>
          </div>
        </div>

        {/* Bill To & Dates */}
        <div className="flex justify-between mb-6">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold mb-1">Bill To</div>
            <div className="font-semibold">{invoice.client_name}</div>
            {invoice.client_email && <div className="text-xs text-gray-500">{invoice.client_email}</div>}
            {invoice.client_phone && <div className="text-xs text-gray-500">{invoice.client_phone}</div>}
            {invoice.client_gst && <div className="text-xs text-gray-500 font-medium">GSTIN: {invoice.client_gst}</div>}
          </div>
          <div className="text-right text-xs space-y-1">
            {invoice.invoice_date && <div><span className="text-gray-400">Date:</span> {new Date(invoice.invoice_date).toLocaleDateString()}</div>}
            {invoice.due_date && <div><span className="text-gray-400">Due:</span> {new Date(invoice.due_date).toLocaleDateString()}</div>}
          </div>
        </div>

        {/* Items table */}
        <table className="w-full border-collapse mb-4">
          <thead>
            <tr className="bg-blue-600 text-white">
              <th className="text-left p-2 text-[11px] uppercase tracking-wider">#</th>
              <th className="text-left p-2 text-[11px] uppercase tracking-wider">Service</th>
              <th className="text-left p-2 text-[11px] uppercase tracking-wider">Description</th>
              <th className="text-center p-2 text-[11px] uppercase tracking-wider">Qty</th>
              <th className="text-right p-2 text-[11px] uppercase tracking-wider">Rate</th>
              <th className="text-right p-2 text-[11px] uppercase tracking-wider">Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.length > 0 ? items.map((item, i) => (
              <tr key={i} className={i % 2 === 1 ? "bg-gray-50" : ""}>
                <td className="p-2 text-xs text-gray-500">{i + 1}</td>
                <td className="p-2 text-xs font-medium">{item.service_name}</td>
                <td className="p-2 text-xs text-gray-500">{item.description || "—"}</td>
                <td className="p-2 text-xs text-center">{item.qty}</td>
                <td className="p-2 text-xs text-right">₹{Number(item.rate).toLocaleString()}</td>
                <td className="p-2 text-xs text-right font-medium">₹{Number(item.amount).toLocaleString()}</td>
              </tr>
            )) : (
              <tr>
                <td colSpan={6} className="p-3 text-xs text-gray-400 text-center">No items</td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Totals */}
        <div className="flex justify-end">
          <div className="w-64 space-y-1">
            <div className="flex justify-between text-xs"><span className="text-gray-500">Subtotal</span><span>₹{Number(invoice.subtotal).toLocaleString()}</span></div>
            <div className="flex justify-between text-xs"><span className="text-gray-500">GST ({invoice.gst_percent}%)</span><span>₹{Number(invoice.tax).toLocaleString()}</span></div>
            <div className="flex justify-between text-sm font-bold border-t-2 border-blue-600 pt-2 mt-2 text-blue-600"><span>Total</span><span>₹{Number(invoice.total).toLocaleString()}</span></div>
          </div>
        </div>

        {/* Notes */}
        {invoice.notes && (
          <div className="mt-6 p-3 bg-gray-50 rounded text-xs text-gray-500">
            <span className="font-medium text-gray-700">Notes: </span>{invoice.notes}
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 text-center text-[10px] text-gray-400 border-t border-gray-200 pt-4">
          {companyInfo.website && <div>{companyInfo.website}</div>}
          <div>Thank you for your business!</div>
        </div>
      </div>
    </div>
  );
};

export default InvoicePDF;
