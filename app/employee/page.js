"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import "bootstrap/dist/css/bootstrap.min.css";
import Swal from "sweetalert2";

// Adjust base to match your Django server
const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000";

// Employees API endpoints
export const EMPLOYEE_LIST_URL = `${API_BASE}/api/e/employees/`;
export const ADD_EMPLOYEE_URL = `${API_BASE}/api/e/employees/`;

// Single employee fetch
export const GET_EMPLOYEE_URL = (id) => `${API_BASE}/api/e/employees/${id}/`;

// Update employee
export const UPDATE_EMPLOYEE_URL = (id) => `${API_BASE}/api/e/employees/${id}/`;


export default function EmployeePage() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  const genderOptions = ["Male", "Female", "Other"];
  const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
  const previousExperience = ["Fresher", "Experience", "Through consultant", "Contract"];
  const salaryTypes = ["Monthly", "Daily", "Hourly"];

  const [formData, setFormData] = useState({
    employee_code: "",
    employee_name: "",
    email: "",
    mobile_number: "",
    date_of_birth: "",
    gender: "",
    blood_group: "",
    date_of_joining: "",
    qualification: "",
    current_address: "",
    same_as_current_address: false,
    permanent_address: "",
    employee_photo: null,
    aadhaar_number: "",
    punching_machine_code: "",
    pan_no: "",
    epf_no: "",
    esi_no: "",
    target: "",
    employee_signature: null,
    previous_experience: "",
    experience_years: "",
    reference_through: "",
    previous_company_name: "",
    reference_name: "",
    account_number: "",
    bank_name: "",
    account_holder_name: "",
    branch_name: "",
    ifsc_code: "",
    salary_type: "",
    working_hours: "",
    casual_leave: "",
    sick_leave: "",
    overtime_amount: "",
    loss_of_pay: "",
    permission_amount: "",
    basic_pay: "",
    hra: "",
    medical_allowance: "",
    conveyance_allowance: "",
    general_allowance: "",
    professional_tax: "",
    rd: "",
    pf: "",
    esi: "",
    is_employee_salary: false,
    net_salary: "",
  });

  const [photoPreview, setPhotoPreview] = useState(null);
  const [signaturePreview, setSignaturePreview] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [missingFields, setMissingFields] = useState([]);
  const [showToast, setShowToast] = useState(false);
  const edit_mode = !!id;

  const parseNum = (v) => (v === "" || v === null ? 0 : parseFloat(v) || 0);

  const netSalary = useMemo(() => {
    const earnings =
      parseNum(formData.basic_pay) +
      parseNum(formData.hra) +
      parseNum(formData.medical_allowance) +
      parseNum(formData.conveyance_allowance) +
      parseNum(formData.general_allowance);

    const deductions =
      parseNum(formData.rd) +
      parseNum(formData.pf) +
      parseNum(formData.esi) +
      parseNum(formData.professional_tax);

    return (earnings - deductions).toFixed(2);
  }, [
    formData.basic_pay,
    formData.hra,
    formData.medical_allowance,
    formData.conveyance_allowance,
    formData.general_allowance,
    formData.rd,
    formData.pf,
    formData.esi,
    formData.professional_tax,
  ]);

  useEffect(() => {
    setFormData((p) => ({ ...p, net_salary: netSalary }));
  }, [netSalary]);

  useEffect(() => {
    if (formData.same_as_current_address) {
      setFormData((p) => ({ ...p, permanent_address: p.current_address }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.current_address, formData.same_as_current_address]);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
      if (signaturePreview) URL.revokeObjectURL(signaturePreview);
    };
  }, [photoPreview, signaturePreview]);

  const handleChange = (e) => {
    const { name, type, value, checked, files } = e.target;
    if (type === "file") {
      const file = files?.[0] || null;
      setFormData((p) => ({ ...p, [name]: file }));

      if (name === "employee_photo") {
        if (photoPreview) URL.revokeObjectURL(photoPreview);
        setPhotoPreview(file ? URL.createObjectURL(file) : null);
      } else if (name === "employee_signature") {
        if (signaturePreview) URL.revokeObjectURL(signaturePreview);
        setSignaturePreview(file ? URL.createObjectURL(file) : null);
      }
      return;
    }
    if (type === "checkbox") {
      setFormData((p) => ({ ...p, [name]: checked }));
      return;
    }
    setFormData((p) => ({ ...p, [name]: value }));
  };

  const requiredFields = [
    "employee_code", "employee_name", "date_of_birth", "gender", "blood_group",
    "date_of_joining", "qualification", "email", "mobile_number", "current_address",
    "permanent_address", "aadhaar_number", "punching_machine_code",
    "pan_no", "epf_no", "esi_no", "target", "previous_experience",
    "experience_years", "reference_through", "previous_company_name", "reference_name",
    "account_number", "bank_name", "account_holder_name", "branch_name", "ifsc_code",
    "salary_type", "working_hours", "casual_leave", "sick_leave", "overtime_amount",
    "loss_of_pay", "permission_amount", "basic_pay", "hra", "medical_allowance",
    "conveyance_allowance", "general_allowance", "professional_tax", "rd", "pf", "esi"
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setMissingFields([]);

    const missing = requiredFields.filter(
      (field) =>
        formData[field] === "" ||
        formData[field] === null ||
        typeof formData[field] === "undefined"
    );

    if (missing.length > 0) {
      setMissingFields(missing);
      Swal.fire({
        icon: "warning",
        title: "Missing Data",
        text: "Please fill all highlighted fields.",
        timer: 2500,
        showConfirmButton: false,
      });
      return;
    }

    const payload = new FormData();
    Object.entries(formData).forEach(([k, v]) => {
      if (typeof v === "boolean") payload.append(k, v ? "true" : "false");
      else payload.append(k, v ?? "");
    });
try {
  let url, method;

  if (id) {
    url = `${API_BASE}/api/e/employees/${id}/`;  // ✅ Correct DRF pattern
    method = "PATCH";
  } else {
    url = `${API_BASE}/api/e/employees/`;        // ✅ List endpoint
    method = "PATCH";
  }

  const res = await fetch(url, {
    method,
    body: payload,              // keep FormData
    credentials: "include",
    headers: {
      Accept: "application/json",
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to save (${res.status}): ${text}`);
  }

      setShowToast(true);
      setTimeout(() => setShowToast(false), 2000);

      Swal.fire({
        icon: "success",
        title: id ? "Employee Updated!" : "Employee Saved!",
        text: id ? "Employee updated successfully." : "Employee saved successfully.",
        timer: 2000,
        showConfirmButton: false,
      });

      // Reset only if adding new
      if (!id) {
        setFormData((p) => ({
          ...p,
          employee_code: "",
          employee_name: "",
          date_of_birth: "",
          gender: "",
          blood_group: "",
          date_of_joining: "",
          qualification: "",
          email: "",
          mobile_number: "",
          current_address: "",
          same_as_current_address: false,
          permanent_address: "",
          employee_photo: null,
          aadhaar_number: "",
          punching_machine_code: "",
          pan_no: "",
          epf_no: "",
          esi_no: "",
          target: "",
          employee_signature: null,
          previous_experience: "",
          experience_years: "",
          reference_through: "",
          previous_company_name: "",
          reference_name: "",
          account_number: "",
          bank_name: "",
          account_holder_name: "",
          branch_name: "",
          ifsc_code: "",
          salary_type: "",
          working_hours: "",
          casual_leave: "",
          sick_leave: "",
          overtime_amount: "",
          loss_of_pay: "",
          permission_amount: "",
          basic_pay: "",
          hra: "",
          medical_allowance: "",
          conveyance_allowance: "",
          general_allowance: "",
          professional_tax: "",
          rd: "",
          pf: "",
          esi: "",
          is_employee_salary: false,
          net_salary: "",
        }));
        setPhotoPreview(null);
        setSignaturePreview(null);
      }
    } catch (err) {
      console.error(err);
      setErrorMessage(err.message);
    }
  };

  const handleReset = () => {
    setFormData((p) => ({
      ...p,
      employee_code: "",
      employee_name: "",
      date_of_birth: "",
      gender: "",
      blood_group: "",
      date_of_joining: "",
      qualification: "",
      email: "",
      mobile_number: "",
      current_address: "",
      same_as_current_address: false,
      permanent_address: "",
      employee_photo: null,
      aadhaar_number: "",
      punching_machine_code: "",
      pan_no: "",
      epf_no: "",
      esi_no: "",
      target: "",
      employee_signature: null,
      previous_experience: "",
      experience_years: "",
      reference_through: "",
      previous_company_name: "",
      reference_name: "",
      account_number: "",
      bank_name: "",
      account_holder_name: "",
      branch_name: "",
      ifsc_code: "",
      salary_type: "",
      working_hours: "",
      casual_leave: "",
      sick_leave: "",
      overtime_amount: "",
      loss_of_pay: "",
      permission_amount: "",
      basic_pay: "",
      hra: "",
      medical_allowance: "",
      conveyance_allowance: "",
      general_allowance: "",
      professional_tax: "",
      rd: "",
      pf: "",
      esi: "",
      is_employee_salary: false,
      net_salary: "",
    }));
    setPhotoPreview(null);
    setSignaturePreview(null);
    setErrorMessage("");
  };

useEffect(() => {
  if (!id) return;

  (async function fetchEmployee() {
    try {
      const res = await fetch(GET_EMPLOYEE_URL(id), {
        credentials: "include",
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(`Failed to fetch employee (${res.status})`);

      const data = await res.json();

      // Map API -> form state
      setFormData((p) => ({
        ...p,
        employee_code: data.employee_code || "",
        employee_name: data.employee_name || "",
        email: data.email || "",
        mobile_number: data.mobile_number || "",
        date_of_birth: data.date_of_birth || "",
        gender: data.gender || "",
        blood_group: data.blood_group || "",
        date_of_joining: data.date_of_joining || "",
        qualification: data.qualification || "",
        current_address: data.current_address || "",
        same_as_current_address: !!data.same_as_current_address,
        permanent_address: data.permanent_address || "",
        employee_photo: null,          // keep null; file inputs can't be prefilled
        aadhaar_number: data.aadhaar_number || "",
        punching_machine_code: data.punching_machine_code || "",
        pan_no: data.pan_no || "",
        epf_no: data.epf_no || "",
        esi_no: data.esi_no || "",     // employee ESI number
        target: data.target || "",
        employee_signature: null,      // keep null for file input
        previous_experience: data.previous_experience || "",
        experience_years: data.experience_years || "",
        reference_through: data.reference_through || "",
        previous_company_name: data.previous_company_name || "",
        reference_name: data.reference_name || "",
        account_number: data.account_number || "",
        bank_name: data.bank_name || "",
        account_holder_name: data.account_holder_name || "",
        branch_name: data.branch_name || "",
        ifsc_code: data.ifsc_code || "",
        salary_type: data.salary_type || "",
        working_hours: data.working_hours || "",
        casual_leave: data.casual_leave || "",
        sick_leave: data.sick_leave || "",
        overtime_amount: data.overtime_amount || "",
        loss_of_pay: data.loss_of_pay || "",
        permission_amount: data.permission_amount || "",
        basic_pay: data.basic_pay || "",
        hra: data.hra || "",
        medical_allowance: data.medical_allowance || "",
        conveyance_allowance: data.conveyance_allowance || "",
        general_allowance: data.general_allowance || "",
        professional_tax: data.professional_tax || "",
        rd: data.rd || "",
        pf: data.pf || "",
        esi: data.esi || "",           // salary deduction ESI (number)
        is_employee_salary: !!data.is_employee_salary,
        net_salary: data.net_salary || "",
      }));

      // Preview URLs (string URLs from API are fine)
      setPhotoPreview(data.employee_photo || data.employee_photo_url || null);
      setSignaturePreview(data.employee_signature || data.employee_signature_url || null);
    } catch (err) {
      console.error(err);
      Swal.fire("Error", err.message || "Failed to load employee data.", "error");
    }
  })();
}, [id]);




  // ----- UI -----
  return (
    <div>
      {/* Sidebar (static buttons to mirror your template) */}
      <nav aria-label="Sidebar navigation">
        {[
          "Dashboard","Visitor Management","Front Office","CRM","Service","Task",
          "Human Resources","Asset Management","Sales","Purchase","Production",
          "Quality Control","Accounts","Logistics","Master","Reports","Settings",
        ].map((label) => (
          <button type="button" key={label}>{label}</button>
        ))}
      </nav>

      {/* Toast-like success messages (top-right) */}
      {showToast && (
        <div
          className="toast-alerts-container position-fixed top-0 end-0 p-3"
          style={{ zIndex: 1055 }}
        >
          <div className="alert alert-success alert-dismissible fade show shadow" role="alert" style={{ minWidth: 250 }}>
            Employee saved successfully.
          </div>
        </div>
      )}

      {/* Error Alert */}
      {errorMessage && (
        <div
          className="toast-alerts-container position-fixed top-0 end-0 p-3"
          style={{ zIndex: 1055 }}
        >
          <div className="alert alert-danger alert-dismissible fade show shadow" role="alert" style={{ minWidth: 250 }}>
            {errorMessage}
            <button type="button" className="btn-close" onClick={() => setErrorMessage("")}></button>
          </div>
        </div>
      )}

      <div className="employee" id="employeedetails">
        <div className="container">
          <form onSubmit={handleSubmit} onReset={handleReset} encType="multipart/form-data">
            <div className="form-section card">
              <h6 className="card-title">
                {edit_mode ? "Edit Employee" : "Add New Employee"}
              </h6>

              {/* BASIC INFORMATION */}
              <div className="form-header">BASIC INFORMATION</div>
              <div className="row g-3 mt-3">
                {/* Column 1 */}
                <div className="col">
                  <div className="mb-3 ms-3">
                    <label className="form-label">Employee Code</label>
                    <input
                      className={`form-control${missingFields.includes("employee_code") ? " input-missing" : ""}`}
                      name="employee_code"
                      value={formData.employee_code}
                      onChange={handleChange}
                      type="text"
                    />
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">Employee Name</label>
                    <input
                      className={`form-control${missingFields.includes("employee_name") ? " input-missing" : ""}`}
                      name="employee_name"
                      value={formData.employee_name}
                      onChange={handleChange}
                      type="text"
                    />
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">Date of Birth</label>
                    <input
                      className={`form-control${missingFields.includes("date_of_birth") ? " input-missing" : ""}`}
                      name="date_of_birth"
                      value={formData.date_of_birth}
                      onChange={handleChange}
                      type="date"
                    />
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">Gender</label>
                    <select
                      className={`form-select${missingFields.includes("gender") ? " input-missing" : ""}`}
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                    >
                      <option value="">Select</option>
                      {genderOptions.map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">Blood Group</label>
                    <select
                      className={`form-select${missingFields.includes("blood_group") ? " input-missing" : ""}`}
                      name="blood_group"
                      value={formData.blood_group}
                      onChange={handleChange}
                    >
                      <option value="">Select</option>
                      {bloodGroups.map((b) => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">Date of Joining</label>
                    <input
                      className={`form-control${missingFields.includes("date_of_joining") ? " input-missing" : ""}`}
                      name="date_of_joining"
                      value={formData.date_of_joining}
                      onChange={handleChange}
                      type="date"
                    />
                  </div>
                </div>

                {/* Column 2 */}
                <div className="col">
                  <div className="mb-3 ms-3">
                    <label className="form-label">Qualification</label>
                    <input
                      className={`form-control${missingFields.includes("qualification") ? " input-missing" : ""}`}
                      name="qualification"
                      value={formData.qualification}
                      onChange={handleChange}
                      type="text"
                    />
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">Email Id</label>
                    <input
                      className={`form-control${missingFields.includes("email") ? " input-missing" : ""}`}
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      type="email"
                    />
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">Mobile Number</label>
                    <input
                      className={`form-control${missingFields.includes("mobile_number") ? " input-missing" : ""}`}
                      name="mobile_number"
                      value={formData.mobile_number}
                      onChange={handleChange}
                      type="tel"
                    />
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">Current Address</label>
                    <input
                      className={`form-control${missingFields.includes("current_address") ? " input-missing" : ""}`}
                      name="current_address"
                      value={formData.current_address}
                      onChange={handleChange}
                      type="text"
                    />
                  </div>

                  <div className="form-check mt-2 ms-3">
                    <input
                      id="same_as_current_address"
                      className="form-check-input"
                      type="checkbox"
                      name="same_as_current_address"
                      checked={formData.same_as_current_address}
                      onChange={handleChange}
                    />
                    <label className="form-check-label" htmlFor="same_as_current_address">
                      Same as current address
                    </label>
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">Permanent Address</label>
                    <input
                      className={`form-control${missingFields.includes("permanent_address") ? " input-missing" : ""}`}
                      name="permanent_address"
                      value={formData.permanent_address}
                      onChange={handleChange}
                      type="text"
                    />
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">Employee Photo</label>
                    <input
                      className={`form-control${missingFields.includes("employee_photo") ? " input-missing" : ""}`}
                      name="employee_photo"
                      onChange={handleChange}
                      type="file"
                      accept="image/*"
                    />
                    {photoPreview && (
                      <img
                        id="photoPreview"
                        src={photoPreview}
                        alt="Image Preview"
                        style={{ maxWidth: 150, maxHeight: 150, display: "block", marginTop: 10 }}
                      />
                    )}
                  </div>
                </div>

                {/* Column 3 */}
                <div className="col">
                  <div className="mb-3 ms-3">
                    <label className="form-label">Aadhaar Number</label>
                    <input
                      className={`form-control${missingFields.includes("aadhaar_number") ? " input-missing" : ""}`}
                      name="aadhaar_number"
                      value={formData.aadhaar_number}
                      onChange={handleChange}
                      type="text"
                      inputMode="numeric"
                    />
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">Punching Machine Code</label>
                    <input
                      className={`form-control${missingFields.includes("punching_machine_code") ? " input-missing" : ""}`}
                      name="punching_machine_code"
                      value={formData.punching_machine_code}
                      onChange={handleChange}
                      type="text"
                    />
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">PAN No</label>
                    <input
                      className={`form-control${missingFields.includes("pan_no") ? " input-missing" : ""}`}
                      name="pan_no"
                      value={formData.pan_no}
                      onChange={handleChange}
                      type="text"
                    />
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">EPF No</label>
                    <input
                      className={`form-control${missingFields.includes("epf_no") ? " input-missing" : ""}`}
                      name="epf_no"
                      value={formData.epf_no}
                      onChange={handleChange}
                      type="text"
                    />
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">ESI No</label>
                    <input
                      className={`form-control${missingFields.includes("esi_no") ? " input-missing" : ""}`}
                      name="esi_no"
                      value={formData.esi_no}
                      onChange={handleChange}
                      type="text"
                    />
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">Target</label>
                    <input
                      className={`form-control${missingFields.includes("target") ? " input-missing" : ""}`}
                      name="target"
                      value={formData.target}
                      onChange={handleChange}
                      type="number"
                    />
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">Employee Signature</label>
                    <input
                      className={`form-control${missingFields.includes("employee_signature") ? " input-missing" : ""}`}
                      name="employee_signature"
                      onChange={handleChange}
                      type="file"
                      accept="image/*"
                    />
                    {signaturePreview && (
                      <img
                        id="signaturePreview"
                        src={signaturePreview}
                        alt="Signature Preview"
                        style={{ maxWidth: 150, maxHeight: 150, display: "block", marginTop: 10 }}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* OTHER DETAILS */}
            <div className="form-section card">
              <div className="form-headerone">OTHER DETAILS</div>
              <div className="row g-3 mt-2">
                <div className="col">
                  <div className="mb-3 ms-3">
                    <label className="form-label">Previous Experience</label>
                    <select
                      className="form-select"
                      name="previous_experience"
                      value={formData.previous_experience}
                      onChange={handleChange}
                    >
                      <option value="">Select</option>
                      {previousExperience.map((e) => (
                        <option key={e} value={e}>{e}</option>
                      ))}
                    </select>
                  </div>
                  <div className="mb-3 ms-3">
                    <label className="form-label">Experience In Years</label>
                    <input
                      className="form-control"
                      name="experience_years"
                      value={formData.experience_years}
                      onChange={handleChange}
                      type="number"
                      min="0"
                      step="0.1"
                    />
                  </div>
                </div>

                <div className="col">
                  <div className="mb-3 ms-3">
                    <label className="form-label">Reference Through</label>
                    <input
                      className="form-control"
                      name="reference_through"
                      value={formData.reference_through}
                      onChange={handleChange}
                      type="text"
                    />
                  </div>
                  <div className="mb-3 ms-3">
                    <label className="form-label">Previous Company Name</label>
                    <input
                      className="form-control"
                      name="previous_company_name"
                      value={formData.previous_company_name}
                      onChange={handleChange}
                      type="text"
                    />
                  </div>
                </div>

                <div className="col">
                  <div className="mb-3 ms-3">
                    <label className="form-label">Reference Name</label>
                    <input
                      className="form-control"
                      name="reference_name"
                      value={formData.reference_name}
                      onChange={handleChange}
                      type="text"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* BANK DETAILS */}
            <div className="form-section card">
              <div className="form-headerone">BANK DETAILS</div>
              <div className="row g-3 mt-2">
                <div className="col">
                  <div className="mb-3 ms-3">
                    <label className="form-label">Account Number</label>
                    <input
                      className="form-control"
                      name="account_number"
                      value={formData.account_number}
                      onChange={handleChange}
                      type="text"
                      inputMode="numeric"
                    />
                  </div>
                  <div className="mb-3 ms-3">
                    <label className="form-label">Bank Name</label>
                    <input
                      className="form-control"
                      name="bank_name"
                      value={formData.bank_name}
                      onChange={handleChange}
                      type="text"
                    />
                  </div>
                </div>

                <div className="col">
                  <div className="mb-3 ms-3">
                    <label className="form-label">Account Holder Name</label>
                    <input
                      className="form-control"
                      name="account_holder_name"
                      value={formData.account_holder_name}
                      onChange={handleChange}
                      type="text"
                    />
                  </div>
                  <div className="mb-3 ms-3">
                    <label className="form-label">Branch Name</label>
                    <input
                      className="form-control"
                      name="branch_name"
                      value={formData.branch_name}
                      onChange={handleChange}
                      type="text"
                    />
                  </div>
                </div>

                <div className="col">
                  <div className="mb-3 ms-3">
                    <label className="form-label">IFSC Code</label>
                    <input
                      className="form-control"
                      name="ifsc_code"
                      value={formData.ifsc_code}
                      onChange={handleChange}
                      type="text"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* NET SALARY DETAILS */}
            <div className="form-section card">
              <div className="form-headerone">NET SALARY DETAILS</div>
              <div className="row g-3 mt-2">
                <div className="col">
                  <div className="mb-3 ms-3">
                    <label className="form-label">Salary Type</label>
                    <select
                      className="form-select"
                      name="salary_type"
                      value={formData.salary_type}
                      onChange={handleChange}
                    >
                      <option value="">Select</option>
                      {salaryTypes.map((t) => (
                        <option key={t} value={t.toLowerCase()}>{t}</option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">Working hours</label>
                    <input
                      className="form-control"
                      name="working_hours"
                      value={formData.working_hours}
                      onChange={handleChange}
                      type="number"
                      min="0"
                      step="0.5"
                    />
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">Casual Leave Per Month</label>
                    <input
                      className="form-control"
                      name="casual_leave"
                      value={formData.casual_leave}
                      onChange={handleChange}
                      type="number"
                      min="0"
                      step="0.5"
                    />
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">Sick Leave Per Month</label>
                    <input
                      className="form-control"
                      name="sick_leave"
                      value={formData.sick_leave}
                      onChange={handleChange}
                      type="number"
                      min="0"
                      step="0.5"
                    />
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">Over Time Amount Per Hour</label>
                    <input
                      className="form-control"
                      name="overtime_amount"
                      value={formData.overtime_amount}
                      onChange={handleChange}
                      type="number"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">Loss of Pay Per Day</label>
                    <input
                      className="form-control"
                      name="loss_of_pay"
                      value={formData.loss_of_pay}
                      onChange={handleChange}
                      type="number"
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>

                <div className="col">
                  <div className="mb-3 ms-3">
                    <label className="form-label">Permission Amount Per Hour</label>
                    <input
                      className="form-control"
                      name="permission_amount"
                      value={formData.permission_amount}
                      onChange={handleChange}
                      type="number"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">Basic Pay</label>
                    <input
                      className="form-control"
                      name="basic_pay"
                      value={formData.basic_pay}
                      onChange={handleChange}
                      type="number"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">HRA</label>
                    <input
                      className="form-control"
                      name="hra"
                      value={formData.hra}
                      onChange={handleChange}
                      type="number"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">Medical Allowance</label>
                    <input
                      className="form-control"
                      name="medical_allowance"
                      value={formData.medical_allowance}
                      onChange={handleChange}
                      type="number"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">Conveyance Allowance</label>
                    <input
                      className="form-control"
                      name="conveyance_allowance"
                      value={formData.conveyance_allowance}
                      onChange={handleChange}
                      type="number"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">General Allowance</label>
                    <input
                      className="form-control"
                      name="general_allowance"
                      value={formData.general_allowance}
                      onChange={handleChange}
                      type="number"
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>

                <div className="col">
                  <div className="mb-3 ms-3">
                    <label className="form-label">Professional Tax</label>
                    <input
                      className="form-control"
                      name="professional_tax"
                      value={formData.professional_tax}
                      onChange={handleChange}
                      type="number"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">RD</label>
                    <input
                      className="form-control"
                      name="rd"
                      value={formData.rd}
                      onChange={handleChange}
                      type="number"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">PF</label>
                    <input
                      className="form-control"
                      name="pf"
                      value={formData.pf}
                      onChange={handleChange}
                      type="number"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label">ESI</label>
                    <input
                      className="form-control"
                      name="esi"
                      value={formData.esi}
                      onChange={handleChange}
                      type="number"
                      min="0"
                      step="0.01"
                    />
                    <div className="form-check mt-2 ms-3">
                      <input
                        id="is_employee_salary"
                        className="form-check-input"
                        type="checkbox"
                        name="is_employee_salary"
                        checked={formData.is_employee_salary}
                        onChange={handleChange}
                      />
                      <label className="form-check-label" htmlFor="is_employee_salary">
                        Is Employee Salary
                      </label>
                    </div>
                  </div>

                  <div className="mb-3 ms-3">
                    <label className="form-label fw-bold">Net Salary</label>
                    <input
                      className="form-control"
                      id="txtgrosssalaryamt"
                      name="net_salary"
                      value={formData.net_salary}
                      onChange={handleChange}
                      type="text"
                      readOnly
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* ACTIONS */}
            <div className="d-flex justify-content-end my-3">
              <button type="submit" className="btn btn-success me-2">
                {edit_mode ? "Update" : "Submit"}
              </button>
              <button type="reset" className="btn btn-danger me-2">Cancel</button>
              <Link href="/employee/list" className="btn btn-primary">Go To List</Link>
            </div>
          </form>
        </div>
      </div>

      {/* Styles ported from your Django template (tweaked for React) */}
      <style jsx global>{`
        body {
          font-family: Arial, sans-serif;
          background-color: #f8f9fa;
          margin: 0;
          padding: 0;
        }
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
        .container {
          margin-left: 250px;
          padding: 30px 20px;
          max-width: 1100px;
        }
        .form-section {
          background-color: #fff;
          border-radius: 6px;
          box-shadow: 0 1px 6px rgba(0, 0, 0, 0.05);
          overflow: visible !important;
        }
        .form-section > h6 {
          background-color: #ffffff;
          padding: 16px 20px;
          font-size: 16px;
          font-weight: 600;
          margin: 0;
          color: #212529;
          border-bottom: 1px solid #e6e6e6;
          border-top-left-radius: 6px;
          border-top-right-radius: 6px;
        }
        .form-header,
        .form-headerone {
          background-color: #f1f1ff;
          color: #5a5ad1;
          font-weight: 600;
          padding: 12px 20px;
          font-size: 14px;
          margin-top: -17px;
          border-top: 1px solid #e6e6e6;
          border-bottom: 1px solid #e6e6e6;
        }
        .form-section + .form-section {
          margin-top: 0;
        }
        .form-headerone {
          margin-top: -1px;
        }
        .row.g-3 .form-control,
        .row.g-3 .form-select {
          font-size: 14px;
          padding: 8px 10px;
          width: 310px;
        }
        .form-control:focus,
        .form-select:focus {
          border-left: 3px solid #f97515 !important;
          box-shadow: none;
        }
        .form-label {
          font-weight: 500;
          font-size: 13.5px;
          margin-bottom: 4px;
        }
        .form-check-label {
          font-size: 13px;
          color: #555;
        }
        input[type="file"] {
          cursor: pointer;
        }
        .form-control,
        .form-select {
          border-left: 1px solid #f97515 !important;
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
        /* Remove number spinners */
        input[type="number"]::-webkit-inner-spin-button,
        input[type="number"]::-webkit-outer-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        input[type="number"] {
          -moz-appearance: textfield;
        }
        .input-missing {
          border-color: #dc3545 !important;
          box-shadow: 0 0 0 0.2rem rgba(220, 53, 69, 0.25);
        }
      `}</style>
    </div>
  );
}