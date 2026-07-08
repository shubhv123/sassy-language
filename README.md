# SassyLang (Gen Z Edition) 💅

**SassyLang** is a very sassy programming language using Gen Z slang, implemented entirely in JavaScript (Node.js). It is designed to be highly readable, fun, and expressive, featuring:
- **Lexer (Tokenizer)** that processes SassyLang code and tracks line/column indicators.
- **Recursive Descent AST Parser** that maps Gen Z keywords to Abstract Syntax Tree statements.
- **Scoping Environment** supporting variable bindings, scoping blocks, and block variable shadowing.
- **AST Interpreter** that evaluates SassyLang code and redirects output lines. Boolean true/false print as `slay` or `trash`!
- **CLI Shell & REPL** to execute files or run inputs interactively with a sassy attitude.
- **Beautiful Web Playground** featuring glassmorphic designs, slang documentation cards, template loader, and custom status badges.

---

## 📂 Project Folder Structure
```
sassylang/
├── package.json            # Node project configuration & scripts
├── README.md               # SassyLang documentation and guidelines
├── server.js               # Local web playground server
├── bin/
│   └── sassy.js            # CLI script and interactive REPL entry point
├── src/
│   ├── lexer.js            # Lexer/Tokenizer
│   ├── parser.js           # Recursive-descent AST Parser
│   ├── interpreter.js      # Scoping Environment and AST Interpreter
│   └── index.js            # Library entry points and runner exports
├── examples/
│   ├── fizzbuzz.rizz       # FizzBuzz implementation
│   ├── fibonacci.rizz      # Fibonacci sequence generator
│   └── factorial.rizz      # Factorial calculation
├── tests/
│   └── interpreter.test.js # SassyLang unit test suite
└── playground/             # Interactive web playground
    ├── index.html          # Web IDE structure
    ├── style.css           # Glassmorphic dark theme styles
    └── app.js              # Web interface controller
```

---

## 💅 Gen Z Slang Keyword Mapping

| Standard Term | SassyLang Keyword | Description |
|---|---|---|
| `let` | `lowkey` | Variable declaration |
| `if` | `noCap` | Conditional branch |
| `else` | `cap` | Alternative branch |
| `while` | `letHimCook` | Loops |
| `true` | `slay` | Boolean True |
| `false` | `trash` | Boolean False |
| `print(...)` | `spit(...)` or `yap(...)` | Prints to console |
| `clock()` | `vibeCheck()` | Returns system time in seconds |

---

## 📐 Language Grammar Specification

```
program     -> statement* EOF
statement   -> varDecl | assign | ifStmt | whileStmt | block | exprStmt
varDecl     -> "lowkey" IDENTIFIER "=" expression ";"
assign      -> IDENTIFIER "=" expression ";"
ifStmt      -> "noCap" "(" expression ")" statement ( "cap" "noCap" "(" expression ")" statement )* ( "cap" statement )?
whileStmt   -> "letHimCook" "(" expression ")" statement
block       -> "{" statement* "}"
exprStmt    -> expression ";"

expression  -> comparison
comparison  -> term ( ( "==" | "!=" | "<" | "<=" | ">" | ">=" ) term )*
term        -> factor ( ( "+" | "-" ) factor )*
factor      -> unary ( ( "*" | "/" | "%" ) unary )*
unary       -> "-" unary | primary
primary     -> NUMBER | STRING | "slay" | "trash" | IDENTIFIER ( "(" arguments? ")" )? | "(" expression ")"
arguments   -> expression ( "," expression )*
```

---

## 🚀 Execution & Verification Guide

### 1. Command-Line Interpreter
Execute `.rizz` files directly from the CLI using:
```bash
node bin/sassy.js examples/fizzbuzz.rizz
node bin/sassy.js examples/fibonacci.rizz
node bin/sassy.js examples/factorial.rizz
```

### 2. Interactive REPL
Start the interactive shell:
```bash
node bin/sassy.js
```
Inside the REPL, type equations or loops:
```javascript
sassy > lowkey x = 10;
sassy > noCap (x > 5) { spit("slay"); }
slay
sassy > exit
Goodbye, bestie!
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

### FizzBuzz (`examples/fizzbuzz.rizz`)
```javascript
lowkey i = 1;
letHimCook (i <= 100) {
  noCap (i % 15 == 0) {
    spit("FizzBuzz");
  } cap noCap (i % 3 == 0) {
    spit("Fizz");
  } cap noCap (i % 5 == 0) {
    spit("Buzz");
  } cap {
    spit(i);
  }
  i = i + 1;
}
```

### Fibonacci (`examples/fibonacci.rizz`)
```javascript
lowkey limit = 10;
lowkey a = 0;
lowkey b = 1;
lowkey count = 0;

spit("Generating the first", limit, "Fibonacci numbers:");

letHimCook (count < limit) {
  spit("Fibonacci number", count, "is", a);
  lowkey nextVal = a + b;
  a = b;
  b = nextVal;
  count = count + 1;
}
```

### Factorial (`examples/factorial.rizz`)
```javascript
lowkey number = 5;
lowkey result = 1;
lowkey current = number;

letHimCook (current > 0) {
  result = result * current;
  current = current - 1;
}

spit("The factorial of", number, "is", result);
```

---

## 🔗 Submitting / Syncing to GitHub

If you want to sync this repository to a new or existing repository on your GitHub account, run these commands in your shell terminal:

1. **Initialize Git (if not already done)**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: SassyLang compiler, CLI, tests, and playground"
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
