
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const MASTER_CONFIG = {
  skills: {
    label: "Skills",
    singular: "Skill",
    endpoint: "/api/dashboards/hr/masterdata/skills/",
    idField: "skill_id",
    nameField: "skill_name",
    placeholder: "e.g. Python, React, Machine Learning",
  },
  qualifications: {
    label: "Qualifications",
    singular: "Qualification",
    endpoint: "/api/dashboards/hr/masterdata/qualifications/",
    idField: "qualification_id",
    nameField: "qualification_name",
    placeholder: "e.g. Bachelor's Degree, Master's Degree",
  },
  languages: {
    label: "Languages",
    singular: "Language",
    endpoint: "/api/dashboards/hr/masterdata/languages/",
    idField: "lang_id",
    nameField: "language_name",
    placeholder: "e.g. English, Urdu, Arabic",
  },
  categories: {
    label: "Job Categories",
    singular: "Job Category",
    endpoint: "/api/dashboards/hr/masterdata/job-categories/",
    idField: "category_id",
    nameField: "category_name",
    placeholder: "e.g. Information Technology",
  },
  subcategories: {
    label: "Job Subcategories",
    singular: "Job Subcategory",
    endpoint: "/api/dashboards/hr/masterdata/job-subcategories/",
    idField: "subcategory_id",
    nameField: "subcategory_name",
    placeholder: "e.g. Frontend Development",
  },
};

const TABS = Object.keys(MASTER_CONFIG);

const getToken = () => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("accessToken");
};

const getResponseData = (result) => {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.results)) return result.results;
  return [];
};

const getErrorMessage = (result, fallback) => {
  if (result?.message) return result.message;
  if (result?.error) return result.error;

  if (result && typeof result === "object") {
    const messages = Object.entries(result)
      .map(([field, value]) => {
        const detail = Array.isArray(value) ? value.join(", ") : value;
        if (typeof detail === "string") return `${field}: ${detail}`;
        return "";
      })
      .filter(Boolean);

    if (messages.length) return messages.join(" | ");
  }

  return fallback;
};

export default function MasterData() {
  const [activeTab, setActiveTab] = useState("skills");
  const [records, setRecords] = useState({});
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    category: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const config = MASTER_CONFIG[activeTab];
  const currentRecords = records[activeTab] || [];

  const apiRequest = useCallback(async (url, options = {}) => {
    const token = getToken();

    if (!token) {
      throw new Error("Authentication required. Please log in again.");
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    const responseText = await response.text();
    let result = {};

    if (responseText) {
      try {
        result = JSON.parse(responseText);
      } catch {
        result = { message: responseText };
      }
    }

    if (!response.ok) {
      throw new Error(
        getErrorMessage(result, "Request failed. Please try again.")
      );
    }

    return result;
  }, []);

  const fetchRecords = useCallback(async (tab) => {
    const tabConfig = MASTER_CONFIG[tab];

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Authentication required. Please log in again.");
      }

      const response = await fetch(`${API_BASE_URL}${tabConfig.endpoint}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          getErrorMessage(result, `Failed to load ${tabConfig.label}.`)
        );
      }

      const data = getResponseData(result);

      setRecords((prev) => ({
        ...prev,
        [tab]: data,
      }));

      return data;
    } catch (err) {
      throw err;
    }
  }, []);

  const loadActiveData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      if (activeTab === "subcategories") {
        const [subcategoryData, categoryData] = await Promise.all([
          fetchRecords("subcategories"),
          fetchRecords("categories"),
        ]);

        setRecords((prev) => ({
          ...prev,
          subcategories: subcategoryData,
          categories: categoryData,
        }));

        setCategories(categoryData);
      } else {
        const data = await fetchRecords(activeTab);

        if (activeTab === "categories") {
          setCategories(data);
        }
      }
    } catch (err) {
      setError(err.message || "Failed to load master data.");
    } finally {
      setLoading(false);
    }
  }, [activeTab, fetchRecords]);

  useEffect(() => {
    loadActiveData();
  }, [loadActiveData]);

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return currentRecords;

    return currentRecords.filter((record) => {
      const name = record[config.nameField] || "";
      const categoryName = record.category_name || "";

      return (
        name.toLowerCase().includes(query) ||
        categoryName.toLowerCase().includes(query)
      );
    });
  }, [currentRecords, search, config]);

  const openCreateModal = () => {
    setEditingRecord(null);
    setFormData({
      name: "",
      category: categories[0]?.category_id
        ? String(categories[0].category_id)
        : "",
    });
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (record) => {
    setEditingRecord(record);
    setFormData({
      name: record[config.nameField] || "",
      category:
        activeTab === "subcategories"
          ? String(record.category || "")
          : "",
    });
    setError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingRecord(null);
    setFormData({ name: "", category: "" });
  };

  const handleSave = async (e) => {
    e.preventDefault();

    const name = formData.name.trim();

    if (!name) {
      setError(`${config.singular} name is required.`);
      return;
    }

    if (activeTab === "subcategories" && !formData.category) {
      setError("Please select a job category.");
      return;
    }

    const payload = {
      [config.nameField]: name,
    };

    if (activeTab === "subcategories") {
      payload.category = Number(formData.category);
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const isEditing = Boolean(editingRecord);
      const recordId = editingRecord?.[config.idField];

      const url = isEditing
        ? `${API_BASE_URL}${config.endpoint}${recordId}/`
        : `${API_BASE_URL}${config.endpoint}`;

      const result = await apiRequest(url, {
        method: isEditing ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });

      setModalOpen(false);
      setEditingRecord(null);

      await loadActiveData();

      setSuccess(
        result?.message ||
          `${config.singular} ${isEditing ? "updated" : "created"} successfully.`
      );
    } catch (err) {
      setError(err.message || "Unable to save record.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (record) => {
    const recordName = record[config.nameField];

    const confirmed = window.confirm(
      `Are you sure you want to delete "${recordName}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const recordId = record[config.idField];

      const result = await apiRequest(
        `${API_BASE_URL}${config.endpoint}${recordId}/`,
        { method: "DELETE" }
      );

      await loadActiveData();

      setSuccess(
        result?.message || `${config.singular} deleted successfully.`
      );
    } catch (err) {
      setError(err.message || "Unable to delete record.");
    }
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-[#E8E3DF] bg-white px-4 py-3 text-sm text-[#281E1C] outline-none focus:border-[#C83214]";

  return (
    <div className="mx-auto max-w-7xl">

      {/* Page Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-[#281E1C]">
            Master Data Management
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Manage the common data used throughout the JobNest recruitment system.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          disabled={loading}
          className="rounded-xl bg-[#281E1C] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#40302B] disabled:opacity-50"
        >
          + Add {config.singular}
        </button>
      </div>

      {/* Messages */}
      {error && !modalOpen && (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button onClick={() => setError("")} type="button">✕</button>
        </div>
      )}

      {success && (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <span>{success}</span>
          <button onClick={() => setSuccess("")} type="button">✕</button>
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6 overflow-x-auto rounded-2xl border border-[#EAE5E1] bg-white p-2 shadow-sm">
        <div className="flex min-w-max gap-2">
          {TABS.map((tab) => {
            const active = activeTab === tab;

            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setActiveTab(tab);
                  setSearch("");
                  setError("");
                  setSuccess("");
                }}
                className={`rounded-xl px-5 py-3 text-sm font-medium transition ${
                  active
                    ? "bg-[#281E1C] text-white"
                    : "text-gray-500 hover:bg-[#F7F4F1] hover:text-[#281E1C]"
                }`}
              >
                {MASTER_CONFIG[tab].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Table Card */}
      <div className="overflow-hidden rounded-2xl border border-[#EAE5E1] bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F0ECE9] p-6">
          <div>
            <h3 className="text-lg font-semibold text-[#281E1C]">
              {config.label}
            </h3>
            <p className="mt-1 text-xs text-gray-400">
              {currentRecords.length} total records
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${config.label.toLowerCase()}...`}
              className="w-full rounded-xl border border-[#E8E3DF] bg-[#FAF9F8] px-4 py-2.5 text-sm outline-none focus:border-[#C83214] sm:w-64"
            />

            <button
              type="button"
              onClick={loadActiveData}
              disabled={loading}
              className="rounded-xl border border-[#E8E3DF] px-4 py-2.5 text-sm font-medium text-[#514743] hover:bg-[#F7F4F1] disabled:opacity-50"
            >
              ↻ Refresh
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-[280px] items-center justify-center">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#E8E3DF] border-t-[#C83214]" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead className="bg-[#FAF9F8]">
                <tr>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    #
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    {config.singular} Name
                  </th>

                  {activeTab === "subcategories" && (
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Category
                    </th>
                  )}

                  <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0ECE9]">
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td
                      colSpan={activeTab === "subcategories" ? 4 : 3}
                      className="px-6 py-16 text-center"
                    >
                      <p className="text-sm font-medium text-[#514743]">
                        No records found
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        Add a new {config.singular.toLowerCase()} to get started.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((record, index) => (
                    <tr
                      key={record[config.idField]}
                      className="transition hover:bg-[#FCFBFA]"
                    >
                      <td className="px-6 py-4 text-sm text-gray-400">
                        {index + 1}
                      </td>

                      <td className="px-6 py-4">
                        <span className="text-sm font-medium text-[#281E1C]">
                          {record[config.nameField]}
                        </span>
                      </td>

                      {activeTab === "subcategories" && (
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {record.category_name || "—"}
                        </td>
                      )}

                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(record)}
                            className="rounded-lg border border-[#E8E3DF] px-3 py-2 text-xs font-medium text-[#514743] hover:bg-[#F7F4F1]"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(record)}
                            className="rounded-lg border border-red-100 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-[#F0ECE9] px-6 py-4">
          <p className="text-xs text-gray-400">
            Showing {filteredRecords.length} of {currentRecords.length} records
          </p>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#F0ECE9] px-6 py-5">
              <div>
                <h3 className="text-lg font-semibold text-[#281E1C]">
                  {editingRecord ? "Edit" : "Add"} {config.singular}
                </h3>
                <p className="mt-1 text-xs text-gray-400">
                  Enter the information below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg px-3 py-2 text-gray-400 hover:bg-[#F7F4F1] hover:text-[#281E1C]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6">
              {error && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <label className="text-sm font-medium text-[#514743]">
                {config.singular} Name
              </label>

              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    name: e.target.value,
                  }))
                }
                placeholder={config.placeholder}
                required
                autoFocus
                className={inputClass}
              />

              {activeTab === "subcategories" && (
                <div className="mt-5">
                  <label className="text-sm font-medium text-[#514743]">
                    Job Category
                  </label>

                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        category: e.target.value,
                      }))
                    }
                    required
                    className={inputClass}
                  >
                    <option value="">Select a category</option>
                    {categories.map((category) => (
                      <option
                        key={category.category_id}
                        value={category.category_id}
                      >
                        {category.category_name}
                      </option>
                    ))}
                  </select>

                  {categories.length === 0 && (
                    <p className="mt-2 text-xs text-red-500">
                      Please create a Job Category before adding a subcategory.
                    </p>
                  )}
                </div>
              )}

              <div className="mt-8 flex justify-end gap-3 border-t border-[#F0ECE9] pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-[#E8E3DF] px-5 py-3 text-sm font-medium text-[#514743] hover:bg-[#F7F4F1] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    saving ||
                    (activeTab === "subcategories" && categories.length === 0)
                  }
                  className="rounded-xl bg-[#C83214] px-6 py-3 text-sm font-medium text-white hover:bg-[#A92810] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingRecord
                    ? "Save Changes"
                    : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
