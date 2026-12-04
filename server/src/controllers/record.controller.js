import db from "../db/database.js";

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
    // Retrieve records belonging to the authenticated user
    const records = await db.orm.public.Record.where({
      userId: req.userId,
    }).all();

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
    const record = await db.orm.public.Record
      .where({
        id,
        userId: req.userId,
      })
      .first();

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