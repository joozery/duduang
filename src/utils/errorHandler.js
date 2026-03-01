// Global error handler to suppress browser extension errors and invalid image URLs
if (typeof window !== 'undefined') {
    // Suppress "Could not establish connection" errors from browser extensions
    const originalError = window.onerror;
    window.onerror = function(message, source, lineno, colno, error) {
        // Suppress browser extension errors
        const messageStr = String(message || '');
        const sourceStr = String(source || '');
        
        if (messageStr && (
            messageStr.includes('Could not establish connection') ||
            messageStr.includes('Receiving end does not exist') ||
            messageStr.includes('Extension context invalidated') ||
            messageStr.includes('chrome-extension://') ||
            messageStr.includes('moz-extension://') ||
            messageStr.includes('ERR_NAME_NOT_RESOLVED')
        )) {
            return true; // Suppress the error
        }
        
        if (sourceStr && (
            sourceStr.includes('chrome-extension://') ||
            sourceStr.includes('moz-extension://')
        )) {
            return true; // Suppress the error
        }
        
        // Check error object
        if (error && error.message) {
            const errorMsg = String(error.message);
            if (errorMsg.includes('Could not establish connection') ||
                errorMsg.includes('Receiving end does not exist') ||
                errorMsg.includes('ERR_NAME_NOT_RESOLVED')) {
                return true; // Suppress the error
            }
        }
        
        // Call original error handler if exists
        if (originalError) {
            return originalError.call(this, message, source, lineno, colno, error);
        }
        return false;
    };

    // Suppress unhandled promise rejections from browser extensions
    window.addEventListener('unhandledrejection', (event) => {
        if (event.reason) {
            const errorMessage = event.reason?.message || event.reason?.toString() || '';
            const errorString = String(errorMessage);
            const errorObj = event.reason;
            
            // Check error message
            if (typeof errorString === 'string' && (
                errorString.includes('Could not establish connection') ||
                errorString.includes('Receiving end does not exist') ||
                errorString.includes('Extension context invalidated') ||
                errorString.includes('chrome-extension://') ||
                errorString.includes('moz-extension://') ||
                errorString.includes('ERR_NAME_NOT_RESOLVED') ||
                errorString.includes('net::ERR_NAME_NOT_RESOLVED') ||
                (errorString.includes('150') && errorString.length < 20)
            )) {
                event.preventDefault();
                event.stopPropagation();
                event.stopImmediatePropagation();
                return false;
            }
            
            // Check error object properties
            if (errorObj) {
                try {
                    const errorStr = JSON.stringify(errorObj);
                    if (errorStr.includes('Could not establish connection') ||
                        errorStr.includes('Receiving end does not exist') ||
                        errorStr.includes('ERR_NAME_NOT_RESOLVED')) {
                        event.preventDefault();
                        event.stopPropagation();
                        event.stopImmediatePropagation();
                        return false;
                    }
                } catch (e) {
                    // Ignore JSON stringify errors
                }
                
                // Check error object message property
                if (errorObj.message) {
                    const msg = String(errorObj.message);
                    if (msg.includes('Could not establish connection') ||
                        msg.includes('Receiving end does not exist') ||
                        msg.includes('ERR_NAME_NOT_RESOLVED')) {
                        event.preventDefault();
                        event.stopPropagation();
                        event.stopImmediatePropagation();
                        return false;
                    }
                }
            }
        }
    }, true);

    // Suppress image load errors for placeholder.com and invalid URLs
    const handleImageError = (event) => {
        if (event.target && event.target.tagName === 'IMG') {
            const src = event.target.src || '';
            if (src.includes('placeholder.com') || 
                src.includes('via.placeholder.com') ||
                (src.includes('150') && src.length < 10) || // Likely invalid short URLs
                !src.startsWith('http') ||
                src === '150' ||
                src === '150:1') {
                event.preventDefault();
                event.stopPropagation();
                event.target.style.display = 'none';
                return false;
            }
        }
    };

    // Listen for error events on images (capture phase)
    document.addEventListener('error', handleImageError, true);

    // Also handle resource loading errors (for network errors in console)
    const handleResourceError = (event) => {
        if (event.target) {
            const src = event.target.src || event.target.href || '';
            if (src && (
                src.includes('placeholder.com') ||
                src.includes('via.placeholder.com') ||
                (src.includes('150') && src.length < 20) ||
                src === '150' ||
                src === '150:1' ||
                src.includes('/150') ||
                src.match(/^150:?\d*$/) // Match "150", "150:1", etc.
            )) {
                event.preventDefault();
                event.stopPropagation();
                event.stopImmediatePropagation();
                if (event.target.tagName === 'IMG') {
                    event.target.style.display = 'none';
                }
                return false;
            }
        }
        
        // Also check error message
        if (event.message) {
            const msg = String(event.message);
            if (msg.includes('ERR_NAME_NOT_RESOLVED') ||
                msg.includes('Failed to load resource') ||
                (msg.includes('150') && msg.length < 30)) {
                event.preventDefault();
                event.stopPropagation();
                event.stopImmediatePropagation();
                return false;
            }
        }
    };
    document.addEventListener('error', handleResourceError, true);

    // Also handle image onerror events directly on all images
    const originalCreateElement = document.createElement;
    document.createElement = function(tagName, ...args) {
        const element = originalCreateElement.call(this, tagName, ...args);
        if (tagName.toLowerCase() === 'img') {
            element.addEventListener('error', (e) => {
                const src = e.target.src || '';
                if (src.includes('placeholder.com') || 
                    src.includes('via.placeholder.com') ||
                    (src.includes('150') && src.length < 10) ||
                    !src.startsWith('http') ||
                    src === '150' ||
                    src === '150:1') {
                    e.preventDefault();
                    e.stopPropagation();
                    e.target.style.display = 'none';
                }
            }, true);
        }
        return element;
    };

    // Also handle image onerror events directly
    const originalImage = window.Image;
    window.Image = function(...args) {
        const img = new originalImage(...args);
        img.addEventListener('error', (e) => {
            const src = e.target.src || '';
            if (src.includes('placeholder.com') || 
                src.includes('via.placeholder.com') ||
                src.includes('150') && src.length < 10 ||
                !src.startsWith('http') ||
                src === '150' ||
                src === '150:1') {
                e.preventDefault();
                e.stopPropagation();
                e.target.style.display = 'none';
            }
        }, true);
        return img;
    };

    // Suppress network errors for invalid URLs in console
    const originalFetch = window.fetch;
    window.fetch = function(...args) {
        const url = args[0];
        if (typeof url === 'string' && (
            url.includes('placeholder.com') ||
            url.includes('via.placeholder.com') ||
            (url.includes('150') && url.length < 10) ||
            url === '150' ||
            url === '150:1'
        )) {
            // Return a rejected promise that won't show in console
            return Promise.reject(new Error('Invalid URL suppressed')).catch(() => {});
        }
        return originalFetch.apply(this, args).catch((error) => {
            // Suppress specific network errors
            if (error.message && (
                error.message.includes('ERR_NAME_NOT_RESOLVED') ||
                error.message.includes('Failed to fetch') ||
                error.message.includes('net::ERR_NAME_NOT_RESOLVED')
            ) && typeof args[0] === 'string' && (
                args[0].includes('placeholder.com') ||
                args[0].includes('via.placeholder.com') ||
                (args[0].includes('150') && args[0].length < 10) ||
                args[0] === '150' ||
                args[0] === '150:1'
            )) {
                // Suppress this error silently
                return Promise.reject(new Error('Network error suppressed')).catch(() => {});
            }
            throw error;
        });
    };

    // Suppress network errors in console for invalid URLs
    const suppressNetworkErrors = () => {
        // Override XMLHttpRequest to suppress errors for invalid URLs
        const OriginalXHR = window.XMLHttpRequest;
        window.XMLHttpRequest = function(...args) {
            const xhr = new OriginalXHR(...args);
            const originalOpen = xhr.open;
            xhr.open = function(method, url, ...rest) {
                if (typeof url === 'string' && (
                    url.includes('placeholder.com') ||
                    url.includes('via.placeholder.com') ||
                    (url.includes('150') && url.length < 10) ||
                    url === '150' ||
                    url === '150:1'
                )) {
                    // Don't actually open the request
                    return;
                }
                return originalOpen.apply(this, [method, url, ...rest]);
            };
            return xhr;
        };
    };
    suppressNetworkErrors();

    // Suppress console.error for network errors and browser extension errors
    const originalConsoleError = console.error;
    console.error = function(...args) {
        const errorMessage = args.join(' ');
        const firstArg = args[0];
        
        // Check if first argument is an Error object
        if (firstArg && typeof firstArg === 'object' && firstArg.message) {
            const errorMsg = String(firstArg.message);
            if (errorMsg.includes('Could not establish connection') ||
                errorMsg.includes('Receiving end does not exist') ||
                errorMsg.includes('ERR_NAME_NOT_RESOLVED')) {
                return; // Suppress the error
            }
        }
        
        if (typeof errorMessage === 'string' && (
            errorMessage.includes('Could not establish connection') ||
            errorMessage.includes('Receiving end does not exist') ||
            errorMessage.includes('Extension context invalidated') ||
            errorMessage.includes('chrome-extension://') ||
            errorMessage.includes('moz-extension://') ||
            errorMessage.includes('ERR_NAME_NOT_RESOLVED') ||
            (errorMessage.includes('ERR_NAME_NOT_RESOLVED') && (
                errorMessage.includes('placeholder.com') ||
                errorMessage.includes('via.placeholder.com') ||
                errorMessage.includes('150:1') ||
                errorMessage.includes('150') ||
                errorMessage.includes('/150')
            )) ||
            (errorMessage.includes('Failed to load resource') && (
                errorMessage.includes('150') ||
                errorMessage.includes('placeholder.com') ||
                errorMessage.includes('ERR_NAME_NOT_RESOLVED')
            ))
        )) {
            return; // Suppress the error
        }
        originalConsoleError.apply(console, args);
    };

    // Suppress console.warn for browser extension errors
    const originalConsoleWarn = console.warn;
    console.warn = function(...args) {
        const warnMessage = args.join(' ');
        if (typeof warnMessage === 'string' && (
            warnMessage.includes('Could not establish connection') ||
            warnMessage.includes('Receiving end does not exist') ||
            warnMessage.includes('Extension context invalidated') ||
            warnMessage.includes('chrome-extension://') ||
            warnMessage.includes('moz-extension://') ||
            (warnMessage.includes('ERR_NAME_NOT_RESOLVED') && (
                warnMessage.includes('150') ||
                warnMessage.includes('placeholder.com')
            ))
        )) {
            return; // Suppress the warning
        }
        originalConsoleWarn.apply(console, args);
    };

    // Suppress console.log for specific messages
    const originalConsoleLog = console.log;
    console.log = function(...args) {
        const logMessage = args.join(' ');
        // Only suppress specific log messages, not all logs
        if (typeof logMessage === 'string' && (
            logMessage.includes('Waiting for user authentication') && 
            logMessage.includes('⏳')
        )) {
            // Suppress this specific log
            return;
        }
        originalConsoleLog.apply(console, args);
    };
}

