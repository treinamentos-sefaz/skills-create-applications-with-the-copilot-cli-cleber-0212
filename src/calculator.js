'use strict';

// Operações suportadas: adição (+), subtração (-), multiplicação (*) e divisão (/).
const usage = 'Uso: node src/calculator.js <número> <+|-|*|/> <número>';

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
    default:
      throw new Error(`Operação inválida. ${usage}`);
  }

  if (!Number.isFinite(result)) {
    throw new Error('O resultado está fora do intervalo permitido.');
  }
  return result;
}

if (require.main === module) {
  const args = process.argv.slice(2);

  if (args.length === 1 && (args[0] === '--help' || args[0] === '-h')) {
    console.log(usage);
  } else {
    try {
      if (args.length !== 3) {
        throw new Error(usage);
      }

      const [first, operation, second] = args;
      if (!first.trim() || !second.trim()) {
        throw new Error('Informe dois números válidos e finitos.');
      }
      console.log(calculate(Number(first), operation, Number(second)));
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  }
}

module.exports = { calculate };
