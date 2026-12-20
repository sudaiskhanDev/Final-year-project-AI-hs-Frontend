
"use client";

import React, { useEffect, useState } from "react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const MasterDataList = ({ config }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState("");

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    "Content-Type": "application/json",
  });

  const fetchItems = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_BASE_URL}/api/${config.endpoint}/`,
        {
          headers: getHeaders(),
          credentials: "include",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch records.");
      }

      setItems(result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [config.endpoint]);

  const resetForm = () => {
    setName("");
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");
      setMessage("");

      const url = editingId
        ? `${API_BASE_URL}/api/${config.endpoint}/${editingId}/`
        : `${API_BASE_URL}/api/${config.endpoint}/`;

      const response = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: getHeaders(),
        credentials: "include",
        body: JSON.stringify({
          [config.field]: name.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to save record.");
      }

      setMessage(
        editingId
          ? `${config.label} updated successfully.`
          : `${config.label} created successfully.`
      );

      resetForm();
      await fetchItems();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item[config.idField]);
    setName(item[config.nameField]);
    setError("");
    setMessage("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm(`Are you sure you want to delete this ${config.label.toLowerCase()}?`)) {
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_BASE_URL}/api/${config.endpoint}/${id}/`,
        {
          method: "DELETE",
          headers: getHeaders(),
          credentials: "include",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete record.");
      }

      setMessage(`${config.label} deleted successfully.`);

      if (editingId === id) {
        resetForm();
      }

      await fetchItems();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">

      <div>
        <h2 className="text-xl font-semibold text-[#1A1817]">
          {config.title}
        </h2>

        <p className="text-sm text-[#7D7B78] mt-1">
          Manage {config.title.toLowerCase()} in your database.
        </p>
      </div>

      {/* Form */}
      <div className="bg-white/70 backdrop-blur-xl border border-white rounded-3xl p-6 shadow-sm">

        <h3 className="text-base font-semibold text-[#1A1817] mb-5">
          {editingId ? `Update ${config.label}` : `Add ${config.label}`}
        </h3>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">

          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={`Enter ${config.label.toLowerCase()} name`}
            required
            className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-[#1A1817] outline-none focus:border-[#281E1C]"
          />

          <button
            type="submit"
            className="rounded-full bg-[#281E1C] px-6 py-3 text-sm font-medium text-white hover:bg-[#40312D] transition"
          >
            {editingId ? "Update" : "Add"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-full border border-gray-300 px-6 py-3 text-sm text-[#281E1C] hover:bg-gray-100 transition"
            >
              Cancel
            </button>
          )}

        </form>
      </div>

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      {message && (
        <p className="text-sm text-green-700">{message}</p>
      )}

      {/* Table */}
      <div className="bg-white/70 backdrop-blur-xl border border-white rounded-3xl p-6 shadow-sm">

        {loading ? (
          <p className="text-sm text-[#7D7B78]">Loading...</p>
        ) : (
          <>
            <p className="text-sm text-[#7D7B78] mb-4">
              Total Records: {items.length}
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">

                <thead>
                  <tr className="border-b border-gray-200 text-[#7D7B78]">
                    <th className="py-3 px-4">ID</th>
                    <th className="py-3 px-4">{config.label} Name</th>
                    <th className="py-3 px-4">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {items.map((item) => (
                    <tr
                      key={item[config.idField]}
                      className="border-b border-gray-100 text-[#1A1817]"
                    >
                      <td className="py-4 px-4">
                        {item[config.idField]}
                      </td>

                      <td className="py-4 px-4">
                        {item[config.nameField]}
                      </td>

                      <td className="py-4 px-4">
                        <div className="flex gap-2">

                          <button
                            onClick={() => handleEdit(item)}
                            className="rounded-full bg-[#EAEAE8] px-4 py-2 text-xs font-medium text-[#281E1C] hover:bg-[#DADAD7] transition"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(item[config.idField])}
                            className="rounded-full bg-red-50 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-100 transition"
                          >
                            Delete
                          </button>

                        </div>
                      </td>
                    </tr>
                  ))}

                  {items.length === 0 && (
                    <tr>
                      <td
                        colSpan="3"
                        className="py-8 text-center text-[#7D7B78]"
                      >
                        No records found.
                      </td>
                    </tr>
                  )}
                </tbody>

              </table>
            </div>
          </>
        )}
      </div>

    </div>
  );
};

export default MasterDataList;
