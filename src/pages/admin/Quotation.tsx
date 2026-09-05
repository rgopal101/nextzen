import { useState, useMemo } from "react";
import {
  Plus,
  Search,
  Trash2,
  Eye,
  Pencil,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import defaultLogo from "@/assets/logo.png";
import AdminLayout from "@/components/AdminLayout";
import { supabase } from "@/lib/api-client";

import {
  getQuotations,
  createQuotation,
  updateQuotation,
  deleteQuotation,
  ApiQuotation,
  ApiQuotationItem,
  QuotationPayload,
} from "@/lib/quotation-api";

import {
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { useToast } from "@/hooks/use-toast";
import QuotationPDF from "@/components/QuotationPDF";
import { useSiteSettings } from "@/hooks/use-site-settings";

/* =========================================================
   TYPES
========================================================= */

interface QuotationOption {
  option_name: string;
  technology: string;
  scope: string;
  cost: string;
}

interface QuotationMaintenance {
  maintenance_name: string;
  description: string;
  fee: string;
}

interface PaymentMilestone {
  payment: string;
  milestone: string;
}

interface QuotationTermView {
  term: string;
}

interface QuotationForm {
  quotation_no: string;
  quotation_date: string;
  valid_till: string;
  client_name: string;
  project_name: string;
}

interface Client {
  id: string;
  name: string;
  company_name: string | null;
  gst_number: string | null;
  email: string | null;
  mobile: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  pincode: string | null;
}

/* =========================================================
   EMPTY DATA
========================================================= */

const emptyOption: QuotationOption = {
  option_name: "",
  technology: "",
  scope: "",
  cost: "",
};

const emptyMaintenance: QuotationMaintenance = {
  maintenance_name: "",
  description: "",
  fee: "",
};

const emptyPaymentMilestone: PaymentMilestone = {
  payment: "",
  milestone: "",
};

/* =========================================================
   TODAY
========================================================= */

const getToday = () => {
  return new Date()
    .toISOString()
    .split("T")[0];
};

/* =========================================================
   DEFAULT QUOTATION
========================================================= */

const emptyQuotation: QuotationForm = {
  quotation_no: "",
  quotation_date: getToday(),
  valid_till: "",
  client_name: "",
  project_name: "",
};

/* =========================================================
   COMPONENT
========================================================= */

const AdminQuotation = () => {
  /* =======================================================
     TOAST
  ======================================================= */

  const { toast } = useToast();

  /* =======================================================
     QUERY CLIENT
  ======================================================= */

  const queryClient =
    useQueryClient();

  /* =======================================================
     FETCH QUOTATIONS
  ======================================================= */

  const {
    data: quotations = [],
    isLoading,
    isError,
    error,
  } = useQuery<ApiQuotation[], Error>({
    queryKey: ["quotations"],
    queryFn: getQuotations,
  });

  /* =======================================================
     SITE SETTINGS
  ======================================================= */

  const { data: settings } =
    useSiteSettings();

  /* =======================================================
     SAFE JSON PARSER
  ======================================================= */

  const parseJsonValue = (
    value: any
  ) => {
    if (!value) {
      return {};
    }

    if (
      typeof value === "object"
    ) {
      return value;
    }

    if (
      typeof value === "string"
    ) {
      try {
        return JSON.parse(value);
      } catch {
        return {};
      }
    }

    return {};
  };

  const website =
    parseJsonValue(
      settings?.website
    );

  const branding =
    parseJsonValue(
      settings?.branding
    );

  const headerLogo =
    branding?.header_logo ||
    defaultLogo;

  /* =======================================================
     CLIENTS
  ======================================================= */

  useQuery<Client[]>({
    queryKey: ["clients"],

    queryFn: async () => {
      const {
        data,
        error,
      } = await (supabase as any)
        .from("clients")
        .select("*")
        .order("name", {
          ascending: true,
        });

      if (error) {
        throw new Error(
          error.message
        );
      }

      return data as Client[];
    },
  });

  /* =======================================================
     COMPANY INFO
  ======================================================= */

  const {
    data: companyInfo = {},
  } = useQuery({
    queryKey: [
      "site-settings-company",
    ],

    queryFn: async () => {
      const { data } =
        await supabase
          .from("site_settings")
          .select("*")
          .eq(
            "key",
            "company_info"
          )
          .maybeSingle();

      return (
        (data?.value as any) ||
        {}
      );
    },
  });

  /* =======================================================
     DIALOG
  ======================================================= */

  const [open, setOpen] =
    useState(false);

  const [viewOpen, setViewOpen] =
    useState(false);

  /* =======================================================
     EDITING ID
  ======================================================= */

  const [editingId, setEditingId] =
    useState<number | null>(null);

  /* =======================================================
     VIEW QUOTATION
  ======================================================= */

  const [
    viewQuotation,
    setViewQuotation,
  ] = useState<ApiQuotation | null>(
    null
  );

  /* =======================================================
     SEARCH
  ======================================================= */

  const [search, setSearch] =
    useState("");

  /* =======================================================
     FORM
  ======================================================= */

  const [form, setForm] =
    useState<QuotationForm>({
      ...emptyQuotation,
    });

  /* =======================================================
     OPTIONS
  ======================================================= */

  const [options, setOptions] =
    useState<QuotationOption[]>([
      {
        ...emptyOption,
      },
    ]);

  /* =======================================================
     MAINTENANCE
  ======================================================= */

  const [maintenance, setMaintenance] =
    useState<
      QuotationMaintenance[]
    >([
      {
        ...emptyMaintenance,
      },
    ]);

  /* =======================================================
     PAYMENT MILESTONES
  ======================================================= */

  const [
    paymentMilestones,
    setPaymentMilestones,
  ] = useState<PaymentMilestone[]>([
    {
      ...emptyPaymentMilestone,
    },
  ]);

  /* =======================================================
     TERMS
  ======================================================= */

  const [termsText, setTermsText] =
    useState("");

  /* =======================================================
     VIEW OPTIONS
  ======================================================= */

  const [viewOptions, setViewOptions] =
    useState<QuotationOption[]>([]);

  /* =======================================================
     VIEW MAINTENANCE
  ======================================================= */

  const [
    viewMaintenance,
    setViewMaintenance,
  ] = useState<
    QuotationMaintenance[]
  >([]);

  /* =======================================================
     VIEW PAYMENT
  ======================================================= */

  const [
    viewPaymentMilestones,
    setViewPaymentMilestones,
  ] = useState<
    PaymentMilestone[]
  >([]);

  /* =======================================================
     VIEW TERMS
  ======================================================= */

  const [viewTerms, setViewTerms] =
    useState<QuotationTermView[]>(
      []
    );

  /* =======================================================
     SEARCH FILTER
  ======================================================= */

  const filtered = useMemo(() => {
    const searchText =
      search
        .toLowerCase()
        .trim();

    if (!searchText) {
      return quotations;
    }

    return quotations.filter(
      (quotation) =>
        quotation.client_name
          ?.toLowerCase()
          .includes(searchText) ||
        quotation.quotation_no
          ?.toLowerCase()
          .includes(searchText) ||
        quotation.project_name
          ?.toLowerCase()
          .includes(searchText)
    );
  }, [quotations, search]);

  /* =======================================================
     FORM CHANGE
  ======================================================= */

  const handleFormChange = (
    field: keyof QuotationForm,
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  /* =======================================================
     OPTION CHANGE
  ======================================================= */

  const updateOption = (
    index: number,
    field: keyof QuotationOption,
    value: string
  ) => {
    setOptions((prev) => {
      const updated = [...prev];

      updated[index] = {
        ...updated[index],
        [field]: value,
      };

      return updated;
    });
  };

  /* =======================================================
     ADD OPTION
  ======================================================= */

  const addOption = () => {
    setOptions((prev) => [
      ...prev,
      {
        ...emptyOption,
      },
    ]);
  };

  /* =======================================================
     REMOVE OPTION
  ======================================================= */

  const removeOption = (
    index: number
  ) => {
    setOptions((prev) => {
      if (prev.length === 1) {
        return prev;
      }

      return prev.filter(
        (_, i) => i !== index
      );
    });
  };

  /* =======================================================
     MAINTENANCE CHANGE
  ======================================================= */

  const updateMaintenance = (
    index: number,
    field: keyof QuotationMaintenance,
    value: string
  ) => {
    setMaintenance((prev) => {
      const updated = [...prev];

      updated[index] = {
        ...updated[index],
        [field]: value,
      };

      return updated;
    });
  };

  /* =======================================================
     ADD MAINTENANCE
  ======================================================= */

  const addMaintenance = () => {
    setMaintenance((prev) => [
      ...prev,
      {
        ...emptyMaintenance,
      },
    ]);
  };

  /* =======================================================
     REMOVE MAINTENANCE
  ======================================================= */

  const removeMaintenance = (
    index: number
  ) => {
    setMaintenance((prev) => {
      if (prev.length === 1) {
        return prev;
      }

      return prev.filter(
        (_, i) => i !== index
      );
    });
  };

  /* =======================================================
     PAYMENT CHANGE
  ======================================================= */

  const updatePaymentMilestone = (
    index: number,
    field: keyof PaymentMilestone,
    value: string
  ) => {
    setPaymentMilestones(
      (prev) => {
        const updated = [
          ...prev,
        ];

        updated[index] = {
          ...updated[index],
          [field]: value,
        };

        return updated;
      }
    );
  };

  /* =======================================================
     ADD PAYMENT
  ======================================================= */

  const addPaymentMilestone = () => {
    setPaymentMilestones(
      (prev) => {
        if (prev.length >= 3) {
          return prev;
        }

        return [
          ...prev,
          {
            ...emptyPaymentMilestone,
          },
        ];
      }
    );
  };

  /* =======================================================
     REMOVE PAYMENT
  ======================================================= */

  const removePaymentMilestone = (
    index: number
  ) => {
    setPaymentMilestones(
      (prev) => {
        if (prev.length === 1) {
          return prev;
        }

        return prev.filter(
          (_, i) => i !== index
        );
      }
    );
  };

  /* =======================================================
     RESET FORM
  ======================================================= */

  const resetForm = () => {
    setEditingId(null);

    setForm({
      ...emptyQuotation,
      quotation_date:
        getToday(),
    });

    setOptions([
      {
        ...emptyOption,
      },
    ]);

    setMaintenance([
      {
        ...emptyMaintenance,
      },
    ]);

    setPaymentMilestones([
      {
        ...emptyPaymentMilestone,
      },
    ]);

    setTermsText("");
  };

  /* =======================================================
     CREATE
  ======================================================= */

  const handleCreate = () => {
    resetForm();
    setOpen(true);
  };

  /* =======================================================
     GENERATE QUOTATION NUMBER
  ======================================================= */

  const generateQuotationNumber =
    () => {
      const currentYear =
        new Date().getFullYear();

      let maxNumber = 0;

      quotations.forEach(
        (quotation) => {
          const value =
            quotation.quotation_no ||
            "";

          /*
           * Format:
           * QT-2026-001
           */
          const newFormat =
            value.match(
              /^QT-\d{4}-(\d+)$/i
            );

          if (newFormat) {
            const number =
              Number(
                newFormat[1]
              );

            if (
              number >
              maxNumber
            ) {
              maxNumber =
                number;
            }

            return;
          }

          /*
           * Old format:
           * QT-0001
           */
          const oldFormat =
            value.match(
              /^QT-(\d+)$/i
            );

          if (oldFormat) {
            const number =
              Number(
                oldFormat[1]
              );

            if (
              number >
              maxNumber
            ) {
              maxNumber =
                number;
            }
          }
        }
      );

      return `QT-${currentYear}-${String(
        maxNumber + 1
      ).padStart(3, "0")}`;
    };

  /* =======================================================
     BUILD ITEMS
  ======================================================= */

  const buildQuotationItems =
    (): ApiQuotationItem[] => {
      const items: ApiQuotationItem[] =
        [];

      /* =================================================
         OPTIONS
      ================================================= */

      options
        .filter(
          (item) =>
            item.option_name.trim() ||
            item.technology.trim() ||
            item.scope.trim() ||
            item.cost
        )
        .forEach(
          (item, index) => {
            const rate =
              item.cost.trim() !== ""
                ? Number(
                    item.cost
                  )
                : 0;

            items.push({
              item_type:
                "option",

              title:
                item.option_name.trim() ||
                `Option ${
                  index + 1
                }`,

              technology:
                item.technology.trim() ||
                null,

              description:
                item.scope.trim() ||
                null,

              payment_percent:
                null,

              sort_order:
                index + 1,

              qty: 1,

              rate,

              amount: rate,
            });
          }
        );

      /* =================================================
         MAINTENANCE
      ================================================= */

      maintenance
        .filter(
          (item) =>
            item.maintenance_name.trim() ||
            item.description.trim() ||
            item.fee
        )
        .forEach(
          (item, index) => {
            const rate =
              item.fee.trim() !== ""
                ? Number(
                    item.fee
                  )
                : 0;

            items.push({
              item_type:
                "maintenance",

              title:
                item.maintenance_name.trim() ||
                `Maintenance ${
                  index + 1
                }`,

              technology:
                null,

              description:
                item.description.trim() ||
                null,

              payment_percent:
                null,

              sort_order:
                index + 1,

              qty: 1,

              rate,

              amount: rate,
            });
          }
        );

      /* =================================================
         PAYMENT SCHEDULE
      ================================================= */

      paymentMilestones
        .filter(
          (item) =>
            item.payment.trim() ||
            item.milestone.trim()
        )
        .forEach(
          (item, index) => {
            const milestone =
              item.milestone.trim();

            items.push({
              item_type:
                "payment_schedule",

              title:
                milestone ||
                `Stage ${
                  index + 1
                }`,

              technology:
                null,

              description:
                milestone ||
                null,

              payment_percent:
                item.payment.trim() ||
                null,

              sort_order:
                index + 1,

              qty: 1,

              rate: 0,

              amount: 0,
            });
          }
        );

      return items;
    };

  /* =======================================================
     BUILD TERMS
  ======================================================= */

  const buildQuotationTerms =
    () => {
      return termsText
        .split(/\r?\n/)
        .map((term) =>
          term
            .trim()
            .replace(
              /^\d+\.\s*/,
              ""
            )
        )
        .filter(Boolean)
        .slice(0, 8)
        .map(
          (
            term,
            index
          ) => ({
            term_text: term,
            sort_order:
              index + 1,
          })
        );
    };

  /* =======================================================
     CALCULATE SUBTOTAL
  ======================================================= */

  const calculateSubtotal = (
    items: ApiQuotationItem[]
  ) => {
    return items
      .filter(
        (item) =>
          item.item_type ===
            "option" ||
          item.item_type ===
            "maintenance"
      )
      .reduce(
        (
          sum,
          item
        ) =>
          sum +
          Number(
            item.amount || 0
          ),
        0
      );
  };

  /* =======================================================
     SAVE QUOTATION
  ======================================================= */

  const handleSave = async () => {
    /* =================================================
       VALIDATION
    ================================================= */

    if (!form.client_name.trim()) {
      toast({
        title:
          "Client name is required",

        variant:
          "destructive",
      });

      return;
    }

    if (!form.project_name.trim()) {
      toast({
        title:
          "Project name is required",

        variant:
          "destructive",
      });

      return;
    }

    try {
      /* ===============================================
         QUOTATION NUMBER
      =============================================== */

      const quotationNo =
        form.quotation_no.trim() ||
        generateQuotationNumber();

      /* ===============================================
         ITEMS
      =============================================== */

      const quotationItems =
        buildQuotationItems();

      /* ===============================================
         TERMS
      =============================================== */

      const quotationTerms =
        buildQuotationTerms();

      /* ===============================================
         TOTALS
      =============================================== */

      const subtotal =
        Number(
          calculateSubtotal(
            quotationItems
          ).toFixed(2)
        );

      const gstPercent = 18;

      const tax =
        Number(
          (
            subtotal *
            (gstPercent / 100)
          ).toFixed(2)
        );

      const total =
        Number(
          (
            subtotal + tax
          ).toFixed(2)
        );

      /* ===============================================
         API PAYLOAD
      =============================================== */

      const payload: QuotationPayload =
        {
          quotation_no:
            quotationNo,

          client_name:
            form.client_name.trim(),

          project_name:
            form.project_name.trim(),

          quotation_date:
            form.quotation_date ||
            null,

          valid_till:
            form.valid_till ||
            null,

          subtotal,

          gst_percent:
            gstPercent,

          tax,

          total,

          notes: null,

          status: "Draft",

          quotation_items:
            quotationItems,

          quotation_terms:
            quotationTerms,
        };

      console.log(
        "Quotation payload:",
        payload
      );

      /* ===============================================
         UPDATE
      =============================================== */

      if (
        editingId !== null
      ) {
        await updateQuotation(
          editingId,
          payload
        );

        toast({
          title:
            "Quotation updated successfully",
        });
      }

      /* ===============================================
         CREATE
      =============================================== */

      else {
        await createQuotation(
          payload
        );

        toast({
          title:
            "Quotation created successfully",
        });
      }

      /* ===============================================
         REFRESH
      =============================================== */

      await queryClient.invalidateQueries(
        {
          queryKey: [
            "quotations",
          ],
        }
      );

      /* ===============================================
         RESET
      =============================================== */

      resetForm();

      setOpen(false);
    } catch (error: any) {
      console.error(
        "Quotation save error:",
        error
      );

      const message =
        error?.response?.data
          ?.error ||
        error?.response?.data
          ?.message ||
        error?.message ||
        "Something went wrong";

      toast({
        title:
          editingId !== null
            ? "Failed to update quotation"
            : "Failed to create quotation",

        description:
          message,

        variant:
          "destructive",
      });
    }
  };

  /* =======================================================
     EDIT QUOTATION
  ======================================================= */

  const handleEdit = (
    quotation: ApiQuotation
  ) => {
    try {
      setEditingId(
        Number(quotation.id)
      );

      /* ===============================================
         BASIC INFORMATION
      =============================================== */

      setForm({
        quotation_no:
          quotation.quotation_no ||
          "",

        quotation_date:
          quotation.quotation_date ||
          "",

        valid_till:
          quotation.valid_till ||
          "",

        client_name:
          quotation.client_name ||
          "",

        project_name:
          quotation.project_name ||
          "",
      });

      /* ===============================================
         SORT ITEMS
      =============================================== */

      const items =
        Array.isArray(
          quotation.quotation_items
        )
          ? [
              ...quotation.quotation_items,
            ].sort(
              (a, b) =>
                Number(
                  a.sort_order ||
                    0
                ) -
                Number(
                  b.sort_order ||
                    0
                )
            )
          : [];

      /* ===============================================
         OPTIONS
      =============================================== */

      const optionItems =
        items.filter(
          (item) =>
            item.item_type ===
            "option"
        );

      setOptions(
        optionItems.length > 0
          ? optionItems.map(
              (item) => ({
                option_name:
                  item.title ||
                  "",

                technology:
                  item.technology ||
                  "",

                scope:
                  item.description ||
                  "",

                cost:
                  item.rate !==
                    null &&
                  item.rate !==
                    undefined
                    ? String(
                        item.rate
                      )
                    : item.amount !==
                        null &&
                      item.amount !==
                        undefined
                    ? String(
                        item.amount
                      )
                    : "",
              })
            )
          : [
              {
                ...emptyOption,
              },
            ]
      );

      /* ===============================================
         MAINTENANCE
      =============================================== */

      const maintenanceItems =
        items.filter(
          (item) =>
            item.item_type ===
            "maintenance"
        );

      setMaintenance(
        maintenanceItems.length >
          0
          ? maintenanceItems.map(
              (item) => ({
                maintenance_name:
                  item.title ||
                  "",

                description:
                  item.description ||
                  "",

                fee:
                  item.rate !==
                    null &&
                  item.rate !==
                    undefined
                    ? String(
                        item.rate
                      )
                    : item.amount !==
                        null &&
                      item.amount !==
                        undefined
                    ? String(
                        item.amount
                      )
                    : "",
              })
            )
          : [
              {
                ...emptyMaintenance,
              },
            ]
      );

      /* ===============================================
         PAYMENT SCHEDULE
      =============================================== */

      const paymentItems =
        items.filter(
          (item) =>
            item.item_type ===
            "payment_schedule"
        );

      setPaymentMilestones(
        paymentItems.length >
          0
          ? paymentItems.map(
              (item) => ({
                payment:
                  item.payment_percent !==
                    null &&
                  item.payment_percent !==
                    undefined
                    ? String(
                        item.payment_percent
                      )
                    : "",

                /*
                 * API example:
                 *
                 * title:
                 * "Stage 1"
                 *
                 * description:
                 * "Advance Payment"
                 *
                 * Show description
                 * as milestone.
                 */
                milestone:
                  item.description ||
                  item.title ||
                  "",
              })
            )
          : [
              {
                ...emptyPaymentMilestone,
              },
            ]
      );

      /* ===============================================
         TERMS
      =============================================== */

      const sortedTerms =
        Array.isArray(
          quotation.quotation_terms
        )
          ? [
              ...quotation.quotation_terms,
            ].sort(
              (a, b) =>
                Number(
                  a.sort_order ||
                    0
                ) -
                Number(
                  b.sort_order ||
                    0
                )
            )
          : [];

      setTermsText(
        sortedTerms
          .map(
            (term) =>
              term.term_text ||
              ""
          )
          .filter(Boolean)
          .join("\n")
      );

      /* ===============================================
         OPEN
      =============================================== */

      setOpen(true);
    } catch (error: any) {
      console.error(
        "Edit quotation error:",
        error
      );

      toast({
        title:
          "Failed to load quotation",

        description:
          error?.message ||
          "Something went wrong",

        variant:
          "destructive",
      });
    }
  };

  /* =======================================================
     VIEW QUOTATION
  ======================================================= */

  const handleView = (
    quotation: ApiQuotation
  ) => {
    setViewQuotation(
      quotation
    );

    const items =
      Array.isArray(
        quotation.quotation_items
      )
        ? [
            ...quotation.quotation_items,
          ].sort(
            (a, b) =>
              Number(
                a.sort_order ||
                  0
              ) -
              Number(
                b.sort_order ||
                  0
              )
          )
        : [];

    /* ===============================================
       OPTIONS
    =============================================== */

    const optionItems =
      items.filter(
        (item) =>
          item.item_type ===
          "option"
      );

    setViewOptions(
      optionItems.map(
        (item) => ({
          option_name:
            item.title || "",

          technology:
            item.technology ||
            "",

          scope:
            item.description ||
            "",

          cost:
            item.rate !== null &&
            item.rate !== undefined
              ? String(
                  item.rate
                )
              : item.amount !==
                    null &&
                item.amount !==
                    undefined
              ? String(
                  item.amount
                )
              : "",
        })
      )
    );

    /* ===============================================
       MAINTENANCE
    =============================================== */

    const maintenanceItems =
      items.filter(
        (item) =>
          item.item_type ===
          "maintenance"
      );

    setViewMaintenance(
      maintenanceItems.map(
        (item) => ({
          maintenance_name:
            item.title || "",

          description:
            item.description ||
            "",

          fee:
            item.rate !== null &&
            item.rate !== undefined
              ? String(
                  item.rate
                )
              : item.amount !==
                    null &&
                item.amount !==
                    undefined
              ? String(
                  item.amount
                )
              : "",
        })
      )
    );

    /* ===============================================
       PAYMENT
    =============================================== */

    const paymentItems =
      items.filter(
        (item) =>
          item.item_type ===
          "payment_schedule"
      );

    setViewPaymentMilestones(
      paymentItems.map(
        (item) => ({
          payment:
            item.payment_percent !==
              null &&
            item.payment_percent !==
              undefined
              ? String(
                  item.payment_percent
                )
              : "",

          milestone:
            item.description ||
            item.title ||
            "",
        })
      )
    );

    /* ===============================================
       TERMS
    =============================================== */

    setViewTerms(
      [
        ...(Array.isArray(
          quotation.quotation_terms
        )
          ? quotation.quotation_terms
          : []),
      ]
        .sort(
          (a, b) =>
            Number(
              a.sort_order || 0
            ) -
            Number(
              b.sort_order || 0
            )
        )
        .map(
          (term) => ({
            term:
              term.term_text,
          })
        )
    );

    setViewOpen(true);
  };

  /* =======================================================
     DELETE QUOTATION
  ======================================================= */

  const handleDelete = async (
    quotation: ApiQuotation
  ) => {
    const confirmed =
      window.confirm(
        `Are you sure you want to delete ${
          quotation.quotation_no ||
          "this quotation"
        }?`
      );

    if (!confirmed) {
      return;
    }

    try {
      await deleteQuotation(
        Number(
          quotation.id
        )
      );

      await queryClient.invalidateQueries(
        {
          queryKey: [
            "quotations",
          ],
        }
      );

      toast({
        title:
          "Quotation deleted successfully",
      });
    } catch (error: any) {
      console.error(
        "Delete quotation error:",
        error
      );

      toast({
        title:
          "Failed to delete quotation",

        description:
          error?.response?.data
            ?.error ||
          error?.response?.data
            ?.message ||
          error?.message ||
          "Something went wrong",

        variant:
          "destructive",
      });
    }
  };

  /* =======================================================
     FORMAT DATE
  ======================================================= */

  const formatDate = (
    value:
      | string
      | null
  ) => {
    if (!value) {
      return "—";
    }

    const date =
      new Date(value);

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return "—";
    }

    return date.toLocaleDateString(
      "en-IN"
    );
  };

  /* =======================================================
     FORMAT CURRENCY
  ======================================================= */

  const formatCurrency = (
    value:
      | number
      | string
      | null
      | undefined
  ) => {
    if (
      value === null ||
      value === undefined ||
      value === ""
    ) {
      return "—";
    }

    const numberValue =
      Number(value);

    if (
      Number.isNaN(
        numberValue
      )
    ) {
      return "—";
    }

    return `₹${numberValue.toLocaleString(
      "en-IN"
    )}`;
  };

  /* =======================================================
     RETURN
  ======================================================= */

  return (
    <AdminLayout>
      <div className="space-y-6">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">

          <div>
            <h1 className="font-display text-2xl font-bold">
              Quotations
            </h1>

            <p className="text-sm text-muted-foreground mt-1">
              Manage client quotations and proposals
            </p>
          </div>

          <Button
            variant="accent"
            onClick={
              handleCreate
            }
          >
            <Plus size={16} />
            Create Quotation
          </Button>

        </div>

        {/* =================================================
            CREATE / EDIT DIALOG
        ================================================= */}

        <Dialog
          open={open}
          onOpenChange={(value) => {
            setOpen(value);

            if (!value) {
              resetForm();
            }
          }}
        >

          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">

            <DialogHeader>
              <DialogTitle>
                {editingId !==
                null
                  ? "Edit Quotation"
                  : "Create Quotation"}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-6 mt-2">

              {/* =================================================
                  BASIC INFORMATION
              ================================================= */}

              <div className="space-y-4">

                <h2 className="text-sm font-semibold">
                  Quotation Information
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  {/* QUOTATION NUMBER */}

                  <div>
                    <label className="text-sm font-medium mb-1.5 block">
                      Quotation #
                    </label>

                    <Input
                      value={
                        form.quotation_no
                      }
                      onChange={(e) =>
                        handleFormChange(
                          "quotation_no",
                          e.target.value
                        )
                      }
                      placeholder="Auto generated"
                    />
                  </div>

                  {/* DATE */}

                  <div>
                    <label className="text-sm font-medium mb-1.5 block">
                      Quotation Date
                    </label>

                    <Input
                      type="date"
                      value={
                        form.quotation_date
                      }
                      onChange={(e) =>
                        handleFormChange(
                          "quotation_date",
                          e.target.value
                        )
                      }
                    />
                  </div>

                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  {/* VALID TILL */}

                  <div>
                    <label className="text-sm font-medium mb-1.5 block">
                      Valid Till
                    </label>

                    <Input
                      type="date"
                      value={
                        form.valid_till
                      }
                      onChange={(e) =>
                        handleFormChange(
                          "valid_till",
                          e.target.value
                        )
                      }
                    />
                  </div>

                  {/* CLIENT */}

                  <div>
                    <label className="text-sm font-medium mb-1.5 block">
                      Client Name *
                    </label>

                    <Input
                      value={
                        form.client_name
                      }
                      onChange={(e) =>
                        handleFormChange(
                          "client_name",
                          e.target.value
                        )
                      }
                      placeholder="Client name"
                    />
                  </div>

                </div>

                {/* PROJECT */}

                <div>
                  <label className="text-sm font-medium mb-1.5 block">
                    Project Name *
                  </label>

                  <Input
                    value={
                      form.project_name
                    }
                    onChange={(e) =>
                      handleFormChange(
                        "project_name",
                        e.target.value
                      )
                    }
                    placeholder="Project name"
                  />
                </div>

              </div>

              {/* =================================================
                  OPTIONS
              ================================================= */}

              <div>

                <label className="text-sm font-medium mb-2 block">
                  Options
                </label>

                <div className="space-y-3">

                  {options.map(
                    (
                      option,
                      index
                    ) => (
                      <div
                        key={index}
                        className="border border-border rounded-lg p-4 space-y-3"
                      >

                        <div className="flex justify-between items-center">

                          <h3 className="text-sm font-semibold">
                            Option{" "}
                            {index + 1}
                          </h3>

                          {options.length >
                            1 && (
                            <button
                              type="button"
                              onClick={() =>
                                removeOption(
                                  index
                                )
                              }
                              className="p-1.5 rounded hover:bg-destructive/10 transition-colors"
                              title="Remove Option"
                            >
                              <Trash2
                                size={14}
                                className="text-destructive"
                              />
                            </button>
                          )}

                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                          {/* OPTION NAME */}

                          <div>
                            <label className="text-xs text-muted-foreground mb-1 block">
                              Option Name
                            </label>

                            <Input
                              value={
                                option.option_name
                              }
                              onChange={(e) =>
                                updateOption(
                                  index,
                                  "option_name",
                                  e.target.value
                                )
                              }
                              placeholder="Option name"
                            />
                          </div>

                          {/* TECHNOLOGY */}

                          <div>
                            <label className="text-xs text-muted-foreground mb-1 block">
                              Technology
                            </label>

                            <Input
                              value={
                                option.technology
                              }
                              onChange={(e) =>
                                updateOption(
                                  index,
                                  "technology",
                                  e.target.value
                                )
                              }
                              placeholder="Technology"
                            />
                          </div>

                        </div>

                        {/* SCOPE */}

                        <div>
                          <label className="text-xs text-muted-foreground mb-1 block">
                            Scope
                          </label>

                          <Textarea
                            value={
                              option.scope
                            }
                            onChange={(e) =>
                              updateOption(
                                index,
                                "scope",
                                e.target.value
                              )
                            }
                            placeholder="Scope of work"
                            rows={3}
                          />
                        </div>

                        {/* COST */}

                        <div>
                          <label className="text-xs text-muted-foreground mb-1 block">
                            Cost
                          </label>

                          <Input
                            type="number"
                            value={
                              option.cost
                            }
                            onChange={(e) =>
                              updateOption(
                                index,
                                "cost",
                                e.target.value
                              )
                            }
                            placeholder="Cost"
                          />
                        </div>

                      </div>
                    )
                  )}

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={
                      addOption
                    }
                  >
                    <Plus size={14} />
                    Add Option
                  </Button>

                </div>

              </div>

              {/* =================================================
                  MAINTENANCE
              ================================================= */}

              <div>

                <label className="text-sm font-medium mb-2 block">
                  Maintenance
                </label>

                <div className="space-y-3">

                  {maintenance.map(
                    (
                      item,
                      index
                    ) => (
                      <div
                        key={index}
                        className="border border-border rounded-lg p-4 space-y-3"
                      >

                        <div className="flex justify-between items-center">

                          <h3 className="text-sm font-semibold">
                            Maintenance{" "}
                            {index + 1}
                          </h3>

                          {maintenance.length >
                            1 && (
                            <button
                              type="button"
                              onClick={() =>
                                removeMaintenance(
                                  index
                                )
                              }
                              className="p-1.5 rounded hover:bg-destructive/10 transition-colors"
                              title="Remove Maintenance"
                            >
                              <Trash2
                                size={14}
                                className="text-destructive"
                              />
                            </button>
                          )}

                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                          {/* NAME */}

                          <div>
                            <label className="text-xs text-muted-foreground mb-1 block">
                              Maintenance Name
                            </label>

                            <Input
                              value={
                                item.maintenance_name
                              }
                              onChange={(e) =>
                                updateMaintenance(
                                  index,
                                  "maintenance_name",
                                  e.target.value
                                )
                              }
                              placeholder="Maintenance name"
                            />
                          </div>

                          {/* FEE */}

                          <div>
                            <label className="text-xs text-muted-foreground mb-1 block">
                              Fee
                            </label>

                            <Input
                              type="number"
                              value={
                                item.fee
                              }
                              onChange={(e) =>
                                updateMaintenance(
                                  index,
                                  "fee",
                                  e.target.value
                                )
                              }
                              placeholder="Maintenance fee"
                            />
                          </div>

                        </div>

                        {/* DESCRIPTION */}

                        <div>
                          <label className="text-xs text-muted-foreground mb-1 block">
                            Description
                          </label>

                          <Textarea
                            value={
                              item.description
                            }
                            onChange={(e) =>
                              updateMaintenance(
                                index,
                                "description",
                                e.target.value
                              )
                            }
                            placeholder="Maintenance description"
                            rows={3}
                          />
                        </div>

                      </div>
                    )
                  )}

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={
                      addMaintenance
                    }
                  >
                    <Plus size={14} />
                    Add Maintenance
                  </Button>

                </div>

              </div>

              {/* =================================================
                  PAYMENT MILESTONES
              ================================================= */}

              <div>

                <label className="text-sm font-medium mb-2 block">
                  Payment Milestones
                </label>

                <div className="space-y-3">

                  {paymentMilestones.map(
                    (
                      stage,
                      index
                    ) => (
                      <div
                        key={index}
                        className="border border-border rounded-lg p-4"
                      >

                        <div className="flex justify-between items-center mb-3">

                          <h3 className="text-sm font-semibold">
                            Stage{" "}
                            {index + 1}
                          </h3>

                          {paymentMilestones.length >
                            1 && (
                            <button
                              type="button"
                              onClick={() =>
                                removePaymentMilestone(
                                  index
                                )
                              }
                              className="p-1.5 rounded hover:bg-destructive/10 transition-colors"
                              title="Remove Stage"
                            >
                              <Trash2
                                size={14}
                                className="text-destructive"
                              />
                            </button>
                          )}

                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                          {/* PAYMENT */}

                          <div>
                            <label className="text-xs text-muted-foreground mb-1 block">
                              Payment %
                            </label>

                            <Input
                              type="number"
                              min="0"
                              max="100"
                              value={
                                stage.payment
                              }
                              onChange={(e) =>
                                updatePaymentMilestone(
                                  index,
                                  "payment",
                                  e.target.value
                                )
                              }
                              placeholder="Payment percentage"
                            />
                          </div>

                          {/* MILESTONE */}

                          <div>
                            <label className="text-xs text-muted-foreground mb-1 block">
                              Milestone
                            </label>

                            <Input
                              value={
                                stage.milestone
                              }
                              onChange={(e) =>
                                updatePaymentMilestone(
                                  index,
                                  "milestone",
                                  e.target.value
                                )
                              }
                              placeholder="Milestone"
                            />
                          </div>

                        </div>

                      </div>
                    )
                  )}

                  {paymentMilestones.length <
                    3 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={
                        addPaymentMilestone
                      }
                    >
                      <Plus size={14} />
                      Add Payment Milestone
                    </Button>
                  )}

                </div>

              </div>

              {/* =================================================
                  TERMS
              ================================================= */}

              <div>

                <label className="text-sm font-medium mb-2 block">
                  Terms & Notes
                </label>

                <Textarea
                  value={
                    termsText
                  }
                  onChange={(e) => {
                    const lines =
                      e.target.value.split(
                        /\r?\n/
                      );

                    const limitedLines =
                      lines.slice(
                        0,
                        8
                      );

                    setTermsText(
                      limitedLines.join(
                        "\n"
                      )
                    );
                  }}
                  placeholder={`Enter one term or note per line...

Example:
Development pricing is a one-time charge for the selected package.
The website scope is up to 5-10 pages.
Domain, hosting, server, premium themes/plugins, etc.
Final design, content, features and technical specifications.
Maintenance plans are billed monthly.
Major feature additions or new modules are charged separately.
Applicable taxes, if any, are extra.
Quotation validity: 15 days from quotation date.`}
                  rows={10}
                />

                <div className="flex justify-between items-center mt-2">

                  <p className="text-xs text-muted-foreground">
                    Enter one term or note per line.
                    Maximum 8 terms.
                  </p>

                  <p className="text-xs text-muted-foreground">
                    {
                      termsText
                        .split(
                          /\r?\n/
                        )
                        .filter(
                          (line) =>
                            line.trim() !==
                            ""
                        )
                        .length
                    }
                    /8
                  </p>

                </div>

              </div>

              {/* =================================================
                  SAVE
              ================================================= */}

              <Button
                variant="accent"
                onClick={
                  handleSave
                }
                className="w-full"
              >
                {editingId !==
                null
                  ? "Update Quotation"
                  : "Create Quotation"}
              </Button>

            </div>

          </DialogContent>

        </Dialog>

        {/* =================================================
            SEARCH + TABLE
        ================================================= */}

        <div className="bg-card rounded-xl border border-border">

          <div className="p-4 border-b border-border">

            <div className="relative max-w-xs">

              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />

              <Input
                value={
                  search
                }
                onChange={(e) =>
                  setSearch(
                    e.target.value
                  )
                }
                placeholder="Search quotations..."
                className="pl-9"
              />

            </div>

          </div>

          <div className="overflow-x-auto">

            <table className="w-full">

              <thead>

                <tr className="border-b border-border">

                  <th className="text-left text-xs font-medium text-muted-foreground p-4">
                    Quotation #
                  </th>

                  <th className="text-left text-xs font-medium text-muted-foreground p-4">
                    Client
                  </th>

                  <th className="text-left text-xs font-medium text-muted-foreground p-4">
                    Project
                  </th>

                  <th className="text-left text-xs font-medium text-muted-foreground p-4">
                    Date
                  </th>

                  <th className="text-left text-xs font-medium text-muted-foreground p-4">
                    Total
                  </th>

                  <th className="text-left text-xs font-medium text-muted-foreground p-4">
                    Actions
                  </th>

                </tr>

              </thead>

              <tbody>

                {isLoading ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-8 text-center text-sm text-muted-foreground"
                    >
                      Loading...
                    </td>
                  </tr>
                ) : isError ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-8 text-center"
                    >
                      <p className="text-sm text-destructive">
                        Failed to load
                        quotations.
                      </p>

                      <p className="text-xs text-muted-foreground mt-1">
                        {
                          error?.message
                        }
                      </p>
                    </td>
                  </tr>
                ) : filtered.length ===
                  0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-8 text-center text-sm text-muted-foreground"
                    >
                      No quotations yet
                    </td>
                  </tr>
                ) : (
                  filtered.map(
                    (
                      quotation
                    ) => (
                      <tr
                        key={
                          quotation.id
                        }
                        className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                      >

                        {/* QUOTATION */}

                        <td className="p-4 text-sm font-medium font-mono">
                          {
                            quotation.quotation_no ||
                            "—"
                          }
                        </td>

                        {/* CLIENT */}

                        <td className="p-4 text-sm">
                          {
                            quotation.client_name ||
                            "—"
                          }
                        </td>

                        {/* PROJECT */}

                        <td className="p-4 text-sm">
                          {
                            quotation.project_name ||
                            "—"
                          }
                        </td>

                        {/* DATE */}

                        <td className="p-4 text-sm text-muted-foreground">
                          {formatDate(
                            quotation.quotation_date
                          )}
                        </td>

                        {/* TOTAL */}

                        <td className="p-4 text-sm font-medium">
                          {formatCurrency(
                            quotation.total
                          )}
                        </td>

                        {/* ACTIONS */}

                        <td className="p-4">

                          <div className="flex gap-1">

                            {/* VIEW */}

                            <button
                              type="button"
                              onClick={() =>
                                handleView(
                                  quotation
                                )
                              }
                              className="p-1.5 rounded hover:bg-muted transition-colors"
                              title="View"
                            >
                              <Eye
                                size={14}
                                className="text-muted-foreground"
                              />
                            </button>

                            {/* EDIT */}

                            <button
                              type="button"
                              onClick={() =>
                                handleEdit(
                                  quotation
                                )
                              }
                              className="p-1.5 rounded hover:bg-muted transition-colors"
                              title="Edit"
                            >
                              <Pencil
                                size={14}
                                className="text-muted-foreground"
                              />
                            </button>

                            {/* DELETE */}

                            <button
                              type="button"
                              onClick={() =>
                                handleDelete(
                                  quotation
                                )
                              }
                              className="p-1.5 rounded hover:bg-destructive/10 transition-colors"
                              title="Delete"
                            >
                              <Trash2
                                size={14}
                                className="text-destructive"
                              />
                            </button>

                          </div>

                        </td>

                      </tr>
                    )
                  )
                )}

              </tbody>

            </table>

          </div>

        </div>

        {/* =================================================
            VIEW QUOTATION
        ================================================= */}

        <Dialog
          open={
            viewOpen
          }
          onOpenChange={
            setViewOpen
          }
        >

          <DialogContent className="max-w-[900px] max-h-[95vh] overflow-y-auto">

            <DialogHeader>
              <DialogTitle>
                Quotation Details
              </DialogTitle>
            </DialogHeader>

            {viewQuotation && (
              <QuotationPDF
                quotation={
                  viewQuotation
                }

                options={
                  viewOptions
                }

                maintenance={
                  viewMaintenance
                }

                paymentMilestones={
                  viewPaymentMilestones
                }

                terms={
                  viewTerms
                }

                companyInfo={
                  companyInfo
                }

                website={
                  website
                }

                branding={{
                  ...branding,
                  header_logo:
                    branding?.header_logo ||
                    headerLogo ||
                    defaultLogo,
                }}
              />
            )}

          </DialogContent>

        </Dialog>

      </div>
    </AdminLayout>
  );
};

export default AdminQuotation;