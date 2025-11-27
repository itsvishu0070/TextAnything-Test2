// src/leaderboard.js
import XLSX from "xlsx";
import path from "path";
import { fileURLToPath } from "url";

// 1. Setup File Path
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const filePath = path.join(__dirname, "../leaderboard.xlsx");

// 2. Read the Excel File
console.log(`Reading file: ${filePath}`);
const workbook = XLSX.readFile(filePath);
const sheetName = workbook.SheetNames[0];
const sheet = workbook.Sheets[sheetName];

// Convert to Array of Arrays (Row 1 = index 0)
const rawData = XLSX.utils.sheet_to_json(sheet, { header: 1 });

// 3. Find the correct Header Row (The one containing 'Player' and 'Points')
let headerRowIndex = -1;
let colIdx = { player: -1, points: -1, spent: -1 };

for (let i = 0; i < rawData.length; i++) {
  const row = rawData[i];
  // Look for signature columns
  const pIdx = row.findIndex(
    (cell) => cell && cell.toString().trim() === "Player"
  );
  const ptsIdx = row.findIndex(
    (cell) =>
      cell &&
      (cell.toString().trim() === "Points" ||
        cell.toString().trim() === "Total")
  );
  const costIdx = row.findIndex(
    (cell) => cell && cell.toString().includes("Spent")
  );

  if (pIdx !== -1 && ptsIdx !== -1) {
    headerRowIndex = i;
    colIdx = { player: pIdx, points: ptsIdx, spent: costIdx };
    break;
  }
}

if (headerRowIndex === -1) {
  console.error("Could not find header row with 'Player' and 'Points'");
  process.exit(1);
}

// 4. Extract and Parse Data
const players = [];

for (let i = headerRowIndex + 1; i < rawData.length; i++) {
  const row = rawData[i];
  const name = row[colIdx.player];

  // Skip empty rows or Summary rows (like "Points Totals")
  if (!name || name.toString().includes("Total")) continue;

  const totalPoints = parseFloat(row[colIdx.points]) || 0;

  // Clean Spending (handle "$100" or plain numbers)
  let spent = 0;
  if (colIdx.spent !== -1) {
    spent = parseFloat(row[colIdx.spent]) || 0;
  }

  // Extract individual Event Scores for Countback
  const eventScores = [];
  for (let c = colIdx.player + 1; c < colIdx.points; c++) {
    let val = row[c];
    if (!val || val === "-" || val === "D$Q" || isNaN(val)) {
      val = 0;
    }
    eventScores.push(parseFloat(val));
  }

  // Sort event scores descending for easier countback comparison
  eventScores.sort((a, b) => b - a);

  players.push({
    name,
    totalPoints,
    spent,
    eventScores,
  });
}

// 5. The Sorting Logic (Points > Spending > Countback)
players.sort((a, b) => {
  // A. Primary: Total Points (Highest First)
  if (b.totalPoints !== a.totalPoints) {
    return b.totalPoints - a.totalPoints;
  }

  // B. Secondary: Spending (Lowest First)
  if (a.spent !== b.spent) {
    return a.spent - b.spent;
  }

  // C. Tertiary: Countback (Compare highest single scores)
  const maxEvents = Math.max(a.eventScores.length, b.eventScores.length);
  for (let k = 0; k < maxEvents; k++) {
    const scoreA = a.eventScores[k] || 0;
    const scoreB = b.eventScores[k] || 0;
    if (scoreA !== scoreB) {
      return scoreB - scoreA; // Highest individual score wins
    }
  }

  return 0; // Truly tied
});

// 6. Display Top 10 Results
console.log("\n--- FINAL LEADERBOARD (TOP 10) ---");
console.log("Pos | Player                     | Points | Spending");
console.log("----------------------------------------------------");
players.slice(0, 10).forEach((p, i) => {
  console.log(
    `${(i + 1).toString().padEnd(3)} | ${p.name.padEnd(26)} | ${p.totalPoints
      .toString()
      .padEnd(6)} | $${p.spent.toFixed(2)}`
  );
});
