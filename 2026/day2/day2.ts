import events from "events";
import fs from "fs";
import readline from "readline";

const FILENAME = "./input.txt";
const file = readline.createInterface({
  input: fs.createReadStream(FILENAME),
  output: process.stdout,
  terminal: false,
});

let program: string[] = [];
file.on("line", (line) => {
  program = line.split("");
});

await events.once(file, "close");

const TRACK_PATTERN = ["r", "o", "y", "g", "b", "v"];
let trainCurrIndex = 0;
let trainDistanceTraveled = 0;

function travelToStop(stop: string) {
  do {
    trainCurrIndex += 1;
    trainDistanceTraveled += 1;
    if (trainCurrIndex > TRACK_PATTERN.length - 1) trainCurrIndex = 0;
  } while (TRACK_PATTERN[trainCurrIndex] !== stop);
}

program.forEach((stop) => {
  travelToStop(stop);
});

console.log("Distance traveled:", trainDistanceTraveled);
