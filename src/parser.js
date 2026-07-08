import { TokenType } from './lexer.js';

export class Parser {
  constructor(tokens) {
    this.tokens = tokens;
    this.current = 0;
  }

  parse() {
    const statements = [];
    while (!this.isAtEnd()) {
      statements.push(this.declaration());
    }
    return {
      type: 'Program',
      body: statements
    };
  }

  declaration() {
    try {
      if (this.match(TokenType.LOWKEY)) return this.varDeclaration();
      return this.statement();
    } catch (error) {
      this.synchronize();
      throw error;
    }
  }

  varDeclaration() {
    const name = this.consume(TokenType.IDENTIFIER, "Expect variable name");
    this.consume(TokenType.EQUALS, "Expect '=' after variable name");
    const initializer = this.expression();
    this.consume(TokenType.SEMICOLON, "Expect ';' after variable declaration");
    
    return {
      type: 'VarDeclStatement',
      name: name.value,
      initializer
    };
  }

  statement() {
    if (this.match(TokenType.NOCAP)) return this.ifStatement();
    if (this.match(TokenType.LETHIMCOOK)) return this.whileStatement();
    if (this.match(TokenType.LBRACE)) return { type: 'BlockStatement', body: this.block() };
    
    return this.assignmentOrExpressionStatement();
  }

  ifStatement() {
    this.consume(TokenType.LPAREN, "Expect '(' after 'noCap'");
    const condition = this.expression();
    this.consume(TokenType.RPAREN, "Expect ')' after 'noCap' condition");
    
    const thenBranch = this.statement();
    let elseBranch = null;
    if (this.match(TokenType.CAP)) {
      elseBranch = this.statement();
    }
    
    return {
      type: 'IfStatement',
      condition,
      thenBranch,
      elseBranch
    };
  }

  whileStatement() {
    this.consume(TokenType.LPAREN, "Expect '(' after 'letHimCook'");
    const condition = this.expression();
    this.consume(TokenType.RPAREN, "Expect ')' after 'letHimCook' condition");
    
    const body = this.statement();
    return {
      type: 'WhileStatement',
      condition,
      body
    };
  }

  block() {
    const statements = [];
    while (!this.check(TokenType.RBRACE) && !this.isAtEnd()) {
      statements.push(this.declaration());
    }
    this.consume(TokenType.RBRACE, "Expect '}' after block");
    return statements;
  }

  assignmentOrExpressionStatement() {
    // Look ahead to check if this is an assignment statement (IDENTIFIER = ...)
    if (this.check(TokenType.IDENTIFIER) && this.peekNext().type === TokenType.EQUALS) {
      const name = this.advance(); // consume identifier
      this.advance(); // consume '='
      const value = this.expression();
      this.consume(TokenType.SEMICOLON, "Expect ';' after assignment");
      
      return {
        type: 'AssignStatement',
        name: name.value,
        value
      };
    }

    const expr = this.expression();
    this.consume(TokenType.SEMICOLON, "Expect ';' after expression");
    return {
      type: 'ExpressionStatement',
      expression: expr
    };
  }

  expression() {
    return this.comparison();
  }

  comparison() {
    let expr = this.term();
    
    while (this.match(TokenType.EQ_EQ, TokenType.BANG_EQ, TokenType.LT, TokenType.LT_EQ, TokenType.GT, TokenType.GT_EQ)) {
      const operator = this.previous();
      const right = this.term();
      expr = {
        type: 'BinaryExpr',
        left: expr,
        operator: operator.value,
        right
      };
    }
    return expr;
  }

  term() {
    let expr = this.factor();
    
    while (this.match(TokenType.PLUS, TokenType.MINUS)) {
      const operator = this.previous();
      const right = this.factor();
      expr = {
        type: 'BinaryExpr',
        left: expr,
        operator: operator.value,
        right
      };
    }
    return expr;
  }

  factor() {
    let expr = this.unary();
    
    while (this.match(TokenType.STAR, TokenType.SLASH, TokenType.PERCENT)) {
      const operator = this.previous();
      const right = this.unary();
      expr = {
        type: 'BinaryExpr',
        left: expr,
        operator: operator.value,
        right
      };
    }
    return expr;
  }

  unary() {
    if (this.match(TokenType.MINUS)) {
      const operator = this.previous();
      const right = this.unary();
      return {
        type: 'UnaryExpr',
        operator: operator.value,
        right
      };
    }
    return this.primary();
  }

  primary() {
    if (this.match(TokenType.TRASH)) return { type: 'LiteralExpr', value: false };
    if (this.match(TokenType.SLAY)) return { type: 'LiteralExpr', value: true };
    
    if (this.match(TokenType.NUMBER, TokenType.STRING)) {
      return { type: 'LiteralExpr', value: this.previous().value };
    }

    if (this.match(TokenType.IDENTIFIER)) {
      const name = this.previous().value;
      
      // If the next token is '(', it's a function call expression
      if (this.match(TokenType.LPAREN)) {
        return this.finishCall(name);
      }
      
      return { type: 'VarExpr', name };
    }

    if (this.match(TokenType.LPAREN)) {
      const expr = this.expression();
      this.consume(TokenType.RPAREN, "Expect ')' after expression");
      return expr;
    }

    const currentToken = this.peek();
    throw new Error(`Parser Error: Expect expression at line ${currentToken.line}, col ${currentToken.col}. Found: '${currentToken.value}'`);
  }

  finishCall(callee) {
    const args = [];
    if (!this.check(TokenType.RPAREN)) {
      do {
        args.push(this.expression());
      } while (this.match(TokenType.COMMA));
    }
    this.consume(TokenType.RPAREN, "Expect ')' after function arguments");
    
    return {
      type: 'CallExpr',
      callee,
      args
    };
  }

  match(...types) {
    for (const type of types) {
      if (this.check(type)) {
        this.advance();
        return true;
      }
    }
    return false;
  }

  check(type) {
    if (this.isAtEnd()) return false;
    return this.peek().type === type;
  }

  advance() {
    if (!this.isAtEnd()) this.current++;
    return this.previous();
  }

  isAtEnd() {
    return this.peek().type === TokenType.EOF;
  }

  peek() {
    return this.tokens[this.current];
  }

  peekNext() {
    if (this.isAtEnd()) return this.tokens[this.current];
    return this.tokens[this.current + 1];
  }

  previous() {
    return this.tokens[this.current - 1];
  }

  consume(type, message) {
    if (this.check(type)) return this.advance();
    const token = this.peek();
    throw new Error(`Parser Error: ${message} at line ${token.line}, col ${token.col}. Found '${token.value}'`);
  }

  synchronize() {
    this.advance();
    while (!this.isAtEnd()) {
      if (this.previous().type === TokenType.SEMICOLON) return;
      
      switch (this.peek().type) {
        case TokenType.LOWKEY:
        case TokenType.NOCAP:
        case TokenType.LETHIMCOOK:
          return;
      }
      this.advance();
    }
  }
}
