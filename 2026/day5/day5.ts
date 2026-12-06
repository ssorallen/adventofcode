import events from "events";
import fs from "fs";
import readline from "readline";

const FILENAME = "./input.txt";
const file = readline.createInterface({
  input: fs.createReadStream(FILENAME),
  output: process.stdout,
  terminal: false,
});

interface Button {
  press: (input: number) => number;
}

class AppendButton implements Button {
  value: number;

  static build(match: RegExpMatchArray) {
    return new this(parseInt(match[1]));
  }

  constructor(value: number) {
    this.value = value;
  }

  press(input: number) {
    return parseInt(`${input}${this.value}`);
  }

  toString() {
    return `[${this.value}]`;
  }
}

class BkspButton implements Button {
  static build() {
    return new this();
  }

  press(input: number) {
    return Math.floor(input / 10);
  }

  toString() {
    return "[bksp]";
  }
}

class DivideButton implements Button {
  denominator: number;

  static build(match: RegExpMatchArray) {
    return new this(parseInt(match[1]));
  }

  constructor(denomiator: number) {
    this.denominator = denomiator;
  }

  press(input: number) {
    return Math.floor(input / this.denominator);
  }

  toString() {
    return `[/${this.denominator}]`;
  }
}

class MultiplyButton implements Button {
  multiplier: number;

  static build(match: RegExpMatchArray) {
    return new this(parseInt(match[1]));
  }

  constructor(multiplier: number) {
    this.multiplier = multiplier;
  }

  press(input: number) {
    return input * this.multiplier;
  }

  toString() {
    return `[*${this.multiplier}]`;
  }
}

class OctButton implements Button {
  static build() {
    return new this();
  }

  press(input: number) {
    const octStr = input.toString(8);
    return parseInt(octStr);
  }

  toString() {
    return "[oct]";
  }
}

class ReplaceButton implements Button {
  original: number;
  replacement: number;

  static build(match: RegExpMatchArray) {
    return new this(parseInt(match[1]), parseInt(match[2]));
  }

  constructor(original: number, replacement: number) {
    this.original = original;
    this.replacement = replacement;
  }

  press(input: number) {
    const inputStr = input.toString();
    const replacedStr = inputStr.replaceAll(this.original.toString(), this.replacement.toString());
    return parseInt(replacedStr);
  }

  toString() {
    return `[${this.original}->${this.replacement}]`;
  }
}

const BUTTON_PATTERNS = [
  { Cls: AppendButton, pattern: /\[(\d+)\]/ },
  { Cls: BkspButton, pattern: /\[bksp\]/ },
  { Cls: DivideButton, pattern: /\[\/(\d+)\]/ },
  { Cls: MultiplyButton, pattern: /\[\*(\d+)\]/ },
  { Cls: OctButton, pattern: /\[oct\]/ },
  { Cls: ReplaceButton, pattern: /\[(\d+)->(\d+)\]/ },
];

class Microwave {
  buttons: Array<Button>;
  value: number;

  constructor() {
    this.buttons = [];
    this.value = 0;
  }

  addButton(button: Button) {
    this.buttons.push(button);
  }

  pressButton(index: number) {
    this.value = this.buttons[index].press(this.value);
  }

  pressButtonSequence(buttonSequence: string) {
    const buttonStrs = [];
    for (const buttonIdxStr of buttonSequence) {
      const buttonIdx = parseInt(buttonIdxStr);
      buttonStrs.push(this.buttons[buttonIdx].toString());
      this.pressButton(buttonIdx);
    }
    console.log(`${buttonStrs.join("")} -> ${this.value}`);
  }

  reset() {
    this.value = 0;
  }
}

const micro = new Microwave();
file.on("line", (line) => {
  const buttonStrs = line.split(" ");
  for (const buttonStr of buttonStrs) {
    for (const buttonPattern of BUTTON_PATTERNS) {
      const match = buttonStr.match(buttonPattern.pattern);
      if (match != null) micro.addButton(buttonPattern.Cls.build(match));
    }
  }
});

await events.once(file, "close");

const MAX_BUTTON_PRESSES = 3;
const sums = new Set<number>();
for (let presses = 1; presses <= MAX_BUTTON_PRESSES; presses++) {
  for (let i = 0; i < Math.pow(micro.buttons.length, presses); i++) {
    const buttonSequence = i.toString(micro.buttons.length).padStart(presses, "0");
    micro.pressButtonSequence(buttonSequence);
    sums.add(micro.value);
    micro.reset();
  }
}

const totalSum = Array.from(sums).reduce((a, b) => a + b);
console.log("TOTAL SUM:", totalSum);
