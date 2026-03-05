/**
 * Sounds and Vibration Module
 * Handles audio feedback and haptic vibration for mobile devices
 */

const SoundManager = {
    // Audio context for generating sounds
    audioContext: null,
    
    // Settings with defaults
    settings: {
        soundEnabled: true,
        vibrationEnabled: true
    },
    
    // Initialize audio context and load settings
    init() {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.loadSettings();
    },
    
    // Load settings from localStorage
    loadSettings() {
        const savedSound = localStorage.getItem('mathit_soundEnabled');
        const savedVibration = localStorage.getItem('mathit_vibrationEnabled');
        
        if (savedSound !== null) {
            this.settings.soundEnabled = savedSound === 'true';
        }
        if (savedVibration !== null) {
            this.settings.vibrationEnabled = savedVibration === 'true';
        }
    },
    
    // Save settings to localStorage
    saveSettings() {
        localStorage.setItem('mathit_soundEnabled', this.settings.soundEnabled.toString());
        localStorage.setItem('mathit_vibrationEnabled', this.settings.vibrationEnabled.toString());
    },
    
    // Toggle sound on/off
    toggleSound() {
        this.settings.soundEnabled = !this.settings.soundEnabled;
        this.saveSettings();
        return this.settings.soundEnabled;
    },
    
    // Toggle vibration on/off
    toggleVibration() {
        this.settings.vibrationEnabled = !this.settings.vibrationEnabled;
        this.saveSettings();
        return this.settings.vibrationEnabled;
    },
    
    // Set sound enabled/disabled
    setSoundEnabled(enabled) {
        this.settings.soundEnabled = enabled;
        this.saveSettings();
    },
    
    // Set vibration enabled/disabled
    setVibrationEnabled(enabled) {
        this.settings.vibrationEnabled = enabled;
        this.saveSettings();
    },
    
    // Resume audio context (needed for mobile browsers after user interaction)
    resume() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    },
    
    // Play correct answer sound - happy chime
    playCorrect() {
        if (!this.settings.soundEnabled) return;
        
        this.resume();
        if (!this.audioContext) this.init();
        
        const ctx = this.audioContext;
        const now = ctx.currentTime;
        
        // Create a happy chime sound
        const frequencies = [523.25, 659.25, 783.99]; // C5, E5, G5
        
        frequencies.forEach((freq, i) => {
            const oscillator = ctx.createOscillator();
            const gainNode = ctx.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(ctx.destination);
            
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(freq, now + i * 0.1);
            
            gainNode.gain.setValueAtTime(0.3, now + i * 0.1);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.3);
            
            oscillator.start(now + i * 0.1);
            oscillator.stop(now + i * 0.1 + 0.3);
        });
        
        // Vibrate on mobile
        this.vibrate(50);
    },
    
    // Play wrong answer sound - gentle buzz
    playWrong() {
        if (!this.settings.soundEnabled) return;
        
        this.resume();
        if (!this.audioContext) this.init();
        
        const ctx = this.audioContext;
        const now = ctx.currentTime;
        
        // Create a gentle buzz sound
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(200, now);
        oscillator.frequency.linearRampToValueAtTime(150, now + 0.3);
        
        gainNode.gain.setValueAtTime(0.2, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        
        oscillator.start(now);
        oscillator.stop(now + 0.3);
        
        // Vibrate on mobile - longer pattern
        this.vibrate([100, 50, 100]);
    },
    
    // Play tick sound for timer warning
    playTick() {
        if (!this.settings.soundEnabled) return;
        
        this.resume();
        if (!this.audioContext) this.init();
        
        const ctx = this.audioContext;
        const now = ctx.currentTime;
        
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(800, now);
        
        gainNode.gain.setValueAtTime(0.1, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
        
        oscillator.start(now);
        oscillator.stop(now + 0.05);
    },
    
    // Play game complete celebration sound
    playComplete() {
        if (!this.settings.soundEnabled) return;
        
        this.resume();
        if (!this.audioContext) this.init();
        
        const ctx = this.audioContext;
        const now = ctx.currentTime;
        
        // Create a celebration melody
        const notes = [
            { freq: 523.25, time: 0 },      // C5
            { freq: 587.33, time: 0.1 },    // D5
            { freq: 659.25, time: 0.2 },    // E5
            { freq: 783.99, time: 0.3 },    // G5
            { freq: 1046.50, time: 0.5 }    // C6
        ];
        
        notes.forEach(note => {
            const oscillator = ctx.createOscillator();
            const gainNode = ctx.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(ctx.destination);
            
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(note.freq, now + note.time);
            
            gainNode.gain.setValueAtTime(0.3, now + note.time);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + note.time + 0.4);
            
            oscillator.start(now + note.time);
            oscillator.stop(now + note.time + 0.4);
        });
        
        // Celebration vibration pattern
        this.vibrate([50, 50, 50, 50, 100]);
    },
    
    // Play click sound for buttons
    playClick() {
        if (!this.settings.soundEnabled) return;
        
        this.resume();
        if (!this.audioContext) this.init();
        
        const ctx = this.audioContext;
        const now = ctx.currentTime;
        
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(600, now);
        
        gainNode.gain.setValueAtTime(0.15, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
        
        oscillator.start(now);
        oscillator.stop(now + 0.05);
    },
    
    // Vibrate device (mobile)
    vibrate(pattern) {
        if (this.settings.vibrationEnabled && navigator.vibrate) {
            navigator.vibrate(pattern);
        }
    }
};

// Export for use in other modules
window.SoundManager = SoundManager;