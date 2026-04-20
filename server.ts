import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;
  const db = new Database("banyuasin.db");

  // Initialize DB
  // Force drop and recreate if schema is old (missing population)
  try {
    db.prepare("SELECT population FROM villages LIMIT 1").get();
  } catch (e) {
    console.log("Old schema detected (missing population), recreating table...");
    db.exec("DROP TABLE IF EXISTS villages");
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS villages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      sub_district TEXT,
      lat REAL,
      lng REAL,
      cluster INTEGER,
      iks19 REAL, ike19 REAL, ikl19 REAL, idm19 REAL,
      iks20 REAL, ike20 REAL, ikl20 REAL, idm20 REAL,
      iks21 REAL, ike21 REAL, ikl21 REAL, idm21 REAL,
      iks22 REAL, ike22 REAL, ikl22 REAL, idm22 REAL,
      clinics INTEGER,
      markets INTEGER,
      schools INTEGER,
      electricity_coverage REAL,
      area REAL,
      population INTEGER
    )
  `);

  // Seed data if empty
  const count = db.prepare("SELECT COUNT(*) as count FROM villages").get() as { count: number };
  if (count.count === 0) {
    const csvData = [
      ["Kebun Sahang","Rambutan",-3.1442,105.0342,1,0.731,0.6,0.533,0.622,0.731,0.633,0.6,0.6549,0.731,0.633,0.6,0.6549,0.7314,0.6333,0.6,0.6549, 1, 0, 2, 0.95, 12.5, 1240],
      ["Pulau Parang","Rambutan",-3.1408,104.9825,3,0.583,0.417,0.667,0.555,0.611,0.417,0.667,0.5649,0.611,0.417,0.667,0.5649,0.6114,0.4167,0.6667,0.5649, 0, 0, 1, 0.80, 8.2, 850],
      ["Pelaju","Rambutan",-3.0947,104.9828,2,0.697,0.45,0.867,0.671,0.76,0.467,0.8,0.6756,0.76,0.467,0.8,0.6756,0.7657,0.5333,0.8,0.6997, 1, 1, 3, 0.88, 15.1, 2100],
      ["Rambutan","Rambutan",-3.1295,104.9107,1,0.72,0.533,0.6,0.618,0.817,0.5,0.6,0.639,0.817,0.5,0.6,0.639,0.9657,0.65,0.8,0.8052, 2, 1, 4, 0.99, 20.4, 3200],
      ["Tanjung Kerang","Rambutan",-3.0913,104.9463,2,0.869,0.8,0.333,0.667,0.869,0.8,0.333,0.6673,0.869,0.8,0.333,0.6673,0.8686,0.8167,0.6,0.7617, 1, 0, 2, 0.92, 10.8, 1500],
      ["Tanah Lembak","Rambutan",-3.1017,104.9819,1,0.709,0.517,0.6,0.608,0.72,0.633,0.6,0.6511,0.72,0.633,0.6,0.6511,0.8,0.65,0.6,0.6833, 1, 0, 2, 0.90, 9.5, 1100],
      ["Sako","Rambutan",-3.0768,104.8768,2,0.8,0.567,0.533,0.633,0.84,0.617,0.733,0.73,0.84,0.617,0.733,0.73,0.8743,0.6167,0.8,0.7637, 1, 0, 3, 0.94, 18.2, 2800],
      ["Tanjung Merbu","Rambutan",-3.1244,104.896,2,0.806,0.617,0.6,0.674,0.806,0.617,0.6,0.6741,0.806,0.617,0.6,0.6741,0.8057,0.6667,0.6,0.6908, 1, 0, 2, 0.91, 11.2, 1650],
      ["Parit","Rambutan",-3.1017,104.9719,1,0.754,0.5,0.667,0.64,0.777,0.5,0.667,0.6479,0.777,0.5,0.667,0.6479,0.7829,0.5,0.6667,0.6498, 1, 0, 2, 0.89, 7.8, 950],
      ["Gelebak Dalam","Rambutan",-3.0842,104.8659,2,0.783,0.6,0.733,0.705,0.789,0.6,0.733,0.7073,0.789,0.6,0.733,0.7073,0.8229,0.6,0.7333,0.7187, 1, 1, 3, 0.93, 14.5, 2300],
      ["Durian Gadis","Rambutan",-3.0884,104.9578,1,0.829,0.6,0.533,0.654,0.834,0.6,0.533,0.6559,0.834,0.6,0.533,0.6559,0.8343,0.6,0.5333,0.6559, 1, 0, 2, 0.92, 9.1, 1300],
      ["Pangkalan Gelebak","Rambutan",-3.0682,104.8627,2,0.771,0.6,0.667,0.679,0.794,0.617,0.667,0.6925,0.794,0.617,0.667,0.6925,0.7943,0.6,0.6667,0.687, 1, 0, 2, 0.90, 12.8, 1900],
      ["Sungai Lilin","Rantau Bayur",-3.0667,104.4726,1,0.743,0.517,0.667,0.642,0.749,0.533,0.667,0.6495,0.749,0.533,0.667,0.6495,0.7829,0.5333,0.6667,0.661, 1, 0, 2, 0.85, 35.2, 4500],
      ["Sungai Pinang","Rantau Bayur",-2.974,104.5649,2,0.674,0.367,0.6,0.547,0.789,0.583,0.6,0.6573,0.789,0.583,0.6,0.6573,0.7886,0.65,0.8,0.7462, 1, 1, 3, 0.82, 28.4, 3800],
      ["Sido Mulyo","Air Kumbang",-2.4857,104.2384,4,0.926,0.75,0.667,0.781,0.914,0.8,0.667,0.7937,0.914,0.8,0.667,0.7937,0.9143,0.8,0.6667,0.7937, 2, 1, 5, 0.98, 15.6, 2400],
      ["Talang Buluh","Talang Kelapa",-2.9516,104.6586,2,0.806,0.633,0.667,0.702,0.806,0.65,0.667,0.7075,0.806,0.65,0.667,0.7075,0.8971,0.7333,0.6667,0.7657, 1, 0, 2, 0.96, 12.2, 2200]
    ];

    const insert = db.prepare(`
      INSERT INTO villages (name, sub_district, lat, lng, cluster, iks19, ike19, ikl19, idm19, iks20, ike20, ikl20, idm20, iks21, ike21, ikl21, idm21, iks22, ike22, ikl22, idm22, clinics, markets, schools, electricity_coverage, area, population)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    csvData.forEach((row) => {
      insert.run(...row);
    });
  }

  app.use(express.json());

  // API Routes
  app.get("/api/villages", (req, res) => {
    const villages = db.prepare("SELECT * FROM villages").all();
    res.json(villages);
  });

  app.get("/api/prioritize", (req, res) => {
    const budget = Number(req.query.budget) || 1000000;
    const year = req.query.year || '22';
    
    const idmKey = `idm${year}`;
    const iksKey = `iks${year}`;
    const ikeKey = `ike${year}`;
    const iklKey = `ikl${year}`;

    const villages = db.prepare(`SELECT * FROM villages WHERE ${idmKey} < 0.599`).all() as any[];
    
    const prioritized = villages.sort((a, b) => a[idmKey] - b[idmKey]).map(v => {
      const weakest = Math.min(v[iksKey], v[iklKey], v[ikeKey]);
      let intervention = "";
      let method = "";
      
      if (weakest === v[iksKey]) {
        intervention = "Social Infrastructure";
        method = "Build new schools and health centers to improve social resilience.";
      } else if (weakest === v[iklKey]) {
        intervention = "Environmental Resilience";
        method = "Implement water purification systems and disaster preparedness training.";
      } else {
        intervention = "Economic Empowerment";
        method = "Provide UKM/IKM grants and market access training for local artisans.";
      }

      return { 
        ...v, 
        vdi: v[idmKey],
        iks: v[iksKey],
        ike: v[ikeKey],
        ikl: v[iklKey],
        intervention, 
        method,
        cost: 50000 + Math.random() * 100000 
      };
    });

    let currentBudget = budget;
    const allocated = prioritized.filter(v => {
      if (currentBudget >= v.cost) {
        currentBudget -= v.cost;
        return true;
      }
      return false;
    });

    res.json({ allocated, remainingBudget: currentBudget });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
