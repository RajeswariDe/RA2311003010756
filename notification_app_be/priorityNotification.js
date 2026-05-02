const axios = require("axios");
const logger = require("../logging_middleware/logger");

const weights = {
  Placement: 3,
  Result: 2,
  Event: 1
};

// Fallback data (ONLY if API fails)
const fallbackData = [
  {
    ID: "1",
    Type: "Placement",
    Message: "Company Hiring",
    Timestamp: "2026-04-22 17:51:18"
  },
  {
    ID: "2",
    Type: "Result",
    Message: "Mid Sem",
    Timestamp: "2026-04-22 17:51:30"
  },
  {
    ID: "3",
    Type: "Event",
    Message: "Farewell",
    Timestamp: "2026-04-22 17:51:06"
  }
];

async function fetchNotifications() {
  try {
    logger("Attempting to fetch from API...");

    const response = await axios.get(
      "http://20.207.122.201/evaluation-service/notifications"
    );

    logger("API fetch successful");
    return response.data.notifications;

  } catch (error) {
    logger("API failed - using fallback data");
    return fallbackData;
  }
}

function computeTopNotifications(notifications) {
  const scored = notifications.map((n) => {
    const weight = weights[n.Type] || 0;
    const timestamp = new Date(n.Timestamp).getTime();

    return {
      ...n,
      score: weight * 1e12 + timestamp
    };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
}

async function main() {
  const notifications = await fetchNotifications();

  logger(`Processing ${notifications.length} notifications`);

  const top10 = computeTopNotifications(notifications);

  logger("Top 10 computed");

  console.log("\n===== TOP 10 PRIORITY NOTIFICATIONS =====");
  top10.forEach((n, i) => {
    console.log(
      `${i + 1}. [${n.Type}] ${n.Message} (${n.Timestamp})`
    );
  });
}

main();