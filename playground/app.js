import { Lexer } from '../src/lexer.js';
import { Parser } from '../src/parser.js';
import { Interpreter } from '../src/interpreter.js';

const TEMPLATES = {
  fizzbuzz: `// FizzBuzz Program in Lumina
// Prints numbers from 1 to 100 with Fizz/Buzz substitutions

let i = 1;
while (i <= 100) {
  if (i % 15 == 0) {
    print("FizzBuzz");
  } else if (i % 3 == 0) {
    print("Fizz");
  } else if (i % 5 == 0) {
    print("Buzz");
  } else {
    print(i);
  }
  i = i + 1;
}`,
  fibonacci: `// Fibonacci Sequence in Lumina
// Generates and prints the first 10 Fibonacci numbers

let limit = 10;
let a = 0;
let b = 1;
let count = 0;

print("Generating the first", limit, "Fibonacci numbers:");

while (count < limit) {
  print("Fibonacci number", count, "is", a);
  let nextVal = a + b;
  a = b;
  b = nextVal;
  count = count + 1;
}`,
  factorial: `// Factorial in Lumina
// Calculates the factorial of a given number (e.g., 5! = 120)

let number = 5;
let result = 1;
let current = number;

while (current > 0) {
  result = result * current;
  current = current - 1;
}

print("The factorial of", number, "is", result);`
};

// DOM references
const editor = document.getElementById('code-editor');
const lineNumbers = document.getElementById('line-numbers');
const terminal = document.getElementById('terminal');
const runBtn = document.getElementById('run-btn');
const clearBtn = document.getElementById('clear-btn');
const execTimeBadge = document.getElementById('exec-time');
const statusBadge = document.getElementById('editor-status');
const templateBtns = document.querySelectorAll('.template-btn');

// Sync Line Numbers
function updateLineNumbers() {
  const lines = editor.value.split('\n');
  const count = lines.length;
  let linesHTML = '';
  for (let i = 1; i <= count; i++) {
    linesHTML += `<span>${i}</span>`;
  }
  lineNumbers.innerHTML = linesHTML;
}

// Sync Editor Scrolling
editor.addEventListener('scroll', () => {
  lineNumbers.scrollTop = editor.scrollTop;
});

// Update on input
editor.addEventListener('input', updateLineNumbers);

// Keyboard utilities: Tab support and Ctrl+Enter to Run
editor.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') {
    e.preventDefault();
    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    
    // Insert 2 spaces for tab
    editor.value = editor.value.substring(0, start) + "  " + editor.value.substring(end);
    editor.selectionStart = editor.selectionEnd = start + 2;
    updateLineNumbers();
  }
  
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    runProgram();
  }
});

// Load templates
templateBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    // Update active class
    templateBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    const templateName = btn.getAttribute('data-template');
    if (TEMPLATES[templateName]) {
      editor.value = TEMPLATES[templateName];
      updateLineNumbers();
      
      // Clear console when loading a new template
      terminal.innerHTML = `
        <div class="output-line system-msg">Loaded '${btn.querySelector('.template-name').textContent}' program template.</div>
        <div class="output-line system-msg">Click "Run Program" to execute.</div>
      `;
      execTimeBadge.textContent = '0ms';
      statusBadge.textContent = 'Ready';
      statusBadge.className = 'status-badge';
    }
  });
});

// Terminal print function
function printToTerminal(text) {
  const line = document.createElement('div');
  line.className = 'output-line';
  line.textContent = text;
  terminal.appendChild(line);
  terminal.scrollTop = terminal.scrollHeight;
}

// Run script logic
function runProgram() {
  const source = editor.value.trim();
  
  if (!source) {
    terminal.innerHTML = `<div class="output-line error-msg">Cannot run empty code program.</div>`;
    return;
  }
  
  // Clear terminal for fresh execution
  terminal.innerHTML = `<div class="output-line system-msg">Running program...</div>`;
  
  statusBadge.textContent = 'Running';
  statusBadge.className = 'status-badge';
  
  const startTime = performance.now();
  
  try {
    // 1. Lexing
    const lexer = new Lexer(editor.value);
    const tokens = lexer.scanTokens();
    
    // 2. Parsing
    const parser = new Parser(tokens);
    const ast = parser.parse();
    
    // 3. Interpreting
    const interpreter = new Interpreter(printToTerminal);
    interpreter.interpret(ast);
    
    // 4. Output metrics
    const endTime = performance.now();
    const duration = (endTime - startTime).toFixed(1);
    
    execTimeBadge.textContent = `${duration}ms`;
    statusBadge.textContent = 'Success';
    statusBadge.className = 'status-badge';
    
    const finishLine = document.createElement('div');
    finishLine.className = 'output-line success-msg';
    finishLine.textContent = `[Process finished in ${duration}ms]`;
    terminal.appendChild(finishLine);
    terminal.scrollTop = terminal.scrollHeight;
    
  } catch (error) {
    const endTime = performance.now();
    const duration = (endTime - startTime).toFixed(1);
    
    execTimeBadge.textContent = `${duration}ms`;
    statusBadge.textContent = 'Error';
    statusBadge.className = 'status-badge error';
    
    const errLine = document.createElement('div');
    errLine.className = 'output-line error-msg';
    errLine.textContent = `${error.message}`;
    terminal.appendChild(errLine);
    terminal.scrollTop = terminal.scrollHeight;
  }
}

// Attach Run event
runBtn.addEventListener('click', runProgram);

// Attach Clear event
clearBtn.addEventListener('click', () => {
  terminal.innerHTML = `<div class="output-line system-msg">Console cleared.</div>`;
  execTimeBadge.textContent = '0ms';
});

// Load default template on start
editor.value = TEMPLATES.fizzbuzz;
updateLineNumbers();
</script>
