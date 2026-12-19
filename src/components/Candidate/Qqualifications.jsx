
"use client";

import React, { useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const QUALIFICATION_API = `${API_BASE_URL}/api/dashboards/candidate/my-qualifications/`;

// Correct Masterdata API URL
const MASTER_QUALIFICATION_API = `${API_BASE_URL}/api/qualifications/`;

const Qqualifications = () => {
  const [qualifications, setQualifications] = useState([]);
  const [masterQualifications, setMasterQualifications] = useState([]);

  const [qualificationId, setQualificationId] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [masterLoading, setMasterLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // GET AUTH TOKEN
  const getHeaders = () => {
    const token = localStorage.getItem("accessToken");

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  // FETCH MASTER QUALIFICATIONS FOR DROPDOWN
  const fetchMasterQualifications = async () => {
    try {
      setMasterLoading(true);

      const response = await fetch(MASTER_QUALIFICATION_API, {
        method: "GET",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to fetch qualification options."
        );
      }

      setMasterQualifications(result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setMasterLoading(false);
    }
  };

  // FETCH CANDIDATE QUALIFICATIONS
  const fetchQualifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(QUALIFICATION_API, {
        method: "GET",
        headers: getHeaders(),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to fetch qualifications."
        );
      }

      setQualifications(result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // INITIAL API CALLS
  useEffect(() => {
    fetchMasterQualifications();
    fetchQualifications();
  }, []);

  // RESET FORM
  const resetForm = () => {
    setQualificationId("");
    setEditingId(null);
  };

  // POST / PATCH QUALIFICATION
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!qualificationId) {
      setError("Please select a qualification.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const payload = {
        qualification: Number(qualificationId),
      };

      const url = editingId
        ? `${QUALIFICATION_API}${editingId}/update/`
        : `${QUALIFICATION_API}add/`;

      const response = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: getHeaders(),
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        const validationErrors = result.data;

        if (
          validationErrors &&
          typeof validationErrors === "object"
        ) {
          const firstError = Object.values(validationErrors)
            .flat()
            .find((message) => typeof message === "string");

          throw new Error(
            firstError || result.message || "Operation failed."
          );
        }

        throw new Error(result.message || "Operation failed.");
      }

      setSuccess(result.message);
      resetForm();

      await fetchQualifications();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // GET DETAIL + EDIT QUALIFICATION
  const handleEdit = async (cqId) => {
    try {
      setError("");
      setSuccess("");

      const response = await fetch(
        `${QUALIFICATION_API}${cqId}/`,
        {
          method: "GET",
          headers: getHeaders(),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to fetch qualification details."
        );
      }

      setQualificationId(String(result.data.qualification));
      setEditingId(cqId);
    } catch (err) {
      setError(err.message);
    }
  };

  // DELETE QUALIFICATION
  const handleDelete = async (cqId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this qualification?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(
        `${QUALIFICATION_API}${cqId}/delete/`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to delete qualification."
        );
      }

      setSuccess(result.message);

      if (editingId === cqId) {
        resetForm();
      }

      await fetchQualifications();
    } catch (err) {
      setError(err.message);
    }
  };

  // CANCEL EDIT
  const handleCancelEdit = () => {
    resetForm();
    setError("");
    setSuccess("");
  };

  return (
    <div className="p-6 space-y-6">

      {/* HEADER */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800">
          My Qualifications
        </h2>

        <p className="text-sm text-gray-500 mt-1">
          Manage your educational qualifications.
        </p>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="p-3 rounded-lg bg-red-50 text-red-600 border border-red-200">
          {error}
        </div>
      )}

      {/* SUCCESS MESSAGE */}
      {success && (
        <div className="p-3 rounded-lg bg-green-50 text-green-700 border border-green-200">
          {success}
        </div>
      )}

      {/* QUALIFICATION FORM */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">

        <h3 className="text-lg font-semibold text-gray-800 mb-5">
          {editingId ? "Update Qualification" : "Add New Qualification"}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* QUALIFICATION DROPDOWN */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Qualification
            </label>

            <select
              value={qualificationId}
              onChange={(e) => setQualificationId(e.target.value)}
              required
              disabled={masterLoading || masterQualifications.length === 0}
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="">
                {masterLoading
                  ? "Loading qualifications..."
                  : "Select your qualification"}
              </option>

              {masterQualifications.map((item) => (
                <option
                  key={item.qualification_id}
                  value={item.qualification_id}
                >
                  {item.qualification_name}
                </option>
              ))}
            </select>

            {!masterLoading && masterQualifications.length === 0 && (
              <p className="text-sm text-red-500 mt-2">
                No qualification options available.
              </p>
            )}
          </div>

          {/* BUTTONS */}
          <div className="flex gap-3 pt-2">

            <button
              type="submit"
              disabled={submitting || masterLoading || masterQualifications.length === 0}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium disabled:opacity-50"
            >
              {submitting
                ? "Saving..."
                : editingId
                ? "Update Qualification"
                : "Add Qualification"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-2.5 rounded-lg font-medium"
              >
                Cancel
              </button>
            )}

          </div>
        </form>
      </div>

      {/* CANDIDATE QUALIFICATIONS LIST */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">

        <h3 className="text-lg font-semibold text-gray-800 mb-5">
          Educational Qualifications
        </h3>

        {loading ? (
          <p className="text-gray-500 text-center py-6">
            Loading qualifications...
          </p>
        ) : qualifications.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">
              No qualifications added yet.
            </p>

            <p className="text-sm text-gray-400 mt-1">
              Add your first qualification above.
            </p>
          </div>
        ) : (
          <div className="space-y-4">

            {qualifications.map((qualification) => (
              <div
                key={qualification.cq_id}
                className="border border-gray-200 rounded-lg p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
              >

                <div>
                  <h4 className="font-semibold text-gray-800 text-lg">
                    {qualification.qualification_name}
                  </h4>

                  <p className="text-sm text-gray-500 mt-2">
                    Qualification ID: {qualification.qualification}
                  </p>
                </div>

                <div className="flex gap-2">

                  <button
                    type="button"
                    onClick={() => handleEdit(qualification.cq_id)}
                    className="px-4 py-2 text-sm rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(qualification.cq_id)}
                    className="px-4 py-2 text-sm rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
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

export default Qqualifications;
