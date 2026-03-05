/**
 * Questions Module
 * Generates math questions for all subjects with grade-based difficulty scaling
 */

const QuestionGenerator = {
    // Track used questions to prevent duplicates
    usedQuestions: new Set(),

    // Grade-based number ranges
    gradeRanges: {
        2: { min: 1, max: 20, multiply: [1, 5], divide: [1, 5] },
        3: { min: 1, max: 50, multiply: [1, 10], divide: [1, 10] },
        4: { min: 1, max: 100, multiply: [1, 12], divide: [1, 12] },
        5: { min: 10, max: 500, multiply: [2, 15], divide: [2, 15] },
        6: { min: 10, max: 1000, multiply: [5, 20], divide: [5, 20] },
        7: { min: 10, max: 1000, multiply: [10, 25], divide: [10, 25] }
    },

    // Reset question history (call at start of new game)
    resetHistory() {
        this.usedQuestions.clear();
    },

    // Generate random number in range
    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    // Shuffle array
    shuffle(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    },

    // Create unique key for question to track duplicates
    createQuestionKey(text, answer) {
        return `${text}|${answer}`;
    },

    // Generate wrong answers close to correct answer
    generateWrongAnswers(correct, count = 3) {
        const wrongs = new Set();
        const range = Math.max(5, Math.floor(correct * 0.3));
        let iterations = 0;
        const maxIterations = 100;
        
        while (wrongs.size < count && iterations < maxIterations) {
            iterations++;
            let wrong;
            const type = this.randomInt(1, 4);
            
            switch(type) {
                case 1: // Close by addition
                    wrong = correct + this.randomInt(1, Math.min(range, 10));
                    break;
                case 2: // Close by subtraction
                    wrong = Math.max(0, correct - this.randomInt(1, Math.min(range, 10)));
                    break;
                case 3: // Random offset
                    wrong = correct + this.randomInt(-range, range);
                    wrong = Math.max(0, wrong);
                    break;
                default: // Random within range
                    wrong = Math.max(0, correct + this.randomInt(-range * 2, range * 2));
            }
            
            if (wrong !== correct && wrong >= 0) {
                wrongs.add(wrong);
            }
        }

        // Fallback: if still not enough, add more varied wrong answers
        while (wrongs.size < count) {
            const offset = (wrongs.size + 1) * (Math.random() > 0.5 ? 1 : -1);
            const wrong = Math.max(0, correct + offset * this.randomInt(1, 15));
            if (wrong !== correct) {
                wrongs.add(wrong);
            }
        }
        
        return this.shuffle([correct, ...wrongs]);
    },

    // Generate question based on subject and grade
    generate(subject, grade) {
        let question;
        let attempts = 0;
        const maxAttempts = 50;

        do {
            attempts++;
            switch(subject) {
                case 'plus':
                    question = this.generatePlusQuestion(grade);
                    break;
                case 'minus':
                    question = this.generateMinusQuestion(grade);
                    break;
                case 'times':
                    question = this.generateTimesQuestion(grade);
                    break;
                case 'divide':
                    question = this.generateDivideQuestion(grade);
                    break;
                case 'fractions':
                    question = this.generateFractions(grade);
                    break;
                case 'geometry':
                    question = this.generateGeometry(grade);
                    break;
                default:
                    question = this.generatePlusQuestion(grade);
            }
        } while (this.usedQuestions.has(this.createQuestionKey(question.text, question.answer)) && attempts < maxAttempts);

        this.usedQuestions.add(this.createQuestionKey(question.text, question.answer));
        return question;
    },

    // Plus questions - expanded with multiple types
    generatePlusQuestion(grade) {
        const types = ['basic', 'missing', 'word', 'multi'];
        const type = types[this.randomInt(0, types.length - 1)];
        
        switch(type) {
            case 'basic':
                return this.generatePlus(grade);
            case 'missing':
                return this.generatePlusMissing(grade);
            case 'word':
                return this.generatePlusWord(grade);
            case 'multi':
                return this.generatePlusMulti(grade);
            default:
                return this.generatePlus(grade);
        }
    },

    // Minus questions - expanded with multiple types
    generateMinusQuestion(grade) {
        const types = ['basic', 'missing', 'word', 'compare'];
        const type = types[this.randomInt(0, types.length - 1)];
        
        switch(type) {
            case 'basic':
                return this.generateMinus(grade);
            case 'missing':
                return this.generateMinusMissing(grade);
            case 'word':
                return this.generateMinusWord(grade);
            case 'compare':
                return this.generateMinusCompare(grade);
            default:
                return this.generateMinus(grade);
        }
    },

    // Times questions - expanded with multiple types
    generateTimesQuestion(grade) {
        const types = ['basic', 'missing', 'word', 'square'];
        const type = types[this.randomInt(0, types.length - 1)];
        
        switch(type) {
            case 'basic':
                return this.generateTimes(grade);
            case 'missing':
                return this.generateTimesMissing(grade);
            case 'word':
                return this.generateTimesWord(grade);
            case 'square':
                return this.generateSquareNumbers(grade);
            default:
                return this.generateTimes(grade);
        }
    },

    // Divide questions - expanded with multiple types
    generateDivideQuestion(grade) {
        const types = ['basic', 'missing', 'word', 'inverse'];
        const type = types[this.randomInt(0, types.length - 1)];
        
        switch(type) {
            case 'basic':
                return this.generateDivide(grade);
            case 'missing':
                return this.generateDivideMissing(grade);
            case 'word':
                return this.generateDivideWord(grade);
            case 'inverse':
                return this.generateDivideInverse(grade);
            default:
                return this.generateDivide(grade);
        }
    },

    // Plus questions
    generatePlus(grade) {
        const range = this.gradeRanges[grade] || this.gradeRanges[2];
        const maxNum = grade <= 3 ? 30 : grade <= 5 ? 50 : 100;
        const a = this.randomInt(range.min, Math.min(range.max, maxNum));
        const b = this.randomInt(range.min, Math.min(range.max, maxNum));
        const answer = a + b;
        
        return {
            text: `${a} + ${b} = ?`,
            visual: null,
            answer: answer,
            options: this.generateWrongAnswers(answer)
        };
    },

    // Minus questions
    generateMinus(grade) {
        const range = this.gradeRanges[grade] || this.gradeRanges[2];
        const maxNum = grade <= 3 ? 30 : grade <= 5 ? 50 : 100;
        let a = this.randomInt(range.min, Math.min(range.max, maxNum));
        let b = this.randomInt(range.min, a); // Ensure a >= b for positive result
        const answer = a - b;
        
        return {
            text: `${a} - ${b} = ?`,
            visual: null,
            answer: answer,
            options: this.generateWrongAnswers(answer)
        };
    },

    // Times questions
    generateTimes(grade) {
        const range = this.gradeRanges[grade] || this.gradeRanges[2];
        const [minM, maxM] = range.multiply;
        const a = this.randomInt(minM, maxM);
        const b = this.randomInt(minM, maxM);
        const answer = a * b;
        
        return {
            text: `${a} × ${b} = ?`,
            visual: null,
            answer: answer,
            options: this.generateWrongAnswers(answer)
        };
    },

    // Divide questions
    generateDivide(grade) {
        const range = this.gradeRanges[grade] || this.gradeRanges[2];
        const [minD, maxD] = range.divide;
        const b = this.randomInt(minD, maxD);
        const answer = this.randomInt(minD, maxD);
        const a = b * answer; // Ensure clean division
        
        return {
            text: `${a} ÷ ${b} = ?`,
            visual: null,
            answer: answer,
            options: this.generateWrongAnswers(answer)
        };
    },

    // ===== NEW PLUS QUESTION TYPES =====

    // Plus with missing number: ? + 5 = 12
    generatePlusMissing(grade) {
        const range = this.gradeRanges[grade] || this.gradeRanges[2];
        const maxNum = grade <= 3 ? 20 : grade <= 5 ? 40 : 80;
        const a = this.randomInt(range.min, maxNum);
        const b = this.randomInt(range.min, maxNum);
        const answer = a + b;
        
        // Randomly decide which number to hide
        const hideFirst = Math.random() > 0.5;
        if (hideFirst) {
            return {
                text: `? + ${b} = ${answer}`,
                visual: null,
                answer: a,
                options: this.generateWrongAnswers(a)
            };
        } else {
            return {
                text: `${a} + ? = ${answer}`,
                visual: null,
                answer: b,
                options: this.generateWrongAnswers(b)
            };
        }
    },

    // Plus word problem
    generatePlusWord(grade) {
        const range = this.gradeRanges[grade] || this.gradeRanges[2];
        const maxNum = grade <= 3 ? 15 : grade <= 5 ? 30 : 60;
        const a = this.randomInt(range.min, maxNum);
        const b = this.randomInt(range.min, maxNum);
        const answer = a + b;
        
        const templates = [
            { text: `Emma has ${a} apples. She buys ${b} more. How many apples does she have now?`, answer: answer },
            { text: `There are ${a} birds on a tree. ${b} more birds join them. How many birds are there now?`, answer: answer },
            { text: `Tom collected ${a} stickers. His friend gave him ${b} more. How many stickers does Tom have?`, answer: answer },
            { text: `A bakery sold ${a} cookies in the morning and ${b} in the afternoon. How many cookies were sold?`, answer: answer },
            { text: `Lily read ${a} pages on Monday and ${b} pages on Tuesday. How many pages did she read?`, answer: answer }
        ];
        
        const problem = templates[this.randomInt(0, templates.length - 1)];
        return {
            text: problem.text,
            visual: null,
            answer: problem.answer,
            options: this.generateWrongAnswers(problem.answer)
        };
    },

    // Multi-step addition: 5 + 3 + 2 = ?
    generatePlusMulti(grade) {
        const range = this.gradeRanges[grade] || this.gradeRanges[2];
        const maxNum = grade <= 3 ? 10 : grade <= 5 ? 20 : 40;
        const a = this.randomInt(range.min, maxNum);
        const b = this.randomInt(range.min, maxNum);
        const c = this.randomInt(range.min, maxNum);
        const answer = a + b + c;
        
        return {
            text: `${a} + ${b} + ${c} = ?`,
            visual: null,
            answer: answer,
            options: this.generateWrongAnswers(answer)
        };
    },

    // ===== NEW MINUS QUESTION TYPES =====

    // Minus with missing number: ? - 5 = 7
    generateMinusMissing(grade) {
        const range = this.gradeRanges[grade] || this.gradeRanges[2];
        const maxNum = grade <= 3 ? 20 : grade <= 5 ? 40 : 80;
        const b = this.randomInt(range.min, maxNum);
        const answer = this.randomInt(range.min, maxNum);
        const a = b + answer; // Ensure positive result
        
        // Randomly decide which number to hide
        const hideType = this.randomInt(1, 3);
        if (hideType === 1) {
            // Hide first number: ? - b = answer
            return {
                text: `? - ${b} = ${answer}`,
                visual: null,
                answer: a,
                options: this.generateWrongAnswers(a)
            };
        } else if (hideType === 2) {
            // Hide second number: a - ? = answer
            return {
                text: `${a} - ? = ${answer}`,
                visual: null,
                answer: b,
                options: this.generateWrongAnswers(b)
            };
        } else {
            // Hide result: a - b = ?
            return {
                text: `${a} - ${b} = ?`,
                visual: null,
                answer: answer,
                options: this.generateWrongAnswers(answer)
            };
        }
    },

    // Minus word problem
    generateMinusWord(grade) {
        const range = this.gradeRanges[grade] || this.gradeRanges[2];
        const maxNum = grade <= 3 ? 20 : grade <= 5 ? 40 : 80;
        const a = this.randomInt(range.min + 5, maxNum);
        const b = this.randomInt(range.min, Math.min(a - 1, maxNum / 2));
        const answer = a - b;
        
        const templates = [
            { text: `Jake has ${a} marbles. He gives ${b} to his friend. How many marbles does Jake have left?`, answer: answer },
            { text: `There were ${a} cars in the parking lot. ${b} cars left. How many cars are still there?`, answer: answer },
            { text: `Sarah had ${a} crayons. She lost ${b} of them. How many crayons does she have now?`, answer: answer },
            { text: `A library had ${a} books. ${b} were borrowed. How many books are left?`, answer: answer },
            { text: `The temperature was ${a}°C in the morning. It dropped ${b}°C by evening. What is the temperature now?`, answer: answer }
        ];
        
        const problem = templates[this.randomInt(0, templates.length - 1)];
        return {
            text: problem.text,
            visual: null,
            answer: problem.answer,
            options: this.generateWrongAnswers(problem.answer)
        };
    },

    // Compare subtraction: Which is larger, 15 - 5 or 12 - 3?
    generateMinusCompare(grade) {
        const range = this.gradeRanges[grade] || this.gradeRanges[2];
        const maxNum = grade <= 3 ? 15 : grade <= 5 ? 30 : 50;
        
        const a1 = this.randomInt(range.min + 5, maxNum);
        const b1 = this.randomInt(range.min, a1 - 1);
        const result1 = a1 - b1;
        
        const a2 = this.randomInt(range.min + 5, maxNum);
        const b2 = this.randomInt(range.min, a2 - 1);
        const result2 = a2 - b2;
        
        let answer;
        if (result1 > result2) {
            answer = `${a1} - ${b1}`;
        } else if (result2 > result1) {
            answer = `${a2} - ${b2}`;
        } else {
            answer = 'Equal';
        }
        
        return {
            text: `Which is larger?`,
            visual: `<div style="display: flex; gap: 30px; justify-content: center; align-items: center; font-size: 1.5rem;">
                <span>${a1} - ${b1}</span>
                <span>or</span>
                <span>${a2} - ${b2}</span>
            </div>`,
            answer: answer,
            options: this.shuffle([`${a1} - ${b1}`, `${a2} - ${b2}`, 'Equal'])
        };
    },

    // ===== NEW TIMES QUESTION TYPES =====

    // Times with missing number: ? × 4 = 20
    generateTimesMissing(grade) {
        const range = this.gradeRanges[grade] || this.gradeRanges[2];
        const [minM, maxM] = range.multiply;
        const b = this.randomInt(minM, maxM);
        const answer = this.randomInt(minM, maxM);
        const a = b * answer;
        
        const hideFirst = Math.random() > 0.5;
        if (hideFirst) {
            return {
                text: `? × ${b} = ${a}`,
                visual: null,
                answer: answer,
                options: this.generateWrongAnswers(answer)
            };
        } else {
            return {
                text: `${answer} × ? = ${a}`,
                visual: null,
                answer: b,
                options: this.generateWrongAnswers(b)
            };
        }
    },

    // Times word problem
    generateTimesWord(grade) {
        const range = this.gradeRanges[grade] || this.gradeRanges[2];
        const [minM, maxM] = range.multiply;
        const a = this.randomInt(minM, maxM);
        const b = this.randomInt(minM, Math.min(maxM, 10));
        const answer = a * b;
        
        const templates = [
            { text: `There are ${a} boxes. Each box has ${b} toys. How many toys are there in total?`, answer: answer },
            { text: `A farmer plants ${a} rows of trees with ${b} trees in each row. How many trees did he plant?`, answer: answer },
            { text: `Each student needs ${a} pencils. There are ${b} students. How many pencils are needed?`, answer: answer },
            { text: `A book has ${a} chapters. Each chapter has ${b} pages. How many pages are in the book?`, answer: answer },
            { text: `Mom bought ${a} packs of cookies. Each pack has ${b} cookies. How many cookies did she buy?`, answer: answer }
        ];
        
        const problem = templates[this.randomInt(0, templates.length - 1)];
        return {
            text: problem.text,
            visual: null,
            answer: problem.answer,
            options: this.generateWrongAnswers(problem.answer)
        };
    },

    // Square numbers
    generateSquareNumbers(grade) {
        if (grade < 4) {
            // For younger grades, just do basic multiplication
            return this.generateTimes(grade);
        }
        
        const maxBase = grade <= 5 ? 10 : 12;
        const n = this.randomInt(2, maxBase);
        const answer = n * n;
        
        return {
            text: `${n}² = ?`,
            visual: null,
            answer: answer,
            options: this.generateWrongAnswers(answer)
        };
    },

    // ===== NEW DIVIDE QUESTION TYPES =====

    // Divide with missing number: ? ÷ 4 = 5
    generateDivideMissing(grade) {
        const range = this.gradeRanges[grade] || this.gradeRanges[2];
        const [minD, maxD] = range.divide;
        const b = this.randomInt(minD, maxD);
        const answer = this.randomInt(minD, maxD);
        const a = b * answer;
        
        const hideType = this.randomInt(1, 3);
        if (hideType === 1) {
            // Hide dividend: ? ÷ b = answer
            return {
                text: `? ÷ ${b} = ${answer}`,
                visual: null,
                answer: a,
                options: this.generateWrongAnswers(a)
            };
        } else if (hideType === 2) {
            // Hide divisor: a ÷ ? = answer
            return {
                text: `${a} ÷ ? = ${answer}`,
                visual: null,
                answer: b,
                options: this.generateWrongAnswers(b)
            };
        } else {
            // Hide quotient: a ÷ b = ?
            return {
                text: `${a} ÷ ${b} = ?`,
                visual: null,
                answer: answer,
                options: this.generateWrongAnswers(answer)
            };
        }
    },

    // Divide word problem
    generateDivideWord(grade) {
        const range = this.gradeRanges[grade] || this.gradeRanges[2];
        const [minD, maxD] = range.divide;
        const b = this.randomInt(minD, Math.min(maxD, 10));
        const answer = this.randomInt(minD, maxD);
        const a = b * answer;
        
        const templates = [
            { text: `${a} cookies are shared equally among ${b} friends. How many cookies does each friend get?`, answer: answer },
            { text: `A teacher has ${a} pencils. She gives them equally to ${b} students. How many pencils does each student get?`, answer: answer },
            { text: `${a} apples are packed into bags of ${b}. How many bags are needed?`, answer: answer },
            { text: `Mom baked ${a} cupcakes. She puts ${b} cupcakes in each box. How many boxes does she need?`, answer: answer },
            { text: `A farmer has ${a} eggs. He puts them in cartons of ${b}. How many cartons can he fill?`, answer: answer }
        ];
        
        const problem = templates[this.randomInt(0, templates.length - 1)];
        return {
            text: problem.text,
            visual: null,
            answer: problem.answer,
            options: this.generateWrongAnswers(problem.answer)
        };
    },

    // Inverse: If 5 × 6 = 30, what is 30 ÷ 5?
    generateDivideInverse(grade) {
        const range = this.gradeRanges[grade] || this.gradeRanges[2];
        const [minD, maxD] = range.divide;
        const a = this.randomInt(minD, maxD);
        const b = this.randomInt(minD, maxD);
        const product = a * b;
        
        const showFirst = Math.random() > 0.5;
        if (showFirst) {
            return {
                text: `If ${a} × ${b} = ${product}, what is ${product} ÷ ${a}?`,
                visual: null,
                answer: b,
                options: this.generateWrongAnswers(b)
            };
        } else {
            return {
                text: `If ${a} × ${b} = ${product}, what is ${product} ÷ ${b}?`,
                visual: null,
                answer: a,
                options: this.generateWrongAnswers(a)
            };
        }
    },

    // Fractions questions (visual)
    generateFractions(grade) {
        const types = grade <= 3 
            ? ['identify', 'compare', 'fractionOfSet'] 
            : ['identify', 'compare', 'add', 'equivalent', 'fractionOfSet', 'simplify', 'numberline'];
        const type = types[this.randomInt(0, types.length - 1)];
        
        switch(type) {
            case 'identify':
                return this.generateFractionIdentify(grade);
            case 'compare':
                return this.generateFractionCompare(grade);
            case 'add':
                return this.generateFractionAdd(grade);
            case 'equivalent':
                return this.generateFractionEquivalent(grade);
            case 'fractionOfSet':
                return this.generateFractionOfSet(grade);
            case 'simplify':
                return this.generateFractionSimplify(grade);
            case 'numberline':
                return this.generateFractionNumberLine(grade);
            default:
                return this.generateFractionIdentify(grade);
        }
    },

    // Fraction of a set: What is 1/4 of 20?
    generateFractionOfSet(grade) {
        const denominators = grade <= 3 ? [2, 3, 4, 5] : [2, 3, 4, 5, 6, 8, 10];
        const denom = denominators[this.randomInt(0, denominators.length - 1)];
        const multiplier = this.randomInt(1, grade <= 3 ? 5 : 10);
        const total = denom * multiplier;
        const numer = this.randomInt(1, denom - 1);
        const answer = numer * multiplier;
        
        const templates = [
            { text: `What is ${numer}/${denom} of ${total}?`, answer: answer },
            { text: `There are ${total} students. ${numer}/${denom} of them are girls. How many girls are there?`, answer: answer },
            { text: `A box has ${total} crayons. ${numer}/${denom} of them are blue. How many blue crayons?`, answer: answer }
        ];
        
        const problem = templates[this.randomInt(0, templates.length - 1)];
        return {
            text: problem.text,
            visual: null,
            answer: problem.answer,
            options: this.generateWrongAnswers(problem.answer)
        };
    },

    // Simplify fraction
    generateFractionSimplify(grade) {
        if (grade < 4) {
            return this.generateFractionIdentify(grade);
        }
        
        const pairs = [
            { num: 2, den: 4, simpNum: 1, simpDen: 2 },
            { num: 3, den: 6, simpNum: 1, simpDen: 2 },
            { num: 4, den: 8, simpNum: 1, simpDen: 2 },
            { num: 4, den: 12, simpNum: 1, simpDen: 3 },
            { num: 6, den: 9, simpNum: 2, simpDen: 3 },
            { num: 6, den: 12, simpNum: 1, simpDen: 2 },
            { num: 8, den: 12, simpNum: 2, simpDen: 3 },
            { num: 9, den: 12, simpNum: 3, simpDen: 4 },
            { num: 10, den: 15, simpNum: 2, simpDen: 3 },
            { num: 12, den: 16, simpNum: 3, simpDen: 4 }
        ];
        
        const pair = pairs[this.randomInt(0, pairs.length - 1)];
        const answer = `${pair.simpNum}/${pair.simpDen}`;
        
        const wrongs = new Set();
        wrongs.add(`${pair.num}/${pair.den}`);
        wrongs.add(`${pair.simpNum + 1}/${pair.simpDen}`);
        wrongs.add(`${pair.simpNum}/${pair.simpDen + 1}`);
        
        return {
            text: `Simplify: ${pair.num}/${pair.den}`,
            visual: null,
            answer: answer,
            options: this.shuffle([answer, ...wrongs])
        };
    },

    // Fraction on number line
    generateFractionNumberLine(grade) {
        const denominators = grade <= 3 ? [2, 4] : [2, 3, 4, 5];
        const denom = denominators[this.randomInt(0, denominators.length - 1)];
        const numer = this.randomInt(1, denom - 1);
        const answer = `${numer}/${denom}`;
        
        // Create a simple number line visual
        const visual = `<div class="numberline-visual">
            <div style="display: flex; justify-content: space-between; width: 200px; margin: 10px auto;">
                <span>0</span>
                <span style="color: #4A90D9; font-weight: bold;">?</span>
                <span>1</span>
            </div>
            <div style="width: 200px; height: 4px; background: #ddd; margin: 0 auto; position: relative;">
                <div style="position: absolute; left: ${(numer/denom)*100}%; top: -8px; width: 4px; height: 20px; background: #4A90D9;"></div>
            </div>
        </div>`;
        
        const wrongs = new Set();
        let iterations = 0;
        while (wrongs.size < 3 && iterations < 20) {
            iterations++;
            const wDenom = denominators[this.randomInt(0, denominators.length - 1)];
            const wNumer = this.randomInt(1, wDenom);
            const wrong = `${wNumer}/${wDenom}`;
            if (wrong !== answer) wrongs.add(wrong);
        }
        
        return {
            text: 'What fraction is shown on the number line?',
            visual: visual,
            answer: answer,
            options: this.shuffle([answer, ...wrongs])
        };
    },

    // Identify fraction from visual
    generateFractionIdentify(grade) {
        const denominators = grade <= 3 ? [2, 3, 4, 5] : [2, 3, 4, 5, 6, 8];
        const denom = denominators[this.randomInt(0, denominators.length - 1)];
        const numer = this.randomInt(1, denom);
        
        const visual = this.createFractionVisual(numer, denom);
        const answerStr = `${numer}/${denom}`;
        
        // Generate wrong fraction options - FIXED: No more infinite loop
        const wrongs = new Set();
        let iterations = 0;
        const maxIterations = 50;
        
        // Strategy 1: Same denominator, different numerator
        while (wrongs.size < 2 && iterations < maxIterations) {
            iterations++;
            const wNumer = this.randomInt(1, denom);
            const wrongStr = `${wNumer}/${denom}`;
            if (wrongStr !== answerStr && !wrongs.has(wrongStr)) {
                wrongs.add(wrongStr);
            }
        }
        
        // Strategy 2: Different denominators with equivalent or different values
        while (wrongs.size < 3 && iterations < maxIterations) {
            iterations++;
            const otherDenoms = denominators.filter(d => d !== denom);
            const wDenom = otherDenoms[this.randomInt(0, otherDenoms.length - 1)] || denom;
            const wNumer = this.randomInt(1, wDenom);
            const wrongStr = `${wNumer}/${wDenom}`;
            if (wrongStr !== answerStr && !wrongs.has(wrongStr)) {
                wrongs.add(wrongStr);
            }
        }
        
        // Fallback: ensure we have 3 wrong answers
        const fallbackOptions = ['1/2', '1/3', '1/4', '2/3', '3/4', '1/5', '2/5'];
        while (wrongs.size < 3) {
            const fallback = fallbackOptions[this.randomInt(0, fallbackOptions.length - 1)];
            if (fallback !== answerStr && !wrongs.has(fallback)) {
                wrongs.add(fallback);
            }
        }
        
        return {
            text: 'What fraction is shown?',
            visual: visual,
            answer: answerStr,
            options: this.shuffle([answerStr, ...wrongs])
        };
    },

    // Compare fractions
    generateFractionCompare(grade) {
        const denominators = grade <= 3 ? [2, 3, 4] : [2, 3, 4, 5, 6];
        const denom = denominators[this.randomInt(0, denominators.length - 1)];
        const n1 = this.randomInt(1, denom);
        let n2 = this.randomInt(1, denom);
        while (n2 === n1) n2 = this.randomInt(1, denom);
        
        const visual1 = this.createFractionVisual(n1, denom);
        const visual2 = this.createFractionVisual(n2, denom);
        
        let answer, options;
        if (n1 > n2) {
            answer = `${n1}/${denom}`;
        } else {
            answer = `${n2}/${denom}`;
        }
        options = [`${n1}/${denom}`, `${n2}/${denom}`, 'Equal', 'Cannot tell'];
        
        return {
            text: 'Which fraction is larger?',
            visual: `<div style="display: flex; gap: 30px; justify-content: center; align-items: center;">${visual1}<span style="font-size: 2rem;">?</span>${visual2}</div>`,
            answer: answer,
            options: this.shuffle(options)
        };
    },

    // Add fractions with same denominator
    generateFractionAdd(grade) {
        const denominators = grade <= 3 ? [2, 3, 4] : [2, 3, 4, 5, 6, 8];
        const denom = denominators[this.randomInt(0, denominators.length - 1)];
        const n1 = this.randomInt(1, Math.floor(denom / 2));
        const n2 = this.randomInt(1, denom - n1);
        
        const answer = n1 + n2;
        const answerStr = `${answer}/${denom}`;
        
        return {
            text: `${n1}/${denom} + ${n2}/${denom} = ?`,
            visual: null,
            answer: answerStr,
            options: this.generateFractionWrongAnswers(answer, denom)
        };
    },

    // Equivalent fractions
    generateFractionEquivalent(grade) {
        const pairs = [
            { n1: 1, d1: 2, n2: 2, d2: 4 },
            { n1: 1, d1: 2, n2: 3, d2: 6 },
            { n1: 1, d1: 2, n2: 4, d2: 8 },
            { n1: 1, d1: 3, n2: 2, d2: 6 },
            { n1: 1, d1: 3, n2: 3, d2: 9 },
            { n1: 2, d1: 3, n2: 4, d2: 6 },
            { n1: 2, d1: 4, n2: 4, d2: 8 },
            { n1: 3, d1: 4, n2: 6, d2: 8 },
            { n1: 1, d1: 4, n2: 2, d2: 8 },
            { n1: 2, d1: 5, n2: 4, d2: 10 },
            { n1: 1, d1: 5, n2: 2, d2: 10 },
            { n1: 3, d1: 6, n2: 6, d2: 12 }
        ];
        const pair = pairs[this.randomInt(0, pairs.length - 1)];
        
        return {
            text: `${pair.n1}/${pair.d1} = ?/${pair.d2}`,
            visual: null,
            answer: pair.n2,
            options: this.generateWrongAnswers(pair.n2)
        };
    },

    // Generate wrong fraction answers
    generateFractionWrongAnswers(numer, denom) {
        const correct = `${numer}/${denom}`;
        const wrongs = new Set();
        let iterations = 0;
        const maxIterations = 50;
        
        while (wrongs.size < 3 && iterations < maxIterations) {
            iterations++;
            const wNumer = this.randomInt(1, Math.min(denom * 2, 12));
            const wrong = `${wNumer}/${denom}`;
            if (wrong !== correct && !wrongs.has(wrong)) {
                wrongs.add(wrong);
            }
        }
        
        // Fallback
        const fallbacks = ['1/2', '1/3', '2/3', '1/4', '3/4'];
        while (wrongs.size < 3) {
            const fallback = fallbacks[this.randomInt(0, fallbacks.length - 1)];
            if (fallback !== correct && !wrongs.has(fallback)) {
                wrongs.add(fallback);
            }
        }
        
        return this.shuffle([correct, ...wrongs]);
    },

    // Create visual fraction display
    createFractionVisual(numer, denom) {
        let html = '<div class="fraction-display">';
        html += `<div class="fraction-bar">`;
        
        for (let i = 0; i < denom; i++) {
            const filled = i < numer ? 'filled' : 'empty';
            html += `<div class="fraction-segment ${filled}"></div>`;
        }
        
        html += '</div>';
        html += `<div style="font-size: 1.2rem; margin-top: 5px;">?/${denom}</div>`;
        html += '</div>';
        
        return html;
    },

    // Geometry questions
    generateGeometry(grade) {
        const types = grade <= 3 
            ? ['shape-name', 'count-sides', 'count-corners', 'shape-3d', 'symmetry']
            : ['shape-name', 'count-sides', 'count-corners', 'perimeter', 'area', 'shape-3d', 'symmetry', 'angles'];
        
        const type = types[this.randomInt(0, types.length - 1)];
        
        switch(type) {
            case 'shape-name':
                return this.generateShapeName(grade);
            case 'count-sides':
                return this.generateCountSides(grade);
            case 'count-corners':
                return this.generateCountCorners(grade);
            case 'perimeter':
                return this.generatePerimeter(grade);
            case 'area':
                return this.generateArea(grade);
            case 'shape-3d':
                return this.generateShape3D(grade);
            case 'symmetry':
                return this.generateSymmetry(grade);
            case 'angles':
                return this.generateAngles(grade);
            default:
                return this.generateShapeName(grade);
        }
    },

    // 3D Shape identification
    generateShape3D(grade) {
        const shapes = [
            { name: 'Cube', faces: 6, visual: '🎲' },
            { name: 'Sphere', faces: 0, visual: '🏀' },
            { name: 'Cylinder', faces: 3, visual: '🥫' },
            { name: 'Cone', faces: 2, visual: '🍦' },
            { name: 'Pyramid', faces: 5, visual: '🔺' }
        ];
        
        const shape = shapes[this.randomInt(0, shapes.length - 1)];
        const questionTypes = ['name', 'faces'];
        const questionType = questionTypes[this.randomInt(0, questionTypes.length - 1)];
        
        if (questionType === 'name') {
            const wrongNames = shapes.filter(s => s.name !== shape.name).map(s => s.name);
            return {
                text: 'What 3D shape is this?',
                visual: `<div style="font-size: 5rem;">${shape.visual}</div>`,
                answer: shape.name,
                options: this.shuffle([shape.name, ...wrongNames.slice(0, 3)])
            };
        } else {
            return {
                text: `How many faces does a ${shape.name} have?`,
                visual: `<div style="font-size: 4rem;">${shape.visual}</div>`,
                answer: shape.faces,
                options: this.generateWrongAnswers(shape.faces)
            };
        }
    },

    // Symmetry questions
    generateSymmetry(grade) {
        const shapes = [
            { name: 'Circle', lines: 'Infinite' },
            { name: 'Square', lines: 4 },
            { name: 'Rectangle', lines: 2 },
            { name: 'Equilateral Triangle', lines: 3 },
            { name: 'Heart', lines: 1 }
        ];
        
        const shape = shapes[this.randomInt(0, shapes.length - 1)];
        
        if (shape.lines === 'Infinite') {
            return {
                text: `How many lines of symmetry does a ${shape.name} have?`,
                visual: null,
                answer: 'Infinite',
                options: this.shuffle(['Infinite', '0', '1', '2'])
            };
        } else {
            return {
                text: `How many lines of symmetry does a ${shape.name} have?`,
                visual: null,
                answer: shape.lines,
                options: this.generateWrongAnswers(shape.lines)
            };
        }
    },

    // Angle types for higher grades
    generateAngles(grade) {
        if (grade < 4) {
            return this.generateShapeName(grade);
        }
        
        const angleTypes = [
            { name: 'Acute', range: [1, 89], example: 45 },
            { name: 'Right', range: [90, 90], example: 90 },
            { name: 'Obtuse', range: [91, 179], example: 120 },
            { name: 'Straight', range: [180, 180], example: 180 }
        ];
        
        const type = angleTypes[this.randomInt(0, angleTypes.length - 1)];
        const angle = type.name === 'Right' ? 90 : 
                      type.name === 'Straight' ? 180 : 
                      this.randomInt(type.range[0], type.range[1]);
        
        return {
            text: `An angle of ${angle}° is called:`,
            visual: null,
            answer: type.name,
            options: this.shuffle(['Acute', 'Right', 'Obtuse', 'Straight'])
        };
    },

    // Name the shape
    generateShapeName(grade) {
        const shapes = [
            { name: 'Circle', sides: 0, svg: this.createCircleSVG() },
            { name: 'Triangle', sides: 3, svg: this.createTriangleSVG() },
            { name: 'Square', sides: 4, svg: this.createSquareSVG() },
            { name: 'Rectangle', sides: 4, svg: this.createRectangleSVG() },
            { name: 'Pentagon', sides: 5, svg: this.createPentagonSVG() },
            { name: 'Hexagon', sides: 6, svg: this.createHexagonSVG() },
            { name: 'Octagon', sides: 8, svg: this.createOctagonSVG() }
        ];
        
        const shape = shapes[this.randomInt(0, shapes.length - 1)];
        const wrongNames = shapes.filter(s => s.name !== shape.name).map(s => s.name);
        const options = this.shuffle([shape.name, ...wrongNames.slice(0, 3)]);
        
        return {
            text: 'What shape is this?',
            visual: shape.svg,
            answer: shape.name,
            options: options
        };
    },

    // Count sides
    generateCountSides(grade) {
        const shapes = [
            { name: 'Triangle', sides: 3, svg: this.createTriangleSVG() },
            { name: 'Square', sides: 4, svg: this.createSquareSVG() },
            { name: 'Pentagon', sides: 5, svg: this.createPentagonSVG() },
            { name: 'Hexagon', sides: 6, svg: this.createHexagonSVG() },
            { name: 'Rectangle', sides: 4, svg: this.createRectangleSVG() },
            { name: 'Octagon', sides: 8, svg: this.createOctagonSVG() }
        ];
        
        const shape = shapes[this.randomInt(0, shapes.length - 1)];
        
        return {
            text: `How many sides does this ${shape.name} have?`,
            visual: shape.svg,
            answer: shape.sides,
            options: this.generateWrongAnswers(shape.sides)
        };
    },

    // Count corners/vertices
    generateCountCorners(grade) {
        const shapes = [
            { name: 'Triangle', corners: 3, svg: this.createTriangleSVG() },
            { name: 'Square', corners: 4, svg: this.createSquareSVG() },
            { name: 'Pentagon', corners: 5, svg: this.createPentagonSVG() },
            { name: 'Hexagon', corners: 6, svg: this.createHexagonSVG() },
            { name: 'Rectangle', corners: 4, svg: this.createRectangleSVG() },
            { name: 'Octagon', corners: 8, svg: this.createOctagonSVG() }
        ];
        
        const shape = shapes[this.randomInt(0, shapes.length - 1)];
        
        return {
            text: `How many corners does this ${shape.name} have?`,
            visual: shape.svg,
            answer: shape.corners,
            options: this.generateWrongAnswers(shape.corners)
        };
    },

    // Perimeter questions
    generatePerimeter(grade) {
        const side = this.randomInt(2, 12);
        const answer = side * 4;
        
        return {
            text: `A square has sides of ${side} cm each. What is the perimeter?`,
            visual: this.createSquareWithLabelSVG(side),
            answer: answer,
            options: this.generateWrongAnswers(answer)
        };
    },

    // Area questions
    generateArea(grade) {
        const side = this.randomInt(2, 12);
        const answer = side * side;
        
        return {
            text: `A square has sides of ${side} cm each. What is the area in cm²?`,
            visual: this.createSquareWithLabelSVG(side),
            answer: answer,
            options: this.generateWrongAnswers(answer)
        };
    },

    // SVG Shape generators
    createCircleSVG() {
        return `<svg width="100" height="100" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" fill="#4A90D9" stroke="#3A7BC8" stroke-width="3"/>
        </svg>`;
    },

    createTriangleSVG() {
        return `<svg width="100" height="100" viewBox="0 0 100 100">
            <polygon points="50,10 90,90 10,90" fill="#FF8C42" stroke="#E07830" stroke-width="3"/>
        </svg>`;
    },

    createSquareSVG() {
        return `<svg width="100" height="100" viewBox="0 0 100 100">
            <rect x="15" y="15" width="70" height="70" fill="#4CAF50" stroke="#388E3C" stroke-width="3"/>
        </svg>`;
    },

    createRectangleSVG() {
        return `<svg width="120" height="80" viewBox="0 0 120 80">
            <rect x="10" y="10" width="100" height="60" fill="#9C27B0" stroke="#7B1FA2" stroke-width="3"/>
        </svg>`;
    },

    createPentagonSVG() {
        return `<svg width="100" height="100" viewBox="0 0 100 100">
            <polygon points="50,5 95,35 77,90 23,90 5,35" fill="#E91E63" stroke="#C2185B" stroke-width="3"/>
        </svg>`;
    },

    createHexagonSVG() {
        return `<svg width="100" height="100" viewBox="0 0 100 100">
            <polygon points="50,5 90,27 90,73 50,95 10,73 10,27" fill="#00BCD4" stroke="#0097A7" stroke-width="3"/>
        </svg>`;
    },

    createOctagonSVG() {
        return `<svg width="100" height="100" viewBox="0 0 100 100">
            <polygon points="30,5 70,5 95,30 95,70 70,95 30,95 5,70 5,30" fill="#FF5722" stroke="#E64A19" stroke-width="3"/>
        </svg>`;
    },

    createSquareWithLabelSVG(side) {
        return `<svg width="120" height="120" viewBox="0 0 120 120">
            <rect x="20" y="20" width="80" height="80" fill="#4CAF50" stroke="#388E3C" stroke-width="3"/>
            <text x="60" y="115" text-anchor="middle" font-size="14" fill="#333">${side} cm</text>
            <text x="10" y="60" text-anchor="middle" font-size="14" fill="#333" transform="rotate(-90, 10, 60)">${side} cm</text>
        </svg>`;
    }
};

// Export for use in other modules
window.QuestionGenerator = QuestionGenerator;