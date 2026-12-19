
"use client";

import React, { useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const LANGUAGES_API = `${API_BASE_URL}/api/dashboards/candidate/my-languages/`;

const Languages = () => {
  const [languages, setLanguages] = useState([]);
  const [languageOptions, setLanguageOptions] = useState([]);
  const [languageId, setLanguageId] = useState("");
  const [proficiency, setProficiency] = useState("intermediate");

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const getHeaders = () => {
    const token = localStorage.getItem("accessToken");

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  // GET: Fetch candidate languages
  const fetchLanguages = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(LANGUAGES_API, {
        method: "GET",
        headers: getHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch languages.");
      }

      setLanguages(result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // GET: Fetch master language options
  const fetchLanguageOptions = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/languages/`,
        {
          headers: getHeaders(),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch language options.");
      }

      setLanguageOptions(
        Array.isArray(result.data) ? result.data : []
      );
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchLanguages();
    fetchLanguageOptions();
  }, []);

  // Reset form
  const resetForm = () => {
    setLanguageId("");
    setProficiency("intermediate");
    setEditingId(null);
  };

  // POST / PATCH
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!languageId && !editingId) {
      setError("Please select a language.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    const isEditing = Boolean(editingId);

    const url = isEditing
      ? `${LANGUAGES_API}${editingId}/update/`
      : `${LANGUAGES_API}add/`;

    const payload = {
      proficiency_lvl: proficiency,
    };

    if (!isEditing) {
      payload.language = Number(languageId);
    }

    try {
      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: getHeaders(),
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof result.data === "object"
            ? JSON.stringify(result.data)
            : result.message || "Operation failed."
        );
      }

      setMessage(result.message);
      resetForm();
      await fetchLanguages();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Edit language
  const handleEdit = (language) => {
    setEditingId(language.cand_lang_id);
    setLanguageId(String(language.language));
    setProficiency(language.proficiency_lvl);
    setMessage("");
    setError("");
  };

  // DELETE
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to remove this language?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await fetch(`${LANGUAGES_API}${id}/delete/`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete language.");
      }

      setMessage(result.message);
      if (editingId === id) resetForm();
      await fetchLanguages();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-gray-800">
          My Languages
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Manage your languages and proficiency levels.
        </p>
      </div>

      {message && (
        <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Add / Update Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-gray-200 bg-white p-5"
      >
        <h3 className="text-lg font-medium text-gray-800">
          {editingId ? "Update Language" : "Add New Language"}
        </h3>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Language
            </label>

            <select
              value={languageId}
              onChange={(e) => setLanguageId(e.target.value)}
              disabled={Boolean(editingId)}
              required={!editingId}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500 disabled:bg-gray-100"
            >
              <option value="">Select Language</option>

              {languageOptions.map((language) => (
                <option
                  key={language.lang_id}
                  value={language.lang_id}
                >
                  {language.language_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Proficiency Level
            </label>

            <select
              value={proficiency}
              onChange={(e) => setProficiency(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500"
            >
              <option value="basic">Basic</option>
              <option value="intermediate">Intermediate</option>
              <option value="fluent">Fluent</option>
              <option value="native">Native</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : editingId
              ? "Update Language"
              : "Add Language"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Languages List */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <h3 className="mb-4 text-lg font-medium text-gray-800">
          Saved Languages
        </h3>

        {loading ? (
          <p className="text-sm text-gray-500">Loading languages...</p>
        ) : languages.length === 0 ? (
          <p className="text-sm text-gray-500">
            No languages added yet.
          </p>
        ) : (
          <div className="space-y-3">
            {languages.map((language) => (
              <div
                key={language.cand_lang_id}
                className="flex flex-col justify-between gap-3 rounded-lg border border-gray-200 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <h4 className="font-medium text-gray-800">
                    {language.language_name}
                  </h4>

                  <p className="mt-1 text-sm capitalize text-gray-500">
                    Proficiency: {language.proficiency_lvl}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(language)}
                    className="rounded-md bg-blue-50 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-100"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(language.cand_lang_id)}
                    className="rounded-md bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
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

export default Languages;
