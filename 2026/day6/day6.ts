import events from "events";
import fs from "fs";
import readline from "readline";

interface Coordinate {
  x: number;
  y: number;
}

interface Light {
  neighbors: Set<number>;
  number: number;
}

type LightIndex = Map<number, Light>;
type LightMatrix = Array<Array<Light | undefined>>;

async function parseLightsFile(filename: string) {
  const file = readline.createInterface({
    input: fs.createReadStream(filename),
    output: process.stdout,
    terminal: false,
  });

  const lights = new Map<number, Light>();
  function addConnection(srcLightNum: number, destLightNum: number) {
    let srcLight = lights.get(srcLightNum);
    if (srcLight == null) {
      srcLight = { neighbors: new Set(), number: srcLightNum };
      lights.set(srcLightNum, srcLight);
    }

    let destLight = lights.get(destLightNum);
    if (destLight == null) {
      destLight = { neighbors: new Set(), number: destLightNum };
      lights.set(destLightNum, destLight);
    }

    srcLight.neighbors.add(destLightNum);
    destLight.neighbors.add(srcLightNum);
  }

  file.on("line", (line) => {
    const [lightNumStr, neighborNumsStr] = line.split("-");
    const neighborNums = neighborNumsStr.split(",").map((str) => parseInt(str));
    const lightNum = parseInt(lightNumStr);
    neighborNums.forEach((neighborNum) => addConnection(lightNum, neighborNum));
  });

  await events.once(file, "close");

  return lights;
}

function findCornerLight(lights: Map<number, Light>) {
  for (const [, light] of lights) {
    if (light.neighbors.size === 2) return light;
  }
}

function findNextCommonLight(
  lightIndex: LightIndex,
  { lightA, lightB, ignoredLights }: { lightA: Light; lightB: Light; ignoredLights: Set<number> },
) {
  let nextCommonLight: Light | undefined;
  for (const lightANeighbor of lightA.neighbors) {
    if (!ignoredLights.has(lightANeighbor) && lightB.neighbors.has(lightANeighbor)) {
      nextCommonLight = lightIndex.get(lightANeighbor);
    }
  }
  return nextCommonLight;
}

function buildLightMatrix(lightIndex: LightIndex): LightMatrix {
  const lightMatrixSideLength = Math.sqrt(lightIndex.size);
  const lightMatrix: LightMatrix = new Array(lightMatrixSideLength);
  for (let idx = 0; idx < lightMatrix.length; idx++) {
    const nextRow: Array<Light | undefined> = new Array(lightMatrixSideLength);
    lightMatrix[idx] = nextRow;
  }
  const coordinateIndex: Map<Light, Coordinate> = new Map();
  console.log(lightMatrix);

  const cornerLight = findCornerLight(lightIndex);
  if (cornerLight == null) throw new Error("No corner lights found! Invalid input.");

  lightMatrix[0][0] = cornerLight;
  coordinateIndex.set(cornerLight, { x: 0, y: 0 });

  const neighborLights = [];
  for (const neighbor of cornerLight.neighbors) {
    const neighborLight = lightIndex.get(neighbor);
    if (neighborLight == null) throw new Error(`Missing light! No light with ID ${neighbor}`);
    neighborLights.push(neighborLight);
  }

  const nextCommonLight = findNextCommonLight(lightIndex, {
    lightA: neighborLights[0],
    lightB: neighborLights[1],
    ignoredLights: new Set([cornerLight.number]),
  });

  if (nextCommonLight != null) {
    lightMatrix[1][1] = nextCommonLight;
    coordinateIndex.set(nextCommonLight, { x: 1, y: 1 });
    console.log("GOT NEIGHBOR!", nextCommonLight);
  }

  return lightMatrix;
}

function printLightMatrix(lightMatrix: LightMatrix) {
  for (let rowIdx = 0; rowIdx < lightMatrix.length; rowIdx++) {
    const row = lightMatrix[rowIdx];
    let rowStr = "";
    for (let colIdx = 0; colIdx < row.length; colIdx++) {
      if (colIdx > 0) rowStr += " - ";
      const light = row[colIdx];
      rowStr += `[${light == null ? "    " : light.number.toString().padStart(4, " ")}]`;
    }
    console.log(rowStr);
  }
}

const parsedLights = await parseLightsFile("./input.txt");
const lightMatrix = buildLightMatrix(parsedLights);
printLightMatrix(lightMatrix);
