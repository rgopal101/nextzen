import { supabase } from "@/lib/api-client";

const API_BASE = "https://nextzensoftech.com/api";
const PUBLIC_API = `${API_BASE}/public`;
const TABLE_API = `${API_BASE}/index.php?route=table`;

/* =========================================================
   TYPES
========================================================= */

export interface ApiQuotationItem {
  id?: number;
  quotation_id?: number;
  item_type: "option" | "maintenance" | "payment_schedule";
  title: string | null;
  technology: string | null;
  description: string | null;
  payment_percent: string | number | null;
  sort_order: number;
  qty: number | null;
  rate: number | string | null;
  amount: number | string | null;
  created_at?: string;
}

export interface ApiQuotationTerm {
  id?: number;
  quotation_id?: number;
  term_text: string;
  sort_order: number;
  created_at?: string;
}

export interface ApiQuotation {
  id: number;
  quotation_no: string | null;
  client_name: string | null;
  project_name: string | null;
  quotation_date: string | null;
  valid_till: string | null;
  subtotal: number;
  gst_percent: number;
  tax: number;
  total: number;
  notes: string | null;
  status: string | null;
  created_at: string;
  updated_at: string;
  quotation_items: ApiQuotationItem[];
  quotation_terms: ApiQuotationTerm[];
}

export interface QuotationPayload {
  quotation_no: string;
  client_name: string;
  project_name: string;
  quotation_date: string | null;
  valid_till: string | null;
  subtotal: number;
  gst_percent: number;
  tax: number;
  total: number;
  notes: string | null;
  status: string;
  quotation_items: ApiQuotationItem[];
  quotation_terms: ApiQuotationTerm[];
}

/* =========================================================
   GET ALL QUOTATIONS
========================================================= */

export const getQuotations = async (): Promise<ApiQuotation[]> => {
  const result = await supabase.request<ApiQuotation[]>(
    `${PUBLIC_API}/quotations/`
  );

  if (result.error) {
    throw new Error(result.error.message);
  }

  return result.data ?? [];
};

/* =========================================================
   GET SINGLE QUOTATION
========================================================= */

export const getQuotation = async (
  id: number
): Promise<ApiQuotation> => {
  const result = await supabase.request<ApiQuotation>(
    `${PUBLIC_API}/quotations/${id}`
  );

  if (result.error) {
    throw new Error(result.error.message);
  }

  if (!result.data) {
    throw new Error("Quotation not found.");
  }

  return result.data;
};

/* =========================================================
   CREATE QUOTATION
========================================================= */

export const createQuotation = async (
  payload: QuotationPayload
): Promise<ApiQuotation> => {
  const result = await supabase.request<ApiQuotation[]>(
    `${TABLE_API}/tbl_quotations`,
    {
      method: "POST",

      body: JSON.stringify({
        rows: [payload],
      }),
    }
  );

  if (result.error) {
    throw new Error(result.error.message);
  }

  const quotation = Array.isArray(result.data)
    ? result.data[0]
    : null;

  if (!quotation) {
    throw new Error("Quotation was not created.");
  }

  return quotation;
};

/* =========================================================
   UPDATE QUOTATION
========================================================= */

export const updateQuotation = async (
  id: number,
  payload: QuotationPayload
): Promise<ApiQuotation> => {
  const result = await supabase.request<ApiQuotation>(
    // `https://nextzensoftech.com/api/public/quotations?id=${id}`,
    `${TABLE_API}/tbl_quotations?id=${id}`,
    {
      method: "PATCH",

      body: JSON.stringify({
        values: payload,
      }),
    }
  );

  if (result.error) {
    throw new Error(result.error.message);
  }

  if (!result.data) {
    throw new Error("Quotation was not updated.");
  }

  return result.data;
};

/* =========================================================
   DELETE QUOTATION
========================================================= */

export const deleteQuotation = async (
  id: number
): Promise<void> => {
  const result = await supabase.request(
    //  `https://nextzensoftech.com/api/public/quotations?id=${id}`,
        `${TABLE_API}/tbl_quotations?id=${id}`,

    {
      method: "DELETE",
    }
  );

  if (result.error) {
    throw new Error(result.error.message);
  }
};