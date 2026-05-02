import React, { useState, useRef } from 'react';
import { Upload, FileText, CheckCircle, X, Pill, AlertCircle } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import './PrescriptionsPage.css';

export default function PrescriptionsPage() {
  const { medicines, getPharmacyInventory, pharmacies } = useAppContext();
  const [isDragging, setIsDragging] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const [fileName, setFileName] = useState('');
  const [analysisStep, setAnalysisStep] = useState(0); // 0=idle, 1=analyzing, 2=done
  const [matchedMeds, setMatchedMeds] = useState([]);
  const fileInputRef = useRef();

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) processFile(file);
  };

  const processFile = (file) => {
    setFileName(file.name);
    setUploaded(true);
    setAnalysisStep(1);

    // Simulate AI analysis with delay
    setTimeout(() => {
      // Mock: randomly pick 2 medicines as "detected"
      const detected = medicines.slice(0, 2).map(med => ({
        medicine: med,
        pharmacies: getPharmacyInventory(med.id)
      }));
      setMatchedMeds(detected);
      setAnalysisStep(2);
    }, 2000);
  };

  const reset = () => {
    setUploaded(false);
    setFileName('');
    setAnalysisStep(0);
    setMatchedMeds([]);
  };

  return (
    <div className="prescription-page animate-slide-up">
      <div className="page-header">
        <h1>Upload Prescription</h1>
        <p className="subtitle">Upload your prescription and we'll instantly find all required medicines near you.</p>
      </div>

      {!uploaded ? (
        <div
          className={`drop-zone glass ${isDragging ? 'dragging' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,.pdf"
            className="hidden-input"
            onChange={handleFileChange}
          />
          <Upload size={48} className="upload-icon" />
          <h2>Drop your prescription here</h2>
          <p>or <strong>click to browse</strong> — Supports JPG, PNG, PDF</p>
          <div className="supported-formats">
            <span>JPG</span><span>PNG</span><span>PDF</span>
          </div>
        </div>
      ) : (
        <div className="upload-result">
          <div className="file-info-bar glass">
            <div className="file-info">
              <FileText size={24} className="file-icon" />
              <div>
                <p className="file-name">{fileName}</p>
                {analysisStep === 1 && <p className="file-status analyzing">Analyzing prescription...</p>}
                {analysisStep === 2 && <p className="file-status done"><CheckCircle size={14} /> Analysis complete</p>}
              </div>
            </div>
            <button className="icon-btn cancel" onClick={reset}><X size={20} /></button>
          </div>

          {analysisStep === 1 && (
            <div className="analyzing-indicator glass">
              <div className="spinner" />
              <p>Identifying medicines and matching with nearby pharmacy stock...</p>
            </div>
          )}

          {analysisStep === 2 && matchedMeds.length > 0 && (
            <div className="matched-results animate-slide-up">
              <h2>Detected Medicines & Availability</h2>

              {matchedMeds.map(({ medicine, pharmacies: inv }) => (
                <div key={medicine.id} className="med-match-card glass">
                  <div className="med-match-header">
                    <Pill size={20} className="pill-icon" />
                    <div>
                      <h3>{medicine.brandName}</h3>
                      <p className="med-generic">{medicine.genericName} · {medicine.category}</p>
                    </div>
                  </div>

                  {inv.length === 0 ? (
                    <div className="unavailable-alert">
                      <AlertCircle size={16} /> Not available at any nearby pharmacy
                    </div>
                  ) : (
                    <div className="match-pharmacy-list">
                      {inv.slice(0, 2).map(i => (
                        <div key={i.id} className="match-pharmacy-item">
                          <span className="match-pharmacy-name">{i.pharmacy.name}</span>
                          <span className="match-distance">{i.pharmacy.distance}</span>
                          <span className={`badge ${i.status.toLowerCase().replace(' ', '-')}`}>{i.status}</span>
                          <span className="match-price">${i.price.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="prescription-tips glass">
        <h3>Tips for best results</h3>
        <ul>
          <li><CheckCircle size={16} /> Ensure prescription text is clearly visible</li>
          <li><CheckCircle size={16} /> Include doctor's name and date if present</li>
          <li><CheckCircle size={16} /> Good lighting and sharp focus for photos</li>
        </ul>
      </div>
    </div>
  );
}
