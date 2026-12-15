import events from "events";
import fs from "fs";
import readline from "readline";
import type { Instruction } from "./types.ts";
import { parseInstructionLine } from "./parseInstructionLine.ts";

const FILENAME = "./input.txt";
const file = readline.createInterface({
  input: fs.createReadStream(FILENAME),
  output: process.stdout,
  terminal: false,
});

const instructionMap: Map<string, Instruction> = new Map();
file.on("line", (line) => {
  const instruction = parseInstructionLine(line);
  if (instruction == null) {
    console.warn("LINE DID NOT PARSE!", line);
    return;
  }
  instructionMap.set(instruction.destination, instruction);
});

await events.once(file, "close");

const SHOVEL_KEY = "SHOVEL";
const shovelInstruction = instructionMap.get(SHOVEL_KEY);
if (shovelInstruction == null) {
  console.log("NO SHOVEL!!");
  process.exit(0);
}

type Coordinate = { x: number; y: number };
const instructionsToProcess: Array<Instruction> = [shovelInstruction];
const coordinateMap: Map<string, Coordinate> = new Map();

let inst = instructionsToProcess.shift();
while (inst != null) {
  switch (inst.type) {
    case "at":
      coordinateMap.set(inst.destination, { x: inst.x, y: inst.y });
      break;
    case "between": {
      const originA = coordinateMap.get(inst.originA);
      if (originA == null) {
        const originAInstruction = instructionMap.get(inst.originA);
        if (originAInstruction == null) throw new Error(`Missing instruction for: ${inst.originA}`);
        instructionsToProcess.push(originAInstruction);
      }

      const originB = coordinateMap.get(inst.originB);
      if (originB == null) {
        const originBInstruction = instructionMap.get(inst.originB);
        if (originBInstruction == null) throw new Error(`Missing instruction for: ${inst.originB}`);
        instructionsToProcess.push(originBInstruction);
      }

      if (originA == null || originB == null) {
        instructionsToProcess.push(inst);
        break;
      }

      coordinateMap.set(inst.destination, {
        x: Math.abs((originA.x + originB.x) / 2),
        y: Math.abs((originA.y + originB.y) / 2),
      });
      break;
    }
    case "from": {
      const origin = coordinateMap.get(inst.origin);
      if (origin == null) {
        const originInstruction = instructionMap.get(inst.origin);
        if (originInstruction == null) throw new Error(`Missing instruction for: ${inst.origin}`);
        instructionsToProcess.push(originInstruction);
      }

      if (origin == null) {
        instructionsToProcess.push(inst);
        break;
      }

      coordinateMap.set(inst.destination, {
        x: origin.x + inst.dx,
        y: origin.y + inst.dy,
      });
      break;
    }
  }
  inst = instructionsToProcess.shift();
}

console.log("SHOVEL IS AT:", coordinateMap.get("SHOVEL"));
