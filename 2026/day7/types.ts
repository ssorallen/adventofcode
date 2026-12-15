interface AtInstruction {
  destination: string;
  type: "at";
  x: number;
  y: number;
}

interface BetweenInstruction {
  destination: string;
  originA: string;
  originB: string;
  type: "between";
}

interface FromInstruction {
  destination: string;
  dx: number;
  dy: number;
  origin: string;
  type: "from";
}

export type Instruction = AtInstruction | BetweenInstruction | FromInstruction;
