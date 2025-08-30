const express = require('express');
const sql = require('mssql');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const config = {
  user: 'sa',
  password: '1234',
  server: '127.0.0.1',
  database: 'neetpg_db',
  port: 1433,
  options: {
    encrypt: false,
    trustServerCertificate: true,
    connectTimeout: 30000
  }
};

// Test endpoint
app.get('/api/test', (req, res) => {
  console.log('Test endpoint hit');
  res.json({ message: 'Server is running' });
});

// Get all questions
app.get('/api/questions', async (req, res) => {
  try {
    console.log('Fetching questions...');
    const pool = await sql.connect(config);
    const result = await pool.request().query('SELECT * FROM questions');
    console.log('Fetched', result.recordset.length, 'questions');
    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching questions:', err.message);
    res.status(500).json({ error: 'Failed to fetch questions', details: err.message });
  }
});

// Add a question
app.post('/api/questions', async (req, res) => {
  try {
    const { id, q, options, answer, explain, tags, img, exam, year, repeat } = req.body;
    console.log('POST received:', { id, q, options, answer, explain, tags, img, exam, year, repeat });
    if (!id || !q) {
      return res.status(400).json({ error: 'Missing id or q' });
    }
    const pool = await sql.connect(config);
    const query = 'INSERT INTO questions (id, q, options, answer, explain, tags, img, exam, year, repeat) VALUES (@id, @q, @options, @answer, @explain, @tags, @img, @exam, @year, @repeat)';
    console.log('Executing:', query);
    await pool.request()
      .input('id', sql.VarChar, id)
      .input('q', sql.VarChar, q)
      .input('options', sql.VarChar, options || '')
      .input('answer', sql.VarChar, answer || '')
      .input('explain', sql.VarChar, explain || '')
      .input('tags', sql.VarChar, tags || '')
      .input('img', sql.VarChar, img || '')
      .input('exam', sql.VarChar, exam || '')
      .input('year', sql.Int, year || 0)
      .input('repeat', sql.Int, Number.isInteger(parseInt(repeat)) ? parseInt(repeat) : 0)
      .query(query);
    console.log('Question added');
    res.status(201).json({ message: 'Question added' });
  } catch (err) {
    console.error('Error adding question:', err.message);
    res.status(500).json({ error: 'Failed to add question', details: err.message });
  }
});

// Update a question
app.put('/api/questions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { q, options, answer, explain, tags, img, exam, year, repeat } = req.body;
    console.log('PUT received for id:', id, { q, options, answer, explain, tags, img, exam, year, repeat });
    if (!q) {
      return res.status(400).json({ error: 'Missing q' });
    }
    const pool = await sql.connect(config);
    const query = 'UPDATE questions SET q = @q, options = @options, answer = @answer, explain = @explain, tags = @tags, img = @img, exam = @exam, year = @year, repeat = @repeat WHERE id = @id';
    console.log('Executing:', query);
    await pool.request()
      .input('id', sql.VarChar, id)
      .input('q', sql.VarChar, q)
      .input('options', sql.VarChar, options || '')
      .input('answer', sql.VarChar, answer || '')
      .input('explain', sql.VarChar, explain || '')
      .input('tags', sql.VarChar, tags || '')
      .input('img', sql.VarChar, img || '')
      .input('exam', sql.VarChar, exam || '')
      .input('year', sql.Int, year || 0)
      .input('repeat', sql.Int, Number.isInteger(parseInt(repeat)) ? parseInt(repeat) : 0)
      .query(query);
    console.log('Question updated');
    res.json({ message: 'Question updated' });
  } catch (err) {
    console.error('Error updating question:', err.message);
    res.status(500).json({ error: 'Failed to update question', details: err.message });
  }
});

// Delete a question
app.delete('/api/questions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log('DELETE received for id:', id);
    const pool = await sql.connect(config);
    const query = 'DELETE FROM questions WHERE id = @id';
    console.log('Executing:', query);
    await pool.request()
      .input('id', sql.VarChar, id)
      .query(query);
    console.log('Question deleted');
    res.json({ message: 'Question deleted' });
  } catch (err) {
    console.error('Error deleting question:', err.message);
    res.status(500).json({ error: 'Failed to delete question', details: err.message });
  }
});

app.listen(3000, () => console.log('Server running on http://localhost:3000'));