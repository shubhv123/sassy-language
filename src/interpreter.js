export class Environment {
  constructor(parent = null) {
    this.values = new Map();
    this.parent = parent;
  }

  define(name, value) {
    this.values.set(name, value);
  }

  get(name, tokenInfo = null) {
    if (this.values.has(name)) {
      return this.values.get(name);
    }

    if (this.parent !== null) {
      return this.parent.get(name, tokenInfo);
    }

    const location = tokenInfo ? ` at line ${tokenInfo.line}, col ${tokenInfo.col}` : '';
    throw new Error(`Runtime Error: Undefined variable '${name}'${location}.`);
  }

  assign(name, value, tokenInfo = null) {
    if (this.values.has(name)) {
      this.values.set(name, value);
      return;
    }

    if (this.parent !== null) {
      this.parent.assign(name, value, tokenInfo);
      return;
    }

    const location = tokenInfo ? ` at line ${tokenInfo.line}, col ${tokenInfo.col}` : '';
    throw new Error(`Runtime Error: Undefined variable '${name}'${location}. Cannot assign to undeclared variable.`);
  }
}

export class Interpreter {
  constructor(outputHandler = console.log) {
    this.output = outputHandler;
    this.globals = new Environment();
    this.environment = this.globals;
    
    // Set up built-in global functions
    this.setupGlobals();
  }

  setupGlobals() {
    const printFn = (...args) => {
      const formatted = args.map(arg => {
        if (arg === null) return 'null';
        if (typeof arg === 'boolean') return arg ? 'slay' : 'trash';
        return arg.toString();
      }).join(' ');
      
      this.output(formatted);
      return null;
    };

    // Spit and Yap represent print
    this.globals.define('spit', printFn);
    this.globals.define('yap', printFn);

    // VibeCheck represents clock
    this.globals.define('vibeCheck', () => {
      return Date.now() / 1000.0;
    });
  }

  interpret(programAST) {
    try {
      if (programAST.type !== 'Program') {
        throw new Error('Runtime Error: Invalid AST, expected Program root.');
      }

      for (const statement of programAST.body) {
        this.execute(statement);
      }
    } catch (error) {
      throw error;
    }
  }

  execute(statement) {
    switch (statement.type) {
      case 'VarDeclStatement':
        this.executeVarDecl(statement);
        break;
      case 'AssignStatement':
        this.executeAssign(statement);
        break;
      case 'IfStatement':
        this.executeIf(statement);
        break;
      case 'WhileStatement':
        this.executeWhile(statement);
        break;
      case 'BlockStatement':
        this.executeBlock(statement.body, new Environment(this.environment));
        break;
      case 'ExpressionStatement':
        this.evaluate(statement.expression);
        break;
      default:
        throw new Error(`Runtime Error: Unknown statement type '${statement.type}'.`);
    }
  }

  executeVarDecl(node) {
    let value = null;
    if (node.initializer) {
      value = this.evaluate(node.initializer);
    }
    this.environment.define(node.name, value);
  }

  executeAssign(node) {
    const value = this.evaluate(node.value);
    this.environment.assign(node.name, value);
  }

  executeIf(node) {
    const conditionValue = this.evaluate(node.condition);
    if (this.isTruthy(conditionValue)) {
      this.execute(node.thenBranch);
    } else if (node.elseBranch !== null) {
      this.execute(node.elseBranch);
    }
  }

  executeWhile(node) {
    while (this.isTruthy(this.evaluate(node.condition))) {
      this.execute(node.body);
    }
  }

  executeBlock(statements, environment) {
    const previousEnv = this.environment;
    try {
      this.environment = environment;
      for (const statement of statements) {
        this.execute(statement);
      }
    } finally {
      this.environment = previousEnv;
    }
  }

  evaluate(expr) {
    switch (expr.type) {
      case 'LiteralExpr':
        return expr.value;
      case 'VarExpr':
        return this.environment.get(expr.name);
      case 'UnaryExpr':
        return this.evaluateUnary(expr);
      case 'BinaryExpr':
        return this.evaluateBinary(expr);
      case 'CallExpr':
        return this.evaluateCall(expr);
      default:
        throw new Error(`Runtime Error: Unknown expression type '${expr.type}'.`);
    }
  }

  evaluateUnary(node) {
    const right = this.evaluate(node.right);
    if (node.operator === '-') {
      this.checkNumberOperand(node.operator, right);
      return -right;
    }
    throw new Error(`Runtime Error: Unsupported unary operator '${node.operator}'.`);
  }

  evaluateBinary(node) {
    const left = this.evaluate(node.left);
    const right = this.evaluate(node.right);

    switch (node.operator) {
      // Arithmetic
      case '+':
        if (typeof left === 'number' && typeof right === 'number') {
          return left + right;
        }
        if (typeof left === 'string' || typeof right === 'string') {
          return String(left) + String(right);
        }
        throw new Error('Runtime Error: Operands for "+" must be numbers or strings.');
      case '-':
        this.checkNumberOperands(node.operator, left, right);
        return left - right;
      case '*':
        this.checkNumberOperands(node.operator, left, right);
        return left * right;
      case '/':
        this.checkNumberOperands(node.operator, left, right);
        if (right === 0) {
          throw new Error('Runtime Error: Division by zero.');
        }
        return left / right;
      case '%':
        this.checkNumberOperands(node.operator, left, right);
        if (right === 0) {
          throw new Error('Runtime Error: Modulo by zero.');
        }
        return left % right;

      // Comparisons
      case '>':
        this.checkNumberOperands(node.operator, left, right);
        return left > right;
      case '>=':
        this.checkNumberOperands(node.operator, left, right);
        return left >= right;
      case '<':
        this.checkNumberOperands(node.operator, left, right);
        return left < right;
      case '<=':
        this.checkNumberOperands(node.operator, left, right);
        return left <= right;
      case '==':
        return left === right;
      case '!=':
        return left !== right;

      default:
        throw new Error(`Runtime Error: Unknown binary operator '${node.operator}'.`);
    }
  }

  evaluateCall(node) {
    const callee = this.environment.get(node.callee);
    if (typeof callee !== 'function') {
      throw new Error(`Runtime Error: '${node.callee}' is not a function.`);
    }

    const args = node.args.map(arg => this.evaluate(arg));
    return callee(...args);
  }

  isTruthy(value) {
    if (value === null) return false;
    if (typeof value === 'boolean') return value;
    return true; // Any non-null, non-false value is truthy in SassyLang
  }

  checkNumberOperand(operator, operand) {
    if (typeof operand === 'number') return;
    throw new Error(`Runtime Error: Operand for operator '${operator}' must be a number.`);
  }

  checkNumberOperands(operator, left, right) {
    if (typeof left === 'number' && typeof right === 'number') return;
    throw new Error(`Runtime Error: Operands for operator '${operator}' must be numbers.`);
  }
}
