'use strict';

const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { calculate, modulo, power, squareRoot } = require('../calculator');

describe('calculate', () => {
  test.each([
    [2, '+', 3, 5],
    [10, '-', 4, 6],
    [45, '*', 2, 90],
    [20, '/', 5, 4],
    [-2, 'addition', 3, 1],
    [-2, 'subtraction', -3, 1],
    [-2.5, 'multiplication', 4, -10],
    [7, 'division', 2, 3.5],
    [0, '+', 0, 0],
    [4, '×', 0, 0],
    [0, '÷', 5, 0],
    [10, '%', 3, 1],
    [10, 'modulo', 3, 1],
    [2, '^', 3, 8],
    [2, 'power', -2, 0.25],
  ])('%s %s %s = %s', (a, operation, b, expected) => {
    expect(calculate(a, operation, b)).toBe(expected);
  });

  test('preserva resultados decimais dentro da precisão de ponto flutuante', () => {
    expect(calculate(0.1, '+', 0.2)).toBeCloseTo(0.3);
  });

  test.each([0, -0])('rejeita divisão por zero (%s)', (zero) => {
    expect(() => calculate(5, '/', zero)).toThrow('Não é possível dividir por zero.');
  });

  test.each([NaN, Infinity, -Infinity, '2'])('rejeita operando inválido: %s', (value) => {
    expect(() => calculate(value, '+', 1)).toThrow('Informe dois números válidos e finitos.');
    expect(() => calculate(1, '+', value)).toThrow('Informe dois números válidos e finitos.');
  });

  test('rejeita operações desconhecidas', () => {
    expect(() => calculate(2, '?', 3)).toThrow('Operação inválida.');
  });

  test('rejeita resultados fora do intervalo finito', () => {
    expect(() => calculate(Number.MAX_VALUE, '*', 2)).toThrow('O resultado está fora do intervalo permitido.');
  });
});

describe('novas operações', () => {
  test('calcula os exemplos de operações estendidas', () => {
    expect(modulo(5, 2)).toBe(1);
    expect(power(2, 3)).toBe(8);
    expect(squareRoot(16)).toBe(4);
  });

  test('calcula módulo e rejeita divisor zero', () => {
    expect(modulo(-10, 3)).toBe(-1);
    expect(modulo(5.5, 2)).toBe(1.5);
    expect(modulo(5, -2)).toBe(1);
    expect(() => modulo(10, 0)).toThrow('Não é possível calcular módulo por zero.');
    expect(() => modulo(10, -0)).toThrow('Não é possível calcular módulo por zero.');
  });

  test('calcula potências e rejeita resultados não finitos', () => {
    expect(power(9, 0.5)).toBe(3);
    expect(power(5, 0)).toBe(1);
    expect(power(-2, 3)).toBe(-8);
    expect(() => power(0, -1)).toThrow('O resultado está fora do intervalo permitido.');
    expect(() => power(-1, 0.5)).toThrow('O resultado está fora do intervalo permitido.');
    expect(() => power(Number.MAX_VALUE, 2)).toThrow('O resultado está fora do intervalo permitido.');
  });

  test.each([NaN, Infinity, -Infinity, '2'])('rejeita operandos inválidos nas operações binárias: %s', (value) => {
    expect(() => modulo(value, 2)).toThrow('Informe dois números válidos e finitos.');
    expect(() => modulo(2, value)).toThrow('Informe dois números válidos e finitos.');
    expect(() => power(value, 2)).toThrow('Informe dois números válidos e finitos.');
    expect(() => power(2, value)).toThrow('Informe dois números válidos e finitos.');
  });

  test('calcula raiz quadrada e rejeita entradas inválidas', () => {
    expect(squareRoot(9)).toBe(3);
    expect(squareRoot(0)).toBe(0);
    expect(squareRoot(0.25)).toBe(0.5);
    expect(() => squareRoot(-1)).toThrow('Não é possível calcular a raiz quadrada de um número negativo.');
    expect(() => squareRoot(-0.25)).toThrow('Não é possível calcular a raiz quadrada de um número negativo.');
    expect(() => squareRoot(NaN)).toThrow('Informe um número válido e finito.');
    expect(() => squareRoot(Infinity)).toThrow('Informe um número válido e finito.');
    expect(() => squareRoot('9')).toThrow('Informe um número válido e finito.');
  });
});

describe('CLI', () => {
  const script = path.join(__dirname, '..', 'calculator.js');
  const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });

  test.each([
    ['2', '+', '3', '5'],
    ['10', '-', '4', '6'],
    ['45', '*', '2', '90'],
    ['20', '/', '5', '4'],
    ['10', '%', '3', '1'],
    ['5', '%', '2', '1'],
    ['2', '^', '3', '8'],
  ])('executa %s %s %s', (a, operation, b, expected) => {
    const result = run(a, operation, b);
    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toBe(expected);
    expect(result.stderr).toBe('');
  });

  test.each([
    [['1', '/', '0'], 'Não é possível dividir por zero.'],
    [['', '+', '2'], 'Informe dois números válidos e finitos.'],
    [['abc', '+', '2'], 'Informe dois números válidos e finitos.'],
    [['2', '?', '3'], 'Operação inválida.'],
    [['10', '%', '0'], 'Não é possível calcular módulo por zero.'],
    [['sqrt', '-1'], 'Não é possível calcular a raiz quadrada de um número negativo.'],
    [['sqrt', ''], 'Informe um número válido e finito.'],
    [['sqrt', 'abc'], 'Informe um número válido e finito.'],
    [['1', '+'], 'Uso:'],
  ])('informa erro para %j', (args, message) => {
    const result = run(...args);
    expect(result.status).toBe(1);
    expect(result.stdout).toBe('');
    expect(result.stderr).toContain(message);
  });

  test.each(['sqrt', 'squareRoot'])('executa %s', (operation) => {
    const result = run(operation, '16');
    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toBe('4');
    expect(result.stderr).toBe('');
  });

  test('exibe ajuda', () => {
    const result = run('--help');
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('Uso:');
    expect(result.stderr).toBe('');
  });
});
