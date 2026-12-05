import db from "../db/database.js";

export const getDashboardSummary = async (req, res) => {
  try {
    // Get all active records belonging to the logged-in user
    const records = await db.orm.public.Record.where({
      userId: req.userId,
      isDeleted: false,
    }).all();

    // Get today's date and remove the time portion
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Calculate the date 30 days from today
    const next30Days = new Date(today);
    next30Days.setDate(next30Days.getDate() + 30);

    // Initialize dashboard counters
    let expiredRecords = 0;
    let expiringSoon = 0;
    let activeRecords = 0;

    // Initialize category counts
    const categoryCounts = {
      INSURANCE: 0,
      DOCUMENT: 0,
      WARRANTY: 0,
      SUBSCRIPTION: 0,
    };

    // Calculate dashboard statistics
    for (const record of records) {
      const expiryDate = new Date(record.expiryDate);
      expiryDate.setHours(0, 0, 0, 0);

      // Count records by category
      categoryCounts[record.category]++;

      if (expiryDate < today) {
        expiredRecords++;
      } else if (expiryDate <= next30Days) {
        expiringSoon++;
      } else {
        activeRecords++;
      }
    }

    return res.status(200).json({
      message: "Dashboard summary fetched successfully.",
      summary: {
        totalRecords: records.length,
        activeRecords,
        expiredRecords,
        expiringSoon,
        categoryCounts,
      },
    });
  } catch (error) {
    console.error("Fetching dashboard summary failed:", error);

    return res.status(500).json({
      message: "Unable to retrieve dashboard summary.",
    });
  }
};