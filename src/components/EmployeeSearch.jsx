import React, { useState, useEffect } from "react";
import axios from "axios";
import EmployeeCard from "./EmployeeCard";
import EditEmployeeModal from "./EditEmployeeModal";
import './EmployeeSearch.css';
import { toast } from "react-toastify";

const EmployeeSearch = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [allEmployees, setAllEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [editingEmployee, setEditingEmployee] = useState(null);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await axios.get("http://localhost:8080/api/employees");
      setAllEmployees(resp.data);
      setResults(resp.data);
    } catch (err) {
      setError("Failed to load employees. Make sure backend is running.");
      setResults([]);
      console.error(err);
    }
    setLoading(false);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) {
      setResults(allEmployees);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const resp = await axios.get(
        `http://localhost:8080/api/employees/search?name=${encodeURIComponent(query)}`
      );
      setResults(resp.data);
      if (resp.data.length === 0) setError("No employees found.");
    } catch (err) {
      setError("Search failed.");
      setResults([]);
    }
    setLoading(false);
  };

  const clearSearch = () => {
    setQuery("");
    setResults(allEmployees);
    setError(null);
  };

  const handleEdit = (employee) => setEditingEmployee(employee);

  const handleEditSave = async (data) => {
    try {
      await axios.put(`http://localhost:8080/api/employees/${data.empId}`, data);
      toast.success("Employee updated!");
      setEditingEmployee(null);
      fetchEmployees();
    } catch {
      toast.error("Failed to update!");
    }
  };

  const handleDelete = async (empId) => {
    if (!window.confirm("Are you sure you want to delete this employee?")) return;
    try {
      await axios.delete(`http://localhost:8080/api/employees/${empId}`);
      toast.success("Deleted!");
      fetchEmployees();
    } catch {
      toast.error("Failed to delete!");
    }
  };

  return (
    <div className="employee-search">
      <h2>Search Employees</h2>
      <form onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Enter employee name or leave empty"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" disabled={loading}>
          {loading ? "Searching..." : "Search"}
        </button>
        {query && <button type="button" onClick={clearSearch}>Clear</button>}
      </form>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {editingEmployee && (
        <EditEmployeeModal
          employee={editingEmployee}
          onClose={() => setEditingEmployee(null)}
          onSave={handleEditSave}
        />
      )}

      <div className="results-list">
        {results.length === 0 && !loading && !error && <p>No employees to display.</p>}
        {results.map(emp => (
          <EmployeeCard
            key={emp.empId}
            employee={emp}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </div>
  );
};

export default EmployeeSearch;
