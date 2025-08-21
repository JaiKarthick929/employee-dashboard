"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Head from "next/head";
import Swal from "sweetalert2";

const API_ROOT = process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000";
const API_BASE = `${API_ROOT}/api/e/employees`;

const LIST_URL = `${API_BASE}/`;
const GET_EMPLOYEE_URL = (id) => `${API_BASE}/${id}/`;        // <-- GET here
const ADD_EMPLOYEE_URL = `${API_BASE}/add/`;                  // <-- POST here
const UPDATE_EMPLOYEE_URL = (id) => `${API_BASE}/${id}/edit/`; // <-- PATCH/PUT here

const TOGGLE_STATUS_URL = (id) => `${API_BASE}/${id}/toggle-status/`;
const DELETE_URL = (id) => `${API_BASE}/${id}/delete/`;

function getCookie(name) {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
  return match ? decodeURIComponent(match[2]) : null;
}

export default function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState("10");
  const [experience, setExperience] = useState("Previous Experience");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    import("bootstrap/dist/js/bootstrap.bundle.min.js").catch(() => {});
  }, []);

  async function loadEmployees() {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (statusFilter) params.set("status", statusFilter);
    if (["Fresher", "Experience", "Through Consultant", "Contract"].includes(experience)) {
      params.set("experience", experience);
    }
    const url = params.toString() ? `${LIST_URL}?${params.toString()}` : LIST_URL;

    try {
      setLoading(true);
      const res = await fetch(url, { credentials: "include", headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(`Failed to load employees (${res.status})`);
      const data = await res.json().catch(() => []);
      setEmployees(Array.isArray(data) ? data : data?.results || []);
    } catch (err) {
      console.error(err);
      showToast("Failed to load employees", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEmployees();
  }, [statusFilter, experience, pageSize]);

  function formatDate(isoDate) {
    if (!isoDate) return "";
    const d = new Date(isoDate);
    return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth()+1).padStart(2,"0")}/${d.getFullYear()}`;
  }

  function showToast(message, type = "success") {
    const icon = type === "danger" ? "error" : type;
    Swal.fire({ toast: true, position: "top-end", icon, title: message, showConfirmButton: false, timer: 2200, timerProgressBar: true });
  }

  async function onAccessChange(id, type, checked) {
    const csrf = getCookie("csrftoken");
    try {
      const res = await fetch(UPDATE_EMPLOYEE_URL(id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(csrf ? { "X-CSRFToken": csrf } : {}),
          Accept: "application/json",
        },
        credentials: "include",
        body: JSON.stringify(type === "admin" ? { has_admin_access: checked } : { has_branch_admin: checked }),
      });
      if (!res.ok) throw new Error(`Failed to update access (${res.status})`);
      setEmployees(prev => prev.map(e => e.id === id ? { ...e, ...(type === "admin" ? { has_admin_access: checked } : { has_branch_admin: checked }) } : e));
      showToast("Access updated", "success");
    } catch (err) {
      console.error(err);
      showToast("Failed to update access", "error");
    }
  }

async function toggleStatus(emp) {
  const csrf = getCookie("csrftoken");
  const newStatus = !emp.is_active;

  try {
    const res = await fetch(TOGGLE_STATUS_URL(emp.id), {
      method: "PATCH", // PATCH is required by your DRF view
      headers: {
        "Content-Type": "application/json",
        ...(csrf ? { "X-CSRFToken": csrf } : {}),
        Accept: "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ is_active: newStatus }), // matches your backend
    });

    if (!res.ok) throw new Error(`Failed to toggle status (${res.status})`);

    const data = await res.json();

    setEmployees(prev =>
      prev.map(e => (e.id === emp.id ? { ...e, is_active: data.is_active } : e))
    );

    showToast(
      data.is_active ? "Status changed to Active" : "Status changed to Inactive",
      "success"
    );
  } catch (err) {
    console.error(err);
    showToast("Failed to change status", "error");
  }
}


    async function fetchEmployee(id) {
    const url = `${API_ROOT}/employee/employees/${id}/edit/`; // matches your urls.py
    try {
      const res = await fetch(url, { credentials: "include", headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(`Failed to fetch employee (${res.status})`);
      const data = await res.json();
      setFormData(prev => ({ ...prev, ...data }));
      setPhotoPreview(data.employee_photo || null);
      setSignaturePreview(data.employee_signature || null);
    } catch (err) {
      console.error(err);
      Swal.fire("Error", err.message || "Failed to fetch employee", "error");
    }
  }


  async function openDeleteModal(emp) {
    const result = await Swal.fire({
      title: `Delete ${emp.employee_name}?`,
      text: "Are you Sure.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete",
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6c757d",
    });
    if (!result.isConfirmed) return;

    const csrf = getCookie("csrftoken");
    try {
      const res = await fetch(DELETE_URL(emp.id), { method: "DELETE", headers: {...(csrf ? {"X-CSRFToken": csrf}: {}), Accept: "application/json"}, credentials: "include" });
      if (!res.ok) throw new Error(`Failed to delete (${res.status})`);
      setEmployees(prev => prev.filter(e => e.id !== emp.id));
      showToast("Employee deleted", "success");
    } catch (err) {
      console.error(err);
      Swal.fire("Error", err.message || "Failed to delete employee", "error");
    }
  }

  const onSearchKey = e => { if(e.key === "Enter") loadEmployees(); };

  const head = useMemo(() => (
    <Head>
      <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet" />
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css" />
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/sweetalert2@11/dist/sweetalert2.min.css" />
      <title>Employee List</title>
    </Head>
  ), []);


  return (
    <>
      {head}

      <style jsx global>{`
        body { background-color: #f7f9fc; font-family: Arial, sans-serif; }
nav[aria-label="Sidebar navigation"] {
          position: fixed;
          top: 0;
          left: 0;
          width: 250px;
          height: 100vh;
          background-color: #ffffff;
          border-right: 1px solid #ddd;
          padding: 10px 0;
          overflow-y: auto;
        }
        nav[aria-label="Sidebar navigation"] button {
          display: block;
          width: 100%;
          background: transparent;
          border: none;
          padding: 12px 20px;
          text-align: left;
          font-size: 15px;
          color: #444;
          border-left: 3px solid transparent;
          transition: background-color 0.2s ease;
        }
        nav[aria-label="Sidebar navigation"] button:hover {
          outline: none;
          color: #f37a1f;
        }
        nav[aria-label="Sidebar navigation"] button.active {
          color: #f97515;
          font-weight: 600;
          border-left: 3px solid #f97515;
        }

        @media (max-width: 768px) {
          .container {
            margin-left: 0;
            padding: 20px;
          }
          nav[aria-label="Sidebar navigation"] {
            position: relative;
            width: 100%;
            height: auto;
            border-right: none;
            border-bottom: 1px solid #ddd;
          }
        }
        .container { margin-left: 250px; padding: 24px; max-width: 1100px; }
        .card { border-radius: 6px; border: 1px solid #e9eef6; box-shadow: 0 0 8px rgba(0,0,0,0.03); }
        .card-header { background: #fff; border-bottom: 1px solid #f1f3f6; padding: 12px 20px; }
        .form-section { padding: 18px; }
        .filters-row { display:flex; justify-content:space-between; gap:12px; align-items:center; flex-wrap:wrap; }
        .form-select.form-select-sm { height: 36px; }
        .status-badge { font-size: 12px; padding: 6px 10px; border-radius: 12px; color: white; font-weight: 600; background-color: #28a745; }
        .status-badge.inactive { background-color: #ff2c6b; }
        .action-icons a { display:inline-flex; align-items:center; justify-content:center; width:34px; height:34px; border-radius:6px; margin-right:6px; text-decoration:none; }
        .action-icons a.edit { color: #28a745; }
        .action-icons a.view-user { color: #ff2c6b; }
        .action-icons a.delete { background: transparent; color: #dc3545; }
        .employee-small { color: #9aa7b2; font-size: 13px; line-height: 1.2; }
        @media (max-width: 768px) { .container { margin-left: 0; padding: 12px; } }
        .pagination {
          margin-top: 15px;
          margin-left: 15px;
        }
        .pagination-buttons {
          display: flex;
          justify-content: end;
          margin-right: 15px;

        }
        .pagination-buttons button {
          padding: 5px 10px;
          border-collapse: collapse;
          border: 1px solid #ddd;
          background-color: white;
          color: #f97316;
          cursor: pointer;
        }
        .pagination-buttons button.active {
          background-color: #f97316;
          color: white;
          border-color: #f97316;
        }
        /* Table Container */
.table-responsive {
  margin-top: 20px;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
  font-size: 0.85rem; /* Reduced font size */
}

.table th {
  background-color: #f5f5f5;
  font-weight: 600;
  text-align: center;
  vertical-align: middle;
  padding: 10px;
  font-size: 0.85rem;
  color: #333;
}

.table td {
  background-color: #fff;
  padding: 8px;
  vertical-align: middle;
  text-align: start;
  font-size: 0.825rem;
  color: #000000ff;
  border-top: none;
}

/* Row Hover Effect */
.table tbody tr:hover {
  background-color: #f1f7ff;
  transition: background-color 0.2s ease-in-out;
}

/* Employee Small Info */
.employee-small {
  font-size: 0.75rem;
  color: #888;
  line-height: 1.2;
}

/* Status Badge */
.status-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  color: #fff;
  background-color: #ff8800ff; /* Green for active */
  cursor: pointer;
  transition: all 0.2s;
}

.status-badge.inactive {
  background-color: #e71158ff; /* Red for inactive */
}

/* Action Icons */
.action-icons a {
  color: #555;
  margin-right: 8px;
  font-size: 0.9rem;
  transition: color 0.2s;
}

/* Checkboxes */
.form-check-label {
  font-size: 0.75rem;
  cursor: pointer;
}

.form-check-input {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

      `}</style>

      {/* top navigation (small) */}
      <nav aria-label="Sidebar navigation">
        {[
          "Dashboard","Visitor Management","Front Office","CRM","Service","Task",
          "Human Resources","Asset Management","Sales","Purchase","Production",
          "Quality Control","Accounts","Logistics","Master","Reports","Settings",
        ].map((label) => (
          <button type="button" key={label}>{label}</button>
        ))}
      </nav>

      <div className="container mt-4">
        <div className="card">
          <div className="card-header d-flex justify-content-between align-items-center">
            <h4 className="m-0" style={{ fontSize: 16, fontWeight: 700 }}>LIST OF EMPLOYEES</h4>
            <Link href="/employee" className="btn btn-sm btn-primary">Back to Employee Page</Link>
          </div>

          <div className="form-section">
            {/* Filters */}
            <div className="filters-row mb-3">
              <div className="d-flex gap-2 align-items-center">
                <select className="form-select form-select-sm" value={pageSize} onChange={(e) => setPageSize(e.target.value)} style={{ width: 80 }}>
                  <option>10</option>
                  <option>25</option>
                  <option>50</option>
                </select>

                <select className="form-select form-select-sm" style={{ width: 200 }} value={experience} onChange={(e) => setExperience(e.target.value)}>
                  <option>Previous Experience</option>
                  <option>Fresher</option>
                  <option>Experience</option>
                  <option>Through Consultant</option>
                  <option>Contract</option>
                </select>
              </div>

              <div className="d-flex gap-3 align-items-center">
                <div className="d-flex gap-3 align-items-center">
                  <div className="form-check">
                    <input className="form-check-input" type="radio" name="status" id="active" value="active" checked={statusFilter === "active"} onChange={() => setStatusFilter("active")} />
                    <label className="form-check-label" htmlFor="active">Active</label>
                  </div>
                  <div className="form-check">
                    <input className="form-check-input" type="radio" name="status" id="inactive" value="inactive" checked={statusFilter === "inactive"} onChange={() => setStatusFilter("inactive")} />
                    <label className="form-check-label" htmlFor="inactive">InActive</label>
                  </div>
                </div>

                <div style={{ width: 220 }}>
                  <input name="search" className="form-control form-control-sm" type="search" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={onSearchKey} />
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="table-responsive">
              <table className="table table-bordered align-middle">
                <thead>
                  <tr>
                    <th>S.NO</th>
                    <th>EMPLOYEE NAME</th>
                    <th>PREVIOUS EXPERIENCE</th>
                    <th>USER</th>
                    <th>DATE OF JOIN</th>
                    <th>ACCESS</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={8} className="text-center">Loading...</td></tr>
                  ) : employees.length ? (
                    employees.slice(0, Number(pageSize)).map((employee, idx) => (
                      <tr key={employee.id}>
                        <td>{idx + 1}</td>
                        <td>
                          <strong>{employee.employee_name}</strong><br />
                          <div className="employee-small">
                            {employee.gender || "-"} <br />
                            {employee.mobile_number || "-"} <br />
                            <small>{employee.email || "-"}</small>
                          </div>
                        </td>
                        <td>{employee.previous_experience || "-"}</td>
                        <td>{(employee.employee_name || "").toLowerCase()}</td>
                        <td>{formatDate(employee.date_of_joining)}</td>

                        <td>
                          <div className="form-check">
                            <input className="form-check-input me-1" type="checkbox" checked={!!employee.has_admin_access} onChange={(e) => onAccessChange(employee.id, "admin", e.target.checked)} />
                            <label className="form-check-label">Admin Access</label>
                          </div>
                          <div className="form-check mt-1">
                            <input className="form-check-input me-1" type="checkbox" checked={!!employee.has_branch_admin} onChange={(e) => onAccessChange(employee.id, "branch", e.target.checked)} />
                            <label className="form-check-label">Branch Admin</label>
                          </div>
                        </td>

                        <td>
                          <a className="status-toggle d-inline-block" onClick={(e) => { e.preventDefault(); toggleStatus(employee); }}>
                            {employee.is_active ? <span className="status-badge">Active</span> : <span className="status-badge inactive">Inactive</span>}
                          </a>
                        </td>

                        <td className="action-icons">
                          <Link
                            href={`/employee?id=${employee.id}`}
                            className="edit"
                            title="Edit"
                            style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 34, height: 34, borderRadius: 6, marginRight: 6 }}
                          >
                            <i className="fas fa-edit" />
                          </Link>
                          <a href="#" className="view-user" title="View User"><i className="fas fa-user" /></a>
                          <a href="#" className="delete" title="Delete" onClick={(e) => { e.preventDefault(); openDeleteModal(employee); }}>
                            <i className="fas fa-trash" />
                          </a>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan={8} className="text-center">No employees found.</td></tr>
                  )}
                </tbody>
              </table>

              {/* Pagination UI (placeholder) */}
              <div className="d-flex justify-content-between align-items-center">
                <span className="fw-bold">1 to {employees.length} of {employees.length}</span>
                <div className="pagination-buttons">
                  <button>Previous</button>
                  <button className="active">1</button>
                  <button>2</button>
                  <button>3</button>
                  <button>Next</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Removed Bootstrap Toast container and Delete Modal; SweetAlert2 handles both */}
    </>
  );
}
