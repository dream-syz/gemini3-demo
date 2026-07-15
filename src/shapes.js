import * as THREE from 'three';

// Helper to add points in a box volume
function addBox(positions, count, center, size) {
    for(let i=0; i<count; i++) {
        const x = (Math.random() - 0.5) * size.x + center.x;
        const y = (Math.random() - 0.5) * size.y + center.y;
        const z = (Math.random() - 0.5) * size.z + center.z;
        positions.push(x, y, z);
    }
}

// Helper to add points in a cylinder volume (horizontal or vertical)
function addCylinder(positions, count, center, radius, length, axis = 'z') {
    for(let i=0; i<count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random()) * radius;
        const h = (Math.random() - 0.5) * length;
        
        let x, y, z;
        if(axis === 'x') {
            x = h + center.x;
            y = r * Math.sin(angle) + center.y;
            z = r * Math.cos(angle) + center.z;
        } else { // z
            x = r * Math.cos(angle) + center.x;
            y = r * Math.sin(angle) + center.y;
            z = h + center.z;
        }
        positions.push(x, y, z);
    }
}

// Simple 5x7 bitmap font
const FONT_MAP = {
    S: [0x0E, 0x11, 0x10, 0x0E, 0x01, 0x11, 0x0E],
    C: [0x0E, 0x11, 0x10, 0x10, 0x10, 0x11, 0x0E],
    A: [0x04, 0x0A, 0x11, 0x1F, 0x11, 0x11, 0x11],
    N: [0x11, 0x19, 0x15, 0x13, 0x11, 0x11, 0x11],
    I: [0x0E, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0E]
};

function getTextVoxels(text) {
    const voxels = [];
    let xOffset = 0;
    const spacing = 2; // Space between letters
    
    for (const char of text) {
        const map = FONT_MAP[char];
        if (map) {
            for (let r = 0; r < 7; r++) {
                const row = map[r];
                for (let c = 0; c < 5; c++) {
                    if ((row >> (4 - c)) & 1) {
                        // y is inverted (row 0 is top)
                        voxels.push({ x: xOffset + c, y: 6 - r });
                    }
                }
            }
        }
        xOffset += 5 + spacing;
    }
    return { voxels, width: xOffset - spacing, height: 7 };
}

export const Shapes = {
    sphere: (count, radius = 1) => {
        const positions = [];
        for (let i = 0; i < count; i++) {
            const phi = Math.acos(-1 + (2 * i) / count);
            const theta = Math.sqrt(count * Math.PI) * phi;
            
            const x = radius * Math.cos(theta) * Math.sin(phi);
            const y = radius * Math.sin(theta) * Math.sin(phi);
            const z = radius * Math.cos(phi);
            
            positions.push(x, y, z);
        }
        return new Float32Array(positions);
    },

    heart: (count, scale = 1) => {
        const positions = [];
        for (let i = 0; i < count; i++) {
            const t = Math.random() * Math.PI * 2;
            const r = Math.sqrt(Math.random()); 
            const x = 16 * Math.pow(Math.sin(t), 3);
            const y = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t);
            const z = (Math.random() - 0.5) * 4;
            positions.push(x * scale * 0.1, y * scale * 0.1, z * scale * 0.1);
        }
        return new Float32Array(positions);
    },

    flower: (count, scale = 1) => {
        const positions = [];
        for (let i = 0; i < count; i++) {
            const u = Math.random();
            const v = Math.random();
            const theta = 2 * Math.PI * u;
            const phi = Math.PI * v;
            const k = 4; 
            const r = Math.sin(k * theta) + 0.5;
            const x = r * Math.sin(phi) * Math.cos(theta);
            const y = r * Math.sin(phi) * Math.sin(theta);
            const z = r * Math.cos(phi);
            positions.push(x * scale, y * scale, z * scale);
        }
        return new Float32Array(positions);
    },

    saturn: (count, scale = 1) => {
        const positions = [];
        const planetRatio = 0.4;
        const ringCount = Math.floor(count * (1 - planetRatio));
        const planetCount = count - ringCount;
        
        for (let i = 0; i < planetCount; i++) {
            const phi = Math.acos(-1 + (2 * i) / planetCount);
            const theta = Math.sqrt(planetCount * Math.PI) * phi;
            const x = Math.cos(theta) * Math.sin(phi);
            const y = Math.sin(theta) * Math.sin(phi);
            const z = Math.cos(phi);
            positions.push(x * scale * 0.8, y * scale * 0.8, z * scale * 0.8);
        }

        for (let i = 0; i < ringCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = 1.2 + Math.random() * 0.8;
            const x = Math.cos(angle) * dist;
            const z = Math.sin(angle) * dist;
            const y = (Math.random() - 0.5) * 0.1;
            positions.push(x * scale, y * scale, z * scale);
        }
        return new Float32Array(positions);
    },

    buddha: (count, scale = 1) => {
        const positions = [];
        const headCount = Math.floor(count * 0.15);
        for(let i=0; i<headCount; i++) {
            const phi = Math.acos(-1 + (2 * i) / headCount);
            const theta = Math.sqrt(headCount * Math.PI) * phi;
            const x = 0.6 * Math.cos(theta) * Math.sin(phi);
            const y = 0.6 * Math.sin(theta) * Math.sin(phi) + 1.2;
            const z = 0.6 * Math.cos(phi);
            positions.push(x * scale, y * scale, z * scale);
        }

        const bodyCount = Math.floor(count * 0.4);
        for(let i=0; i<bodyCount; i++) {
            const phi = Math.acos(-1 + (2 * i) / bodyCount);
            const theta = Math.sqrt(bodyCount * Math.PI) * phi;
            const x = 0.9 * Math.cos(theta) * Math.sin(phi);
            const y = 1.0 * Math.sin(theta) * Math.sin(phi);
            const z = 0.7 * Math.cos(phi);
            positions.push(x * scale, y * scale, z * scale);
        }

        const baseCount = count - headCount - bodyCount;
        for(let i=0; i<baseCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const r = Math.sqrt(Math.random()) * 1.5;
            const x = r * Math.cos(angle);
            const z = r * Math.sin(angle);
            const y = -0.8 + (Math.random() * 0.5); 
            positions.push(x * scale, y * scale, z * scale);
        }
        return new Float32Array(positions);
    },
    
    fireworks: (count, scale = 1) => {
        const positions = [];
        for (let i = 0; i < count; i++) {
            const u = Math.random();
            const v = Math.random();
            const theta = 2 * Math.PI * u;
            const phi = Math.acos(2 * v - 1);
            const r = Math.cbrt(Math.random()) * scale;
            const x = r * Math.sin(phi) * Math.cos(theta);
            const y = r * Math.sin(phi) * Math.sin(theta);
            const z = r * Math.cos(phi);
            positions.push(x, y, z);
        }
        return new Float32Array(positions);
    },

    // 3D Text: SCANIA
    scania: (count, scale = 1) => {
        const positions = [];
        const { voxels, width, height } = getTextVoxels("SCANIA");
        
        // Center the text
        const cx = width / 2;
        const cy = height / 2;
        
        const pointsPerVoxel = Math.ceil(count / voxels.length);
        const depth = 2.0; // Thickness of the letters
        
        // Distribute points
        for (let i = 0; i < count; i++) {
            // Pick a random voxel
            const v = voxels[Math.floor(Math.random() * voxels.length)];
            
            // Jitter within voxel + depth
            const x = (v.x - cx + (Math.random() - 0.5)) * 0.3; // scale down horizontal
            const y = (v.y - cy + (Math.random() - 0.5)) * 0.3; // scale down vertical
            const z = (Math.random() - 0.5) * depth * 0.3; // Depth
            
            positions.push(x * scale, y * scale, z * scale);
        }
        return new Float32Array(positions);
    },

    scaniaTruck: (count, scale = 1) => {
        const positions = [];
        // Full Truck with Trailer
        
        const tractorRatio = 0.3;
        const trailerRatio = 0.7;
        
        const tractorCount = Math.floor(count * tractorRatio);
        const trailerCount = count - tractorCount;

        // Tractor
        const cabCount = Math.floor(tractorCount * 0.5);
        const chassisCount = Math.floor(tractorCount * 0.3);
        const wCount = Math.floor((tractorCount - cabCount - chassisCount) / 4);

        addBox(positions, cabCount, {x: 1.5, y: 0.6, z: 0}, {x: 1.0, y: 1.4, z: 1.8});
        addBox(positions, chassisCount, {x: 0.5, y: -0.3, z: 0}, {x: 3.0, y: 0.4, z: 1.6});
        
        const wRadius = 0.35;
        const wWidth = 0.2;
        addCylinder(positions, wCount, {x: 1.9, y: -0.5, z: 0.8}, wRadius, wWidth, 'z');
        addCylinder(positions, wCount, {x: 1.9, y: -0.5, z: -0.8}, wRadius, wWidth, 'z');
        addCylinder(positions, wCount, {x: 0.0, y: -0.5, z: 0.8}, wRadius, wWidth, 'z');
        addCylinder(positions, wCount, {x: 0.0, y: -0.5, z: -0.8}, wRadius, wWidth, 'z');

        // Trailer
        const trailerBoxCount = Math.floor(trailerCount * 0.8);
        const trailerWheelCount = trailerCount - trailerBoxCount;
        
        addBox(positions, trailerBoxCount, {x: -2.0, y: 0.7, z: 0}, {x: 4.5, y: 2.4, z: 1.8});
        
        const twCount = Math.floor(trailerWheelCount / 4);
        addCylinder(positions, twCount, {x: -3.0, y: -0.5, z: 0.8}, wRadius, wWidth, 'z');
        addCylinder(positions, twCount, {x: -3.0, y: -0.5, z: -0.8}, wRadius, wWidth, 'z');
        addCylinder(positions, twCount, {x: -3.8, y: -0.5, z: 0.8}, wRadius, wWidth, 'z');
        addCylinder(positions, twCount, {x: -3.8, y: -0.5, z: -0.8}, wRadius, wWidth, 'z');

        const res = new Float32Array(positions.map(v => v * scale * 0.8)); 
        return res;
    }
};
