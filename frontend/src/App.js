import React, { useEffect, useState } from 'react';
import axios from 'axios';
import ReportForm from './components/ReportForm';
import './App.css';

// Backend API URL (uses environment variable when deployed)
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api/reports';

function App() {
  const [reports, setReports] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(''); // 'success' or 'error'
  const [isLoading, setIsLoading] = useState(true);

  // Show a success or error message
  const showMessage = (text, type) => {
    setMessage(text);
    setMessageType(type);
  };

  // GET all reports from backend
  const fetchReports = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(API_URL);
      setReports(response.data);
    } catch (error) {
      showMessage(
        'Could not load reports. Please make sure the backend server and MongoDB are running.',
        'error'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Load reports once when the page opens
  useEffect(() => {
    fetchReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // DELETE a report by ID
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this report?');
    if (!confirmDelete) {
      return;
    }

    try {
      const response = await axios.delete(`${API_URL}/${id}`);
      // Remove only the deleted report from state
      setReports((prevReports) => prevReports.filter((report) => report._id !== id));
      showMessage(response.data.message || 'Report deleted successfully!', 'success');
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || 'Unable to delete the report. Please try again.';
      showMessage(errorMsg, 'error');
    }
  };

  // Format date into a readable format (e.g., 19 Dec 2026)
  const formatDate = (dateValue) => {
    if (!dateValue) return '';
    return new Date(dateValue).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  // Case-insensitive search by item name
  const filteredReports = reports.filter((report) =>
    report.itemName.toLowerCase().includes(searchTerm.trim().toLowerCase())
  );

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <h1>Campus Lost &amp; Found Portal</h1>
        <p>Report lost or found items on campus and help fellow students reconnect with their belongings.</p>
      </header>

      <main className="main-content">
        {/* Success or Error Alert */}
        {message && (
          <div className={`alert ${messageType === 'success' ? 'alert-success' : 'alert-error'}`}>
            <span>{message}</span>
            <button
              type="button"
              className="alert-close"
              onClick={() => setMessage('')}
              aria-label="Close message"
            >
              ×
            </button>
          </div>
        )}

        {/* Submit Report Form */}
        <ReportForm
          apiUrl={API_URL}
          onReportAdded={fetchReports}
          showMessage={showMessage}
        />

        {/* Reports List Section */}
        <section className="card reports-section">
          <div className="reports-header">
            <h2>All Reports ({filteredReports.length})</h2>
            <div className="search-box">
              <input
                type="text"
                placeholder="Search by item name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  type="button"
                  className="btn-clear"
                  onClick={() => setSearchTerm('')}
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {isLoading ? (
            <p className="empty-message">Loading reports...</p>
          ) : reports.length === 0 ? (
            <p className="empty-message">No reports found.</p>
          ) : filteredReports.length === 0 ? (
            <p className="empty-message">No matching reports found.</p>
          ) : (
            <div className="table-wrapper">
              <table className="reports-table">
                <thead>
                  <tr>
                    <th>Item Name</th>
                    <th>Description</th>
                    <th>Location</th>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReports.map((report) => (
                    <tr key={report._id}>
                      <td className="item-name-cell">{report.itemName}</td>
                      <td>{report.description}</td>
                      <td>{report.location}</td>
                      <td className="date-cell">{formatDate(report.date)}</td>
                      <td>
                        <span
                          className={`badge ${
                            report.reportType === 'Lost' ? 'badge-lost' : 'badge-found'
                          }`}
                        >
                          {report.reportType}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn-delete"
                          onClick={() => handleDelete(report._id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <footer className="footer">
        <p>Campus Lost &amp; Found Portal • MERN Stack Project</p>
      </footer>
    </div>
  );
}

export default App;
