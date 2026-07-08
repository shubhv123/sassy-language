#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import readline from 'readline';
import { runSassy, Lexer, Parser, Interpreter } from '../src/index.js';

const args = process.argv.slice(2);

if (args.length > 1) {
  console.log("Usage: node bin/sassy.js [script.rizz]");
  process.exit(64);
} else if (args.length === 1) {
  runFile(args[0]);
} else {
  runPrompt();
}

function runFile(filePath) {
  try {
    const resolvedPath = path.resolve(filePath);
    if (!fs.existsSync(resolvedPath)) {
      console.error(`Error: File not found: ${filePath}`);
      process.exit(66);
    }
    const content = fs.readFileSync(resolvedPath, 'utf-8');
    runSassy(content);
  } catch (error) {
    console.error(error.message);
    process.exit(70);
  }
}

function runPrompt() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: 'sassy > '
  });

  const interpreter = new Interpreter(console.log);
  console.log("SassyLang Interactive REPL (v1.0.0)");
  console.log("Type 'exit' to quit.\n");
  rl.prompt();

  rl.on('line', (line) => {
    const trimmed = line.trim();
    if (trimmed === 'exit' || trimmed === 'quit') {
      rl.close();
      return;
    }

    if (trimmed) {
      try {
        let code = trimmed;
        // Automatically append semicolon for convenience in REPL statements
        if (!code.endsWith(';') && !code.endsWith('}') && !code.includes('noCap') && !code.includes('letHimCook')) {
          code += ';';
        }

        const lexer = new Lexer(code);
        const tokens = lexer.scanTokens();
        
        const parser = new Parser(tokens);
        const ast = parser.parse();
        
        interpreter.interpret(ast);
      } catch (error) {
        console.error("Error:", error.message);
      }
    }
    rl.prompt();
  });

  rl.on('close', () => {
    console.log('\nGoodbye, bestie!');
    process.exit(0);
  });
}
