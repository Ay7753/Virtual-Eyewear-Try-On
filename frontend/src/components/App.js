import React, { useState } from "react";
import "../style/App.css";
import UserLive, { downloadFinalImage } from "./UserLive";
import { downloadSTL, downloadOBJ } from "./render.js";
import { div } from "@tensorflow/tfjs-core";


export default function App() {
  const [capturedImage, setCapturedImage] = useState(null);

  const handleDownload = () => {
    if (!capturedImage) {
      alert("No image captured yet!");
      return;
    }
    downloadFinalImage(capturedImage);
  };


  return (
    <div className="app-container">
      <header className="app-header">Eyeglass Try-On</header>
      <div className="main-content">
        <div className="left-panel">
          <UserLive setCapturedImage={setCapturedImage} />
        </div>
        <div className="right-panel">
          {capturedImage ? (
            <div className="result-image-circle">
            <img src={capturedImage} alt="Captured Result" className="result-image" />
            </div>
          ) : (
            <div className="placeholder">Your result will appear here</div>
          )}
          <button className="print-btn" onClick={downloadSTL}>Get 3D Print</button>
          <button className="capture-btn" onClick={handleDownload}>
            Download Try-On Image
          </button>
        </div>
      </div>
    </div>
  );
}


