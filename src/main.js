import * as THREE from 'three';
import GUI from 'lil-gui';
import { Shapes } from './shapes.js';
import { HandTracker } from './tracker.js';

// --- Configuration ---
const CONFIG = {
    particleCount: 15000,
    particleSize: 0.05,
    color: '#00ffff',
    shape: 'heart',
    interactionStrength: 2.0
};

// --- Globals ---
let scene, camera, renderer;
let particles, geometry, material;
let handTracker;
let gui;
let targetPositions;
let currentPositions; // For morphing
let basePositions;    // The static shape positions

const clock = new THREE.Clock();

// --- Initialization ---
async function init() {
    // 1. Setup Three.js
    scene = new THREE.Scene();
    
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    document.getElementById('canvas-container').appendChild(renderer.domElement);

    // 2. Setup Particles
    initParticles();

    // 3. Setup UI
    initGUI();

    // 4. Setup Hand Tracker
    handTracker = new HandTracker();
    const trackingReady = await handTracker.init();
    
    const loadingEl = document.getElementById('loading');
    if (trackingReady) {
        loadingEl.style.opacity = 0;
        setTimeout(() => loadingEl.remove(), 500);
    } else {
        loadingEl.innerText = "Failed to load Hand Tracking";
    }

    // 5. Events
    window.addEventListener('resize', onWindowResize);
    document.getElementById('fullscreen-btn').addEventListener('click', toggleFullscreen);

    // 6. Start Loop
    animate();
}

function initParticles() {
    geometry = new THREE.BufferGeometry();
    
    // Initial Shape
    const shapeFn = Shapes[CONFIG.shape] || Shapes.heart;
    basePositions = shapeFn(CONFIG.particleCount);
    
    // We need a clone for current positions to allow morphing/physics
    currentPositions = new Float32Array(basePositions.length);
    currentPositions.set(basePositions);
    
    geometry.setAttribute('position', new THREE.BufferAttribute(currentPositions, 3));
    
    // Store original positions for diffusion calculations
    geometry.setAttribute('basePosition', new THREE.BufferAttribute(basePositions, 3));

    material = new THREE.PointsMaterial({
        color: CONFIG.color,
        size: CONFIG.particleSize,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity: 0.8
    });

    particles = new THREE.Points(geometry, material);
    scene.add(particles);
}

function updateShape(shapeName) {
    if (!Shapes[shapeName]) return;
    
    const newPos = Shapes[shapeName](CONFIG.particleCount);
    
    // Update base positions
    const basePosAttr = geometry.attributes.basePosition;
    basePosAttr.array.set(newPos);
    basePosAttr.needsUpdate = true;
    
    // We don't snap current positions immediately, let them lerp in animate
}

function initGUI() {
    gui = new GUI({ container: document.getElementById('ui-container') });
    
    const shapeFolder = gui.addFolder('Model Selection');
    const shapes = ['heart', 'flower', 'saturn', 'buddha', 'fireworks', 'scania', 'scaniaTruck'];
    shapeFolder.add(CONFIG, 'shape', shapes).name('Shape').onChange(updateShape);
    
    const styleFolder = gui.addFolder('Appearance');
    styleFolder.addColor(CONFIG, 'color').name('Color').onChange(val => {
        material.color.set(val);
    });
    styleFolder.add(CONFIG, 'particleSize', 0.01, 0.5).name('Size').onChange(val => {
        material.size = val;
    });
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen();
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }
}

// --- Animation Loop ---
function animate() {
    requestAnimationFrame(animate);

    const time = clock.getElapsedTime();
    const delta = clock.getDelta();

    // 1. Hand Interaction
    let targetScale = 1;
    let diffusion = 0;
    
    if (handTracker && handTracker.state.isTracking) {
        const { handOpenness, handPosition } = handTracker.state;
        
        // Map hand openness to diffusion/scale
        // Open hand (1.0) -> High Diffusion / Large Scale
        // Closed hand (0.0) -> Compact / Normal Scale
        
        // Let's say:
        // Scale: 1.0 to 2.0 based on openness
        targetScale = 1.0 + handOpenness * 1.5;
        
        // Diffusion: 0 to 0.5 based on openness
        diffusion = handOpenness * 2.0;

        // Position: Follow hand
        // Smooth follow
        particles.position.x += (handPosition.x * 3 - particles.position.x) * 0.1;
        particles.position.y += (handPosition.y * 3 - particles.position.y) * 0.1;
        
        // Rotation based on hand x position? Or just auto-rotate
        particles.rotation.y += 0.005 + (handPosition.x * 0.01);
    } else {
        // Idle animation
        particles.rotation.y += 0.005;
        // Return to center
        particles.position.x += (0 - particles.position.x) * 0.05;
        particles.position.y += (0 - particles.position.y) * 0.05;
    }

    // 2. Update Particles
    const positions = geometry.attributes.position.array;
    const basePos = geometry.attributes.basePosition.array;
    
    for (let i = 0; i < CONFIG.particleCount; i++) {
        const idx = i * 3;
        
        // Base target position
        let tx = basePos[idx];
        let ty = basePos[idx + 1];
        let tz = basePos[idx + 2];

        // Apply Diffusion (noise)
        if (diffusion > 0) {
            // Simple random noise based on index/time to avoid jittery random
            const noiseX = Math.sin(time * 2 + i) * diffusion;
            const noiseY = Math.cos(time * 3 + i) * diffusion;
            const noiseZ = Math.sin(time * 4 + i) * diffusion;
            
            tx += noiseX;
            ty += noiseY;
            tz += noiseZ;
        }

        // Apply Scale
        tx *= targetScale;
        ty *= targetScale;
        tz *= targetScale;

        // Lerp current position to target (Morphing + Response)
        // Lerp factor
        const k = 0.1; 
        
        positions[idx] += (tx - positions[idx]) * k;
        positions[idx + 1] += (ty - positions[idx + 1]) * k;
        positions[idx + 2] += (tz - positions[idx + 2]) * k;
    }
    
    geometry.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
}

// Start
init();

