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
  status: string;
}

const UserForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

//   const { data: users, insert, update } = useAdminTable<User>(
//     "users",
//     "created_at",
//     false
//   );

  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "user",
    status: "active",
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
          name: data.name || "",
          email: data.email || "",
          role: data.role || "user",
          status: data.status || "active",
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
  if (!form.name.trim()) return;
  if (!form.email.trim()) return;

  setSaving(true);

  try {
    const response = await fetch(
      `${endpoints.users}`,
      {
        method: isEdit ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(
          isEdit
            ? {
                id,
                ...form,
              }
            : form
        ),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Something went wrong");
    }

    navigate("/admin/users");
  } catch (err: any) {
    console.error(err);
    alert(err.message);
  } finally {
    setSaving(false);
  }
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
          value={form.name}
          onChange={(e) => set("name", e.target.value)}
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
      <div>
        <label className="text-sm font-medium mb-2 block">
          Status
        </label>
        <select
          className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
          value={form.status}
          onChange={(e) => set("status", e.target.value)}
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

    </div>
  </div>
</AdminLayout>
  );
};

export default UserForm;