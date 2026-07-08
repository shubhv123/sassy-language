import test from 'node:test';
import assert from 'node:assert';
import { runLumina } from '../src/index.js';

test('Lumina Basic Arithmetic', () => {
  const outputs = [];
  runLumina('print(2 + 3 * 4 - 6 / 2);', (msg) => outputs.push(msg));
  assert.deepStrictEqual(outputs, ['11']);
});

test('Lumina String Concatenation', () => {
  const outputs = [];
  runLumina('print("Hello " + "World!");', (msg) => outputs.push(msg));
  assert.deepStrictEqual(outputs, ['Hello World!']);
});

test('Lumina Variables and Block Scoping Shadowing', () => {
  const outputs = [];
  const code = `
    let x = 10;
    print(x);
    {
      let x = 20;
      print(x);
      x = 30;
      print(x);
    }
    print(x);
  `;
  runLumina(code, (msg) => outputs.push(msg));
  assert.deepStrictEqual(outputs, ['10', '20', '30', '10']);
});

test('Lumina Conditional Execution (If-Else)', () => {
  const outputs = [];
  const code = `
    let val = 10;
    if (val > 15) {
      print("greater");
    } else if (val == 10) {
      print("equal");
    } else {
      print("smaller");
    }
  `;
  runLumina(code, (msg) => outputs.push(msg));
  assert.deepStrictEqual(outputs, ['equal']);
});

test('Lumina Modulo Arithmetic', () => {
  const outputs = [];
  runLumina('print(10 % 3);', (msg) => outputs.push(msg));
  assert.deepStrictEqual(outputs, ['1']);
});

test('Lumina Loops (While)', () => {
  const outputs = [];
  const code = `
    let i = 0;
    let sum = 0;
    while (i < 5) {
      sum = sum + i;
      i = i + 1;
    }
    print("sum =", sum);
  `;
  runLumina(code, (msg) => outputs.push(msg));
  assert.deepStrictEqual(outputs, ['sum = 10']);
});

test('Lumina Runtime Error handling (re-assigning undeclared variable)', () => {
  assert.throws(() => {
    runLumina('y = 10;', () => {});
  }, /Undefined variable 'y'/);
});
