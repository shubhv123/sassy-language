#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import readline from 'readline';
import { runLumina, Lexer, Parser, Interpreter } from '../src/index.js';

const args = process.argv.slice(2);

if (args.length > 1) {
  console.log("Usage: node bin/lumina.js [script.lum]");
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
    runLumina(content);
  } catch (error) {
    console.error(error.message);
    process.exit(70);
  }
}

function runPrompt() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: 'lumina > '
  });

  const interpreter = new Interpreter(console.log);
  console.log("Lumina Language REPL (v1.0.0)");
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
        // If it doesn't end with a semicolon and is not a block, append one for convenience in the REPL
        let code = trimmed;
        if (!code.endsWith(';') && !code.endsWith('}') && !code.includes('if') && !code.includes('while')) {
          code += ';';
        }

        const lexer = new Lexer(code);
        const tokens = lexer.scanTokens();
        
        const parser = new Parser(tokens);
        const ast = parser.parse();
        
        // Evaluate the statements in the same ongoing interpreter instance
        interpreter.interpret(ast);
      } catch (error) {
        console.error("Error:", error.message);
      }
    }
    rl.prompt();
  });

  rl.on('close', () => {
    console.log('\nGoodbye!');
    process.exit(0);
  });
}
