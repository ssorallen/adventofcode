import events from "events";
import fs from "fs";
import readline from "readline";

const FILENAME = "./input.txt";

async function parseInputs() {
  const PASSWORD_LENGTH_IDX = 2;
  const PASSWORD_START_IDX = 1;
  const SEED_IDX = 0;
  const file = readline.createInterface({
    input: fs.createReadStream(FILENAME),
    output: process.stdout,
    terminal: false,
  });

  let currLineIdx = 0;
  let passwordLength = 0;
  let passwordStart = 0;
  let seed = "";
  file.on("line", (line) => {
    if (currLineIdx === SEED_IDX) seed = line.split("Seed: ")[1];
    else if (currLineIdx === PASSWORD_START_IDX)
      passwordStart = parseInt(line.split("Password start: ")[1]);
    else if (currLineIdx === PASSWORD_LENGTH_IDX)
      passwordLength = parseInt(line.split("Password length: ")[1]);
    else throw new Error("Got unexpected line!");
    currLineIdx++;
  });

  await events.once(file, "close");

  return {
    passwordLength,
    passwordStart,
    seed,
  };
}

function reverseString(str: string) {
  let reversed = "";
  for (let i = str.length - 1; i >= 0; i--) {
    reversed += str[i];
  }
  return reversed;
}

function extendSeed(seed: string, length: number) {
  let extendedSeed = seed;
  let step = 1;
  while (extendedSeed.length < length) {
    const start = step - 1;
    const extension = reverseString(extendedSeed.substring(start, start + step));
    extendedSeed += extension;
    step += 1;
  }
  return extendedSeed;
}

const inputs = await parseInputs();
const extendedSeed = extendSeed(inputs.seed, inputs.passwordStart + inputs.passwordLength);

const password = extendedSeed.substring(
  inputs.passwordStart - 1,
  inputs.passwordStart - 1 + inputs.passwordLength,
);

console.log("Password: ", password);
