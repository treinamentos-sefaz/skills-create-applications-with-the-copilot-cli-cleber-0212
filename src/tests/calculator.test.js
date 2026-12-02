'use strict';

const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { calculate } = require('../calculator');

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
    expect(() => calculate(2, '%', 3)).toThrow('Operação inválida.');
  });

  test('rejeita resultados fora do intervalo finito', () => {
    expect(() => calculate(Number.MAX_VALUE, '*', 2)).toThrow('O resultado está fora do intervalo permitido.');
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
    [['2', '%', '3'], 'Operação inválida.'],
    [['1', '+'], 'Uso:'],
  ])('informa erro para %j', (args, message) => {
    const result = run(...args);
    expect(result.status).toBe(1);
    expect(result.stdout).toBe('');
    expect(result.stderr).toContain(message);
  });

  test('exibe ajuda', () => {
    const result = run('--help');
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('Uso:');
    expect(result.stderr).toBe('');
  });
});
