import React, { useState, useEffect } from 'react';
import './PatientDetail.css';
import { apiService } from '../services/apiService';
import { MdDateRange, MdLocalHospital, MdPerson, MdCheckCircle, MdSchedule } from 'react-icons/md';

const PatientDetail = ({ patientId, onBack }) => {
  const [patient, setPatient] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch patient data and records
  useEffect(() => {
    const fetchPatientData = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch patient data and records in parallel
        const [patientData, recordsData] = await Promise.all([
          apiService.getPatient(patientId),
          apiService.getPatientRecords(patientId)
        ]);
        
        setPatient(patientData);
        setRecords(recordsData.records || []);
      } catch (err) {
        setError(err.message || 'Failed to load patient data');
        setPatient(null);
        setRecords([]);
      } finally {
        setLoading(false);
      }
    };

    if (patientId) {
      fetchPatientData();
    }
  }, [patientId]);

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Format wallet address
  const formatAddress = (address) => {
    if (!address) return 'N/A';
    return `${address.slice(0, 10)}...${address.slice(-8)}`;
  };

  // Get record type styling class
  const getRecordTypeClass = (type) => {
    const typeLower = type?.toLowerCase() || '';
    if (typeLower.includes('diagnostic') || typeLower.includes('diagnosis')) {
      return 'diagnostic';
    } else if (typeLower.includes('treatment') || typeLower.includes('therapy')) {
      return 'treatment';
    } else if (typeLower.includes('lab') || typeLower.includes('test')) {
      return 'lab';
    }
    return 'diagnostic'; // default
  };

  if (loading) {
    return (
      <div className="patient-detail-container">
        <div className="loading">Loading patient details...</div>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="patient-detail-container">
        <div className="error">Error loading patient: {error || 'Patient not found'}</div>
        <button onClick={onBack} className="back-btn">Back to List</button>
      </div>
    );
  }

  return (
    <div className="patient-detail-container">
      <div className="patient-detail-header">
        <button onClick={onBack} className="back-btn">← Back to List</button>
      </div>

      <div className="patient-detail-content">
        <div className="patient-info-section">
          <h2>Patient Information</h2>
          <div className="patient-info-grid">
            <div className="info-item">
              <span className="info-label">Name</span>
              <span className="info-value">{patient.name}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Email</span>
              <span className="info-value">{patient.email}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Date of Birth</span>
              <span className="info-value">{formatDate(patient.dateOfBirth)}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Gender</span>
              <span className="info-value">{patient.gender || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Phone</span>
              <span className="info-value">{patient.phone || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Address</span>
              <span className="info-value">{patient.address || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Patient ID</span>
              <span className="info-value">{patient.patientId}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Wallet Address</span>
              <span className="info-value wallet">{patient.walletAddress ? formatAddress(patient.walletAddress) : 'N/A'}</span>
            </div>
          </div>
        </div>

        <div className="patient-records-section">
          <h2>Medical Records ({records.length})</h2>
          {records.length === 0 ? (
            <div className="placeholder">
              <p>No medical records found for this patient</p>
            </div>
          ) : (
            <div className="records-list">
              {records.map((record) => (
                <div key={record.id} className="record-card">
                  <div className="record-header">
                    <div className="record-title">{record.title || 'Untitled Record'}</div>
                    <span className={`record-type ${getRecordTypeClass(record.type)}`}>
                      {record.type || 'Unknown'}
                    </span>
                  </div>
                  {record.description && (
                    <div className="record-description">{record.description}</div>
                  )}
                  <div className="record-meta">
                    {record.date && (
                      <div className="record-meta-item">
                        <MdDateRange />
                        <span>{formatDate(record.date)}</span>
                      </div>
                    )}
                    {record.doctor && (
                      <div className="record-meta-item">
                        <MdPerson />
                        <span>{record.doctor}</span>
                      </div>
                    )}
                    {record.hospital && (
                      <div className="record-meta-item">
                        <MdLocalHospital />
                        <span>{record.hospital}</span>
                      </div>
                    )}
                    {record.status && (
                      <div className={`record-status ${record.status.toLowerCase()}`}>
                        {record.status === 'verified' ? <MdCheckCircle /> : <MdSchedule />}
                        <span>{record.status}</span>
                      </div>
                    )}
                  </div>
                  {record.blockchainHash && (
                    <div style={{ marginTop: '1rem', fontSize: '0.85rem', color: '#999', fontFamily: 'monospace' }}>
                      Hash: {formatAddress(record.blockchainHash)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientDetail;


