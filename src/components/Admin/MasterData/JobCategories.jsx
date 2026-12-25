
"use client";

import React, { useState, useEffect, useCallback } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

const JobCategories = () => {
  const [categories, setCategories] = useState([]);
  const [categoryName, setCategoryName] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // AUTH HEADERS
  const getHeaders = () => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("accessToken")
        : null;

    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  // FETCH CATEGORIES
  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API}/api/job-categories/`, {
        headers: getHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load categories");
      }

      setCategories(result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // RESET FORM
  const resetForm = () => {
    setCategoryName("");
    setEditingId(null);
  };

  // CREATE / UPDATE CATEGORY
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!categoryName.trim()) {
      setError("Please enter category name.");
      return;
    }

    try {
      setSaving(true);

      const isEditing = editingId !== null;

      const url = isEditing
        ? `${API}/api/job-categories/${editingId}/update/`
        : `${API}/api/job-categories/create/`;

      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          category_name: categoryName.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.errors
            ? JSON.stringify(result.errors)
            : result.message || "Something went wrong"
        );
      }

      setSuccess(
        isEditing
          ? "Category updated successfully."
          : "Category created successfully."
      );

      resetForm();
      await fetchCategories();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // EDIT CATEGORY
  const handleEdit = (category) => {
    setEditingId(category.category_id);
    setCategoryName(category.category_name);

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // DELETE CATEGORY
  const handleDelete = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this category?"
      )
    ) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API}/api/job-categories/${id}/delete/`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete category");
      }

      setSuccess("Category deleted successfully.");

      if (editingId === id) {
        resetForm();
      }

      await fetchCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div>
        <h2 className="text-2xl font-semibold text-[#281E1C]">
          Job Categories
        </h2>

        <p className="mt-1 text-sm text-[#7D7B78]">
          Manage the main categories used for job classification.
        </p>
      </div>

      {/* FORM */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

        <h3 className="mb-5 text-lg font-semibold text-[#281E1C]">
          {editingId ? "Update Category" : "Add New Category"}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="mb-2 block text-sm font-medium text-[#514744]">
              Category Name
            </label>

            <input
              type="text"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              placeholder="e.g. Software Development"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-[#281E1C]"
              required
            />
          </div>

          <div className="flex flex-wrap gap-3">

            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#281E1C] px-7 py-3 text-sm font-medium text-white transition hover:bg-[#493834] disabled:opacity-50"
            >
              {saving
                ? "Please wait..."
                : editingId
                ? "Update Category"
                : "Add Category"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-full border border-gray-200 px-7 py-3 text-sm font-medium text-[#514744] hover:bg-gray-50"
              >
                Cancel
              </button>
            )}

          </div>
        </form>
      </div>

      {/* MESSAGES */}
      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* CATEGORY LIST */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        <div className="flex items-center justify-between border-b border-gray-100 p-6">

          <div>
            <h3 className="text-lg font-semibold text-[#281E1C]">
              All Categories
            </h3>

            <p className="mt-1 text-sm text-[#7D7B78]">
              Total: {categories.length} categories
            </p>
          </div>

          <button
            onClick={fetchCategories}
            disabled={loading}
            className="rounded-full border border-gray-200 px-5 py-2 text-sm font-medium text-[#514744] hover:bg-gray-50"
          >
            {loading ? "Loading..." : "Refresh"}
          </button>

        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Loading categories...
          </div>
        ) : categories.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">
            No categories found. Add your first category.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">

            {categories.map((category) => (
              <div
                key={category.category_id}
                className="flex flex-wrap items-center justify-between gap-4 p-5 transition hover:bg-gray-50/70"
              >

                <div>
                  <h4 className="font-semibold text-[#281E1C]">
                    {category.category_name}
                  </h4>

                  <p className="mt-1 text-xs text-gray-400">
                    Category ID: {category.category_id}
                  </p>
                </div>

                <div className="flex gap-2">

                  <button
                    onClick={() => handleEdit(category)}
                    className="rounded-full border border-gray-200 px-5 py-2 text-sm font-medium text-[#514744] hover:bg-gray-100"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(category.category_id)}
                    className="rounded-full bg-red-50 px-5 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
                  >
                    Delete
                  </button>

                </div>
              </div>
            ))}

          </div>
        )}

      </div>

    </div>
  );
};

export default JobCategories;
