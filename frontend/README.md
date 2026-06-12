# Virtual Eyewear Try-On Web Application

Developed a real-time, web-based virtual try-on platform that enables users to preview various eyeglass frames using their device’s webcam. The application leverages React for building an interactive user interface, Three.js for rendering realistic 3D eyeglass models, and TensorFlow.js for real-time facial landmark detection to ensure accurate and dynamic alignment of the frames to the user's face. This solution provides a seamless and engaging experience for users looking to explore different eyewear styles from the comfort of their home, without needing to visit a physical store.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Demo](#demo)
- [Architecture & Flowchart](#architecture--flowchart)
- [Docs](#docs)
- [UI Design](#ui-design)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Running the App](#running-the-app)
- [Usage](#usage)
- [Customization](#customization)
- [Technologies Used](#technologies-used)
- [Future Features](#future-features)


---

## Overview

Eyeglass Try-On is an interactive web application that enables users to virtually try on different eyeglass frames using their device's camera. The app uses face landmark detection to accurately position and scale 3D eyeglass models on the user's face in real time.

---

## Features

- **🎥 Live Webcam Preview**  
  View a real-time video feed of yourself directly in the browser, enabling instant virtual eyeglass try-ons using your webcam.

- **🕶️ Multiple Frame Options**  
  Browse and select from a diverse collection of eyeglass frame styles, catering to various fashion preferences and face shapes.

- **🧊 3D Rendering with Three.js**  
  Leverages Three.js to display high-quality, realistic 3D eyeglass models that respond dynamically to user movement.

- **🧠 Face Landmark Detection (TensorFlow.js)**  
  Uses TensorFlow.js with the facemesh model to detect facial landmarks with high precision, ensuring that frames align accurately with the user's eyes, nose, and ears in real time.

- **🎨 Frame Customization**  
  Allows users to adjust the **color** and **scale** of eyeglass frames for a personalized fit and appearance.

- **📸 Image Capture & Download**  
  Enables users to take a snapshot of their virtual try-on and download the image for later review or sharing.

- **📱 Responsive User Interface**  
  Fully responsive design ensures optimal functionality and appearance across both desktop and mobile browsers.


---

## Demo

![Demo Screenshot](./public/images/demo.png)

---

## Architecture & Flowchart

Below is the high-level architecture and flow of the application:

![Application Flowchart](./public/images/flowchart.png)

## Docs
[Presentation PDF](https://www.canva.com/design/DAGqrelPPEc/i1SFxQjDoAPkvEHCirtWDg/view?utm_content=DAGqrelPPEc&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=h595a9c58b1)

## Flow

1. **🚀 App Launch**  
   Initializes the application by accessing the user's webcam and detecting facial landmarks using TensorFlow.js.

2. **🧠 Model Fitting**  
   Tracks head and eye movement in real-time and accurately aligns the 3D eyeglass model to the user’s face using face landmark data.

3. **🎛️ User Interaction**  
   Users can interact with the UI to customize the eyeglass frame by adjusting **color** and **scale** in real time.

4. **📸 Capture**  
   Users can capture a snapshot of their virtual try-on or finalize the look for output.

5. **🖨️ Output**  
   The finalized eyeglass frame design can be exported and prepared for **3D printing**.


---

## UI Design

![UI Design](./public/images/ui_design.png)

---

## Project Structure

```
eyeglass-try-on/
├── backend/                  # (Optional) Backend code (APIs, server logic)
│   └── ...
├── frontend/                 # Frontend React application
│   ├── public/               # Static files
│   │   ├── images/           # Flowchart, UI design, demo images
│   │   ├── obj/              # 3D model files (.obj, .mtl, textures)
│   │   └── index.html
│   ├── src/                  # React source code
│   │   ├── components/       # React components (App.js, UserLive.js, TryOn.js, render.js)
│   │   ├── style/            # CSS files
│   │   └── index.js
│   ├── package.json
│   └── README.md
└── README.md                 # Project root README
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher recommended)
- npm (comes with Node.js)
- A modern web browser (Chrome, Edge, Firefox, etc.)
- (Optional) Git for cloning the repository

### Installation

1. **Clone the repository:**
   ```sh
   git clone https://github.com/edquestofficial/mvp/tree/main
   cd mvp/eyeglass-try-on/frontend
   ```

2. **Install dependencies:**
   ```sh
   npm install
   ```

### Running the App

Start the development server:

```sh
npm start
```

The app will be available at [http://localhost:3000](http://localhost:3000).

---

## Usage

1. **Open the app** in your preferred web browser.
2. **Allow camera access** when prompted to enable the live preview feature.
3. **Select an eyeglass frame** from the available style options in the interface.
4. **Adjust the frame** by customizing the color and scale to suit your preference.
5. **Capture and download** your virtual try-on image if you'd like to save or share it.


---

## Customization

- **➕ Add More Frames**  
  To add new eyeglass frames, place the corresponding `.obj` and `.mtl` 3D model files in the `public/obj/` directory. Then, update the frame selection logic in the relevant React component to include the new models.

- **🎨 Change UI Styles**  
  Modify the CSS files located in the `src/style/` directory to update the look and feel of the user interface.

- **🔗 Backend Integration**  
  Use the `backend/` folder to implement additional features such as saving user data, usage analytics, or integrating with third-party APIs and databases.

---

## Technologies Used

- **React** – Frontend UI library
- **Three.js** – 3D rendering for eyeglass models
- **TensorFlow.js** – Face landmark detection
- **@tensorflow-models/facemesh** – Face mesh model
- **WebGL** – Camera access
- **HTML5 Canvas** – Image capture and processing



## Future Features

- **Eyeglass Recommendations**  
  Intelligent recommendation engine that suggests eyeglass frames based on the user's face shape, preferences, or previous selections.

- **Face Shape Detection**  
  Automatically detect the user's face shape (e.g., round, oval, square) and recommend frames that best suit their features.

- **Virtual Try-On with Augmented Reality (AR)**  
  Enhance the try-on experience with AR filters and effects for more realistic frame placement and lighting adaptation.

- **User Profile & History**  
  Allow users to create profiles, save their favorite frames, and view their try-on history.

- **Social Sharing**  
  Enable users to share their virtual try-on images directly to social media platforms.

- **Frame Customization**  
  Advanced customization options such as adjusting lens tint, frame thickness, and adding engravings.

- **E-commerce Integration**  
  Integrate with online stores to allow users to purchase selected frames directly from the app.

- **Multi-language Support**  
  Provide the interface in multiple languages for broader accessibility.

- **Mobile App Version**  
  Develop a dedicated mobile application for iOS and Android for a seamless on-the-go experience.

- **Real-Time Feedback**  
  Use AI to provide real-time feedback on frame fit, style suitability, and comfort.