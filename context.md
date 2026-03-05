Name: Math-It
Platform: Windows and Mobile: Apple and Android (Web-based)

The objective is create math challenges to help kids from grade 2 to grade 7 to learn by playing

Math subjects: Minus, Plus, Times, Divide, Fractions, and Geometry

## Key Features

### Intro Screen
- Animated math sequence (5 + 3 = 8) with floating shapes
- Skip button for returning users
- 15-second animation before auto-transition

### Name Entry Screen
- User enters name or nickname
- Name is saved to localStorage for persistence
- "Next" button to proceed

### Game Settings Screen (Card-based selection)
- Grade Level: Grades 2-7 (questions scale by difficulty)
- Question Count: 5, 10, or 20 questions
- Time per Question: 15 or 20 seconds
- Math Subject: Plus, Minus, Times, Divide, Fractions, Geometry

### Game Play Screen
- Progress indicator (Question X of Y)
- Visual countdown timer with color warnings
- 4 multiple choice answer buttons
- Visual feedback on answer:
  - Correct → GREEN button + happy chime + short vibration
  - Wrong → RED button (selected) + BLUE button (correct answer) + buzz sound + longer vibration
- Timer tick sounds in last 3 seconds

### Results Screen
- Player name and grade level displayed
- Final score (correct / total)
- Total time taken
- Snapshot button to save results as image
- Play Again button (returns to name screen with name pre-filled)

## Technical Implementation

### Files Structure
```
Math-It/
├── index.html          # Main HTML file
├── css/
│   └── styles.css      # Kid-friendly styling
├── js/
│   ├── app.js          # Main application logic
│   ├── questions.js    # Question generation engine
│   ├── timer.js        # Timer functionality
│   ├── sounds.js       # Audio & vibration
│   └── animation.js    # Intro animation
└── assets/
    ├── sounds/         # Sound files (generated via Web Audio API)
    └── images/         # Shape images (generated via SVG)
```

### Features
- Responsive design (works on desktop, tablet, mobile)
- Web Audio API for sound effects
- Vibration API for mobile haptic feedback
- localStorage for name persistence
- html2canvas for snapshot feature
- SVG-based geometry visuals
- CSS animations for intro sequence

### Grade-Based Difficulty Scaling
| Grade | Plus/Minus | Times/Divide | Fractions | Geometry |
|-------|------------|--------------|-----------|----------|
| 2 | Numbers 1-20 | Tables 1-5 | Halves, thirds, quarters | Basic shapes |
| 3 | Numbers 1-50 | Tables 1-10 | Compare fractions | Sides, corners |
| 4 | Numbers 1-100 | Tables 1-12 | Add fractions | Perimeter |
| 5 | Larger numbers | Two-digit ops | Mixed numbers | Area |
| 6 | Up to 1000 | Multi-step | Multiply/divide | Angles |
| 7 | Complex | Order of ops | Equivalent | Volume |
