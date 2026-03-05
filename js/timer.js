/**
 * Timer Module
 * Handles countdown timer for each question
 */

const Timer = {
    duration: 15,           // Default duration in seconds
    timeRemaining: 15,      // Current time remaining
    interval: null,         // Interval reference
    onTick: null,           // Callback for each tick
    onWarning: null,        // Callback when time is low (5 seconds)
    onExpire: null,         // Callback when timer expires
    isRunning: false,       // Timer state
    warningThreshold: 5,    // Seconds remaining to trigger warning
    tickSoundPlayed: false, // Track if tick sound was played
    
    // Initialize timer
    init(duration, callbacks = {}) {
        this.duration = duration;
        this.timeRemaining = duration;
        this.onTick = callbacks.onTick || null;
        this.onWarning = callbacks.onWarning || null;
        this.onExpire = callbacks.onExpire || null;
        this.tickSoundPlayed = false;
    },
    
    // Start the timer
    start() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.timeRemaining = this.duration;
        this.tickSoundPlayed = false;
        
        // Update immediately
        this.update();
        
        // Start interval
        this.interval = setInterval(() => {
            this.timeRemaining--;
            this.update();
            
            // Check for warning
            if (this.timeRemaining === this.warningThreshold && this.onWarning) {
                this.onWarning();
            }
            
            // Play tick sound in last 3 seconds
            if (this.timeRemaining <= 3 && this.timeRemaining > 0) {
                if (window.SoundManager) {
                    SoundManager.playTick();
                }
            }
            
            // Check if expired
            if (this.timeRemaining <= 0) {
                this.stop();
                if (this.onExpire) {
                    this.onExpire();
                }
            }
        }, 1000);
    },
    
    // Stop the timer
    stop() {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
        this.isRunning = false;
    },
    
    // Pause the timer
    pause() {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
    },
    
    // Resume the timer
    resume() {
        if (this.isRunning && !this.interval && this.timeRemaining > 0) {
            this.interval = setInterval(() => {
                this.timeRemaining--;
                this.update();
                
                if (this.timeRemaining === this.warningThreshold && this.onWarning) {
                    this.onWarning();
                }
                
                if (this.timeRemaining <= 3 && this.timeRemaining > 0) {
                    if (window.SoundManager) {
                        SoundManager.playTick();
                    }
                }
                
                if (this.timeRemaining <= 0) {
                    this.stop();
                    if (this.onExpire) {
                        this.onExpire();
                    }
                }
            }, 1000);
        }
    },
    
    // Reset the timer
    reset() {
        this.stop();
        this.timeRemaining = this.duration;
        this.tickSoundPlayed = false;
        this.update();
    },
    
    // Update the display
    update() {
        if (this.onTick) {
            this.onTick(this.timeRemaining, this.duration);
        }
    },
    
    // Get formatted time (MM:SS)
    getFormattedTime() {
        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = this.timeRemaining % 60;
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    },
    
    // Get percentage remaining
    getPercentage() {
        return (this.timeRemaining / this.duration) * 100;
    },
    
    // Check if timer is currently running
    isActive() {
        return this.isRunning;
    },
    
    // Get elapsed time
    getElapsed() {
        return this.duration - this.timeRemaining;
    }
};

// Export for use in other modules
window.Timer = Timer;