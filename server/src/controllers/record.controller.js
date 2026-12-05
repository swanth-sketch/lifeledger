import db from "../db/database.js";

const VALID_FILTERS = ["all", "expired", "7days", "30days", "active"];
const VALID_CATEGORIES = ["INSURANCE", "DOCUMENT", "WARRANTY", "SUBSCRIPTION"];

export const createRecord = async (req, res) => {
  try {
    const { title, description, category, purchaseDate, expiryDate } = req.body;

    // Validate required fields
    if (!title || !category || !expiryDate) {
      return res.status(400).json({
        message: "Title, category and expiry date are required.",
      });
    }

    // Validate title
    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        message: "Title must be a valid text value.",
      });
    }

    // Validate optional description
    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        message: "Description must be a text value.",
      });
    }

    // Validate category
    if (!VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({
        message: "Invalid record category.",
      });
    }

    // Validate date values
    const parsedExpiryDate = new Date(expiryDate);

    if (Number.isNaN(parsedExpiryDate.getTime())) {
      return res.status(400).json({
        message: "Invalid expiry date.",
      });
    }

    let parsedPurchaseDate = null;

    if (purchaseDate) {
      parsedPurchaseDate = new Date(purchaseDate);

      if (Number.isNaN(parsedPurchaseDate.getTime())) {
        return res.status(400).json({
          message: "Invalid purchase date.",
        });
      }
    }

    // Ensure purchase date is not after expiry date
    if (parsedPurchaseDate && parsedPurchaseDate > parsedExpiryDate) {
      return res.status(400).json({
        message: "Purchase date cannot be after expiry date.",
      });
    }

    // Create record for the authenticated user
    const record = await db.orm.public.Record.create({
      title: title.trim(),
      description: description?.trim() || null,
      category,
      purchaseDate: parsedPurchaseDate,
      expiryDate: parsedExpiryDate,
      userId: req.userId,
    });

    return res.status(201).json({
      message: "Record created successfully.",
      record,
    });
  } catch (error) {
    console.error("Record creation failed:", error);

    return res.status(500).json({
      message: "Unable to create record.",
    });
  }
};

export const getAllRecords = async (req, res) => {
  try {
    // Get filter and search parameters from query string
    const { filter = "all", search = "" } = req.query;

    // Validate the search parameter
    if (typeof search !== "string") {
      return res.status(400).json({
        message: "Search must be a valid text value.",
      });
    }

    // Normalize the search term for case-insensitive matching
    const normalizedSearch = search.trim().toLowerCase();
    if (!VALID_FILTERS.includes(filter)) {
      return res.status(400).json({
        message: "Invalid filter value.",
      });
    }

    // Get today's date in UTC and normalize it to midnight
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    // Calculate the date 7 days from today
    const next7Days = new Date(today);
    next7Days.setUTCDate(next7Days.getUTCDate() + 7);

    // Calculate the date 30 days from today
    const next30Days = new Date(today);
    next30Days.setUTCDate(next30Days.getUTCDate() + 30);

    // Retrieve all non-deleted records belonging to the authenticated user
    const allRecords = await db.orm.public.Record.where({
      userId: req.userId,
      isDeleted: false,
    }).all();

    // Filter records based on expiry date and search keyword
    const records = allRecords.filter((record) => {
      // Convert and normalize the record's expiry date to UTC midnight
      const expiryDate = new Date(record.expiryDate);
      expiryDate.setUTCHours(0, 0, 0, 0);

      // Apply the requested expiry filter
      let matchesExpiryFilter = false;

      switch (filter) {
        case "expired":
          matchesExpiryFilter = expiryDate < today;
          break;

        case "7days":
          matchesExpiryFilter = expiryDate >= today && expiryDate <= next7Days;
          break;

        case "30days":
          matchesExpiryFilter = expiryDate >= today && expiryDate <= next30Days;
          break;

        case "active":
          matchesExpiryFilter = expiryDate > next30Days;
          break;

        default:
          matchesExpiryFilter = true;
      }

      // Check whether the title or description matches the search keyword
      const matchesSearch =
        !normalizedSearch ||
        record.title.toLowerCase().includes(normalizedSearch) ||
        (record.description || "").toLowerCase().includes(normalizedSearch);

      // Return records that satisfy both conditions
      return matchesExpiryFilter && matchesSearch;
    });

    return res.status(200).json({
      message: "Records retrieved successfully.",
      count: records.length,
      records,
    });
  } catch (error) {
    console.error("Fetching records failed:", error);

    return res.status(500).json({
      message: "Unable to retrieve records.",
    });
  }
};

export const getRecordById = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the record using both record ID and authenticated user ID
    const record = await db.orm.public.Record.where({
      id,
      userId: req.userId,
      isDeleted: false,
    }).first();

    // Return 404 if the record does not exist or belongs to another user
    if (!record) {
      return res.status(404).json({
        message: "Record not found.",
      });
    }

    return res.status(200).json({
      message: "Record retrieved successfully.",
      record,
    });
  } catch (error) {
    console.error("Fetching record failed:", error);

    return res.status(500).json({
      message: "Unable to retrieve record.",
    });
  }
};

export const updateRecord = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category, purchaseDate, expiryDate } = req.body;

    // Validate required fields
    if (!title || !category || !expiryDate) {
      return res.status(400).json({
        message: "Title, category and expiry date are required.",
      });
    }

    // Validate title
    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        message: "Title must be a valid text value.",
      });
    }

    // Validate optional description
    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        message: "Description must be a text value.",
      });
    }

    // Validate category
    if (!VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({
        message: "Invalid record category.",
      });
    }

    // Validate expiry date
    const parsedExpiryDate = new Date(expiryDate);

    if (Number.isNaN(parsedExpiryDate.getTime())) {
      return res.status(400).json({
        message: "Invalid expiry date.",
      });
    }

    // Validate purchase date
    let parsedPurchaseDate = null;

    if (purchaseDate) {
      parsedPurchaseDate = new Date(purchaseDate);

      if (Number.isNaN(parsedPurchaseDate.getTime())) {
        return res.status(400).json({
          message: "Invalid purchase date.",
        });
      }
    }

    // Ensure purchase date is not after expiry date
    if (parsedPurchaseDate && parsedPurchaseDate > parsedExpiryDate) {
      return res.status(400).json({
        message: "Purchase date cannot be after expiry date.",
      });
    }

    // Update only the authenticated user's record
    const updatedRecord = await db.orm.public.Record.where({
      id,
      userId: req.userId,
      isDeleted: false,
    }).update({
      title: title.trim(),
      description: description?.trim() || null,
      category,
      purchaseDate: parsedPurchaseDate,
      expiryDate: parsedExpiryDate,
    });

    if (!updatedRecord) {
      return res.status(404).json({
        message: "Record not found.",
      });
    }

    return res.status(200).json({
      message: "Record updated successfully.",
      record: updatedRecord,
    });
  } catch (error) {
    console.error("Record update failed:", error);

    return res.status(500).json({
      message: "Unable to update record.",
    });
  }
};

export const deleteRecord = async (req, res) => {
  try {
    const { id } = req.params;

    // Move the authenticated user's record to trash
    const deletedRecord = await db.orm.public.Record.where({
      id,
      userId: req.userId,
      isDeleted: false,
    }).update({
      isDeleted: true,
      deletedAt: new Date(),
    });

    // Check whether a record was found and deleted
    if (!deletedRecord) {
      return res.status(404).json({
        message: "Record not found.",
      });
    }

    return res.status(200).json({
      message: "Record moved to trash successfully.",
      record: deletedRecord,
    });
  } catch (error) {
    console.error("Record deletion failed:", error);

    return res.status(500).json({
      message: "Unable to delete record.",
    });
  }
};

export const getDeletedRecords = async (req, res) => {
  try {
    // Retrieve deleted records belonging to the authenticated user
    const records = await db.orm.public.Record.where({
      userId: req.userId,
      isDeleted: true,
    }).all();

    return res.status(200).json({
      message: "Deleted records retrieved successfully.",
      count: records.length,
      records,
    });
  } catch (error) {
    console.error("Fetching deleted records failed:", error);

    return res.status(500).json({
      message: "Unable to retrieve deleted records.",
    });
  }
};

export const restoreRecord = async (req, res) => {
  try {
    const { id } = req.params;

    // Restore the authenticated user's deleted record
    const restoredRecord = await db.orm.public.Record.where({
      id,
      userId: req.userId,
      isDeleted: true,
    }).update({
      isDeleted: false,
      deletedAt: null,
    });

    if (!restoredRecord) {
      return res.status(404).json({
        message: "Deleted record not found.",
      });
    }

    return res.status(200).json({
      message: "Record restored successfully.",
      record: restoredRecord,
    });
  } catch (error) {
    console.error("Record restoration failed:", error);

    return res.status(500).json({
      message: "Unable to restore record.",
    });
  }
};
