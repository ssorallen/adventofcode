import events from "events";
import fs from "fs";
import readline from "readline";

const FILENAME = "./input.txt";
const TREE_CHAR = "#";

interface Point {
  x: number;
  y: number;
}

interface Square {
  bottomLeft: Point;
  bottomRight: Point;
  topLeft: Point;
  topRight: Point;
}

const file = readline.createInterface({
  input: fs.createReadStream(FILENAME),
  output: process.stdout,
  terminal: false,
});

const map: string[][] = [];
const squares = new Set<Square>();

file.on("line", (line) => {
  map.push(line.split(""));
});

await events.once(file, "close");

function checkSquare(topLeftPoint: Point, topRightPoint: Point): Square | undefined {
  const sideLength = topRightPoint.x - topLeftPoint.x;

  const bottomRightPoint = { x: topRightPoint.x, y: topRightPoint.y + sideLength };
  if (bottomRightPoint.y > map.length - 1) return;
  if (map[bottomRightPoint.y][bottomRightPoint.x] !== TREE_CHAR) return;

  const bottomLeftPoint = { x: topLeftPoint.x, y: topLeftPoint.y + sideLength };
  if (bottomLeftPoint.y > map.length - 1) return;
  if (map[bottomLeftPoint.y][bottomLeftPoint.x] !== TREE_CHAR) return;

  return {
    bottomLeft: bottomLeftPoint,
    bottomRight: bottomRightPoint,
    topLeft: topLeftPoint,
    topRight: topRightPoint,
  };
}

function checkPoint(point: Point) {
  const topLeftPoint = point;
  const row = map[topLeftPoint.y];
  for (let mapX = topLeftPoint.x + 1; mapX < row.length; mapX++) {
    if (row[mapX] === TREE_CHAR) {
      const maybeSquare = checkSquare(topLeftPoint, { x: mapX, y: topLeftPoint.y });
      if (maybeSquare != null) squares.add(maybeSquare);
    }
  }
}

for (let mapY = 0; mapY < map.length; mapY++) {
  const row = map[mapY];
  for (let mapX = 0; mapX < row.length; mapX++) {
    const mapChar = row[mapX];
    if (mapChar === TREE_CHAR) {
      checkPoint({ x: mapX, y: mapY });
    }
  }
}

console.log("Number of squares:", squares.size);
