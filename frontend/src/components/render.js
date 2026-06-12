import * as THREE from 'three';
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader';
import * as facemesh from '@tensorflow-models/facemesh';
import * as tf from '@tensorflow/tfjs-core';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter';


let model, glassesObj, faceObj, bg, video, renderer, camera, container, scene, videoSprite;
let windowWidth = 640, windowHeight = 480, isModelLoaded = false;

const MODEL_BASE_SCALES = {
 'test1':1.2,
  "eyeglasses1":1.2,
  "eyeglasses3":1.2,
  "oculos":1,
  "test2":1.5,
  "test3":1.3
  // Add your model names here
};
const MODEL_BASE_yaxis = {
"test3" : 6,
"test2":6,
"oculos":6
}

function setVideoScene() {
    camera = new THREE.PerspectiveCamera(50, windowWidth / windowHeight, 1, 1000);
    camera.position.z = 500;

    bg = new THREE.VideoTexture(video);
    bg.minFilter = bg.magFilter = THREE.LinearFilter;

    videoSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: bg, depthWrite: false, side: THREE.DoubleSide }));
    videoSprite.center.set(0.5, 0.5);
    videoSprite.scale.set(windowWidth, windowHeight, 1);
    videoSprite.position.set(0, 0, -2);

    scene = new THREE.Scene();
    scene.add(videoSprite);
}
function addLights() {
    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const light = new THREE.DirectionalLight(0xffffff, 0.5);
    light.position.z = 1;
    scene.add(light);
}

export function loadGlasses(objName) {
   if (glassesObj) {
  scene.remove(glassesObj);
}
    new MTLLoader().load(`/obj/${objName}.mtl`, materials => {
        materials.preload();
        new OBJLoader().setMaterials(materials).load(`/obj/${objName}.obj`, obj => {
            glassesObj = obj;
            glassesObj.name = objName
            // window.gls = glassesObj;
            glassesObj.renderOrder = 3;
            glassesObj.visible = false;
            const desiredSize = 100; 
            const box = new THREE.Box3().setFromObject(glassesObj);
            const center = box.getCenter(new THREE.Vector3());
            const size = box.getSize(new THREE.Vector3()).length();

            glassesObj.position.sub(center);
            // glassesObj.position.x = 180; 
            // glassesObj.position.y = 0; 
            glassesObj.position.z = -1.5;
            // glassesObj.scale.setScalar(size);
            scene.add(glassesObj);
        });
    });
} 

function loadFaceMask() {
    new OBJLoader().load('/obj/facemesh.obj', obj => {
        obj.traverse(child => {
            if (child instanceof THREE.Mesh) {
                faceObj = new THREE.Mesh(child.geometry, new THREE.MeshLambertMaterial({
                    color: 0x0000ff, transparent: true, opacity: 0
                }));
                faceObj.material.colorWrite = false;
                faceObj.renderOrder = 5;
                faceObj.visible = false;
                scene.add(faceObj);
            }
        });
    });
}

function videoToWorld(x, y, z = 0) {
    return new THREE.Vector3(
        (x - video.videoWidth / 2) * (windowWidth / video.videoWidth),
        -(y - video.videoHeight / 2) * (windowHeight / video.videoHeight),
        z
    );
}

function updateGlassesPosition(landmarks,scale) {
    if (!glassesObj || !landmarks) return;

    const LEFT_EYE = 33;
    const RIGHT_EYE = 263;
    const NOSE_TIP = 1;
    const NOSE_TOP = 9;
    const REQUIRED_INDICES = [LEFT_EYE, RIGHT_EYE, NOSE_TIP, NOSE_TOP];
    const MIN_VISIBILITY = 0.5;

    for (let i of REQUIRED_INDICES) {
        const lm = landmarks[i];
        if (!lm || lm.visibility < MIN_VISIBILITY) {
            glassesObj.visible = false;
            return;
        }
    }

    const [leftEye, rightEye, noseTip, noseTop] = REQUIRED_INDICES.map(i =>
        videoToWorld(...landmarks[i])
    );

    const eyeCenter = new THREE.Vector3().addVectors(leftEye, rightEye).multiplyScalar(0.5);

    const xAxis = new THREE.Vector3().subVectors(rightEye, leftEye).normalize();  
    const yRough = new THREE.Vector3().subVectors(noseTip, noseTop).normalize(); 
    const zAxis = new THREE.Vector3().crossVectors(xAxis, yRough).normalize();    
    const yAxis = new THREE.Vector3().crossVectors(zAxis, xAxis).normalize();    

    const rotationMatrix = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);
    const rotationQuat = new THREE.Quaternion().setFromRotationMatrix(rotationMatrix);
    
    const correctionY = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);
    const correctionZ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI);
    rotationQuat.premultiply(correctionY).premultiply(correctionZ);

    const modelCorrection = new THREE.Quaternion()
        .setFromEuler(new THREE.Euler(Math.PI, Math.PI, Math.PI, 'XYZ')); 
    rotationQuat.multiply(modelCorrection);

    const eyeDirectionOffset = zAxis.clone().multiplyScalar(-20);  

    const verticalOffset = yAxis.clone().multiplyScalar( MODEL_BASE_yaxis[glassesObj.name] || 30);       
    const finalPos = eyeCenter.clone().add(eyeDirectionOffset).add(verticalOffset);

    const eyeDistance = leftEye.distanceTo(rightEye);
    const baseModelScale = MODEL_BASE_SCALES[glassesObj.name] || 80; // fallback to 80
    const scaleFactor = eyeDistance / baseModelScale;
    console.log(`Eye distance: ${eyeDistance}, Scale factor: ${scaleFactor}`);

      if (eyeDistance < 70) {
        glassesObj.visible = false;
        document.getElementById('notice').textContent = "You are too close to the camera. Please move back.";
        return;
    } 
 
    const scaleoff = scale || 1;
    // Apply transformations
    glassesObj.position.copy(finalPos);
    
    glassesObj.quaternion.copy(rotationQuat);
    
    glassesObj.scale.setScalar(scaleFactor*scaleoff);
    glassesObj.visible = true;
}


export function IntializeThreejs(objName, videoElement) {
    video = videoElement;
    container = document.getElementById('threejsContainer');
    if (!container) return console.error("Container 'threejsContainer' not found!");

    if (video.videoWidth && video.videoHeight) {
        const aspect = video.videoWidth / video.videoHeight;
        windowHeight = windowWidth / aspect;
    }

    setVideoScene();
    addLights();
    loadFaceMask();
    loadGlasses(objName);

    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(windowWidth, windowHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setClearColor(0x000000, 0);

    container.appendChild(renderer.domElement);
    window.addEventListener('resize', onResize);
    animate();
}

export function getRenderedCanvas() {
  return renderer?.domElement || null;
}

function onResize() {
    if (!video?.videoWidth || !video.videoHeight) return;

    const aspect = video.videoWidth / video.videoHeight;
    windowWidth = Math.min(window.innerWidth, 800);
    windowHeight = windowWidth / aspect;

    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(windowWidth, windowHeight);
    if (videoSprite) videoSprite.scale.set(windowWidth, windowHeight, 1);
}


function updatecolor(colorInput) {
    
    glassesObj.traverse((child) => {
    if (child.isMesh && child.material) {
        const color = new THREE.Color(colorInput.value);
        // Handle case where child.material is an array
        if (Array.isArray(child.material)) {
            child.material.forEach((mat, idx) => {
                if (mat.name !== "sunglasses_lens") {
                    const newMaterial = new THREE.MeshPhongMaterial({ color });
                    child.material[idx] = newMaterial;
                    newMaterial.needsUpdate = true;
                }
            });
        } else {
            // Single material case
            if (child.material.name !== "sunglasses_lens") {
                const newMaterial = new THREE.MeshPhongMaterial({ color });
                child.material = newMaterial;
                newMaterial.needsUpdate = true;
            }
        }
        child.material.needsUpdate = true;
    }
});
}

export function downloadSTL() {
  if (!glassesObj) {
    console.error("Glasses object not loaded yet.");
    return;
  }

  const exporter = new STLExporter();
  const stlString = exporter.parse(glassesObj); // ASCII STL

  const blob = new Blob([stlString], { type: 'text/plain' });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `glasses-${new Date().toISOString()}.stl`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}


function animate() {
    requestAnimationFrame(animate); 
    if (bg) bg.needsUpdate = true;

    if (model && isModelLoaded && video.readyState === 4) {
        if (glassesObj) {
            const gls = document.getElementById("frame");
gls.addEventListener("input",()=>console.log(gls.value));
        const colorInput = document.getElementById("color");
        colorInput.addEventListener('input',updatecolor(colorInput))
    }
        model.estimateFaces(video).then(predictions => {
            if (predictions.length > 0) {
                const scale = document.getElementById("scale");
                updateGlassesPosition(predictions[0].scaledMesh,scale.value);
                
                if (faceObj) faceObj.visible = false;
            } else {
                if (glassesObj) glassesObj.visible = false;
                if (faceObj) faceObj.visible = false;
            }
        }).catch(console.warn);
    }

    renderer.render(scene, camera);
}

export async function IntializeEngine() {
    try {
        await tf.setBackend('webgl');
        await tf.ready();
        model = await facemesh.load({ maxFaces: 1, detectionConfidence: 0.9, iouThreshold: 0.3, scoreThreshold: 0.75 });
        isModelLoaded = true;
    } catch (err) {
        console.error("WebGL failed, trying CPU...", err);
        try {
            await tf.setBackend('cpu');
            model = await facemesh.load({ maxFaces: 1 });
            isModelLoaded = true;
        } catch (cpuErr) {
            console.error("Face model init failed:", cpuErr);
        }
    }
}
