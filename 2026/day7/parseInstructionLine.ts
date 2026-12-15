import type { Instruction } from "./types.ts";

const AT_INSTRUCTION_PATTERN = /^([^\s]+) is at (\d+),(\d+)$/;
const BETWEEN_INSTRUCTION_PATTERN = /^([^\s]+) is between ([^\s]+) and ([^\s]+)/;
const FROM_INSTRUCTION_PATTERN = /^([^\s]+) is ([-|+]\d+),([-|+]\d+) from ([^\s]+)/;

export function parseInstructionLine(line: string): Instruction | null {
  let match = line.match(AT_INSTRUCTION_PATTERN);
  if (match != null) {
    return {
      destination: match[1],
      type: "at",
      x: parseInt(match[2]),
      y: parseInt(match[3]),
    };
  }

  match = line.match(BETWEEN_INSTRUCTION_PATTERN);
  if (match != null) {
    return {
      destination: match[1],
      originA: match[2],
      originB: match[3],
      type: "between",
    };
  }

  match = line.match(FROM_INSTRUCTION_PATTERN);
  if (match != null) {
    return {
      destination: match[1],
      dx: parseInt(match[2]),
      dy: parseInt(match[3]),
      origin: match[4],
      type: "from",
    };
  }

  return null;
}
