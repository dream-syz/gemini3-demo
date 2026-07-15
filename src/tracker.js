import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

export class HandTracker {
    constructor() {
        this.handLandmarker = null;
        this.webcamRunning = false;
        this.video = document.getElementById('video');
        this.lastVideoTime = -1;
        this.results = undefined;
        
        // State to be accessed by main app
        this.state = {
            isTracking: false,
            handOpenness: 0, // 0 to 1
            pinchDistance: 0,
            handPosition: { x: 0, y: 0 } // Normalized -1 to 1
        };
    }

    async init() {
        try {
            const vision = await FilesetResolver.forVisionTasks(
                "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.9/wasm"
            );
            
            this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
                baseOptions: {
                    modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
                    delegate: "GPU"
                },
                runningMode: "VIDEO",
                numHands: 1
            });
            
            await this.startWebcam();
            return true;
        } catch (error) {
            console.error("Error initializing HandTracker:", error);
            return false;
        }
    }

    async startWebcam() {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            throw new Error("Browser API navigator.mediaDevices.getUserMedia not available");
        }

        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                width: 640,
                height: 480
            }
        });
        
        this.video.srcObject = stream;
        await this.video.play();
        this.webcamRunning = true;
        
        this.detectLoop();
    }

    detectLoop() {
        if (this.webcamRunning) {
            let startTimeMs = performance.now();
            if (this.video.currentTime !== this.lastVideoTime) {
                this.lastVideoTime = this.video.currentTime;
                this.results = this.handLandmarker.detectForVideo(this.video, startTimeMs);
                this.processResults();
            }
            requestAnimationFrame(() => this.detectLoop());
        }
    }

    processResults() {
        if (this.results && this.results.landmarks && this.results.landmarks.length > 0) {
            this.state.isTracking = true;
            const landmarks = this.results.landmarks[0]; // First hand

            // Calculate Hand Openness
            // Average distance from wrist (0) to finger tips (4, 8, 12, 16, 20)
            const wrist = landmarks[0];
            const tips = [4, 8, 12, 16, 20];
            let totalDist = 0;
            
            tips.forEach(idx => {
                const tip = landmarks[idx];
                const d = Math.sqrt(
                    Math.pow(tip.x - wrist.x, 2) + 
                    Math.pow(tip.y - wrist.y, 2) + 
                    Math.pow(tip.z - wrist.z, 2)
                );
                totalDist += d;
            });
            
            const avgDist = totalDist / 5;
            // Empirically, closed fist is around 0.1-0.2, open palm is 0.4-0.6 (normalized coords)
            // Let's map 0.15 -> 0.45 to 0 -> 1
            this.state.handOpenness = Math.max(0, Math.min(1, (avgDist - 0.15) / 0.3));

            // Calculate Pinch (Thumb Tip 4 to Index Tip 8)
            const thumbTip = landmarks[4];
            const indexTip = landmarks[8];
            const pinchDist = Math.sqrt(
                Math.pow(thumbTip.x - indexTip.x, 2) +
                Math.pow(thumbTip.y - indexTip.y, 2) +
                Math.pow(thumbTip.z - indexTip.z, 2)
            );
            this.state.pinchDistance = pinchDist;

            // Hand Position (Center of palm roughly, or wrist)
            // Mapping video coordinates (0-1) to screen centered coordinates (-1 to 1)
            // Video x is mirrored usually? MediaPipe output might need mirroring check.
            // If we want it to follow hand like a mirror:
            this.state.handPosition.x = (1 - wrist.x) * 2 - 1; 
            this.state.handPosition.y = -(wrist.y * 2 - 1); // Invert Y for 3D world
            
        } else {
            this.state.isTracking = false;
            // Decay values smoothly? Or just keep last?
            // For now, let's keep values but mark tracking as false
        }
    }
}

