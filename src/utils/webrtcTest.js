/**
 * WebRTC Diagnostic Utilities
 * Functions to test WebRTC support and connectivity
 */

/**
 * Test if WebRTC is supported in the browser
 */
export const testWebRTCSupport = () => {
    const results = {
        supported: false,
        RTCPeerConnection: false,
        getUserMedia: false,
        getDisplayMedia: false,
        details: {}
    };

    // Check RTCPeerConnection
    const RTC = window.RTCPeerConnection || 
                window.webkitRTCPeerConnection || 
                window.mozRTCPeerConnection;
    
    results.RTCPeerConnection = !!RTC;
    results.details.RTCPeerConnection = RTC ? 'Available' : 'Not Available';

    // Check getUserMedia
    const mediaDevices = navigator.mediaDevices;
    results.getUserMedia = !!(mediaDevices && mediaDevices.getUserMedia);
    results.details.getUserMedia = results.getUserMedia ? 'Available' : 'Not Available';

    // Check getDisplayMedia (for screen sharing)
    // Note: getDisplayMedia may not be available on mobile devices (iOS/Android)
    // iOS Safari supports it from iOS 14.3+ but with limitations
    // Android Chrome supports it but may require specific conditions
    results.getDisplayMedia = !!(mediaDevices && mediaDevices.getDisplayMedia);
    results.details.getDisplayMedia = results.getDisplayMedia ? 'Available' : 'Not Available (may not be supported on mobile devices)';

    // Overall support
    results.supported = results.RTCPeerConnection && results.getUserMedia;

    return results;
};

/**
 * Test STUN server connectivity
 */
export const testSTUNServer = async (stunServer = 'stun:stun.l.google.com:19302') => {
    return new Promise((resolve) => {
        const RTC = window.RTCPeerConnection || 
                    window.webkitRTCPeerConnection || 
                    window.mozRTCPeerConnection;

        if (!RTC) {
            resolve({
                success: false,
                error: 'RTCPeerConnection not supported'
            });
            return;
        }

        try {
            const pc = new RTC({
                iceServers: [{ urls: stunServer }]
            });

            const timeout = setTimeout(() => {
                pc.close();
                resolve({
                    success: false,
                    error: 'Timeout - STUN server not reachable'
                });
            }, 5000);

            pc.onicecandidate = (event) => {
                if (event.candidate) {
                    clearTimeout(timeout);
                    pc.close();
                    resolve({
                        success: true,
                        candidate: event.candidate,
                        server: stunServer
                    });
                }
            };

            // Create a dummy data channel to trigger ICE gathering
            pc.createDataChannel('test');
            pc.createOffer()
                .then(offer => pc.setLocalDescription(offer))
                .catch(err => {
                    clearTimeout(timeout);
                    pc.close();
                    resolve({
                        success: false,
                        error: err.message
                    });
                });
        } catch (error) {
            resolve({
                success: false,
                error: error.message
            });
        }
    });
};

/**
 * Test TURN server connectivity (if available)
 */
export const testTURNServer = async (turnServer) => {
    if (!turnServer) {
        return {
            success: false,
            error: 'No TURN server provided'
        };
    }

    return new Promise((resolve) => {
        const RTC = window.RTCPeerConnection || 
                    window.webkitRTCPeerConnection || 
                    window.mozRTCPeerConnection;

        if (!RTC) {
            resolve({
                success: false,
                error: 'RTCPeerConnection not supported'
            });
            return;
        }

        try {
            const pc = new RTC({
                iceServers: [turnServer]
            });

            const timeout = setTimeout(() => {
                pc.close();
                resolve({
                    success: false,
                    error: 'Timeout - TURN server not reachable'
                });
            }, 10000);

            pc.onicecandidate = (event) => {
                if (event.candidate && event.candidate.type === 'relay') {
                    clearTimeout(timeout);
                    pc.close();
                    resolve({
                        success: true,
                        candidate: event.candidate,
                        server: turnServer
                    });
                }
            };

            // Create a dummy data channel to trigger ICE gathering
            pc.createDataChannel('test');
            pc.createOffer()
                .then(offer => pc.setLocalDescription(offer))
                .catch(err => {
                    clearTimeout(timeout);
                    pc.close();
                    resolve({
                        success: false,
                        error: err.message
                    });
                });
        } catch (error) {
            resolve({
                success: false,
                error: error.message
            });
        }
    });
};

/**
 * Test media device access
 */
export const testMediaDevices = async () => {
    const results = {
        audio: { available: false, error: null },
        video: { available: false, error: null },
        devices: []
    };

    // Check for media devices
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
        return {
            ...results,
            error: 'MediaDevices API not available'
        };
    }

    try {
        // Enumerate devices
        const devices = await navigator.mediaDevices.enumerateDevices();
        results.devices = devices.map(device => ({
            kind: device.kind,
            label: device.label || 'No label (permission required)',
            deviceId: device.deviceId
        }));

        // Test audio
        try {
            const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            results.audio.available = true;
            audioStream.getTracks().forEach(track => track.stop());
        } catch (audioErr) {
            results.audio.available = false;
            results.audio.error = audioErr.name + ': ' + audioErr.message;
        }

        // Test video
        try {
            const videoStream = await navigator.mediaDevices.getUserMedia({ video: true });
            results.video.available = true;
            videoStream.getTracks().forEach(track => track.stop());
        } catch (videoErr) {
            results.video.available = false;
            results.video.error = videoErr.name + ': ' + videoErr.message;
        }
    } catch (error) {
        return {
            ...results,
            error: error.message
        };
    }

    return results;
};

/**
 * Comprehensive WebRTC diagnostic
 */
export const runWebRTCDiagnostic = async () => {
    const diagnostic = {
        timestamp: new Date().toISOString(),
        browser: {
            userAgent: navigator.userAgent,
            platform: navigator.platform,
            language: navigator.language
        },
        webrtc: testWebRTCSupport(),
        stun: null,
        media: null,
        network: {
            connection: null,
            effectiveType: null
        }
    };

    // Test STUN server
    diagnostic.stun = await testSTUNServer();

    // Test media devices
    diagnostic.media = await testMediaDevices();

    // Get network information (if available)
    if (navigator.connection) {
        diagnostic.network.connection = navigator.connection.effectiveType;
        diagnostic.network.effectiveType = navigator.connection.effectiveType;
    } else if (navigator.mozConnection) {
        diagnostic.network.connection = navigator.mozConnection.effectiveType;
        diagnostic.network.effectiveType = navigator.mozConnection.effectiveType;
    } else if (navigator.webkitConnection) {
        diagnostic.network.connection = navigator.webkitConnection.effectiveType;
        diagnostic.network.effectiveType = navigator.webkitConnection.effectiveType;
    }

    return diagnostic;
};

/**
 * Format diagnostic results for display
 */
export const formatDiagnosticResults = (diagnostic) => {
    const lines = [];

    lines.push('=== WebRTC Diagnostic Results ===');
    lines.push(`Timestamp: ${new Date(diagnostic.timestamp).toLocaleString('th-TH')}`);
    lines.push('');

    lines.push('--- Browser Info ---');
    lines.push(`User Agent: ${diagnostic.browser.userAgent}`);
    lines.push(`Platform: ${diagnostic.browser.platform}`);
    lines.push(`Language: ${diagnostic.browser.language}`);
    lines.push('');

    lines.push('--- WebRTC Support ---');
    lines.push(`RTCPeerConnection: ${diagnostic.webrtc.RTCPeerConnection ? '✅ Available' : '❌ Not Available'}`);
    lines.push(`getUserMedia: ${diagnostic.webrtc.getUserMedia ? '✅ Available' : '❌ Not Available'}`);
    lines.push(`getDisplayMedia: ${diagnostic.webrtc.getDisplayMedia ? '✅ Available' : '⚠️ Not Available'}`);
    if (!diagnostic.webrtc.getDisplayMedia) {
        lines.push('  (หมายเหตุ: getDisplayMedia ใช้สำหรับ Screen Sharing และอาจไม่รองรับบนมือถือ/แท็บเล็ต)');
        lines.push('  - iOS Safari: รองรับตั้งแต่ iOS 14.3+ แต่มีข้อจำกัด');
        lines.push('  - Android Chrome: รองรับแต่ต้องใช้ HTTPS และ user gesture');
        lines.push('  - Desktop: รองรับดีที่สุด (Chrome, Firefox, Edge, Safari)');
    }
    lines.push(`Overall Support: ${diagnostic.webrtc.supported ? '✅ Supported' : '❌ Not Supported'}`);
    lines.push('');

    lines.push('--- STUN Server Test ---');
    if (diagnostic.stun) {
        lines.push(`Status: ${diagnostic.stun.success ? '✅ Connected' : '❌ Failed'}`);
        if (diagnostic.stun.error) {
            lines.push(`Error: ${diagnostic.stun.error}`);
        }
        if (diagnostic.stun.server) {
            lines.push(`Server: ${diagnostic.stun.server}`);
        }
    }
    lines.push('');

    lines.push('--- Media Devices ---');
    if (diagnostic.media) {
        lines.push(`Audio: ${diagnostic.media.audio.available ? '✅ Available' : '❌ Not Available'}`);
        if (diagnostic.media.audio.error) {
            lines.push(`  Error: ${diagnostic.media.audio.error}`);
        }
        lines.push(`Video: ${diagnostic.media.video.available ? '✅ Available' : '❌ Not Available'}`);
        if (diagnostic.media.video.error) {
            lines.push(`  Error: ${diagnostic.media.video.error}`);
        }
        if (diagnostic.media.devices && diagnostic.media.devices.length > 0) {
            lines.push(`Devices Found: ${diagnostic.media.devices.length}`);
            diagnostic.media.devices.forEach((device, index) => {
                lines.push(`  ${index + 1}. ${device.kind}: ${device.label}`);
            });
        }
    }
    lines.push('');

    lines.push('--- Network Info ---');
    if (diagnostic.network.effectiveType) {
        lines.push(`Connection Type: ${diagnostic.network.effectiveType}`);
    } else {
        lines.push('Connection Type: Not Available');
    }
    lines.push('');

    return lines.join('\n');
};

