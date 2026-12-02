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

function maximizeProgramDistance(inProgram: string[]): string[] {
  const trackStopCounts = new Map<string, number>();
  inProgram.forEach((stop) => {
    const currStopCount = trackStopCounts.get(stop);
    trackStopCounts.set(stop, (currStopCount ?? 0) + 1);
  });

  const STARTING_STOP = "r";
  const outProgram: string[] = [];
  let trackPatternIdx = TRACK_PATTERN.indexOf(STARTING_STOP);
  do {
    const currStop = TRACK_PATTERN[trackPatternIdx];
    const currStopCount = trackStopCounts.get(currStop);
    if (currStopCount != null) {
      const outProgramOffset = outProgram.length;
      for (let stopCountIdx = 0; stopCountIdx < currStopCount; stopCountIdx++) {
        outProgram[outProgramOffset + stopCountIdx] = currStop;
      }
    }
    trackPatternIdx -= 1;
    if (trackPatternIdx < 0) trackPatternIdx = TRACK_PATTERN.length - 1;
  } while (TRACK_PATTERN[trackPatternIdx] !== STARTING_STOP);

  return outProgram;
}

const maximizedProgram = maximizeProgramDistance(program);

let trainCurrIndex = 0;
let trainDistanceTraveled = 0;

function travelToStop(stop: string) {
  let distanceTraveled = 0;

  do {
    trainCurrIndex += 1;
    distanceTraveled += 1;
    if (trainCurrIndex > TRACK_PATTERN.length - 1) trainCurrIndex = 0;
  } while (TRACK_PATTERN[trainCurrIndex] !== stop);

  trainDistanceTraveled += distanceTraveled;
}

maximizedProgram.forEach((stop) => {
  travelToStop(stop);
});

console.log("Distance traveled:", trainDistanceTraveled);
