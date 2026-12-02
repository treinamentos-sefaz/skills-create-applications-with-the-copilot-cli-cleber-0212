'use strict';

const usage = 'Uso: node src/calculator.js <número> <+|-|*|/|%|^> <número>\n' +
  '     node src/calculator.js <sqrt|squareRoot> <número>';

function calculate(a, operation, b) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    throw new Error('Informe dois números válidos e finitos.');
  }

  let result;
  switch (operation) {
    case '+':
    case 'addition':
      result = a + b;
      break;
    case '-':
    case 'subtraction':
      result = a - b;
      break;
    case '*':
    case '×':
    case 'multiplication':
      result = a * b;
      break;
    case '/':
    case '÷':
    case 'division':
      if (b === 0) {
        throw new Error('Não é possível dividir por zero.');
      }
      result = a / b;
      break;
    case '%':
    case 'modulo':
      if (b === 0) {
        throw new Error('Não é possível calcular módulo por zero.');
      }
      result = a % b;
      break;
    case '^':
    case 'power':
      result = a ** b;
      break;
    default:
      throw new Error(`Operação inválida. ${usage}`);
  }

  if (!Number.isFinite(result)) {
    throw new Error('O resultado está fora do intervalo permitido.');
  }
  return result;
}

function modulo(a, b) {
  return calculate(a, 'modulo', b);
}

function power(base, exponent) {
  return calculate(base, 'power', exponent);
}

function squareRoot(n) {
  if (!Number.isFinite(n)) {
    throw new Error('Informe um número válido e finito.');
  }
  if (n < 0) {
    throw new Error('Não é possível calcular a raiz quadrada de um número negativo.');
  }
  return Math.sqrt(n);
}

if (require.main === module) {
  const args = process.argv.slice(2);

  if (args.length === 1 && (args[0] === '--help' || args[0] === '-h')) {
    console.log(usage);
  } else {
    try {
      if (args.length === 2 && (args[0] === 'sqrt' || args[0] === 'squareRoot')) {
        if (!args[1].trim()) {
          throw new Error('Informe um número válido e finito.');
        }
        console.log(squareRoot(Number(args[1])));
      } else {
        if (args.length !== 3) {
          throw new Error(usage);
        }

        const [first, operation, second] = args;
        if (!first.trim() || !second.trim()) {
          throw new Error('Informe dois números válidos e finitos.');
        }
        console.log(calculate(Number(first), operation, Number(second)));
      }
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  }
}

module.exports = { calculate, modulo, power, squareRoot };
