// index.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pool from "./db.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// GET all leads
app.get("/api/leads", async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT * FROM leads ORDER BY created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch leads" });
  }
});

// POST a new lead
// POST /api/leads
app.post("/api/leads/", async (req, res) => {
  const { name, email, phone, company, message, source } = req.body;

  if (!name || !email) {
    return res.status(400).json({ message: "Name and Email are required" });
  }

  try {
    // 1️⃣ Save lead to database
    const result = await pool.query(
      `INSERT INTO leads (name, email, phone, company, message, source, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW()) RETURNING *`,
      [name, email, phone, company, message, source]
    );

    const newLead = result.rows[0];

    // 2️⃣ Send lead data to webhook
    try {
      await fetch("https://webhook.site/2bf6b3e7-ed38-4c3b-a19b-32edffb0fbfc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: newLead.id,
          name: newLead.name,
          email: newLead.email,
          phone: newLead.phone,
          company: newLead.company,
          message: newLead.message,
          source: newLead.source,
          createdAt: newLead.created_at,
        }),
      });
      console.log("Webhook sent successfully!");
    } catch (webhookError) {
      console.error("Webhook error:", webhookError);
    }

    res.status(201).json(newLead);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});
// GET a single lead by id
app.get("/api/leads/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const query = `SELECT * FROM leads WHERE id = $1`;
    const { rows } = await pool.query(query, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Lead not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch lead" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
