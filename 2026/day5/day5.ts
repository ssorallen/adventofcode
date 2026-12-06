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
  toString: () => string;
  willWork: (maxValue: number, value: number) => boolean;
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

  willWork(maxValue: number, value: number) {
    return value.toString().length < maxValue.toString().length;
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

  willWork(_maxValue: number, value: number) {
    return value > 0;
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

  willWork(_maxValue: number, value: number) {
    return value > 0 && this.press(value) > 0;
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

  willWork(maxValue: number, value: number) {
    return value > 0 && this.press(value) <= maxValue;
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

  willWork(maxValue: number, value: number) {
    const output = this.press(value);
    return output <= maxValue && output !== value;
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

  willWork(_maxValue: number, value: number) {
    return this.press(value).toString() !== value.toString();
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
  static MAX_VALUE = 9999;

  buttons: Array<Button>;
  value: number;

  constructor() {
    this.buttons = [];
    this.value = 0;
  }

  addButton(button: Button) {
    this.buttons.push(button);
  }

  *possibleButtonIndices(value: number) {
    for (let i = 0; i < this.buttons.length; i++) {
      if (this.buttons[i].willWork(Microwave.MAX_VALUE, value)) yield i;
    }
  }

  pressButton(index: number) {
    const nextValue = this.buttons[index].press(this.value);
    if (nextValue <= Microwave.MAX_VALUE) this.value = nextValue;
  }

  pressButtonSequence(buttonSequence: string) {
    const buttonStrs = [];
    for (const buttonIdxStr of buttonSequence) {
      const buttonIdx = parseInt(buttonIdxStr);
      buttonStrs.push(this.buttons[buttonIdx].toString());
      this.pressButton(buttonIdx);
    }
  }

  reset() {
    this.value = 0;
  }

  setValue(value: number) {
    this.value = value;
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
const values = new Set<number>();

function visitValue(value: number) {
  if (values.has(value)) return;
  values.add(value);

  const btnStrs = [];
  for (const idx of micro.possibleButtonIndices(value)) {
    btnStrs.push(micro.buttons[idx].toString());
    micro.setValue(value);
    micro.pressButton(idx);
    visitValue(micro.value);
  }

  console.log(value, btnStrs.join());
}

visitValue(0);

const totalSum = Array.from(values).reduce((a, b) => a + b, 0);
console.log("TOTAL SUM:", totalSum);

// PART 1
// const MAX_BUTTON_PRESSES = 8;
// for (let presses = 1; presses <= MAX_BUTTON_PRESSES; presses++) {
//   for (let i = 0; i < Math.pow(micro.buttons.length, presses); i++) {
//     const buttonSequence = i.toString(micro.buttons.length).padStart(presses, "0");
//     micro.pressButtonSequence(buttonSequence);
//     sums.add(micro.value);
//     micro.reset();
//   }
// }
