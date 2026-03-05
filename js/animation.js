/**
 * Animation Module
 * Handles the intro animation sequence
 */

const Animation = {
    duration: 13000,       // Total animation duration (13 seconds)
    isComplete: false,     // Animation state
    timeout: null,         // Main timeout reference
    onComplete: null,      // Callback when animation completes
    
    // Initialize animation
    init(callback) {
        this.onComplete = callback;
    },
    
    // Start the animation
    start() {
        this.isComplete = false;
        
        // Animation is now CSS-driven, just wait for completion
        // Set timeout for auto-transition
        this.timeout = setTimeout(() => {
            this.complete();
        }, this.duration);
    },
    
    // Skip animation
    skip() {
        this.complete();
    },
    
    // Complete animation and call callback
    complete() {
        if (this.isComplete) return;
        
        this.isComplete = true;
        
        // Clear any pending timeouts
        if (this.timeout) {
            clearTimeout(this.timeout);
            this.timeout = null;
        }
        
        // Call the completion callback
        if (this.onComplete) {
            this.onComplete();
        }
    },
    
    // Stop and cleanup
    stop() {
        if (this.timeout) {
            clearTimeout(this.timeout);
            this.timeout = null;
        }
        this.isComplete = false;
    },
    
    // Reset animation state
    reset() {
        this.stop();
        this.isComplete = false;
    }
};

// Export for use in other modules
window.Animation = Animation;