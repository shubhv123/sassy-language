import { Lexer, TokenType } from './lexer.js';
import { Parser } from './parser.js';
import { Interpreter, Environment } from './interpreter.js';

export {
  Lexer,
  TokenType,
  Parser,
  Interpreter,
  Environment
};

/**
 * Executes a Lumina program.
 * @param {string} source The Lumina source code.
 * @param {function} outputHandler Callback to handle printed output.
 */
export function runLumina(source, outputHandler = console.log) {
  const lexer = new Lexer(source);
  const tokens = lexer.scanTokens();
  
  const parser = new Parser(tokens);
  const ast = parser.parse();
  
  const interpreter = new Interpreter(outputHandler);
  interpreter.interpret(ast);
}
