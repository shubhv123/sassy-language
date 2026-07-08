import test from 'node:test';
import assert from 'node:assert';
import { runSassy } from '../src/index.js';

test('SassyLang Basic Arithmetic', () => {
  const outputs = [];
  runSassy('spit(2 + 3 * 4 - 6 / 2);', (msg) => outputs.push(msg));
  assert.deepStrictEqual(outputs, ['11']);
});

test('SassyLang String Concatenation', () => {
  const outputs = [];
  runSassy('spit("Hello " + "World!");', (msg) => outputs.push(msg));
  assert.deepStrictEqual(outputs, ['Hello World!']);
});

test('SassyLang Variables and Block Scoping Shadowing', () => {
  const outputs = [];
  const code = `
    lowkey x = 10;
    spit(x);
    {
      lowkey x = 20;
      spit(x);
      x = 30;
      spit(x);
    }
    spit(x);
  `;
  runSassy(code, (msg) => outputs.push(msg));
  assert.deepStrictEqual(outputs, ['10', '20', '30', '10']);
});

test('SassyLang Conditional Execution (noCap-cap)', () => {
  const outputs = [];
  const code = `
    lowkey val = 10;
    noCap (val > 15) {
      spit("greater");
    } cap noCap (val == 10) {
      spit("equal");
    } cap {
      spit("smaller");
    }
  `;
  runSassy(code, (msg) => outputs.push(msg));
  assert.deepStrictEqual(outputs, ['equal']);
});

test('SassyLang Modulo Arithmetic', () => {
  const outputs = [];
  runSassy('spit(10 % 3);', (msg) => outputs.push(msg));
  assert.deepStrictEqual(outputs, ['1']);
});

test('SassyLang Loops (letHimCook)', () => {
  const outputs = [];
  const code = `
    lowkey i = 0;
    lowkey sum = 0;
    letHimCook (i < 5) {
      sum = sum + i;
      i = i + 1;
    }
    spit("sum =", sum);
  `;
  runSassy(code, (msg) => outputs.push(msg));
  assert.deepStrictEqual(outputs, ['sum = 10']);
});

test('SassyLang Boolean representation (slay/trash)', () => {
  const outputs = [];
  runSassy('spit(slay, trash);', (msg) => outputs.push(msg));
  assert.deepStrictEqual(outputs, ['slay trash']);
});

test('SassyLang Runtime Error handling (re-assigning undeclared variable)', () => {
  assert.throws(() => {
    runSassy('y = 10;', () => {});
  }, /Undefined variable 'y'/);
});
