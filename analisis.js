class CodeAnalyzer {
    constructor() {}

    detectLanguage(code) {
        const patterns = {
            javascript: [
                /function\s+\w+\s*\(/,
                /console\.log/,
                /\{\s*\}/,
            ],
            python: [
                /def\s+\w+\s*\(/,
                /print\(.+\)/,
                /:\s*$/,
            ],
            java: [
                /public\s+class\s+\w+/,
                /System\.out\.println/,
                /public\s+static\s+void\s+main/,
            ],
            cpp: [
                /#include\s+<.+>/,
                /std::cout/,
                /int\s+main\s*\(/,
            ],
            ruby: [
                /def\s+\w+\s*\(/,
                /puts\s+\(.+\)/,
                /end$/,
            ],
            php: [
                /<\?php/,
                /echo\s+".+"/,
                /\$[a-zA-Z_][a-zA-Z_0-9]*/,
            ],
            go: [
                /func\s+\w+\s*\(/,
                /fmt\.Println/,
                /package\s+\w+/,
            ],
        };

        for (const [language, regexes] of Object.entries(patterns)) {
            if (regexes.some((regex) => regex.test(code))) {
                return language;
            }
        }

        return "unknown";
    }

    calculateComplexityPercentage(metrics) {
        const cyclomaticComplexity = metrics.cyclomaticComplexity || 0;
        const halsteadDifficulty = metrics.halstead?.difficulty || 0;
        const codeDuplication = metrics.codeDuplication || 0;

        const MAX_COMPLEXITY = 100;
        const totalComplexity = cyclomaticComplexity + halsteadDifficulty + codeDuplication;

        return Math.min((totalComplexity / MAX_COMPLEXITY) * 100, 100).toFixed(2);
    }

    calculateCognitiveComplexity(code) {
        const nestingKeywords = ['if', 'else', 'for', 'while', 'switch', 'try', 'catch'];
        const lines = code.split(/\r?\n/);
        let complexity = 0;
        let nestingLevel = 0;

        lines.forEach((line) => {
            if (nestingKeywords.some(keyword => line.includes(keyword))) {
                complexity += 1 + nestingLevel;
                nestingLevel++;
            }
            if (line.includes('}')) {
                nestingLevel = Math.max(0, nestingLevel - 1);
            }
        });

        return complexity;
    }

    calculateCombinedReadability(code, linesOfCode) {
        const words = Math.max(code.split(/\s+/).filter(w => w.trim().length > 0).length, 1);
        const sentences = Math.max(code.split(/[\.;\}\{]/).filter(s => s.trim().length > 0).length, 1);
        const syllables = Math.max(code.match(/[aeiouy]+/gi)?.length || 0, 1);

        const fleschScore = Math.max(0, (206.835 - (1.015 * (words / sentences)) - (84.6 * (syllables / words))).toFixed(2));
        const lineLengthScore = Math.max(100 - code.split(/\r?\n/).reduce((sum, line) => sum + line.length, 0) / linesOfCode, 0);

        return (fleschScore + lineLengthScore) / 2;
    }

    analyzeCodeComplexity(code, language) {
        const metrics = {
            cyclomaticComplexity: 0,
            halstead: {
                difficulty: 0,
            },
            linesOfCode: 0,
            depthOfNesting: 0,
            codeDuplication: 0,
            readabilityScore: 0,
            cognitiveComplexity: 0,
            controlFlowComplexity: 0,
            language: language,
            complexityPercentage: 0, 
        };
    
        metrics.linesOfCode = code.split(/\r?\n/).length;
        let conditionals = [];
        let operators = [];
    
        if (language === "python") {
            conditionals = code.match(/(if|elif|for|while|try|except|with)/g) || [];
            operators = code.match(/(\+|-|\*|\/|==|!=|<=|>=|<|>|and|or|not|in|is)/g) || [];
        } else if (language === "javascript") {
            conditionals = code.match(/(if|else if|for|while|switch|try|catch|&&|\|\|)/g) || [];
            operators = code.match(/(\+|-|\*|\/|==|!=|<=|>=|<|>|&&|\|\||!)/g) || [];
        } else if (language === "ruby") {
            conditionals = code.match(/(if|elsif|for|while|begin|rescue|unless)/g) || [];
            operators = code.match(/(\+|-|\*|\/|==|!=|<=|>=|<|>|&&|\|\||!)/g) || [];
        } else if (language === "php") {
            conditionals = code.match(/(if|elseif|for|while|switch|try|catch)/g) || [];
            operators = code.match(/(\+|-|\*|\/|==|!=|<=|>=|<|>|&&|\|\||!)/g) || [];
        } else if (language === "go") {
            conditionals = code.match(/(if|else|for|switch|select)/g) || [];
            operators = code.match(/(\+|-|\*|\/|==|!=|<=|>=|<|>|&&|\|\||!)/g) || [];
        }
    
        metrics.cyclomaticComplexity = conditionals.length + 1;
        metrics.cognitiveComplexity = this.calculateCognitiveComplexity(code);
        metrics.readabilityScore = this.calculateCombinedReadability(code, metrics.linesOfCode);
    
        const operands = code.match(/[a-zA-Z_$][a-zA-Z_$0-9]*/g) || [];
        const uniqueOperators = new Set(operators);
        const uniqueOperands = new Set(operands);
        metrics.halstead = {
            totalOperators: operators.length,
            totalOperands: operands.length,
            uniqueOperators: uniqueOperators.size,
            uniqueOperands: uniqueOperands.size,
            volume: (operators.length + operands.length) * Math.log2(uniqueOperators.size + uniqueOperands.size || 1),
            difficulty: (uniqueOperators.size / 2) * (operands.length / (uniqueOperands.size || 1)),
            effort: ((uniqueOperators.size / 2) * (operands.length / (uniqueOperands.size || 1))) *
                    ((operators.length + operands.length) * Math.log2(uniqueOperators.size + uniqueOperands.size || 1)),
        };
    
        metrics.controlFlowComplexity = conditionals.length;
        const lines = code.split(/\r?\n/);
        const duplicateLines = new Set(lines.filter((line, idx) => lines.indexOf(line) !== idx && line.trim()));
        metrics.codeDuplication = duplicateLines.size;
        metrics.complexityPercentage = this.calculateComplexityPercentage(metrics);
    
        return metrics;
    }
    
}

export default CodeAnalyzer;
