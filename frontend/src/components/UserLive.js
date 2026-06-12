import React, { useEffect, useRef, useState } from "react";
import "../style/App.css";
import '../style/TryOn.style.css';
import * as tf from '@tensorflow/tfjs';
// import * as THREE from 'three';
import {
  IntializeEngine,
  IntializeThreejs,
  getRenderedCanvas,
  loadGlasses,
} from './render.js';

export function downloadFinalImage(dataUrl) {
  const filename = `tryon-${new Date()}.png`;
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
  
export default function UserLive({ setCapturedImage }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [color, setColor] = useState("#000000");
  const [scale, setScale] = useState(1);
  const [img ,setImg ] = useState("purple1")

  useEffect(() => {
    async function init() {
      const video = videoRef.current;

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: 'user',
            width: { ideal: 640 },
            height: { ideal: 480 }
          }
        });

        video.srcObject = stream;

        video.onloadedmetadata = async () => {
          await video.play();
          console.log("Video metadata loaded");

          requestAnimationFrame(async () => {
            if (video.videoWidth === 0 || video.videoHeight === 0) {
              console.error("Video has zero dimensions");
              return;
            }

            await tf.setBackend('webgl');
            const tensor = tf.browser.fromPixels(video);
            console.log("Tensor shape:", tensor.shape);

    await IntializeThreejs(img, video);
    await IntializeEngine(video);
  });
};
      } catch (error) {
        console.error("Video initialization failed:", error);
      }
    }
    init();


    return () => {
      // eslint-disable-next-line
      const video = videoRef.current;
      if (video && video.srcObject) {
        video.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const captureImage = () => {
    const canvas = canvasRef.current;
    const webglCanvas = getRenderedCanvas();
    if (!webglCanvas) {
      console.error("WebGL canvas not found");
      return;
    }
    const ctx = canvas.getContext("2d");
    canvas.width = webglCanvas.width * 1.25;
    canvas.height = webglCanvas.height * 0.65;
    ctx.drawImage(webglCanvas, 0, 0)
    const dataUrl = canvas.toDataURL("image/png");
    setCapturedImage(dataUrl);
  };


  const imagesList = [
    <img src="images/g6.png" alt="test3" style={{ width: '80px' }} />,
    <img src="images/g2.png" alt="purple1" style={{ width: '80px' }} />,
    <img src="images/g5.png" alt="test2" style={{ width: '80px' }} />,
    <img src="images/g7.png" alt="oculos" style={{ width: '80px' }} />,
  ]
  return (
    <div className="user-live-wrapper">
       <input type="hidden" id="frame" ></input>
      <div className="recommendations">
        {imagesList.map((i) => (
          <div key={i} onClick={()=>loadGlasses(i.props.alt)} className="glasses-recommendation" >{i}</div>
          // <div key={i} className="glasses-recommendation" >{i}</div>
        ))}
      </div>
     
      <div className="live-video-circle">
        <div id="threejsContainer">
          <video
            ref={videoRef}
            id="tryon-video"
            autoPlay
            playsInline
            muted
            width="640"
            height="480"
          />
        </div>

      </div>

      <div className="sliders">

        <label>Frame Color</label>
        <input type="color" id="color" value={color} onChange={(e) => setColor(e.target.value)} />

        <label>Scale</label>
        <input
          id="scale"
          type="range"
          min="0.8"
          max="1.5"
          step="0.1"
          value={scale}
          onChange={(e) => setScale(e.target.value)}
        />
      </div>

      <button className="capture-btn" onClick={captureImage}>Capture</button>
      <canvas ref={canvasRef} width={320} height={240} style={{ display: "none" }} />
    </div>
  );
}
