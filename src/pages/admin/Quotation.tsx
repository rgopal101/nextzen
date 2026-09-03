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
import { useAdminTable } from "@/hooks/use-admin-table";
import { supabase } from "@/lib/api-client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import QuotationPDF from "@/components/QuotationPDF";
import { useSiteSettings } from "@/hooks/use-site-settings";
/* =========================================================
   TYPES
========================================================= */

interface Quotation {
  id: string;

  quotation_no: string | null;
  quotation_date: string | null;

  client_name: string | null;
  project_name: string | null;

  /* OPTION 1 */

  option1_name: string | null;
  option1_technology: string | null;
  option1_scope: string | null;
  option1_cost: string | number | null;

  /* OPTION 2 */

  option2_name: string | null;
  option2_technology: string | null;
  option2_scope: string | null;
  option2_cost: string | number | null;

  /* MAINTENANCE 1 */

  maintenance1_name: string | null;
  maintenance1_description: string | null;
  maintenance1_fee: string | number | null;

  /* MAINTENANCE 2 */

  maintenance2_name: string | null;
  maintenance2_description: string | null;
  maintenance2_fee: string | number | null;

  /* STAGE 1 */

  stage1_payment: string | number | null;
  stage1_milestone: string | null;

  /* STAGE 2 */

  stage2_payment: string | number | null;
  stage2_milestone: string | null;

  /* STAGE 3 */

  stage3_payment: string | number | null;
  stage3_milestone: string | null;

  /* TERMS */

  term1: string | null;
  term2: string | null;
  term3: string | null;
  term4: string | null;
  term5: string | null;
  term6: string | null;
  term7: string | null;
  term8: string | null;

  created_at: string;
}

/* =========================================================
   FORM TYPES
========================================================= */
interface Client {
  id: string; name: string; company_name: string | null; gst_number: string | null;
  email: string | null; mobile: string | null; address: string | null;
  city: string | null; state: string | null; country: string | null; pincode: string | null;
}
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

interface QuotationTerm {
  term: string;
}

interface QuotationForm {
  quotation_no: string;
  quotation_date: string;
  client_name: string;
  project_name: string;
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

const emptyTerm: QuotationTerm = {
  term: "",
};

/* =========================================================
   TODAY
========================================================= */

const getToday = () => {
  return new Date().toISOString().split("T")[0];
};

/* =========================================================
   EMPTY QUOTATION
========================================================= */

const emptyQuotation: QuotationForm = {
  quotation_no: "",
  quotation_date: getToday(),
  client_name: "",
  project_name: "",
};

/* =========================================================
   COMPONENT
========================================================= */

const AdminQuotation = () => {
  /* =======================================================
     FETCH QUOTATIONS
     ONLY tbl_quotations
  ======================================================= */

  const {
    data: quotations = [],
    isLoading,
  } = useAdminTable<Quotation>(
    "tbl_quotations",
    "created_at",
    false
  );
 const { data: settings } = useSiteSettings();
const website =
  typeof settings?.website === "string"
    ? JSON.parse(settings.website)
    : settings?.website || {};
const branding =
  typeof settings?.branding === "string"
    ? JSON.parse(settings.branding)
    : settings?.branding || {};

  const headerLogo = branding?.header_logo || defaultLogo;
  const { data: clients = [] } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => {
      // const { data, error } = await (supabase as any).from("clients").select("*").order("name");
      // if (error) throw error;
      // return data as Client[];

      const { data, error } = await (supabase as any).from("clients").select("*").order("name", { ascending: true });
      if (error) throw new Error(error.message);
      return data as Client[];

    },
  });

  const { data: companyInfo = {} } = useQuery({
    queryKey: ["site-settings-company"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("*").eq("key", "company_info").maybeSingle();
      return (data?.value as any) || {};

//        const res = await axios.get(
//    `${site_setting}/company_info`
//  );

//  return res.data?.data.value;
    },
  });
  /* =======================================================
     HOOKS
  ======================================================= */

  const { toast } = useToast();
  const queryClient = useQueryClient();

  /* =======================================================
     DIALOG
  ======================================================= */

  const [open, setOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);

  /* =======================================================
     EDIT
  ======================================================= */

  const [editingId, setEditingId] =
    useState<string | null>(null);

  /* =======================================================
     VIEW
  ======================================================= */

  const [viewQuotation, setViewQuotation] =
    useState<Quotation | null>(null);

  /* =======================================================
     SEARCH
  ======================================================= */

  const [search, setSearch] = useState("");

  /* =======================================================
     MAIN FORM
  ======================================================= */

  const [form, setForm] =
    useState<QuotationForm>({
      ...emptyQuotation,
    });

  /* =======================================================
     OPTIONS
     Maximum 2 because DB has option1 and option2
  ======================================================= */

  const [options, setOptions] =
    useState<QuotationOption[]>([
      {
        ...emptyOption,
      },
    ]);

  /* =======================================================
     MAINTENANCE
     Maximum 2
  ======================================================= */

  const [maintenance, setMaintenance] =
    useState<QuotationMaintenance[]>([
      {
        ...emptyMaintenance,
      },
    ]);

  /* =======================================================
     PAYMENT MILESTONES
     Maximum 3
  ======================================================= */

  const [paymentMilestones, setPaymentMilestones] =
    useState<PaymentMilestone[]>([
      {
        ...emptyPaymentMilestone,
      },
    ]);

  /* =======================================================
     TERMS
     Maximum 8
  ======================================================= */

  const [terms, setTerms] =
    useState<QuotationTerm[]>([
      {
        ...emptyTerm,
      },
    ]);

  /* =======================================================
     VIEW DATA
  ======================================================= */

  const [viewOptions, setViewOptions] =
    useState<QuotationOption[]>([]);

  const [viewMaintenance, setViewMaintenance] =
    useState<QuotationMaintenance[]>([]);

  const [viewPaymentMilestones, setViewPaymentMilestones] =
    useState<PaymentMilestone[]>([]);

  const [viewTerms, setViewTerms] =
    useState<QuotationTerm[]>([]);

  /* =======================================================
     SEARCH FILTER
  ======================================================= */

  const filtered = useMemo(() => {
    const searchText =
      search.toLowerCase().trim();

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
     MAIN FORM CHANGE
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
     DB supports option1 + option2 only
  ======================================================= */

  const addOption = () => {
    if (options.length >= 2) {
      toast({
        title: "Maximum 2 options allowed",
        description:
          "Your tbl_quotations table has Option 1 and Option 2.",
        variant: "destructive",
      });

      return;
    }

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

  const removeOption = (index: number) => {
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
    if (maintenance.length >= 2) {
      toast({
        title: "Maximum 2 maintenance options allowed",
        description:
          "Your tbl_quotations table has Maintenance 1 and Maintenance 2.",
        variant: "destructive",
      });

      return;
    }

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
    setPaymentMilestones((prev) => {
      const updated = [...prev];

      updated[index] = {
        ...updated[index],
        [field]: value,
      };

      return updated;
    });
  };

  /* =======================================================
     ADD PAYMENT
  ======================================================= */

  const addPaymentMilestone = () => {
    if (paymentMilestones.length >= 3) {
      toast({
        title: "Maximum 3 payment stages allowed",
        description:
          "Your tbl_quotations table has Stage 1, Stage 2 and Stage 3.",
        variant: "destructive",
      });

      return;
    }

    setPaymentMilestones((prev) => [
      ...prev,
      {
        ...emptyPaymentMilestone,
      },
    ]);
  };

  /* =======================================================
     REMOVE PAYMENT
  ======================================================= */

  const removePaymentMilestone = (
    index: number
  ) => {
    setPaymentMilestones((prev) => {
      if (prev.length === 1) {
        return prev;
      }

      return prev.filter(
        (_, i) => i !== index
      );
    });
  };

  /* =======================================================
     TERM CHANGE
  ======================================================= */

  const updateTerm = (
    index: number,
    value: string
  ) => {
    setTerms((prev) => {
      const updated = [...prev];

      updated[index] = {
        ...updated[index],
        term: value,
      };

      return updated;
    });
  };

  /* =======================================================
     ADD TERM
  ======================================================= */

  const addTerm = () => {
    if (terms.length >= 8) {
      toast({
        title: "Maximum 8 terms allowed",
        description:
          "Your tbl_quotations table supports term1 to term8.",
        variant: "destructive",
      });

      return;
    }

    setTerms((prev) => [
      ...prev,
      {
        ...emptyTerm,
      },
    ]);
  };

  /* =======================================================
     REMOVE TERM
  ======================================================= */

  const removeTerm = (
    index: number
  ) => {
    setTerms((prev) => {
      if (prev.length === 1) {
        return prev;
      }

      return prev.filter(
        (_, i) => i !== index
      );
    });
  };

  /* =======================================================
     RESET FORM
  ======================================================= */

  const resetForm = () => {
    setEditingId(null);

    setForm({
      ...emptyQuotation,
      quotation_date: getToday(),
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

    setTerms([
      {
        ...emptyTerm,
      },
    ]);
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

  const generateQuotationNumber = () => {
    let maxNumber = 0;

    quotations.forEach((quotation) => {
      const value =
        quotation.quotation_no || "";

      const match =
        value.match(/QT-(\d+)/i);

      if (match) {
        const number = Number(match[1]);

        if (number > maxNumber) {
          maxNumber = number;
        }
      }
    });

    return `QT-${String(
      maxNumber + 1
    ).padStart(4, "0")}`;
  };

  /* =======================================================
     SAVE QUOTATION
     ONE API
     ONE TABLE
  ======================================================= */

  const handleSave = async () => {
    /* =====================================================
       VALIDATION
    ===================================================== */

    if (!form.client_name.trim()) {
      toast({
        title: "Client name is required",
        variant: "destructive",
      });

      return;
    }

    if (!form.project_name.trim()) {
      toast({
        title: "Project name is required",
        variant: "destructive",
      });

      return;
    }

    try {
      /* ===================================================
         QUOTATION NUMBER
      =================================================== */

      const quotationNo =
        form.quotation_no.trim() ||
        generateQuotationNumber();

      /* ===================================================
         OPTION 1
      =================================================== */

      const option1 =
        options[0];

      /* ===================================================
         OPTION 2
      =================================================== */

      const option2 =
        options[1];

      /* ===================================================
         MAINTENANCE 1
      =================================================== */

      const maintenance1 =
        maintenance[0];

      /* ===================================================
         MAINTENANCE 2
      =================================================== */

      const maintenance2 =
        maintenance[1];

      /* ===================================================
         STAGE 1
      =================================================== */

      const stage1 =
        paymentMilestones[0];

      /* ===================================================
         STAGE 2
      =================================================== */

      const stage2 =
        paymentMilestones[1];

      /* ===================================================
         STAGE 3
      =================================================== */

      const stage3 =
        paymentMilestones[2];

      /* ===================================================
         ONE DATABASE ROW
      =================================================== */

      const quotationPayload = {
        quotation_no:
          quotationNo,

        quotation_date:
          form.quotation_date || null,

        client_name:
          form.client_name.trim(),

        project_name:
          form.project_name.trim(),

        /* ================= OPTION 1 ================= */

        option1_name:
          option1?.option_name?.trim() ||
          null,

        option1_technology:
          option1?.technology?.trim() ||
          null,

        option1_scope:
          option1?.scope?.trim() ||
          null,

        option1_cost:
          option1?.cost
            ? Number(option1.cost)
            : null,

        /* ================= OPTION 2 ================= */

        option2_name:
          option2?.option_name?.trim() ||
          null,

        option2_technology:
          option2?.technology?.trim() ||
          null,

        option2_scope:
          option2?.scope?.trim() ||
          null,

        option2_cost:
          option2?.cost
            ? Number(option2.cost)
            : null,

        /* ================= MAINTENANCE 1 ================= */

        maintenance1_name:
          maintenance1?.maintenance_name?.trim() ||
          null,

        maintenance1_description:
          maintenance1?.description?.trim() ||
          null,

        maintenance1_fee:
          maintenance1?.fee
            ? Number(maintenance1.fee)
            : null,

        /* ================= MAINTENANCE 2 ================= */

        maintenance2_name:
          maintenance2?.maintenance_name?.trim() ||
          null,

        maintenance2_description:
          maintenance2?.description?.trim() ||
          null,

        maintenance2_fee:
          maintenance2?.fee
            ? Number(maintenance2.fee)
            : null,

        /* ================= STAGE 1 ================= */

        stage1_payment:
          stage1?.payment || null,

        stage1_milestone:
          stage1?.milestone?.trim() ||
          null,

        /* ================= STAGE 2 ================= */

        stage2_payment:
          stage2?.payment || null,

        stage2_milestone:
          stage2?.milestone?.trim() ||
          null,

        /* ================= STAGE 3 ================= */

        stage3_payment:
          stage3?.payment || null,

        stage3_milestone:
          stage3?.milestone?.trim() ||
          null,

        /* ================= TERMS ================= */

        term1:
          terms[0]?.term?.trim() ||
          null,

        term2:
          terms[1]?.term?.trim() ||
          null,

        term3:
          terms[2]?.term?.trim() ||
          null,

        term4:
          terms[3]?.term?.trim() ||
          null,

        term5:
          terms[4]?.term?.trim() ||
          null,

        term6:
          terms[5]?.term?.trim() ||
          null,

        term7:
          terms[6]?.term?.trim() ||
          null,

        term8:
          terms[7]?.term?.trim() ||
          null,
      };

      console.log(
        "Quotation payload:",
        quotationPayload
      );

      /* ===================================================
         EDIT
      =================================================== */

      if (editingId) {
        const {
          error,
        } = await (supabase as any)
          .from("tbl_quotations")
          .update(
            quotationPayload
          )
          .eq(
            "id",
            editingId
          );

        if (error) {
          throw error;
        }

        toast({
          title:
            "Quotation updated successfully",
        });
      }

      /* ===================================================
         CREATE
      =================================================== */

      else {
        const {
          error,
        } = await (supabase as any)
          .from("tbl_quotations")
          .insert(
            quotationPayload
          );

        if (error) {
          throw error;
        }

        toast({
          title:
            "Quotation created successfully",
        });
      }

      /* ===================================================
         REFRESH
      =================================================== */

      queryClient.invalidateQueries({
        queryKey: [
          "tbl_quotations",
        ],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "quotations",
        ],
      });

      /* ===================================================
         RESET
      =================================================== */

      resetForm();

      setOpen(false);

    } catch (error: any) {
      console.error(
        "Quotation save error:",
        error
      );

      toast({
        title:
          "Failed to save quotation",

        description:
          error?.message ||
          "Something went wrong",

        variant:
          "destructive",
      });
    }
  };

  /* =======================================================
     EDIT QUOTATION
     NO SECOND API
  ======================================================= */

  const handleEdit = (
    quotation: Quotation
  ) => {
    try {
      setEditingId(
        quotation.id
      );

      /* ===================================================
         BASIC INFORMATION
      =================================================== */

      setForm({
        quotation_no:
          quotation.quotation_no ||
          "",

        quotation_date:
          quotation.quotation_date ||
          "",

        client_name:
          quotation.client_name ||
          "",

        project_name:
          quotation.project_name ||
          "",
      });

      /* ===================================================
         OPTIONS
      =================================================== */

      const loadedOptions: QuotationOption[] = [];

      /* OPTION 1 */

      if (
        quotation.option1_name ||
        quotation.option1_technology ||
        quotation.option1_scope ||
        quotation.option1_cost !== null
      ) {
        loadedOptions.push({
          option_name:
            quotation.option1_name ||
            "",

          technology:
            quotation.option1_technology ||
            "",

          scope:
            quotation.option1_scope ||
            "",

          cost:
            quotation.option1_cost !==
              null &&
            quotation.option1_cost !==
              undefined
              ? String(
                  quotation.option1_cost
                )
              : "",
        });
      }

      /* OPTION 2 */

      if (
        quotation.option2_name ||
        quotation.option2_technology ||
        quotation.option2_scope ||
        quotation.option2_cost !== null
      ) {
        loadedOptions.push({
          option_name:
            quotation.option2_name ||
            "",

          technology:
            quotation.option2_technology ||
            "",

          scope:
            quotation.option2_scope ||
            "",

          cost:
            quotation.option2_cost !==
              null &&
            quotation.option2_cost !==
              undefined
              ? String(
                  quotation.option2_cost
                )
              : "",
        });
      }

      setOptions(
        loadedOptions.length > 0
          ? loadedOptions
          : [
              {
                ...emptyOption,
              },
            ]
      );

      /* ===================================================
         MAINTENANCE
      =================================================== */

      const loadedMaintenance: QuotationMaintenance[] =
        [];

      /* MAINTENANCE 1 */

      if (
        quotation.maintenance1_name ||
        quotation.maintenance1_description ||
        quotation.maintenance1_fee !== null
      ) {
        loadedMaintenance.push({
          maintenance_name:
            quotation.maintenance1_name ||
            "",

          description:
            quotation.maintenance1_description ||
            "",

          fee:
            quotation.maintenance1_fee !==
              null &&
            quotation.maintenance1_fee !==
              undefined
              ? String(
                  quotation.maintenance1_fee
                )
              : "",
        });
      }

      /* MAINTENANCE 2 */

      if (
        quotation.maintenance2_name ||
        quotation.maintenance2_description ||
        quotation.maintenance2_fee !== null
      ) {
        loadedMaintenance.push({
          maintenance_name:
            quotation.maintenance2_name ||
            "",

          description:
            quotation.maintenance2_description ||
            "",

          fee:
            quotation.maintenance2_fee !==
              null &&
            quotation.maintenance2_fee !==
              undefined
              ? String(
                  quotation.maintenance2_fee
                )
              : "",
        });
      }

      setMaintenance(
        loadedMaintenance.length > 0
          ? loadedMaintenance
          : [
              {
                ...emptyMaintenance,
              },
            ]
      );

      /* ===================================================
         PAYMENT MILESTONES
      =================================================== */

      const loadedMilestones: PaymentMilestone[] =
        [];

      /* STAGE 1 */

      if (
        quotation.stage1_payment ||
        quotation.stage1_milestone
      ) {
        loadedMilestones.push({
          payment:
            quotation.stage1_payment !==
              null &&
            quotation.stage1_payment !==
              undefined
              ? String(
                  quotation.stage1_payment
                )
              : "",

          milestone:
            quotation.stage1_milestone ||
            "",
        });
      }

      /* STAGE 2 */

      if (
        quotation.stage2_payment ||
        quotation.stage2_milestone
      ) {
        loadedMilestones.push({
          payment:
            quotation.stage2_payment !==
              null &&
            quotation.stage2_payment !==
              undefined
              ? String(
                  quotation.stage2_payment
                )
              : "",

          milestone:
            quotation.stage2_milestone ||
            "",
        });
      }

      /* STAGE 3 */

      if (
        quotation.stage3_payment ||
        quotation.stage3_milestone
      ) {
        loadedMilestones.push({
          payment:
            quotation.stage3_payment !==
              null &&
            quotation.stage3_payment !==
              undefined
              ? String(
                  quotation.stage3_payment
                )
              : "",

          milestone:
            quotation.stage3_milestone ||
            "",
        });
      }

      setPaymentMilestones(
        loadedMilestones.length > 0
          ? loadedMilestones
          : [
              {
                ...emptyPaymentMilestone,
              },
            ]
      );

      /* ===================================================
         TERMS
      =================================================== */

      const loadedTerms: QuotationTerm[] =
        [];

      const quotationTerms = [
        quotation.term1,
        quotation.term2,
        quotation.term3,
        quotation.term4,
        quotation.term5,
        quotation.term6,
        quotation.term7,
        quotation.term8,
      ];

      quotationTerms.forEach(
        (term) => {
          if (term) {
            loadedTerms.push({
              term,
            });
          }
        }
      );

      setTerms(
        loadedTerms.length > 0
          ? loadedTerms
          : [
              {
                ...emptyTerm,
              },
            ]
      );

      /* ===================================================
         OPEN EDIT
      =================================================== */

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
     DATA ALREADY COMES FROM SAME TABLE
  ======================================================= */

  const handleView = (
    quotation: Quotation
  ) => {
    setViewQuotation(
      quotation
    );

    /* ===================================================
       OPTIONS
    =================================================== */

    const loadedOptions: QuotationOption[] = [];
    if (
      quotation.option1_name ||
      quotation.option1_technology ||
      quotation.option1_scope ||
      quotation.option1_cost !== null
    ) {
      loadedOptions.push({
        option_name:
          quotation.option1_name ||
          "",

        technology:
          quotation.option1_technology ||
          "",

        scope:
          quotation.option1_scope ||
          "",

        cost:
          quotation.option1_cost !==
            null &&
          quotation.option1_cost !==
            undefined
            ? String(
                quotation.option1_cost
              )
            : "",
      });
    }

    if (
      quotation.option2_name ||
      quotation.option2_technology ||
      quotation.option2_scope ||
      quotation.option2_cost !== null
    ) {
      loadedOptions.push({
        option_name:
          quotation.option2_name ||
          "",

        technology:
          quotation.option2_technology ||
          "",

        scope:
          quotation.option2_scope ||
          "",

        cost:
          quotation.option2_cost !==
            null &&
          quotation.option2_cost !==
            undefined
            ? String(
                quotation.option2_cost
              )
            : "",
      });
    }

    setViewOptions(
      loadedOptions
    );

    /* ===================================================
       MAINTENANCE
    =================================================== */

    const loadedMaintenance: QuotationMaintenance[] =
      [];

    if (
      quotation.maintenance1_name ||
      quotation.maintenance1_description ||
      quotation.maintenance1_fee !== null
    ) {
      loadedMaintenance.push({
        maintenance_name:
          quotation.maintenance1_name ||
          "",

        description:
          quotation.maintenance1_description ||
          "",

        fee:
          quotation.maintenance1_fee !==
            null &&
          quotation.maintenance1_fee !==
            undefined
            ? String(
                quotation.maintenance1_fee
              )
            : "",
      });
    }

    if (
      quotation.maintenance2_name ||
      quotation.maintenance2_description ||
      quotation.maintenance2_fee !== null
    ) {
      loadedMaintenance.push({
        maintenance_name:
          quotation.maintenance2_name ||
          "",

        description:
          quotation.maintenance2_description ||
          "",

        fee:
          quotation.maintenance2_fee !==
            null &&
          quotation.maintenance2_fee !==
            undefined
            ? String(
                quotation.maintenance2_fee
              )
            : "",
      });
    }

    setViewMaintenance(
      loadedMaintenance
    );

    /* ===================================================
       PAYMENT MILESTONES
    =================================================== */

    const loadedMilestones: PaymentMilestone[] =
      [];

    if (
      quotation.stage1_payment ||
      quotation.stage1_milestone
    ) {
      loadedMilestones.push({
        payment:
          quotation.stage1_payment !==
            null &&
          quotation.stage1_payment !==
            undefined
            ? String(
                quotation.stage1_payment
              )
            : "",

        milestone:
          quotation.stage1_milestone ||
          "",
      });
    }

    if (
      quotation.stage2_payment ||
      quotation.stage2_milestone
    ) {
      loadedMilestones.push({
        payment:
          quotation.stage2_payment !==
            null &&
          quotation.stage2_payment !==
            undefined
            ? String(
                quotation.stage2_payment
              )
            : "",

        milestone:
          quotation.stage2_milestone ||
          "",
      });
    }

    if (
      quotation.stage3_payment ||
      quotation.stage3_milestone
    ) {
      loadedMilestones.push({
        payment:
          quotation.stage3_payment !==
            null &&
          quotation.stage3_payment !==
            undefined
            ? String(
                quotation.stage3_payment
              )
            : "",

        milestone:
          quotation.stage3_milestone ||
          "",
      });
    }

    setViewPaymentMilestones(
      loadedMilestones
    );

    /* ===================================================
       TERMS
    =================================================== */

    const loadedTerms: QuotationTerm[] =
      [];

    const quotationTerms = [
      quotation.term1,
      quotation.term2,
      quotation.term3,
      quotation.term4,
      quotation.term5,
      quotation.term6,
      quotation.term7,
      quotation.term8,
    ];

    quotationTerms.forEach(
      (term) => {
        if (term) {
          loadedTerms.push({
            term,
          });
        }
      }
    );

    setViewTerms(
      loadedTerms
    );

    setViewOpen(true);
  };

  /* =======================================================
     DELETE
  ======================================================= */

  const handleDelete = async (
    quotation: Quotation
  ) => {
    const confirmed =
      window.confirm(
        `Are you sure you want to delete ${quotation.quotation_no}?`
      );

    if (!confirmed) {
      return;
    }

    try {
      /* ===================================================
         ONLY ONE DELETE API
      =================================================== */

      const {
        error,
      } = await (supabase as any)
        .from("tbl_quotations")
        .delete()
        .eq(
          "id",
          quotation.id
        );

      if (error) {
        throw error;
      }

      /* ===================================================
         REFRESH
      =================================================== */

      queryClient.invalidateQueries({
        queryKey: [
          "tbl_quotations",
        ],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "quotations",
        ],
      });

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
    value: string | null
  ) => {
    if (!value) {
      return "—";
    }

    return new Date(
      value
    ).toLocaleDateString(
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

          {/* =================================================
              CREATE BUTTON
          ================================================= */}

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
                {editingId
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

                  {/* ADD OPTION */}

                  {options.length < 2 && (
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
                  )}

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

                  {/* ADD MAINTENANCE */}

                  {maintenance.length <
                    2 && (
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
                  )}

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
                              Payment
                            </label>

                            <Input
                              type="number"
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
                              placeholder="Payment amount"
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

                  {/* ADD STAGE */}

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
                  Terms & Conditions
                </label>

                <div className="space-y-3">

                  {terms.map(
                    (
                      item,
                      index
                    ) => (

                      <div
                        key={index}
                        className="border border-border rounded-lg p-4"
                      >

                        <div className="flex justify-between items-center mb-3">

                          <h3 className="text-sm font-semibold">
                            Term{" "}
                            {index + 1}
                          </h3>

                          {terms.length >
                            1 && (
                            <button
                              type="button"
                              onClick={() =>
                                removeTerm(
                                  index
                                )
                              }
                              className="p-1.5 rounded hover:bg-destructive/10 transition-colors"
                              title="Remove Term"
                            >
                              <Trash2
                                size={14}
                                className="text-destructive"
                              />
                            </button>
                          )}

                        </div>

                        <Textarea
                          value={
                            item.term
                          }
                          onChange={(e) =>
                            updateTerm(
                              index,
                              e.target.value
                            )
                          }
                          placeholder={`Enter Term ${
                            index + 1
                          }...`}
                          rows={3}
                        />

                      </div>
                    )
                  )}

                  {/* ADD TERM */}

                  {terms.length < 8 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={
                        addTerm
                      }
                    >
                      <Plus size={14} />
                      Add Term
                    </Button>
                  )}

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
                {editingId
                  ? "Update Quotation"
                  : "Create Quotation"}
              </Button>

            </div>

          </DialogContent>

        </Dialog>

        {/* =====================================================
            SEARCH + TABLE
        ===================================================== */}

        <div className="bg-card rounded-xl border border-border">

          {/* SEARCH */}

          <div className="p-4 border-b border-border">

            <div className="relative max-w-xs">

              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />

              <Input
                value={search}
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

          {/* TABLE */}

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
                    Actions
                  </th>

                </tr>

              </thead>

              <tbody>

                {isLoading ? (

                  <tr>

                    <td
                      colSpan={5}
                      className="p-8 text-center text-sm text-muted-foreground"
                    >
                      Loading...
                    </td>

                  </tr>

                ) : filtered.length ===
                  0 ? (

                  <tr>

                    <td
                      colSpan={5}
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

                        {/* QUOTATION NUMBER */}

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

        {/* =====================================================
            VIEW QUOTATION
        ===================================================== */}

      <Dialog
  open={viewOpen}
  onOpenChange={setViewOpen}
>
  <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
    <DialogHeader>
      <DialogTitle>
        Quotation Details
      </DialogTitle>
    </DialogHeader>

    {viewQuotation && (
      <QuotationPDF
        quotation={viewQuotation}
        options={viewOptions}
        maintenance={viewMaintenance}
        paymentMilestones={viewPaymentMilestones}
        terms={viewTerms}
        companyInfo={companyInfo}
        website={website}
        branding={branding}
      />
 
    )}
  </DialogContent>
</Dialog>

      </div>

    </AdminLayout>
  );
};

export default AdminQuotation;