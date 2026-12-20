
"use client";

import React, { useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const initialForm = {
  full_name: "",
  email: "",
  phone_no: "",
  role: "candidate",
  password: "",
  confirm_password: "",
};

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState(initialForm);

  const getToken = () => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("accessToken");
  };

  const getHeaders = () => ({
    Authorization: `Bearer ${getToken()}`,
    "Content-Type": "application/json",
  });

  const getErrorMessage = (data) => {
    if (typeof data === "string") return data;

    if (data?.message) return data.message;

    if (data?.errors) {
      return Object.values(data.errors).flat().join(", ");
    }

    return Object.values(data || {})
      .flat()
      .join(", ") || "Something went wrong.";
  };

  // READ USERS
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_BASE_URL}/api/users/`, {
        method: "GET",
        headers: getHeaders(),
        credentials: "include",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(getErrorMessage(result));
      }

      setUsers(
        Array.isArray(result.data)
          ? result.data
          : Array.isArray(result)
          ? result
          : []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // FORM INPUT
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // OPEN CREATE FORM
  const handleCreate = () => {
    setEditingUser(null);
    setFormData(initialForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // OPEN EDIT FORM
  const handleEdit = (user) => {
    setEditingUser(user);

    setFormData({
      full_name: user.full_name || "",
      email: user.email || "",
      phone_no: user.phone_no || "",
      role: user.role || "candidate",
      password: "",
      confirm_password: "",
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // CREATE / UPDATE USER
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      let url;
      let method;
      let payload;

      if (editingUser) {
        url = `${API_BASE_URL}/api/users/${editingUser.user_id}/update/`;
        method = "PATCH";

        payload = {
          full_name: formData.full_name,
          email: formData.email,
          phone_no: formData.phone_no || null,
          role: formData.role,
        };

        if (formData.password.trim()) {
          payload.password = formData.password;
        }
      } else {
        url = `${API_BASE_URL}/api/auth/register/`;
        method = "POST";

        payload = {
          full_name: formData.full_name,
          email: formData.email,
          phone_no: formData.phone_no || null,
          role: formData.role,
          password: formData.password,
          confirm_password: formData.confirm_password,
        };
      }

      const response = await fetch(url, {
        method,
        headers: getHeaders(),
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(getErrorMessage(result));
      }

      setSuccess(
        editingUser
          ? "User updated successfully."
          : "User created successfully."
      );

      setShowForm(false);
      setFormData(initialForm);
      setEditingUser(null);

      await fetchUsers();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // DELETE USER
  const handleDelete = async (userId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this user?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_BASE_URL}/api/users/${userId}/delete/`,
        {
          method: "DELETE",
          headers: getHeaders(),
          credentials: "include",
        }
      );

      if (!response.ok) {
        const result = await response.json();
        throw new Error(getErrorMessage(result));
      }

      setSuccess("User deleted successfully.");
      await fetchUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen text-[#1A1817]">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-sm text-[#7D7B78] mb-2">
            Admin Workspace / Users
          </p>

          <h1 className="text-3xl font-semibold tracking-tight">
            Manage Users
          </h1>

          <p className="text-sm text-[#7D7B78] mt-2">
            Manage all registered users on JobNest.
          </p>
        </div>

        <button
          onClick={handleCreate}
          className="rounded-full bg-[#281E1C] text-white px-6 py-3 text-sm font-medium hover:bg-[#40312D] transition"
        >
          + Add New User
        </button>
      </div>

      {/* MESSAGES */}
      {error && (
        <div className="mb-5 rounded-2xl bg-red-50 border border-red-100 text-red-700 p-4 text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 rounded-2xl bg-white/70 border border-white text-[#281E1C] p-4 text-sm">
          {success}
        </div>
      )}

      {/* USERS TABLE */}
      <div className="bg-white/65 backdrop-blur-xl border border-white/80 rounded-[28px] shadow-[0_20px_40px_rgba(0,0,0,0.05)] overflow-hidden">

        <div className="p-6 border-b border-[#1A1817]/5 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-semibold">All Users</h2>
            <p className="text-sm text-[#7D7B78] mt-1">
              Total registered users: {users.length}
            </p>
          </div>

          <button
            onClick={fetchUsers}
            className="text-sm text-[#281E1C] font-medium hover:underline"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="p-12 text-center text-[#7D7B78]">
            Loading users...
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center text-[#7D7B78]">
            No users found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-white/50">
                <tr className="text-xs uppercase tracking-wider text-[#7D7B78]">
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Full Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Phone</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.user_id}
                    className="border-t border-[#1A1817]/5 hover:bg-white/50 transition"
                  >
                    <td className="px-6 py-4 text-sm text-[#7D7B78]">
                      {user.user_id}
                    </td>

                    <td className="px-6 py-4 text-sm font-semibold">
                      {user.full_name}
                    </td>

                    <td className="px-6 py-4 text-sm text-[#7D7B78]">
                      {user.email}
                    </td>

                    <td className="px-6 py-4 text-sm text-[#7D7B78]">
                      {user.phone_no || "-"}
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-block rounded-full bg-[#EAEAE8] px-3 py-1 text-xs font-medium capitalize text-[#281E1C]">
                        {user.role}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-3">
                        <button
                          onClick={() => handleEdit(user)}
                          className="rounded-full bg-[#EAEAE8] px-4 py-2 text-xs font-medium text-[#281E1C] hover:bg-[#DCDCD8] transition"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(user.user_id)}
                          className="rounded-full bg-[#F4EDEC] px-4 py-2 text-xs font-medium text-[#7A3028] hover:bg-[#EBDAD7] transition"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT FORM */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-[#1A1817]/30 backdrop-blur-sm flex items-center justify-center p-4">

          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#F7F7F5] rounded-[28px] border border-white shadow-[0_20px_40px_rgba(0,0,0,0.08)] p-7">

            <div className="flex justify-between items-center mb-7">
              <div>
                <h2 className="text-2xl font-semibold">
                  {editingUser ? "Edit User" : "Create User"}
                </h2>

                <p className="text-sm text-[#7D7B78] mt-1">
                  Enter user information below.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="w-9 h-9 rounded-full bg-white text-[#281E1C] hover:bg-[#EAEAE8]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              <div>
                <label className="block text-sm font-medium mb-2">
                  Full Name
                </label>

                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  required
                  className="w-full rounded-2xl border border-[#E2E1DE] bg-white/80 px-4 py-3 text-sm outline-none focus:border-[#281E1C]"
                  placeholder="Enter full name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Email
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full rounded-2xl border border-[#E2E1DE] bg-white/80 px-4 py-3 text-sm outline-none focus:border-[#281E1C]"
                  placeholder="Enter email address"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Phone Number
                </label>

                <input
                  type="text"
                  name="phone_no"
                  value={formData.phone_no}
                  onChange={handleChange}
                  className="w-full rounded-2xl border border-[#E2E1DE] bg-white/80 px-4 py-3 text-sm outline-none focus:border-[#281E1C]"
                  placeholder="Enter phone number"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Role
                </label>

                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  required
                  className="w-full rounded-2xl border border-[#E2E1DE] bg-white/80 px-4 py-3 text-sm outline-none focus:border-[#281E1C]"
                >
                  <option value="candidate">Candidate</option>
                  <option value="hr">HR</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  {editingUser
                    ? "New Password (Optional)"
                    : "Password"}
                </label>

                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required={!editingUser}
                  minLength={8}
                  className="w-full rounded-2xl border border-[#E2E1DE] bg-white/80 px-4 py-3 text-sm outline-none focus:border-[#281E1C]"
                  placeholder="Enter password"
                />
              </div>

              {!editingUser && (
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Confirm Password
                  </label>

                  <input
                    type="password"
                    name="confirm_password"
                    value={formData.confirm_password}
                    onChange={handleChange}
                    required
                    className="w-full rounded-2xl border border-[#E2E1DE] bg-white/80 px-4 py-3 text-sm outline-none focus:border-[#281E1C]"
                    placeholder="Confirm password"
                  />
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 rounded-full border border-[#D8D6D2] py-3 text-sm font-medium text-[#281E1C] hover:bg-white"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-full bg-[#281E1C] py-3 text-sm font-medium text-white hover:bg-[#40312D] disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingUser
                    ? "Update User"
                    : "Create User"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Users;
