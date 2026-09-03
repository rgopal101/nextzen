import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Download, Printer } from "lucide-react";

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

interface Quotation {
  id?: string | number;

  quotation_no?: string | null;
  quotation_date?: string | null;

  client_name?: string | null;
  project_name?: string | null;

  option1_name?: string | null;
  option1_technology?: string | null;
  option1_scope?: string | null;
  option1_cost?: string | number | null;

  option2_name?: string | null;
  option2_technology?: string | null;
  option2_scope?: string | null;
  option2_cost?: string | number | null;

  maintenance1_name?: string | null;
  maintenance1_description?: string | null;
  maintenance1_fee?: string | number | null;

  maintenance2_name?: string | null;
  maintenance2_description?: string | null;
  maintenance2_fee?: string | number | null;

  stage1_payment?: string | number | null;
  stage1_milestone?: string | null;

  stage2_payment?: string | number | null;
  stage2_milestone?: string | null;

  stage3_payment?: string | number | null;
  stage3_milestone?: string | null;

  term1?: string | null;
  term2?: string | null;
  term3?: string | null;
  term4?: string | null;
  term5?: string | null;
  term6?: string | null;
  term7?: string | null;
  term8?: string | null;
}

interface CompanyInfo {
  company_name?: string;
  gst_number?: string;
  mobile?: string;
  email?: string;
  address?: string;
  website?: string;
  bank_name?:string;
  account_name?:string;
  account_number?:string;
  ifsc?:string;
  branch?:string;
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
     NO PRINT
  ===================================================== */

  .no-print {
    display: none !important;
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

     const account_name =company.account_name || "NEXTZEN SOFTECH"
     const account_number =company.account_number || "133061900000582"
     const ifsc =company.ifsc || "YESB0001370"
     const branch =company.branch || "YES BANK LTD - ZIRAKPUR-PUNJAB"
     const bank_name =company.bank_name || "YES BANK"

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
     DEVELOPMENT OPTIONS

     Prefer values directly from quotation because your
     quotation API already contains option1/option2 fields.

     If needed, propOptions can also be used.
  ======================================================= */

  const quotationOptions: QuotationOption[] = [
    {
      name: quotation.option1_name,
      technology: quotation.option1_technology,
      scope: quotation.option1_scope,
      cost: quotation.option1_cost,
    },
    {
      name: quotation.option2_name,
      technology: quotation.option2_technology,
      scope: quotation.option2_scope,
      cost: quotation.option2_cost,
    },
  ].filter(
    (option) =>
      option.name ||
      option.technology ||
      option.scope ||
      option.cost !== null &&
      option.cost !== undefined
  );

  const developmentOptions =
    quotationOptions.length > 0
      ? quotationOptions
      : propOptions;

  /* =======================================================
     MAINTENANCE
  ======================================================= */

  const quotationMaintenance:
    QuotationMaintenance[] = [
      {
        name: quotation.maintenance1_name,
        description:
          quotation.maintenance1_description,
        fee: quotation.maintenance1_fee,
      },
      {
        name: quotation.maintenance2_name,
        description:
          quotation.maintenance2_description,
        fee: quotation.maintenance2_fee,
      },
    ].filter(
      (item) =>
        item.name ||
        item.description ||
        item.fee !== null &&
        item.fee !== undefined
    );

  const maintenancePlans =
    quotationMaintenance.length > 0
      ? quotationMaintenance
      : propMaintenance;

  /* =======================================================
     PAYMENT
  ======================================================= */

  const quotationPayments:
    PaymentMilestone[] = [
      {
        stage: 1,
        payment: quotation.stage1_payment,
        milestone: quotation.stage1_milestone,
      },
      {
        stage: 2,
        payment: quotation.stage2_payment,
        milestone: quotation.stage2_milestone,
      },
      {
        stage: 3,
        payment: quotation.stage3_payment,
        milestone: quotation.stage3_milestone,
      },
    ].filter(
      (item) =>
        item.payment !== null &&
        item.payment !== undefined &&
        item.payment !== "" ||
        item.milestone
    );

  const paymentRows =
    quotationPayments.length > 0
      ? quotationPayments
      : propPaymentMilestones;

  /* =======================================================
     TERMS
  ======================================================= */

  const quotationTerms: QuotationTerm[] = [
    { term: quotation.term1 },
    { term: quotation.term2 },
    { term: quotation.term3 },
    { term: quotation.term4 },
    { term: quotation.term5 },
    { term: quotation.term6 },
    { term: quotation.term7 },
    { term: quotation.term8 },
  ].filter(
    (item) =>
      item.term &&
      String(item.term).trim() !== ""
  );

  const termRows =
    quotationTerms.length > 0
      ? quotationTerms
      : propTerms;

  /* =======================================================
     PRINT
  ======================================================= */

  const handlePrint = () => {
    if (!ref.current) {
      return;
    }

    const printWindow = window.open(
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

     This guarantees the exact same CSS appearance as
     Print.
  ======================================================= */

  const handleDownloadPDF = () => {
    handlePrint();
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div>

      {/* =================================================
          ACTION BUTTONS
      ================================================= */}

      <div className="flex gap-2 mb-4 no-print">

        <Button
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
          variant="outline"
          size="sm"
          onClick={handleDownloadPDF}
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

              {developmentOptions.length > 0 ? (

                developmentOptions.map(
                  (option, index) => (

                    <tr key={index}>

                      <td className="bold">
                        {safe(option.name)}
                      </td>

                      <td>
                        {safe(
                          option.technology
                        )}
                      </td>

                      <td>
                        {safe(option.scope)}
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
                      textAlign: "center",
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

              {maintenancePlans.length > 0 ? (

                maintenancePlans.map(
                  (item, index) => (

                    <tr key={index}>

                      <td className="bold">
                        {safe(item.name)}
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

                        {item.fee !== null &&
                        item.fee !== undefined &&
                        item.fee !== ""
                          ? (
                            <>
                              {" "}
                              /
                              <br />
                              month
                            </>
                          )
                          : null}

                      </td>

                    </tr>

                  )
                )

              ) : (

                <tr>

                  <td
                    colSpan={3}
                    style={{
                      textAlign: "center",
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

              {paymentRows.length > 0 ? (

                paymentRows.map(
                  (payment, index) => (

                    <tr key={index}>

                      <td className="bold">
                        {payment.stage ??
                          index + 1}
                      </td>

                      <td className="bold">

                        {payment.payment !==
                          null &&
                        payment.payment !==
                          undefined &&
                        payment.payment !== ""
                          ? `${payment.payment}%`
                          : "—"}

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
                      textAlign: "center",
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
              BANK TITLE

              IMPORTANT:
              Reference PDF shows "Bank Details" at the
              bottom of PAGE 1 while the bank table starts
              on PAGE 2.
          =============================================== */}

          <div
            className="q-section"
            style={{
              marginTop: "3px",
            }}
          >

            <div className="q-section-title">
              Bank Details
            </div>

          </div>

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
              BANK DETAILS TABLE
          =============================================== */}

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
              TERMS
          =============================================== */}

          <div className="q-section">

            <div className="q-section-title">
              Terms & Notes
            </div>

          </div>

          <div className="q-terms">

            {termRows.length > 0 ? (

              termRows.map(
                (item, index) => (

                  <div
                    className="q-term"
                    key={index}
                  >

                    <div className="q-term-number">
                      {index + 1}.
                    </div>

                    <div className="q-term-text">
                      {safe(item.term)}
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