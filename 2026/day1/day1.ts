import events from "events";
import fs from "fs";
import readline from "readline";

const filename = "./input.txt";
const file = readline.createInterface({
  input: fs.createReadStream(filename),
  output: process.stdout,
  terminal: false,
});

const counts = new Map<number, number>();

file.on("line", (line) => {
  const id = parseInt(line);
  const currCount = counts.get(id);
  counts.set(id, (currCount ?? 0) + 1);
});

await events.once(file, "close");

const TOP_IDS_MAX_COUNT = 3;
const topIds: [number, number][] = [];
counts.forEach((value, key) => {
  console.log(value);
  if (topIds.length < TOP_IDS_MAX_COUNT) {
    topIds.push([key, value]);
  } else {
    for (let i = 0; i < topIds.length; i++) {
      const currTopId = topIds[i];
      if (value < currTopId[1]) {
        topIds[i] = [key, value];
        break;
      }
    }
    topIds.sort((a, b) => b[1] - a[1]);
  }
});

console.log("Top IDs:", topIds);
console.log(
  "Answer:",
  topIds.reduce((prev, curr) => prev * curr[0], 1),
);
