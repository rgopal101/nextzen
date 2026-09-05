import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Download, Printer } from "lucide-react";
import type {
  ApiQuotation,
} from "@/lib/quotation-api";
/* =========================================================
   TYPES
========================================================= */

interface QuotationOption {
  name?: string | null;
  technology?: string | null;
  scope?: string | null;
  cost?: string | number | null;
}

interface QuotationMaintenance {
  name?: string | null;
  description?: string | null;
  fee?: string | number | null;
}

interface PaymentMilestone {
  stage?: number;
  payment?: string | number | null;
  milestone?: string | null;
}

interface QuotationTerm {
  term?: string | null;
}

interface ApiQuotationItem {
  id: number;
  quotation_id: number;
  item_type:
    | "option"
    | "maintenance"
    | "payment_schedule";
  title: string | null;
  technology: string | null;
  description: string | null;
  payment_percent: string | null;
  sort_order: number;
  qty: number;
  rate: number;
  amount: number;
  created_at: string;
}

interface ApiQuotationTerm {
  id: number;
  quotation_id: number;
  term_text: string;
  sort_order: number;
}

interface Quotation {
  id?: string | number;
  quotation_no?: string | null;
  quotation_date?: string | null;
  client_name?: string | null;
  project_name?: string | null;
  valid_till?: string | null;

  subtotal?: string | number | null;
  gst_percent?: string | number | null;
  tax?: string | number | null;
  total?: string | number | null;

  notes?: string | null;
  status?: string | null;

  created_at?: string | null;
  updated_at?: string | null;

  quotation_items?: ApiQuotationItem[];
  quotation_terms?: ApiQuotationTerm[];
}

interface CompanyInfo {
  company_name?: string;
  gst_number?: string;
  mobile?: string;
  email?: string;
  address?: string;
  website?: string;
  bank_name?: string;
  account_name?: string;
  account_number?: string;
  ifsc?: string;
  branch?: string;
}

interface Website {
  email?: string;
  phone?: string;
  address?: string;
  website?: string;
}

interface Branding {
  logo?: string;
  header_logo?: string;
  favicon?: string;
}

interface QuotationPDFProps {
  quotation: Quotation;

  /*
   * Kept for compatibility with your existing component.
   * API nested data is preferred.
   */
  options?: QuotationOption[];
  maintenance?: QuotationMaintenance[];
  paymentMilestones?: PaymentMilestone[];
  terms?: QuotationTerm[];

  companyInfo?: CompanyInfo | string | null;
  website?: Website | null;
  branding?: Branding | null;
}

/* =========================================================
   COLORS
   MATCHED TO REFERENCE PDF
========================================================= */

const COLORS = {
  navy: "#062D55",
  navyDark: "#062B52",
  blue: "#1D659D",
  red: "#D71920",

  text: "#253246",
  muted: "#687586",
  lightText: "#7A8492",

  border: "#D7DFE8",
  lightBlue: "#EEF4F9",
  headerGray: "#F2F5F8",
  white: "#FFFFFF",
};

/* =========================================================
   PRINT STYLES
========================================================= */

const printStyles = `
  * {
    box-sizing: border-box;
  }

  html,
  body {
    margin: 0;
    padding: 0;
    width: 100%;
    background: #ffffff;
  }

  @page {
    size: A4;
    margin: 0;
  }

  body {
    font-family: Arial, Helvetica, sans-serif;
    color: ${COLORS.text};
    background: #ffffff;
    font-size: 12px;
    line-height: 1.45;

    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  .quotation-document {
    width: 100%;
    background: #ffffff;
  }

  .quotation-page {
    position: relative;

    width: 210mm;
    min-height: 297mm;

    padding:
      15mm
      16mm
      17mm
      16mm;

    margin: 0 auto;

    background: #ffffff;

    page-break-after: always;
    break-after: page;
  }

  .quotation-page:last-child {
    page-break-after: auto;
    break-after: auto;
  }

  /* =====================================================
     HEADER
  ===================================================== */

  .q-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;

    width: 100%;

    padding-bottom: 10px;

    border-bottom: 4px solid ${COLORS.red};

    margin-bottom: 13px;
  }

  .q-header-left {
    width: 62%;
    min-height: 62px;
  }

  .q-header-right {
    width: 38%;
    text-align: right;
    padding-top: 5px;
  }

  .q-logo {
    display: block;

    width: auto;
    max-width: 300px;
    max-height: 62px;

    object-fit: contain;
    object-position: left center;

    margin: 0;
  }

  .q-company-name {
    font-size: 20px;
    line-height: 1.1;
    font-weight: 800;

    color: ${COLORS.navy};

    margin-bottom: 4px;
  }

  .q-title {
    font-size: 25px;
    line-height: 1.05;
    font-weight: 800;

    color: ${COLORS.navy};

    margin-bottom: 5px;
  }

  .q-date,
  .q-number {
    font-size: 10px;
    line-height: 1.5;

    color: ${COLORS.muted};
  }

  /* =====================================================
     CONTACT
  ===================================================== */

  .q-contact-row {
    display: flex;
    align-items: center;

    width: 100%;

    margin-bottom: 4px;

    font-size: 9px;
    line-height: 1.4;

    color: ${COLORS.muted};
  }

  .q-contact-item {
    flex: 1;
    min-width: 0;
  }

  .q-contact-item.center {
    text-align: center;
  }

  .q-contact-item.right {
    text-align: right;
  }

  .q-address {
    width: 100%;

    margin-bottom: 15px;

    color: ${COLORS.muted};

    font-size: 9px;
    line-height: 1.4;
  }

  /* =====================================================
     PROJECT INFORMATION
  ===================================================== */

  .q-project-info {
    width: 100%;

    border-collapse: collapse;
    border-spacing: 0;

    margin-bottom: 24px;

    table-layout: fixed;
  }

  .q-project-info th {
    background: ${COLORS.headerGray};

    border: 1px solid ${COLORS.border};

    padding: 7px 9px;

    color: ${COLORS.muted};

    font-size: 9px;
    line-height: 1.2;

    text-transform: uppercase;
    letter-spacing: 0.4px;

    text-align: left;

    font-weight: 700;
  }

  .q-project-info td {
    border: 1px solid ${COLORS.border};

    padding: 8px 9px;

    color: ${COLORS.text};

    font-size: 11px;
    line-height: 1.35;

    font-weight: 700;

    vertical-align: top;
  }

  .q-project-info .sub-value {
    display: block;

    margin-top: 0;

    color: ${COLORS.muted};

    font-size: 10px;
    line-height: 1.35;

    font-weight: 400;
  }

  /* =====================================================
     SECTIONS
  ===================================================== */

  .q-section {
    width: 100%;

    margin-top: 0;
    margin-bottom: 8px;
  }

  .q-section.spaced {
    margin-top: 20px;
  }

  .q-section-title {
    color: ${COLORS.navy};

    font-size: 17px;
    line-height: 1.15;

    font-weight: 800;

    margin-bottom: 4px;
  }

  .q-section-description {
    color: #293548;

    font-size: 10px;
    line-height: 1.45;

    max-width: 100%;
  }

  /* =====================================================
     TABLE
  ===================================================== */

  .q-table {
    width: 100%;

    border-collapse: collapse;
    border-spacing: 0;

    table-layout: fixed;

    margin: 0 0 19px 0;
  }

  .q-table th {
    background: ${COLORS.navy};

    color: ${COLORS.white};

    border: 1px solid ${COLORS.navy};

    padding: 8px 8px;

    font-size: 9px;
    line-height: 1.2;

    text-transform: uppercase;
    letter-spacing: 0.25px;

    text-align: left;

    font-weight: 700;

    vertical-align: middle;
  }

  .q-table td {
    background: ${COLORS.white};

    border: 1px solid ${COLORS.border};

    padding: 8px 8px;

    color: ${COLORS.text};

    font-size: 10px;
    line-height: 1.4;

    vertical-align: top;
  }

  .q-table tbody tr:nth-child(even) td {
    background: ${COLORS.lightBlue};
  }

  .q-table .bold {
    font-weight: 700;
  }

  .q-table .center {
    text-align: center;
  }

  .q-table .right {
    text-align: right;
  }

  .q-table .cost {
    color: ${COLORS.navy};

    font-size: 13px;

    font-weight: 800;

    text-align: right;

    vertical-align: middle;
  }

  .q-table .muted {
    color: ${COLORS.muted};
  }

  /* =====================================================
     PAYMENT TABLE
  ===================================================== */

  .q-payment {
    margin-bottom: 20px;
  }

  .q-payment th {
    background: ${COLORS.blue};
    border-color: ${COLORS.blue};
  }

  .q-payment td {
    font-size: 10px;
  }

  .q-payment td:nth-child(1),
  .q-payment td:nth-child(2) {
    font-weight: 700;
  }

  /* =====================================================
     PAGE 2
  ===================================================== */

  .q-page-two {
    padding-top: 14mm;
  }

  /* =====================================================
     BANK
  ===================================================== */

  .q-bank {
    width: 100%;

    border-collapse: collapse;
    border-spacing: 0;

    table-layout: fixed;

    margin-bottom: 24px;
  }

  .q-bank td {
    border: 1px solid ${COLORS.border};

    padding: 7px 9px;

    font-size: 10px;
    line-height: 1.35;

    vertical-align: middle;
  }

  .q-bank td.label {
    width: 18%;

    background: ${COLORS.lightBlue};

    color: ${COLORS.muted};

    font-weight: 400;
  }

  .q-bank td.value {
    width: 32%;

    background: ${COLORS.lightBlue};

    color: ${COLORS.text};

    font-weight: 700;
  }

  /* =====================================================
     TERMS
  ===================================================== */

  .q-terms {
    width: 100%;

    margin-top: 4px;
    margin-bottom: 35px;
  }

  .q-term {
    display: flex;

    width: 100%;

    gap: 8px;

    margin-bottom: 6px;

    color: ${COLORS.text};

    font-size: 10px;
    line-height: 1.42;

    break-inside: avoid;
    page-break-inside: avoid;
  }

  .q-term-number {
    width: 18px;
    flex: 0 0 18px;

    color: ${COLORS.text};

    text-align: left;
  }

  .q-term-text {
    flex: 1;
    min-width: 0;
  }

  /* =====================================================
     SIGNATURES
  ===================================================== */

  .q-signatures {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;

    width: 100%;

    margin-top: 0;

    break-inside: avoid;
    page-break-inside: avoid;
  }

  .q-signature {
    width: 45%;
  }

  .q-signature-title {
    color: ${COLORS.text};

    font-size: 11px;
    line-height: 1.3;

    font-weight: 400;

    margin-bottom: 38px;
  }

  .q-signature-label {
    color: ${COLORS.muted};

    font-size: 9px;
    line-height: 1.3;

    margin-bottom: 5px;
  }

  .q-signature-line {
    width: 188px;

    height: 15px;

    border-bottom: 1px solid #8D97A4;

    margin-bottom: 7px;
  }

  /* =====================================================
     THANK YOU
  ===================================================== */

  .q-thank-you {
    width: 100%;

    text-align: center;

    margin-top: 16px;

    color: ${COLORS.muted};

    font-size: 9px;
    line-height: 1.4;
  }

  /* =====================================================
     FOOTER
  ===================================================== */

  .q-footer {
    position: absolute;

    left: 16mm;
    right: 16mm;
    bottom: 8mm;

    height: 9px;

    border-top: 1px solid #DDE3E9;

    padding-top: 5px;

    display: flex;
    justify-content: space-between;

    color: ${COLORS.muted};

    font-size: 8px;
    line-height: 1;
  }

  /* =====================================================
     PRINT SAFETY
  ===================================================== */

  table,
  .q-section,
  .q-signatures,
  .q-terms {
    break-inside: avoid;
    page-break-inside: avoid;
  }

  tr {
    break-inside: avoid !important;
    page-break-inside: avoid !important;
  }

  img {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
`;

/* =========================================================
   HELPERS
========================================================= */

const safe = (
  value: unknown,
  fallback = "—"
): string => {
  if (
    value === null ||
    value === undefined ||
    String(value).trim() === ""
  ) {
    return fallback;
  }

  return String(value);
};

const formatDate = (
  date?: string | null
): string => {
  if (!date) {
    return "—";
  }

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const formatCurrency = (
  value?: string | number | null
): string => {
  if (
    value === null ||
    value === undefined ||
    value === "" ||
    Number.isNaN(Number(value))
  ) {
    return "—";
  }

  return `₹${Number(value).toLocaleString(
    "en-IN"
  )}`;
};

const getLogo = (
  branding?: Branding | null
): string => {
  return (
    branding?.header_logo ||
    branding?.logo ||
    ""
  );
};

/* =========================================================
   PAYMENT FORMATTER
========================================================= */

const formatPayment = (
  value?: string | number | null
): string => {
  if (
    value === null ||
    value === undefined ||
    String(value).trim() === ""
  ) {
    return "—";
  }

  const payment = String(value).trim();

  /*
   * API may return:
   * 50
   * "50"
   * "50%"
   *
   * Always display exactly one %.
   */
  return payment.endsWith("%")
    ? payment
    : `${payment}%`;
};

/* =========================================================
   COMPONENT
========================================================= */

const QuotationPDF = ({
  quotation,
  options: propOptions = [],
  maintenance: propMaintenance = [],
  paymentMilestones: propPaymentMilestones = [],
  terms: propTerms = [],

  companyInfo,
  website,
  branding,
}: QuotationPDFProps) => {
  const ref = useRef<HTMLDivElement>(null);

  /* =======================================================
     COMPANY DATA
  ======================================================= */

  let company: CompanyInfo = {};

  try {
    company =
      typeof companyInfo === "string"
        ? JSON.parse(companyInfo)
        : companyInfo || {};
  } catch {
    company = {};
  }

  const companyName =
    company.company_name ||
    "NEXTZEN SOFTECH";

  const account_name =
    company.account_name ||
    "NEXTZEN SOFTECH";

  const account_number =
    company.account_number ||
    "133061900000582";

  const ifsc =
    company.ifsc ||
    "YESB0001370";

  const branch =
    company.branch ||
    "YES BANK LTD - ZIRAKPUR-PUNJAB";

  const bank_name =
    company.bank_name ||
    "YES BANK";

  const companyEmail =
    company.email ||
    website?.email ||
    "info@nextzensoftech.com";

  const companyPhone =
    company.mobile ||
    website?.phone ||
    "+91 734-734-8827";

  const companyAddress =
    company.address ||
    website?.address ||
    "The Eminance Plaza TF-04, 3rd Floor, Zirakpur, SAS Nagar (Punjab), India";

  const companyWebsite =
    company.website ||
    website?.website ||
    "nextzensoftech.com";

  const logo = getLogo(branding);

  /* =======================================================
     DYNAMIC API ITEMS
  ======================================================= */

  const quotationItems: ApiQuotationItem[] =
    Array.isArray(
      quotation.quotation_items
    )
      ? quotation.quotation_items
      : [];


  /* =======================================================
     DEVELOPMENT OPTIONS
  ======================================================= */

  const apiOptions: QuotationOption[] =
    quotationItems
      .filter(
        (item) =>
          item.item_type === "option"
      )
      .sort(
        (a, b) =>
          Number(a.sort_order ?? 0) -
          Number(b.sort_order ?? 0)
      )
      .map((item) => ({
        name: item.title,
        technology: item.technology,
        scope: item.description,
        cost:
          item.amount ??
          item.rate ??
          0,
      }));

  /*
   * API data is preferred.
   * Existing props remain as fallback.
   */
  const developmentOptions =
    apiOptions.length > 0
      ? apiOptions
      : propOptions;


  /* =======================================================
     MAINTENANCE
  ======================================================= */

  const apiMaintenance:
    QuotationMaintenance[] =
    quotationItems
      .filter(
        (item) =>
          item.item_type ===
          "maintenance"
      )
      .sort(
        (a, b) =>
          Number(a.sort_order ?? 0) -
          Number(b.sort_order ?? 0)
      )
      .map((item) => ({
        name: item.title,

        description:
          item.description,

        fee:
          item.amount ??
          item.rate ??
          0,
      }));

  const maintenancePlans =
    apiMaintenance.length > 0
      ? apiMaintenance
      : propMaintenance;


  /* =======================================================
     PAYMENT SCHEDULE
  ======================================================= */

  const apiPayments:
    PaymentMilestone[] =
    quotationItems
      .filter(
        (item) =>
          item.item_type ===
          "payment_schedule"
      )
      .sort(
        (a, b) =>
          Number(a.sort_order ?? 0) -
          Number(b.sort_order ?? 0)
      )
      .map(
        (item, index) => ({
          stage: index + 1,

          payment:
            item.payment_percent,

          /*
           * Your API currently has:
           *
           * title       = Stage 1
           * description = Advance Payment
           *
           * The PDF design expects "Milestone",
           * so description is displayed there.
           */
          milestone:
            item.description ||
            item.title,
        })
      );

  const paymentRows =
    apiPayments.length > 0
      ? apiPayments
      : propPaymentMilestones;


  /* =======================================================
     TERMS & NOTES
  ======================================================= */

  const apiTerms: QuotationTerm[] =
    Array.isArray(
      quotation.quotation_terms
    )
      ? quotation.quotation_terms
          .filter(
            (item) =>
              item.term_text &&
              String(
                item.term_text
              ).trim() !== ""
          )
          .sort(
            (a, b) =>
              Number(
                a.sort_order ?? 0
              ) -
              Number(
                b.sort_order ?? 0
              )
          )
          .map((item) => ({
            term: item.term_text,
          }))
      : [];

  const termRows =
    apiTerms.length > 0
      ? apiTerms
      : propTerms;


  /* =======================================================
     PRINT
  ======================================================= */

  const handlePrint = () => {
    if (!ref.current) {
      return;
    }

    const printWindow =
      window.open(
        "",
        "_blank",
        "width=1100,height=900"
      );

    if (!printWindow) {
      alert(
        "Please allow popups to print the quotation."
      );

      return;
    }

    const quotationHTML =
      ref.current.innerHTML;

    printWindow.document.open();

    printWindow.document.write(`
      <!DOCTYPE html>

      <html>

        <head>

          <meta charset="UTF-8" />

          <meta
            name="viewport"
            content="width=device-width, initial-scale=1.0"
          />

          <title>
            Quotation ${safe(
              quotation.quotation_no
            )}
          </title>

          <style>

            ${printStyles}

            html,
            body {
              width: 100%;
              margin: 0;
              padding: 0;
              background: #ffffff !important;
            }

            body {
              overflow: visible !important;

              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }

            .quotation-document {
              width: 100% !important;
              margin: 0 !important;
              padding: 0 !important;
            }

            .quotation-page {
              margin: 0 !important;
            }

            .no-print {
              display: none !important;
            }

            table {
              border-collapse: collapse !important;
            }

            .q-table th,
            .q-payment th,
            .q-project-info th,
            .q-bank td {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }

            .q-header {
              border-bottom-color: ${COLORS.red} !important;
            }

          </style>

        </head>

        <body>

          <div class="quotation-document">
            ${quotationHTML}
          </div>

          <script>

            function waitForImages() {

              const images =
                Array.from(
                  document.images
                );

              return Promise.all(
                images.map(function(img) {

                  if (img.complete) {
                    return Promise.resolve();
                  }

                  return new Promise(function(resolve) {

                    img.onload = resolve;
                    img.onerror = resolve;

                  });

                })
              );

            }

            window.onload = function() {

              waitForImages()
                .then(function() {

                  setTimeout(function() {

                    window.focus();

                    window.print();

                  }, 500);

                });

            };

            window.onafterprint = function() {

              setTimeout(function() {

                window.close();

              }, 300);

            };

          </script>

        </body>

      </html>
    `);

    printWindow.document.close();
  };


  /* =======================================================
     DOWNLOAD PDF
     Browser-native:
     Print -> Save as PDF
  ======================================================= */

  const handleDownloadPDF = () => {
    handlePrint();
  };


  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="quotation-preview-wrapper">

      <style
        dangerouslySetInnerHTML={{
          __html: printStyles,
        }}
      />

      {/* =================================================
          ACTION BUTTONS
      ================================================= */}

      <div className="flex items-center gap-2 mb-4">

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handlePrint}
        >
          <Printer
            size={14}
            className="mr-1"
          />

          Print
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={
            handleDownloadPDF
          }
        >
          <Download
            size={14}
            className="mr-1"
          />

          Download PDF
        </Button>

      </div>


      {/* =================================================
          PDF DOCUMENT
      ================================================= */}

      <div
        ref={ref}
        className="quotation-document"
      >

        {/* =================================================
            PAGE 1
        ================================================= */}

        <div className="quotation-page">

          {/* ===============================================
              HEADER
          =============================================== */}

          <div className="q-header">

            <div className="q-header-left">

              {logo ? (
                <img
                  src={logo}
                  alt="Nextzen Softech"
                  className="q-logo"
                />
              ) : (
                <div className="q-company-name">
                  {companyName}
                </div>
              )}

            </div>

            <div className="q-header-right">

              <div className="q-title">
                QUOTATION
              </div>

              <div className="q-date">
                Date:{" "}
                {formatDate(
                  quotation.quotation_date
                )}
              </div>

              <div className="q-number">
                Quotation No.:{" "}
                {safe(
                  quotation.quotation_no
                )}
              </div>

            </div>

          </div>


          {/* ===============================================
              CONTACT
          =============================================== */}

          <div className="q-contact-row">

            <div className="q-contact-item">
              Website:{" "}
              {companyWebsite}
            </div>

            <div className="q-contact-item center">
              Email:{" "}
              {companyEmail}
            </div>

            <div className="q-contact-item right">
              Phone:{" "}
              {companyPhone}
            </div>

          </div>

          <div className="q-address">
            {companyAddress}
          </div>


          {/* ===============================================
              PROJECT INFO
          =============================================== */}

          <table className="q-project-info">

            <colgroup>

              <col
                style={{
                  width: "50%",
                }}
              />

              <col
                style={{
                  width: "50%",
                }}
              />

            </colgroup>

            <thead>

              <tr>

                <th>
                  Prepared For
                </th>

                <th>
                  Project
                </th>

              </tr>

            </thead>

            <tbody>

              <tr>

                <td>
                  {safe(
                    quotation.client_name
                  )}
                </td>

                <td>
                  {safe(
                    quotation.project_name
                  )}
                </td>

              </tr>

              <tr>

                <td>
                  <span className="sub-value">
                    Client / Company
                  </span>
                </td>

                <td>
                  <span className="sub-value">
                    Professional business website
                    — 5–10 pages
                  </span>
                </td>

              </tr>

            </tbody>

          </table>


          {/* ===============================================
              DEVELOPMENT OPTIONS
          =============================================== */}

          <div className="q-section">

            <div className="q-section-title">
              Website Development Options
            </div>

            <div className="q-section-description">
              We are pleased to submit the
              following professional website
              development options. The client
              may select the solution that best
              fits the required technology,
              administration and future
              scalability.
            </div>

          </div>


          <table className="q-table">

            <colgroup>

              <col
                style={{
                  width: "19%",
                }}
              />

              <col
                style={{
                  width: "20%",
                }}
              />

              <col
                style={{
                  width: "40%",
                }}
              />

              <col
                style={{
                  width: "21%",
                }}
              />

            </colgroup>

            <thead>

              <tr>

                <th>
                  Option
                </th>

                <th>
                  Technology
                </th>

                <th>
                  Scope
                </th>

                <th>
                  One-Time Cost
                </th>

              </tr>

            </thead>

            <tbody>

              {developmentOptions.length >
              0 ? (

                developmentOptions.map(
                  (
                    option,
                    index
                  ) => (

                    <tr
                      key={
                        `option-${index}`
                      }
                    >

                      <td className="bold">
                        {safe(
                          option.name
                        )}
                      </td>

                      <td>
                        {safe(
                          option.technology
                        )}
                      </td>

                      <td>
                        {safe(
                          option.scope
                        )}
                      </td>

                      <td className="cost">
                        {formatCurrency(
                          option.cost
                        )}
                      </td>

                    </tr>

                  )
                )

              ) : (

                <tr>

                  <td
                    colSpan={4}
                    style={{
                      textAlign:
                        "center",
                      color:
                        COLORS.lightText,
                    }}
                  >
                    No development options
                    added.
                  </td>

                </tr>

              )}

            </tbody>

          </table>


          {/* ===============================================
              MAINTENANCE
          =============================================== */}

          <div className="q-section spaced">

            <div className="q-section-title">
              Website Maintenance Plans
            </div>

          </div>


          <table className="q-table">

            <colgroup>

              <col
                style={{
                  width: "23%",
                }}
              />

              <col
                style={{
                  width: "57%",
                }}
              />

              <col
                style={{
                  width: "20%",
                }}
              />

            </colgroup>

            <thead>

              <tr>

                <th>
                  Plan
                </th>

                <th>
                  Includes
                </th>

                <th>
                  Monthly Fee
                </th>

              </tr>

            </thead>

            <tbody>

              {maintenancePlans.length >
              0 ? (

                maintenancePlans.map(
                  (
                    item,
                    index
                  ) => (

                    <tr
                      key={
                        `maintenance-${index}`
                      }
                    >

                      <td className="bold">
                        {safe(
                          item.name
                        )}
                      </td>

                      <td>
                        {safe(
                          item.description
                        )}
                      </td>

                      <td className="cost">
                        {formatCurrency(
                          item.fee
                        )}
                      </td>

                    </tr>

                  )
                )

              ) : (

                <tr>

                  <td
                    colSpan={3}
                    style={{
                      textAlign:
                        "center",
                      color:
                        COLORS.lightText,
                    }}
                  >
                    No maintenance plans
                    added.
                  </td>

                </tr>

              )}

            </tbody>

          </table>


          {/* ===============================================
              PAYMENT
          =============================================== */}

          <div className="q-section spaced">

            <div className="q-section-title">
              Payment Schedule
            </div>

          </div>


          <table className="q-table q-payment">

            <colgroup>

              <col
                style={{
                  width: "12%",
                }}
              />

              <col
                style={{
                  width: "18%",
                }}
              />

              <col
                style={{
                  width: "70%",
                }}
              />

            </colgroup>

            <thead>

              <tr>

                <th>
                  Stage
                </th>

                <th>
                  Payment
                </th>

                <th>
                  Milestone
                </th>

              </tr>

            </thead>

            <tbody>

              {paymentRows.length >
              0 ? (

                paymentRows.map(
                  (
                    payment,
                    index
                  ) => (

                    <tr
                      key={
                        `payment-${index}`
                      }
                    >

                      <td className="bold">
                        {payment.stage ??
                          index + 1}
                      </td>

                      <td className="bold">

                        {formatPayment(
                          payment.payment
                        )}

                      </td>

                      <td>
                        {safe(
                          payment.milestone
                        )}
                      </td>

                    </tr>

                  )
                )

              ) : (

                <tr>

                  <td
                    colSpan={3}
                    style={{
                      textAlign:
                        "center",
                      color:
                        COLORS.lightText,
                    }}
                  >
                    No payment milestones
                    added.
                  </td>

                </tr>

              )}

            </tbody>

          </table>


          {/* ===============================================
              BANK DETAILS
          =============================================== */}

          <div
            className="q-section"
            style={{
              marginTop: "3px",
              marginBottom: "8px",
            }}
          >

            <div className="q-section-title">
              Bank Details
            </div>

          </div>


          <table className="q-bank">

            <colgroup>

              <col
                style={{
                  width: "18%",
                }}
              />

              <col
                style={{
                  width: "32%",
                }}
              />

              <col
                style={{
                  width: "18%",
                }}
              />

              <col
                style={{
                  width: "32%",
                }}
              />

            </colgroup>

            <tbody>

              <tr>

                <td className="label">
                  Account Name
                </td>

                <td className="value">
                  {account_name}
                </td>

                <td className="label">
                  Bank
                </td>

                <td className="value">
                  {bank_name}
                </td>

              </tr>

              <tr>

                <td className="label">
                  Account Number
                </td>

                <td className="value">
                  {account_number}
                </td>

                <td className="label">
                  Branch
                </td>

                <td className="value">
                  {branch}
                </td>

              </tr>

              <tr>

                <td className="label">
                  IFSC
                </td>

                <td className="value">
                  {ifsc}
                </td>

                <td className="label">
                  &nbsp;
                </td>

                <td className="value">
                  &nbsp;
                </td>

              </tr>

            </tbody>

          </table>


          {/* ===============================================
              PAGE 1 FOOTER
          =============================================== */}

          <div className="q-footer">

            <div>
              {companyName} |{" "}
              {companyWebsite}
            </div>

            <div>
              Page 1
            </div>

          </div>

        </div>


        {/* =================================================
            PAGE 2
        ================================================= */}

        <div className="quotation-page q-page-two">


          {/* ===============================================
              TERMS
          =============================================== */}

          <div className="q-section">

            <div className="q-section-title">
              Terms & Notes
            </div>

          </div>


          <div className="q-terms">

            {termRows.length >
            0 ? (

              termRows.map(
                (
                  item,
                  index
                ) => (

                  <div
                    className="q-term"
                    key={
                      `term-${index}`
                    }
                  >

                    <div className="q-term-number">
                      {index + 1}.
                    </div>

                    <div className="q-term-text">
                      {safe(
                        item.term
                      )}
                    </div>

                  </div>

                )
              )

            ) : (

              <div
                style={{
                  color:
                    COLORS.lightText,
                  fontSize: 10,
                }}
              >
                No terms and conditions
                added.
              </div>

            )}

          </div>


          {/* ===============================================
              SIGNATURES
          =============================================== */}

          <div className="q-signatures">


            {/* COMPANY */}

            <div className="q-signature">

              <div className="q-signature-title">
                For {companyName}
              </div>

              <div className="q-signature-label">
                Authorized Signatory
              </div>

              <div className="q-signature-line" />

              <div className="q-signature-label">
                Name:
              </div>

              <div className="q-signature-line" />

              <div className="q-signature-label">
                Date:
              </div>

              <div className="q-signature-line" />

            </div>


            {/* CLIENT */}

            <div className="q-signature">

              <div className="q-signature-title">
                Client Acceptance —{" "}
                {safe(
                  quotation.client_name
                )}
              </div>

              <div className="q-signature-label">
                Authorized Signatory
              </div>

              <div className="q-signature-line" />

              <div className="q-signature-label">
                Name:
              </div>

              <div className="q-signature-line" />

              <div className="q-signature-label">
                Date:
              </div>

              <div className="q-signature-line" />

            </div>

          </div>


          {/* ===============================================
              THANK YOU
          =============================================== */}

          <div className="q-thank-you">

            Thank you for considering{" "}
            {companyName}. We look forward
            to working with{" "}
            {safe(
              quotation.client_name
            )}.

          </div>


          {/* ===============================================
              PAGE 2 FOOTER
          =============================================== */}

          <div className="q-footer">

            <div>
              {companyName} |{" "}
              {companyWebsite}
            </div>

            <div>
              Page 2
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default QuotationPDF;