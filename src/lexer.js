export const TokenType = {
  // Single-character tokens
  LPAREN: 'LPAREN', RPAREN: 'RPAREN',
  LBRACE: 'LBRACE', RBRACE: 'RBRACE',
  COMMA: 'COMMA', SEMICOLON: 'SEMICOLON',
  
  // Operators
  PLUS: 'PLUS', MINUS: 'MINUS', STAR: 'STAR', SLASH: 'SLASH', PERCENT: 'PERCENT',
  EQUALS: 'EQUALS', // '='
  
  // Comparison operators
  EQ_EQ: 'EQ_EQ', BANG_EQ: 'BANG_EQ',
  LT: 'LT', LT_EQ: 'LT_EQ',
  GT: 'GT', GT_EQ: 'GT_EQ',
  
  // Literals
  IDENTIFIER: 'IDENTIFIER',
  NUMBER: 'NUMBER',
  STRING: 'STRING',
  
  // Gen Z Keywords
  LOWKEY: 'LOWKEY',         // let
  NOCAP: 'NOCAP',           // if
  CAP: 'CAP',               // else
  LETHIMCOOK: 'LETHIMCOOK', // while
  SLAY: 'SLAY',             // true
  TRASH: 'TRASH',           // false
  
  // End of file
  EOF: 'EOF'
};

const KEYWORDS = {
  'lowkey': TokenType.LOWKEY,
  'noCap': TokenType.NOCAP,
  'cap': TokenType.CAP,
  'letHimCook': TokenType.LETHIMCOOK,
  'slay': TokenType.SLAY,
  'trash': TokenType.TRASH
};

export class Lexer {
  constructor(source) {
    this.source = source;
    this.tokens = [];
    this.start = 0;
    this.current = 0;
    this.line = 1;
    this.col = 1;
  }

  scanTokens() {
    while (!this.isAtEnd()) {
      this.start = this.current;
      this.scanToken();
    }
    this.tokens.push({
      type: TokenType.EOF,
      value: '',
      line: this.line,
      col: this.col
    });
    return this.tokens;
  }

  scanToken() {
    const c = this.advance();
    switch (c) {
      case '(': this.addToken(TokenType.LPAREN); break;
      case ')': this.addToken(TokenType.RPAREN); break;
      case '{': this.addToken(TokenType.LBRACE); break;
      case '}': this.addToken(TokenType.RBRACE); break;
      case ',': this.addToken(TokenType.COMMA); break;
      case ';': this.addToken(TokenType.SEMICOLON); break;
      case '+': this.addToken(TokenType.PLUS); break;
      case '-': this.addToken(TokenType.MINUS); break;
      case '*': this.addToken(TokenType.STAR); break;
      case '%': this.addToken(TokenType.PERCENT); break;
      
      case '/': 
        if (this.match('/')) {
          // Inline comment: skip until newline
          while (this.peek() !== '\n' && !this.isAtEnd()) {
            this.advance();
          }
        } else {
          this.addToken(TokenType.SLASH);
        }
        break;
      
      case '=':
        this.addToken(this.match('=') ? TokenType.EQ_EQ : TokenType.EQUALS);
        break;
        
      case '!':
        if (this.match('=')) {
          this.addToken(TokenType.BANG_EQ);
        } else {
          throw new Error(`Lexer Error: Unexpected character '!' at line ${this.line}, col ${this.col - 1}. Relational operators must be '!='.`);
        }
        break;
        
      case '<':
        this.addToken(this.match('=') ? TokenType.LT_EQ : TokenType.LT);
        break;
        
      case '>':
        this.addToken(this.match('=') ? TokenType.GT_EQ : TokenType.GT);
        break;
        
      case ' ':
      case '\r':
      case '\t':
        // Skip whitespace
        break;

      case '\n':
        this.line++;
        this.col = 1;
        break;
        
      case '"':
        this.string();
        break;

      default:
        if (this.isDigit(c)) {
          this.number();
        } else if (this.isAlpha(c)) {
          this.identifier();
        } else {
          throw new Error(`Lexer Error: Unexpected character '${c}' at line ${this.line}, col ${this.col - 1}.`);
        }
        break;
    }
  }

  string() {
    const stringStartCol = this.col - 1;
    while (this.peek() !== '"' && !this.isAtEnd()) {
      if (this.peek() === '\n') {
        this.line++;
        this.col = 1;
      }
      this.advance();
    }

    if (this.isAtEnd()) {
      throw new Error(`Lexer Error: Unterminated string starting at line ${this.line}, col ${stringStartCol}.`);
    }

    // The closing "
    this.advance();

    // Trim the surrounding quotes for the token value
    const value = this.source.substring(this.start + 1, this.current - 1);
    this.addToken(TokenType.STRING, value);
  }

  number() {
    while (this.isDigit(this.peek())) {
      this.advance();
    }

    // Support decimals (floating point numbers)
    if (this.peek() === '.' && this.isDigit(this.peekNext())) {
      // Consume the "."
      this.advance();

      while (this.isDigit(this.peek())) {
        this.advance();
      }
    }

    const text = this.source.substring(this.start, this.current);
    this.addToken(TokenType.NUMBER, parseFloat(text));
  }

  identifier() {
    while (this.isAlphaNumeric(this.peek())) {
      this.advance();
    }

    const text = this.source.substring(this.start, this.current);
    const type = KEYWORDS[text] || TokenType.IDENTIFIER;
    
    if (type === TokenType.SLAY) {
      this.addToken(type, true);
    } else if (type === TokenType.TRASH) {
      this.addToken(type, false);
    } else {
      this.addToken(type, text);
    }
  }

  isAtEnd() {
    return this.current >= this.source.length;
  }

  advance() {
    const char = this.source[this.current++];
    this.col++;
    return char;
  }

  addToken(type, value = null) {
    const text = this.source.substring(this.start, this.current);
    this.tokens.push({
      type,
      value: value !== null ? value : text,
      line: this.line,
      col: this.start + 1
    });
  }

  match(expected) {
    if (this.isAtEnd()) return false;
    if (this.source[this.current] !== expected) return false;
    
    this.current++;
    this.col++;
    return true;
  }

  peek() {
    if (this.isAtEnd()) return '\0';
    return this.source[this.current];
  }

  peekNext() {
    if (this.current + 1 >= this.source.length) return '\0';
    return this.source[this.current + 1];
  }

  isDigit(c) {
    return c >= '0' && c <= '9';
  }

  isAlpha(c) {
    return (c >= 'a' && c <= 'z') ||
           (c >= 'A' && c <= 'Z') ||
           c === '_';
  }

  isAlphaNumeric(c) {
    return this.isAlpha(c) || this.isDigit(c);
  }
}
