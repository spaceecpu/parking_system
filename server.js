const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public")); 

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'car',
  password: '123',
  port: 5432,
});

app.get('/', (req, res) => res.send('Server is running'));

app.post('/parking', async (req, res) => {
  try {
    const { amount, car_model, car_number, start_time, end_time } = req.body;
    const result = await pool.query(
      `INSERT INTO parking (amount, car_model, car_number, start_time, end_time)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [amount, car_model, car_number, start_time, end_time]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/parking', async (req, res) => {
  try {
    const result = await pool.query(`SELECT * FROM parking ORDER BY id`);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.delete('/parking/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `DELETE FROM parking WHERE id=$1 RETURNING *`,
      [req.params.id]
    );
    if (result.rowCount === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
