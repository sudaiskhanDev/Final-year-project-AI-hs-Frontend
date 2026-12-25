
"use client";

import React, { useState, useEffect, useCallback } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

const JobSubcategories = () => {
  const [subcategories, setSubcategories] = useState([]);
  const [categories, setCategories] = useState([]);

  const [subcategoryName, setSubcategoryName] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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
    }
  }, []);

  // FETCH SUBCATEGORIES
  const fetchSubcategories = useCallback(async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API}/api/job-subcategories/`, {
        headers: getHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load subcategories");
      }

      setSubcategories(result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
    fetchSubcategories();
  }, [fetchCategories, fetchSubcategories]);

  // RESET FORM
  const resetForm = () => {
    setSubcategoryName("");
    setSelectedCategory("");
    setEditingId(null);
  };

  // CREATE / UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!subcategoryName.trim() || !selectedCategory) {
      setError("Please enter subcategory name and select a category.");
      return;
    }

    try {
      setSaving(true);

      const isEditing = editingId !== null;

      const url = isEditing
        ? `${API}/api/job-subcategories/${editingId}/update/`
        : `${API}/api/job-subcategories/create/`;

      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          category: Number(selectedCategory),
          subcategory_name: subcategoryName.trim(),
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
          ? "Subcategory updated successfully."
          : "Subcategory created successfully."
      );

      resetForm();
      await fetchSubcategories();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // EDIT
  const handleEdit = (item) => {
    setEditingId(item.subcategory_id);
    setSubcategoryName(item.subcategory_name);
    setSelectedCategory(String(item.category));
    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // DELETE
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this subcategory?")) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API}/api/job-subcategories/${id}/delete/`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete subcategory");
      }

      setSuccess("Subcategory deleted successfully.");

      if (editingId === id) {
        resetForm();
      }

      await fetchSubcategories();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div>
        <h2 className="text-2xl font-semibold text-[#281E1C]">
          Job Subcategories
        </h2>

        <p className="mt-1 text-sm text-[#7D7B78]">
          Manage job subcategories and their parent categories.
        </p>
      </div>

      {/* FORM */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

        <h3 className="mb-5 text-lg font-semibold text-[#281E1C]">
          {editingId ? "Update Subcategory" : "Add New Subcategory"}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="mb-2 block text-sm font-medium text-[#514744]">
              Parent Category
            </label>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-[#281E1C]"
              required
            >
              <option value="">Select Category</option>

              {categories.map((category) => (
                <option
                  key={category.category_id}
                  value={category.category_id}
                >
                  {category.category_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#514744]">
              Subcategory Name
            </label>

            <input
              type="text"
              value={subcategoryName}
              onChange={(e) => setSubcategoryName(e.target.value)}
              placeholder="e.g. Backend Developer"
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
                ? "Update Subcategory"
                : "Add Subcategory"}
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

      {/* LIST */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        <div className="flex items-center justify-between border-b border-gray-100 p-6">
          <div>
            <h3 className="text-lg font-semibold text-[#281E1C]">
              All Subcategories
            </h3>

            <p className="mt-1 text-sm text-[#7D7B78]">
              Total: {subcategories.length} subcategories
            </p>
          </div>

          <button
            onClick={fetchSubcategories}
            disabled={loading}
            className="rounded-full border border-gray-200 px-5 py-2 text-sm font-medium text-[#514744] hover:bg-gray-50"
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Loading subcategories...
          </div>
        ) : subcategories.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">
            No subcategories found. Add your first subcategory.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">

            {subcategories.map((item) => (
              <div
                key={item.subcategory_id}
                className="flex flex-wrap items-center justify-between gap-4 p-5 transition hover:bg-gray-50/70"
              >
                <div>
                  <h4 className="font-semibold text-[#281E1C]">
                    {item.subcategory_name}
                  </h4>

                  <p className="mt-1 text-sm text-[#7D7B78]">
                    Category: {item.category_name}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    Subcategory ID: {item.subcategory_id}
                  </p>
                </div>

                <div className="flex gap-2">

                  <button
                    onClick={() => handleEdit(item)}
                    className="rounded-full border border-gray-200 px-5 py-2 text-sm font-medium text-[#514744] hover:bg-gray-100"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(item.subcategory_id)}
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

export default JobSubcategories;
