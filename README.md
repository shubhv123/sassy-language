# Lumina Programming Language

**Lumina** is a simple, lightweight interpreted programming language implemented entirely in JavaScript (Node.js). It is designed to be highly readable and easy to learn, featuring:
- **Lexer (Tokenizer)** that processes raw code and reports detailed line/column metrics.
- **Recursive Descent AST Parser** that builds an Abstract Syntax Tree structure.
- **Scoping Environment** which supports lexical variable scopes, blocks, and variable shadowing.
- **AST Interpreter** that evaluates AST nodes recursively and redirects stdout messages to customizable output callbacks.
- **CLI Shell & REPL** to execute files or run inputs interactively.
- **Beautiful Web Playground** featuring glassmorphic designs, responsive split views, template loading, and live terminal logging.

---

## 📂 Project Folder Structure
```
lumina/
├── package.json            # Node project configuration & scripts
├── README.md               # Language documentation and guidelines
├── server.js               # Zero-dependency local playground web server
├── bin/
│   └── lumina.js           # CLI script and interactive REPL entry point
├── src/
│   ├── lexer.js            # Lexer/Tokenizer
│   ├── parser.js           # Recursive-descent AST Parser
│   ├── interpreter.js      # Scoping Environment and AST Interpreter
│   └── index.js            # Library entry points and runner exports
├── examples/
│   ├── fizzbuzz.lum        # FizzBuzz implementation
│   ├── fibonacci.lum       # Fibonacci sequence generator
│   └── factorial.lum       # Factorial calculation
├── tests/
│   └── interpreter.test.js # Comprehensive test suite
└── playground/             # Interactive web playground
    ├── index.html          # Web IDE structure
    ├── style.css           # Modern dark theme styles
    └── app.js              # Web interface controller
```

---

## 📐 Language Grammar Specification

```
program     -> statement* EOF
statement   -> varDecl | assign | ifStmt | whileStmt | block | exprStmt
varDecl     -> "let" IDENTIFIER "=" expression ";"
assign      -> IDENTIFIER "=" expression ";"
ifStmt      -> "if" "(" expression ")" statement ( "else" "if" "(" expression ")" statement )* ( "else" statement )?
whileStmt   -> "while" "(" expression ")" statement
block       -> "{" statement* "}"
exprStmt    -> expression ";"

expression  -> comparison
comparison  -> term ( ( "==" | "!=" | "<" | "<=" | ">" | ">=" ) term )*
term        -> factor ( ( "+" | "-" ) factor )*
factor      -> unary ( ( "*" | "/" | "%" ) unary )*
unary       -> "-" unary | primary
primary     -> NUMBER | STRING | "true" | "false" | IDENTIFIER ( "(" arguments? ")" )? | "(" expression ")"
arguments   -> expression ( "," expression )*
```

---

## 🚀 Execution & Verification Guide

### 1. Command-Line Interpreter
Execute files directly from the CLI using:
```bash
node bin/lumina.js examples/fizzbuzz.lum
node bin/lumina.js examples/fibonacci.lum
node bin/lumina.js examples/factorial.lum
```

### 2. Interactive REPL
Start the interactive shell:
```bash
node bin/lumina.js
```
Inside the REPL, type equations or loops:
```javascript
lumina > let x = 10;
lumina > if (x > 5) { print("Large!"); }
Large!
lumina > exit
```

### 3. Running Unit Tests
Validate the implementation by running:
```bash
npm test
```

### 4. Interactive Web Playground
Launch the local web playground server:
```bash
npm run playground
```
Then visit [http://localhost:3000](http://localhost:3000) in your web browser.

---

## 📑 Code Examples

### FizzBuzz (`examples/fizzbuzz.lum`)
```javascript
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
}
```

### Fibonacci (`examples/fibonacci.lum`)
```javascript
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
}
```

### Factorial (`examples/factorial.lum`)
```javascript
let number = 5;
let result = 1;
let current = number;

while (current > 0) {
  result = result * current;
  current = current - 1;
}

print("The factorial of", number, "is", result);
```

---

## 🔗 Submitting / Syncing to GitHub

If you want to sync this repository to a new or existing repository on your GitHub account, run these commands in your shell terminal:

1. **Initialize Git (if not already done)**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Lumina compiler, CLI, tests, and playground"
   ```

2. **Rename default branch**:
   ```bash
   git branch -M main
   ```

3. **Link to GitHub remote**:
   *(Replace `<username>` and `<repo-name>` with your actual repository details)*
   ```bash
   git remote add origin https://github.com/<username>/<repo-name>.git
   ```

4. **Push to main branch**:
   ```bash
   git push -u origin main
   ```
