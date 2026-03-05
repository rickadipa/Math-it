/**
 * Math-It Main Application
 * Handles game flow, screen navigation, and user interactions
 */

const App = {
    // Game state
    state: {
        playerName: '',
        grade: 2,
        questionCount: 5,
        timePerQuestion: 15,
        subject: 'plus',
        currentQuestion: 0,
        score: 0,
        totalQuestions: 0,
        startTime: null,
        totalTime: 0,
        questions: [],
        hasAnswered: false,
        questionHistory: [] // Track all answers for review
    },

    // DOM element references
    elements: {},

    // Initialize the application
    init() {
        this.cacheElements();
        this.loadSavedName();
        this.bindEvents();
        this.startIntroAnimation();
    },

    // Cache DOM elements
    cacheElements() {
        this.elements = {
            // Screens
            screenIntro: document.getElementById('screen-intro'),
            screenName: document.getElementById('screen-name'),
            screenSettings: document.getElementById('screen-settings'),
            screenGame: document.getElementById('screen-game'),
            screenResults: document.getElementById('screen-results'),

            // Intro
            skipBtn: document.getElementById('skip-btn'),

            // Name entry
            playerNameInput: document.getElementById('player-name'),
            nameNextBtn: document.getElementById('name-next-btn'),

            // Settings
            gradeCards: document.getElementById('grade-cards'),
            questionsCards: document.getElementById('questions-cards'),
            timeCards: document.getElementById('time-cards'),
            subjectCards: document.getElementById('subject-cards'),
            startGameBtn: document.getElementById('start-game-btn'),

            // Game
            questionCounter: document.getElementById('question-counter'),
            timerFill: document.getElementById('timer-fill'),
            timerText: document.getElementById('timer-text'),
            questionDisplay: document.getElementById('question-display'),
            answersGrid: document.getElementById('answers-grid'),
            answerBtns: document.querySelectorAll('.answer-btn'),

            // Results
            resultsContainer: document.getElementById('results-container'),
            resultName: document.getElementById('result-name'),
            resultGrade: document.getElementById('result-grade'),
            scoreCorrect: document.getElementById('score-correct'),
            scoreTotal: document.getElementById('score-total'),
            totalTime: document.getElementById('total-time'),
            snapshotBtn: document.getElementById('snapshot-btn'),
            playAgainBtn: document.getElementById('play-again-btn'),
            reviewBtn: document.getElementById('review-btn'),

            // Review Modal
            reviewModal: document.getElementById('review-modal'),
            closeReviewBtn: document.getElementById('close-review-btn'),
            reviewList: document.getElementById('review-list'),

            // Question Detail Modal
            questionDetailModal: document.getElementById('question-detail-modal'),
            closeDetailBtn: document.getElementById('close-detail-btn'),
            detailQuestionNumber: document.getElementById('detail-question-number'),
            detailQuestionText: document.getElementById('detail-question-text'),
            detailQuestionVisual: document.getElementById('detail-question-visual'),
            detailAnswers: document.getElementById('detail-answers'),
            detailExplanation: document.getElementById('detail-explanation'),
            detailPrevBtn: document.getElementById('detail-prev-btn'),
            detailNextBtn: document.getElementById('detail-next-btn'),

            // Game Settings Modal
            gameSettingsBtn: document.getElementById('game-settings-btn'),
            gameSettingsModal: document.getElementById('game-settings-modal'),
            closeGameSettingsBtn: document.getElementById('close-game-settings-btn'),
            soundToggle: document.getElementById('sound-toggle'),
            vibrationToggle: document.getElementById('vibration-toggle'),
            resumeGameBtn: document.getElementById('resume-game-btn')
        };
    },

    // Load saved name from localStorage
    loadSavedName() {
        const savedName = localStorage.getItem('mathit_playerName');
        if (savedName) {
            this.state.playerName = savedName;
            this.elements.playerNameInput.value = savedName;
            this.elements.nameNextBtn.disabled = false;
        }
    },

    // Bind event listeners
    bindEvents() {
        // Skip intro button
        this.elements.skipBtn.addEventListener('click', () => {
            if (window.SoundManager) SoundManager.playClick();
            Animation.skip();
        });

        // Name input
        this.elements.playerNameInput.addEventListener('input', (e) => {
            const value = e.target.value.trim();
            this.elements.nameNextBtn.disabled = value.length === 0;
        });

        // Name next button
        this.elements.nameNextBtn.addEventListener('click', () => {
            this.state.playerName = this.elements.playerNameInput.value.trim();
            localStorage.setItem('mathit_playerName', this.state.playerName);
            if (window.SoundManager) SoundManager.playClick();
            this.showScreen('settings');
        });

        // Card selection for settings
        this.bindCardSelection(this.elements.gradeCards, 'grade');
        this.bindCardSelection(this.elements.questionsCards, 'questionCount');
        this.bindCardSelection(this.elements.timeCards, 'timePerQuestion');
        this.bindCardSelection(this.elements.subjectCards, 'subject');

        // Start game button
        this.elements.startGameBtn.addEventListener('click', () => {
            if (window.SoundManager) SoundManager.playClick();
            this.startGame();
        });

        // Answer buttons
        this.elements.answerBtns.forEach((btn, index) => {
            btn.addEventListener('click', () => {
                this.handleAnswer(index);
            });
        });

        // Snapshot button
        this.elements.snapshotBtn.addEventListener('click', () => {
            if (window.SoundManager) SoundManager.playClick();
            this.takeSnapshot();
        });

        // Play again button
        this.elements.playAgainBtn.addEventListener('click', () => {
            if (window.SoundManager) SoundManager.playClick();
            this.playAgain();
        });

        // Review button
        this.elements.reviewBtn.addEventListener('click', () => {
            if (window.SoundManager) SoundManager.playClick();
            this.showReviewModal();
        });

        // Close review modal
        this.elements.closeReviewBtn.addEventListener('click', () => {
            if (window.SoundManager) SoundManager.playClick();
            this.hideReviewModal();
        });

        // Close detail modal
        this.elements.closeDetailBtn.addEventListener('click', () => {
            if (window.SoundManager) SoundManager.playClick();
            this.hideDetailModal();
        });

        // Detail navigation
        this.elements.detailPrevBtn.addEventListener('click', () => {
            if (window.SoundManager) SoundManager.playClick();
            this.showDetailQuestion(this.currentDetailIndex - 1);
        });

        this.elements.detailNextBtn.addEventListener('click', () => {
            if (window.SoundManager) SoundManager.playClick();
            this.showDetailQuestion(this.currentDetailIndex + 1);
        });

        // Close modals on backdrop click
        this.elements.reviewModal.addEventListener('click', (e) => {
            if (e.target === this.elements.reviewModal) {
                this.hideReviewModal();
            }
        });

        this.elements.questionDetailModal.addEventListener('click', (e) => {
            if (e.target === this.elements.questionDetailModal) {
                this.hideDetailModal();
            }
        });

        // Game settings button
        this.elements.gameSettingsBtn.addEventListener('click', () => {
            if (window.SoundManager) SoundManager.playClick();
            this.showGameSettingsModal();
        });

        // Close game settings modal
        this.elements.closeGameSettingsBtn.addEventListener('click', () => {
            if (window.SoundManager) SoundManager.playClick();
            this.hideGameSettingsModal();
        });

        // Resume game button
        this.elements.resumeGameBtn.addEventListener('click', () => {
            if (window.SoundManager) SoundManager.playClick();
            this.hideGameSettingsModal();
        });

        // Sound toggle
        this.elements.soundToggle.addEventListener('change', (e) => {
            if (window.SoundManager) {
                SoundManager.setSoundEnabled(e.target.checked);
            }
        });

        // Vibration toggle
        this.elements.vibrationToggle.addEventListener('change', (e) => {
            if (window.SoundManager) {
                SoundManager.setVibrationEnabled(e.target.checked);
            }
        });

        // Close settings modal on backdrop click
        this.elements.gameSettingsModal.addEventListener('click', (e) => {
            if (e.target === this.elements.gameSettingsModal) {
                this.hideGameSettingsModal();
            }
        });
    },

    // Bind card selection for settings groups
    bindCardSelection(container, stateKey) {
        const cards = container.querySelectorAll('.card');
        
        // Select first card by default if none selected
        const hasSelected = container.querySelector('.card.selected');
        if (!hasSelected && cards.length > 0) {
            cards[0].classList.add('selected');
        }

        cards.forEach(card => {
            card.addEventListener('click', () => {
                // Remove selected from siblings
                cards.forEach(c => c.classList.remove('selected'));
                // Add selected to clicked
                card.classList.add('selected');
                // Update state
                const value = card.dataset.value;
                if (stateKey === 'grade' || stateKey === 'questionCount' || stateKey === 'timePerQuestion') {
                    this.state[stateKey] = parseInt(value);
                } else {
                    this.state[stateKey] = value;
                }
                // Play click sound
                if (window.SoundManager) SoundManager.playClick();
            });
        });
    },

    // Start intro animation
    startIntroAnimation() {
        Animation.init(() => {
            this.showScreen('name');
        });
        Animation.start();
    },

    // Show a specific screen
    showScreen(screenName) {
        // Hide all screens
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });

        // Show target screen
        const targetScreen = document.getElementById(`screen-${screenName}`);
        if (targetScreen) {
            targetScreen.classList.add('active');
        }
    },

    // Start the game
    startGame() {
        // Reset game state
        this.state.currentQuestion = 0;
        this.state.score = 0;
        this.state.totalQuestions = this.state.questionCount;
        this.state.questions = [];
        this.state.startTime = Date.now();
        this.state.hasAnswered = false;
        this.state.questionHistory = []; // Reset answer history

        // Reset question history to prevent duplicates
        if (window.QuestionGenerator) {
            QuestionGenerator.resetHistory();
        }

        // Generate questions
        for (let i = 0; i < this.state.totalQuestions; i++) {
            this.state.questions.push(
                QuestionGenerator.generate(this.state.subject, this.state.grade)
            );
        }

        // Show game screen
        this.showScreen('game');

        // Load first question
        this.loadQuestion();
    },

    // Load current question
    loadQuestion() {
        const question = this.state.questions[this.state.currentQuestion];
        this.state.hasAnswered = false;

        // Update question counter
        this.elements.questionCounter.textContent = 
            `Question ${this.state.currentQuestion + 1} of ${this.state.totalQuestions}`;

        // Update question display
        let questionHTML = '';
        if (question.visual) {
            questionHTML = `
                <div class="question-text">${question.text}</div>
                <div class="question-visual">${question.visual}</div>
            `;
        } else {
            questionHTML = `<div class="question-text">${question.text}</div>`;
        }
        this.elements.questionDisplay.innerHTML = questionHTML;

        // Update answer buttons
        this.elements.answerBtns.forEach((btn, index) => {
            btn.textContent = question.options[index];
            btn.className = 'answer-btn';
            btn.disabled = false;
        });

        // Start timer
        Timer.init(this.state.timePerQuestion, {
            onTick: (remaining, duration) => {
                this.updateTimerDisplay(remaining, duration);
            },
            onWarning: () => {
                this.elements.timerFill.classList.add('warning');
            },
            onExpire: () => {
                this.handleTimeout();
            }
        });

        // Reset timer display
        this.elements.timerFill.classList.remove('warning', 'critical');
        Timer.start();
    },

    // Update timer display
    updateTimerDisplay(remaining, duration) {
        const percentage = (remaining / duration) * 100;
        this.elements.timerFill.style.width = `${percentage}%`;
        this.elements.timerText.textContent = remaining;

        // Update color based on time remaining
        if (remaining <= 5 && remaining > 3) {
            this.elements.timerFill.classList.remove('critical');
            this.elements.timerFill.classList.add('warning');
        } else if (remaining <= 3) {
            this.elements.timerFill.classList.remove('warning');
            this.elements.timerFill.classList.add('critical');
        }
    },

    // Handle answer selection
    handleAnswer(selectedIndex) {
        if (this.state.hasAnswered) return;
        this.state.hasAnswered = true;

        // Stop timer
        Timer.stop();

        const question = this.state.questions[this.state.currentQuestion];
        const selectedAnswer = question.options[selectedIndex];
        const isCorrect = selectedAnswer === question.answer;

        // Record answer in history
        this.state.questionHistory.push({
            question: question,
            userAnswerIndex: selectedIndex,
            userAnswer: selectedAnswer,
            isCorrect: isCorrect,
            correctAnswer: question.answer,
            wasTimeout: false
        });

        // Disable all buttons
        this.elements.answerBtns.forEach(btn => btn.disabled = true);

        // Apply visual feedback
        this.elements.answerBtns.forEach((btn, index) => {
            const btnAnswer = question.options[index];
            if (btnAnswer === question.answer) {
                // This is the correct answer
                if (isCorrect) {
                    btn.classList.add('correct');
                } else {
                    btn.classList.add('reveal-correct');
                }
            } else if (index === selectedIndex && !isCorrect) {
                // Wrong answer selected
                btn.classList.add('wrong');
            }
        });

        // Play sound and vibrate
        if (isCorrect) {
            this.state.score++;
            if (window.SoundManager) SoundManager.playCorrect();
        } else {
            if (window.SoundManager) SoundManager.playWrong();
        }

        // Move to next question after delay
        setTimeout(() => {
            this.nextQuestion();
        }, 1500);
    },

    // Handle timeout
    handleTimeout() {
        if (this.state.hasAnswered) return;
        this.state.hasAnswered = true;

        const question = this.state.questions[this.state.currentQuestion];

        // Record timeout in history
        this.state.questionHistory.push({
            question: question,
            userAnswerIndex: -1,
            userAnswer: null,
            isCorrect: false,
            correctAnswer: question.answer,
            wasTimeout: true
        });

        // Disable all buttons
        this.elements.answerBtns.forEach(btn => btn.disabled = true);

        // Show correct answer
        this.elements.answerBtns.forEach((btn, index) => {
            const btnAnswer = question.options[index];
            if (btnAnswer === question.answer) {
                btn.classList.add('reveal-correct');
            }
        });

        // Play wrong sound
        if (window.SoundManager) SoundManager.playWrong();

        // Move to next question after delay
        setTimeout(() => {
            this.nextQuestion();
        }, 1500);
    },

    // Move to next question
    nextQuestion() {
        this.state.currentQuestion++;

        if (this.state.currentQuestion >= this.state.totalQuestions) {
            this.endGame();
        } else {
            this.loadQuestion();
        }
    },

    // End the game and show results
    endGame() {
        // Calculate total time
        this.state.totalTime = Math.floor((Date.now() - this.state.startTime) / 1000);

        // Calculate percentage
        const percentage = (this.state.score / this.state.totalQuestions) * 100;

        // Update results display
        this.elements.resultName.textContent = this.state.playerName;
        this.elements.resultGrade.textContent = `Grade ${this.state.grade}`;
        this.elements.scoreCorrect.textContent = this.state.score;
        this.elements.scoreTotal.textContent = this.state.totalQuestions;
        this.elements.totalTime.textContent = this.formatTime(this.state.totalTime);

        // Show results screen
        this.showScreen('results');

        // Apply score-based animations
        this.applyScoreAnimation(percentage);

        // Play completion sound
        if (window.SoundManager) SoundManager.playComplete();
    },

    // Apply animations based on score percentage
    applyScoreAnimation(percentage) {
        const resultsScreen = document.getElementById('screen-results');
        const trophy = document.getElementById('results-trophy');
        const message = document.getElementById('results-message');
        
        // Clear previous classes
        resultsScreen.classList.remove('score-low', 'score-medium', 'score-high', 'score-perfect');
        
        // Clear previous confetti/stars
        this.clearEffects();

        if (percentage === 100) {
            // Perfect score!
            resultsScreen.classList.add('score-perfect');
            trophy.textContent = '🏆';
            message.textContent = 'Perfect! Amazing! 🌟';
            this.createConfetti(50);
            this.createFloatingStars(15);
            this.createFireworks(5);
        } else if (percentage >= 71) {
            // High score
            resultsScreen.classList.add('score-high');
            trophy.textContent = '🏆';
            message.textContent = 'Excellent Work! 🎉';
            this.createConfetti(35);
            this.createFloatingStars(8);
        } else if (percentage >= 41) {
            // Medium score
            resultsScreen.classList.add('score-medium');
            trophy.textContent = '🏅';
            message.textContent = 'Good Job! Keep it up! 👍';
            this.createFloatingStars(5);
        } else {
            // Low score - encouragement
            resultsScreen.classList.add('score-low');
            trophy.textContent = '🌱';
            message.textContent = "Keep practicing! You'll get better! 💪";
            this.createFloatingStars(3);
        }
    },

    // Clear all effects
    clearEffects() {
        const confettiContainer = document.getElementById('confetti-container');
        const starsContainer = document.getElementById('floating-stars');
        
        if (confettiContainer) confettiContainer.innerHTML = '';
        if (starsContainer) starsContainer.innerHTML = '';
    },

    // Create confetti particles
    createConfetti(count) {
        const container = document.getElementById('confetti-container');
        if (!container) return;

        const colors = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#FF8C42', '#4A90D9', '#9C27B0', '#E91E63'];
        
        for (let i = 0; i < count; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
            confetti.style.animationDelay = Math.random() * 2 + 's';
            
            // Random shapes
            if (Math.random() > 0.5) {
                confetti.style.borderRadius = '50%';
            } else {
                confetti.style.width = '8px';
                confetti.style.height = '16px';
            }
            
            container.appendChild(confetti);
        }
    },

    // Create floating stars for encouragement
    createFloatingStars(count) {
        const container = document.getElementById('floating-stars');
        if (!container) return;

        const stars = ['⭐', '✨', '🌟', '💫'];
        
        for (let i = 0; i < count; i++) {
            const star = document.createElement('div');
            star.className = 'float-star';
            star.textContent = stars[Math.floor(Math.random() * stars.length)];
            star.style.left = Math.random() * 100 + '%';
            star.style.animationDuration = (Math.random() * 2 + 3) + 's';
            star.style.animationDelay = Math.random() * 2 + 's';
            
            container.appendChild(star);
        }
    },

    // Create fireworks for perfect score
    createFireworks(burstCount) {
        const container = document.getElementById('confetti-container');
        if (!container) return;

        const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#FF8C42', '#E91E63', '#9C27B0', '#00BCD4'];
        
        // Create multiple firework bursts
        for (let burst = 0; burst < burstCount; burst++) {
            setTimeout(() => {
                // Random position for burst center (middle of screen area)
                const centerX = 30 + Math.random() * 40; // 30-70% from left
                const centerY = 30 + Math.random() * 40; // 30-70% from top
                
                const color = colors[Math.floor(Math.random() * colors.length)];
                const particleCount = 12 + Math.floor(Math.random() * 8);
                
                // Create particles for this burst
                for (let i = 0; i < particleCount; i++) {
                    const particle = document.createElement('div');
                    particle.className = 'firework';
                    particle.style.backgroundColor = color;
                    particle.style.boxShadow = `0 0 6px ${color}, 0 0 10px ${color}`;
                    
                    // Position at center
                    particle.style.left = centerX + '%';
                    particle.style.top = centerY + '%';
                    
                    // Calculate burst direction (all around)
                    const angle = (i / particleCount) * Math.PI * 2;
                    const distance = 50 + Math.random() * 100;
                    const tx = Math.cos(angle) * distance;
                    const ty = Math.sin(angle) * distance;
                    
                    particle.style.setProperty('--tx', tx + 'px');
                    particle.style.setProperty('--ty', ty + 'px');
                    
                    // Random duration
                    particle.style.animationDuration = (0.8 + Math.random() * 0.4) + 's';
                    
                    container.appendChild(particle);
                    
                    // Remove after animation
                    setTimeout(() => {
                        particle.remove();
                    }, 1500);
                }
            }, burst * 400); // Stagger bursts
        }
    },

    // Format time (seconds to MM:SS)
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    },

    // Take snapshot of results
    async takeSnapshot() {
        try {
            // Dynamically load html2canvas if needed
            if (typeof html2canvas === 'undefined') {
                await this.loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
            }

            const canvas = await html2canvas(this.elements.resultsContainer, {
                backgroundColor: null,
                scale: 2
            });

            // Create download link
            const link = document.createElement('a');
            link.download = `mathit-score-${this.state.playerName}-${Date.now()}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();

            // Show success feedback
            this.elements.snapshotBtn.textContent = '✓ Saved!';
            setTimeout(() => {
                this.elements.snapshotBtn.innerHTML = '📷 Save Snapshot';
            }, 2000);

        } catch (error) {
            console.error('Snapshot failed:', error);
            alert('Could not save snapshot. Please try again.');
        }
    },

    // Load external script dynamically
    loadScript(src) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    },

    // Show review modal with all questions
    showReviewModal() {
        this.elements.reviewList.innerHTML = '';
        
        this.state.questionHistory.forEach((item, index) => {
            const reviewItem = document.createElement('div');
            reviewItem.className = `review-item ${item.isCorrect ? 'correct' : 'wrong'}`;
            reviewItem.innerHTML = `
                <div class="review-item-number">${index + 1}</div>
                <div class="review-item-content">
                    <div class="review-item-question">${item.question.text}</div>
                    <div class="review-item-status">
                        ${item.wasTimeout 
                            ? '⏱️ Time out' 
                            : (item.isCorrect 
                                ? '✓ Correct' 
                                : `✗ You answered: ${item.userAnswer}`)}
                    </div>
                </div>
                <div class="review-item-icon">${item.isCorrect ? '✅' : '❌'}</div>
            `;
            
            reviewItem.addEventListener('click', () => {
                if (window.SoundManager) SoundManager.playClick();
                this.showDetailQuestion(index);
            });
            
            this.elements.reviewList.appendChild(reviewItem);
        });
        
        this.elements.reviewModal.classList.add('active');
    },

    // Hide review modal
    hideReviewModal() {
        this.elements.reviewModal.classList.remove('active');
    },

    // Show question detail modal
    showDetailQuestion(index) {
        if (index < 0 || index >= this.state.questionHistory.length) return;
        
        this.currentDetailIndex = index;
        const item = this.state.questionHistory[index];
        const question = item.question;
        
        // Update question number
        this.elements.detailQuestionNumber.textContent = `Question ${index + 1} of ${this.state.questionHistory.length}`;
        
        // Update question text
        this.elements.detailQuestionText.textContent = question.text;
        
        // Update visual if exists
        if (question.visual) {
            this.elements.detailQuestionVisual.innerHTML = question.visual;
            this.elements.detailQuestionVisual.style.display = 'flex';
        } else {
            this.elements.detailQuestionVisual.style.display = 'none';
        }
        
        // Update answers
        this.elements.detailAnswers.innerHTML = '';
        question.options.forEach((option, optIndex) => {
            const answerDiv = document.createElement('div');
            answerDiv.className = 'detail-answer';
            answerDiv.textContent = option;
            
            // Mark correct answer
            if (option === item.correctAnswer) {
                answerDiv.classList.add('correct-answer');
            }
            
            // Mark user's answer
            if (!item.wasTimeout && optIndex === item.userAnswerIndex) {
                answerDiv.classList.add('user-selected');
            }
            
            this.elements.detailAnswers.appendChild(answerDiv);
        });
        
        // Update explanation
        const statusText = item.wasTimeout 
            ? 'Time ran out before an answer was selected.'
            : (item.isCorrect 
                ? 'Great job! You got this one right!' 
                : `You selected "${item.userAnswer}" but the correct answer is "${item.correctAnswer}".`);
        
        this.elements.detailExplanation.innerHTML = `
            <div class="detail-explanation-title">${item.isCorrect ? '✅ Correct!' : '❌ Not quite right'}</div>
            <div class="detail-explanation-text">${statusText}</div>
        `;
        
        // Update navigation buttons
        this.elements.detailPrevBtn.disabled = index === 0;
        this.elements.detailNextBtn.disabled = index === this.state.questionHistory.length - 1;
        
        // Show modal
        this.elements.questionDetailModal.classList.add('active');
    },

    // Hide detail modal
    hideDetailModal() {
        this.elements.questionDetailModal.classList.remove('active');
    },

    // Show game settings modal
    showGameSettingsModal() {
        // Pause timer while settings are open
        Timer.pause();
        
        // Update toggle states from SoundManager
        if (window.SoundManager) {
            this.elements.soundToggle.checked = SoundManager.settings.soundEnabled;
            this.elements.vibrationToggle.checked = SoundManager.settings.vibrationEnabled;
        }
        
        this.elements.gameSettingsModal.classList.add('active');
    },

    // Hide game settings modal
    hideGameSettingsModal() {
        this.elements.gameSettingsModal.classList.remove('active');
        // Resume timer
        Timer.resume();
    },

    // Play again - return to name entry
    playAgain() {
        // Keep the name filled in
        this.elements.playerNameInput.value = this.state.playerName;
        this.elements.nameNextBtn.disabled = false;
        
        // Show name screen
        this.showScreen('name');
    }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});