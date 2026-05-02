const axios = require("axios");
const logger = require("../logging_middleware/logger");

// Priority weights
const weights = {
  Placement: 3,
  Result: 2,
  Event: 1
};

// Fix timestamp format
const parseTimestamp = (ts) => {
  return new Date(ts.replace(" ", "T")).getTime();
};

// Fallback data (used only if API fails)
const fallbackData = [
  {
    ID: "1",
    Type: "Placement",
    Message: "CSX Corporation hiring",
    Timestamp: "2026-04-22 17:51:18"
  },
  {
    ID: "2",
    Type: "Result",
    Message: "mid-sem",
    Timestamp: "2026-04-22 17:51:30"
  },
  {
    ID: "3",
    Type: "Event",
    Message: "farewell",
    Timestamp: "2026-04-22 17:51:06"
  },
  {
    ID: "4",
    Type: "Result",
    Message: "project-review",
    Timestamp: "2026-04-22 17:50:42"
  },
  {
    ID: "5",
    Type: "Placement",
    Message: "AMD hiring",
    Timestamp: "2026-04-22 17:49:42"
  }
];

async function fetchNotifications() {
  try {
    logger("Fetching notifications from API...");

    const response = await axios.get(
      "http://20.207.122.201/evaluation-service/notifications"
    );

    logger("API fetch successful");
    return response.data.notifications;

  } catch (error) {
    logger(`API failed (${error.response?.status}) → Using fallback data`);
    return fallbackData;
  }
}

async function main() {
  logger("========== STARTING APPLICATION ==========");

  const notifications = await fetchNotifications();

  logger(`Total notifications used: ${notifications.length}`);

  const scored = notifications.map((n) => {
    const weight = weights[n.Type] || 0;
    const timestamp = parseTimestamp(n.Timestamp);

    return {
      ...n,
      score: weight * 1e12 + timestamp
    };
  });

  const top10 = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  logger("Top 10 notifications computed");

  console.log("\n========================================");
  console.log("   TOP 10 PRIORITY NOTIFICATIONS");
  console.log("========================================\n");

  top10.forEach((n, i) => {
    console.log(`Rank ${i + 1}`);
    console.log(`Type      : ${n.Type}`);
    console.log(`Message   : ${n.Message}`);
    console.log(`Timestamp : ${n.Timestamp}`);
    console.log("----------------------------------------");
  });

  console.log("\n========== END OF OUTPUT ==========\n");

  logger("Execution completed successfully");
}

main();