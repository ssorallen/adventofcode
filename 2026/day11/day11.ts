import events from "events";
import fs from "fs";
import readline from "readline";

const FILENAME = "./input.txt";

interface Condition {
  comparator: "<" | ">";
  rhs: bigint;
}

interface Instruction {
  addend: "acc" | bigint;
  augend: "acc" | bigint;
  condition: Condition | null;
  op: "+" | "-";
}

async function parseInstructions(filename = FILENAME) {
  const file = readline.createInterface({
    input: fs.createReadStream(filename),
    output: process.stdout,
    terminal: false,
  });

  const INSTRUCTION_PATTERN = /^acc = (acc|-?\d+) (\+|-) (acc|-?\d+)(?: if acc (<|>) (-?\d+))?/;
  const instructions: Instruction[] = [];

  file.on("line", (line) => {
    const match = line.match(INSTRUCTION_PATTERN);
    if (match == null) throw new Error("Line did not match!");
    instructions.push({
      addend: match[1] === "acc" ? match[1] : BigInt(match[1]),
      augend: match[3] === "acc" ? match[3] : BigInt(match[3]),
      condition:
        match[4] == null
          ? null
          : {
              comparator: match[4] as "<" | ">",
              rhs: BigInt(match[5]),
            },
      op: match[2] as "+" | "-",
    });
  });

  await events.once(file, "close");

  return instructions;
}

function locateItem(instructions: Instruction[], itemNumber: bigint) {
  return instructions.reduce((acc, instruction) => {
    if (instruction.condition) {
      switch (instruction.condition.comparator) {
        case "<":
          if (!(acc < instruction.condition.rhs)) {
            return acc;
          }
          break;
        case ">":
          if (!(acc > instruction.condition.rhs)) {
            return acc;
          }
          break;
        default:
          instruction.condition.comparator satisfies never;
      }
    }

    const addend = instruction.addend === "acc" ? acc : instruction.addend;
    const augend = instruction.augend === "acc" ? acc : instruction.augend;
    switch (instruction.op) {
      case "+":
        return addend + augend;
      case "-":
        return addend - augend;
      default:
        instruction.op satisfies never;
    }

    // won't happen!
    return acc;
  }, itemNumber);
}

const instructions = await parseInstructions();
const location = locateItem(instructions, BigInt(2026));
console.log("Location:", location);
