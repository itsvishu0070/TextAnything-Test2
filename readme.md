# Leaderboard Ranking Script (Test 2)

A Node.js utility that processes raw Excel data to rank players based on complex tie-breaker rules.

## Logic Implemented
The sorting algorithm follows this priority order:
1.  **Total Points** (Highest first)
2.  **Spending** (Lowest first, used as the primary tie-breaker)
3.  **Countback System** (Used if points and spending are tied)
    * Compares individual event scores from highest to lowest.
    * The player with the higher single event score wins.

## Setup & Run
1.  **Install Dependencies:**
    ```bash
    npm install
    ```
2.  **Run the Script:**
    ```bash
    node src/leaderboard.js
    ```

## Dependencies
* `xlsx`: Used to parse the binary Excel file and extract data reliably.
