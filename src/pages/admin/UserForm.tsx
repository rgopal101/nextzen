import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AdminLayout from "@/components/AdminLayout";
import { AdminBreadcrumb } from "@/components/AdminBreadcrumb";
import { useAdminTable } from "@/hooks/use-admin-table";
import { supabase } from "@/lib/api-client";
import endpoints from "@/api";
interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  password:string
}

const UserForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const { data: users, insert, update,isLoading, } = useAdminTable<User>(
    "users",
    "created_at",
    false
  );

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password:"",
    role: "user",
  });

  const [saving, setSaving] = useState(false);

useEffect(() => {
  if (!isEdit) return;

  const fetchUser = async () => {
    try {
      const response = await fetch(
        `${endpoints.users}/${id}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        setForm({
          full_name: data.name || "",
          email: data.email || "",
          password:data.password_hash,
          role: data.role || "user",
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  fetchUser();
}, [id, isEdit]);

  const set = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

 const handleSave = async () => {
  if (!form.full_name.trim()) return;
  if (!form.email.trim()) return;

  setSaving(true);
  //  if (isEdit) {
  //     await update({ id: id, ...form });
  //   } else {
  //     await insert(form);
  //   }
 try {
    if (isEdit) {
      await update({
        id: id!,
        name: form.full_name.trim(),
        email: form.email.trim().toLowerCase(),
      });
    } else {
      const { data, error } = await supabase.functions.invoke(
        "create-user",
        {
          body: {
            full_name: form.full_name.trim(),
            email: form.email.trim().toLowerCase(),
            password: form.password,
            role: form.role,
          },
        }
      );

      if (error) {
        throw new Error(error.message);
      }
    }

    navigate("/admin/users");

  } catch (err: any) {
    console.error(err);
    alert(err.message || "Something went wrong");
  } finally {
    setSaving(false);
  }
  // try {
  //   const response = await fetch(
  //     `${endpoints.users}`,
  //     {
  //       method: isEdit ? "PUT" : "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: `Bearer ${localStorage.getItem("token")}`,
  //       },
  //       body: JSON.stringify(
  //         isEdit
  //           ? {
  //               id,
  //               ...form,

  //             }
  //           : form
  //       ),
  //     }
  //   );

  //   const data = await response.json();

  //   if (!response.ok) {
  //     throw new Error(data.message || "Something went wrong");
  //   }

  //   navigate("/admin/users");
  // } catch (err: any) {
  //   console.error(err);
  //   alert(err.message);
  // } finally {
  //   setSaving(false);
  // }
};

  return (
 <AdminLayout>
  <AdminBreadcrumb
    items={[
      { label: "Manage Users", href: "/admin/users" },
      { label: isEdit ? "Edit User" : "Add User" },
    ]}
  />

  {/* Header */}
  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
    <h1 className="text-2xl font-bold">
      {isEdit ? "Edit User" : "Add User"}
    </h1>

    <div className="flex gap-2">
      <Button
        variant="outline"
        onClick={() => navigate("/admin/users")}
      >
        <X size={16} className="mr-2" />
        Cancel
      </Button>

      <Button
        onClick={handleSave}
        disabled={saving}
      >
        <Save size={16} className="mr-2" />
        {saving ? "Saving..." : isEdit ? "Update User" : "Add User"}
      </Button>
    </div>
  </div>

  {/* Form Card */}
  <div className="bg-card rounded-xl border border-border p-6">
    <h3 className="text-lg font-semibold mb-5">
      User Information
    </h3>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

      {/* Name */}
      <div>
        <label className="text-sm font-medium mb-2 block">
          Name *
        </label>
        <Input
          value={form.full_name}
          onChange={(e) => set("full_name", e.target.value)}
          placeholder="Enter Name"
        />
      </div>

      {/* Email */}
      <div>
        <label className="text-sm font-medium mb-2 block">
          Email *
        </label>
        <Input
          type="email"
          value={form.email}
          onChange={(e) => set("email", e.target.value)}
          placeholder="Enter Email"
        />
      </div>
  <div>
        <label className="text-sm font-medium mb-2 block">
          Password *
        </label>
        <Input
          type="password"
          value={form.password}
          onChange={(e) => set("password", e.target.value)}
          placeholder="Enter Password"
        />
      </div>
      {/* Role */}
      <div>
        <label className="text-sm font-medium mb-2 block">
          Role
        </label>
        <select
          className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
          value={form.role}
          onChange={(e) => set("role", e.target.value)}
        >
          <option value="admin">Super Admin</option>
            <option value="user">Admin</option>
          <option value="editor">Editor</option>
        </select>
      </div>

      {/* Status */}
      {/* <div>
        <label className="text-sm font-medium mb-2 block">
          Status
        </label> */}
        {/* <select
          className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
          value={form.status}
          onChange={(e) => set("status", e.target.value)}
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select> */}
      {/* </div> */}

    </div>
  </div>
</AdminLayout>
  );
};

export default UserForm;