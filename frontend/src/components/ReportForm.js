import React, { useState } from 'react';
import axios from 'axios';

function ReportForm({ apiUrl, onReportAdded, showMessage }) {
  // State variables to store form input values
  const [itemName, setItemName] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [reportType, setReportType] = useState('Lost');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Clear all form fields after successful submission
  const clearForm = () => {
    setItemName('');
    setDescription('');
    setLocation('');
    setDate('');
    setReportType('Lost');
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevent page refresh

    // Basic frontend validation
    if (!itemName.trim()) {
      showMessage('Please enter the item name.', 'error');
      return;
    }
    if (!description.trim()) {
      showMessage('Please enter a description of the item.', 'error');
      return;
    }
    if (!location.trim()) {
      showMessage('Please enter the location where the item was lost or found.', 'error');
      return;
    }
    if (!date) {
      showMessage('Please select the date.', 'error');
      return;
    }
    if (reportType !== 'Lost' && reportType !== 'Found') {
      showMessage('Report type must be Lost or Found.', 'error');
      return;
    }

    const reportData = {
      itemName: itemName.trim(),
      description: description.trim(),
      location: location.trim(),
      date: date,
      reportType: reportType,
    };

    try {
      setIsSubmitting(true);
      const response = await axios.post(apiUrl, reportData);

      showMessage(response.data.message || 'Report submitted successfully!', 'success');
      clearForm();
      onReportAdded(); // Refresh the report list
    } catch (error) {
      const errorMsg =
        error.response?.data?.message ||
        'Unable to submit the report. Please make sure the backend server is running.';
      showMessage(errorMsg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="card form-section">
      <h2>Submit a Lost or Found Item</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="itemName">Item Name *</label>
            <input
              type="text"
              id="itemName"
              placeholder="e.g., Blue Water Bottle, ID Card"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="reportType">Report Type *</label>
            <select
              id="reportType"
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
            >
              <option value="Lost">Lost</option>
              <option value="Found">Found</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="location">Location *</label>
            <input
              type="text"
              id="location"
              placeholder="e.g., Library, Canteen, Room 204"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="date">Date *</label>
            <input
              type="date"
              id="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="description">Description *</label>
          <textarea
            id="description"
            rows="3"
            placeholder="Describe color, brand, or any identifying marks..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <button type="submit" className="btn-submit" disabled={isSubmitting}>
          {isSubmitting ? 'Submitting...' : 'Submit Report'}
        </button>
      </form>
    </section>
  );
}

export default ReportForm;
