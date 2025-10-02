const express = require('express');
const cors = require('cors');
const { Client } = require('pg');

const PORT = 3000;
const app = express();
const client = new Client({
    user: 'postgres',
    host: 'localhost',
    database: 'Pharmacy Management', // Assuming the same database for both applications
    password: '12345678',
    port: 8000,
});

client.connect().then(() => {
    console.log('Connected to Database.');
}).catch((err) => {
    console.log('Error Connecting Database:', err);
});

app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Route to retrieve pharmacists data
app.get('/pharmacists', async (req, res) => {
    try {
        const query = `SELECT * FROM pharmacist`;
        const result = await client.query(query);
        res.json(result.rows);
    } catch (error) {
        console.error('Error retrieving pharmacists data:', error);
        res.status(500).send('Internal Server Error');
    }
});

// Example function to perform some operation with pharmacist data
app.get('/pharmacist/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const query = `SELECT * FROM pharmacist WHERE pharmacist_id = $1`;
        const result = await client.query(query, [id]);
        if (result.rows.length === 0) {
            return res.status(404).send('Pharmacist not found');
        }
        // Apply your function here using data from result.rows
        // Example: res.json(result.rows[0]);
    } catch (error) {
        console.error('Error retrieving pharmacist data:', error);
        res.status(500).send('Internal Server Error');
    }
});

app.get('/pharmacists', async (req, res) => {
    try {
        const query = `SELECT * FROM pharmacist`;
        const result = await client.query(query);
        res.json(result.rows);
    } catch (error) {
        console.error('Error retrieving pharmacist data:', error);
        res.status(500).send('Internal Server Error');
    }
});

app.post('/pharmacists', async (req, res) => {
    try {
        const { first_name, last_name, staff_id, postal_address, phone, email, username, password, date } = req.body;
        const query = `
            INSERT INTO pharmacist (first_name, last_name, staff_id, postal_address, phone, email, username, password, date)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING *;`;
        const result = await client.query(query, [first_name, last_name, staff_id, postal_address, phone, email, username, password, date]);
        res.json(result.rows[0]); // Return the added pharmacist data
    } catch (error) {
        console.error('Error adding pharmacist:', error);
        res.status(500).send('Internal Server Error');
    }
});

app.delete('/pharmacists/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const query = `DELETE FROM pharmacist WHERE pharmacist_id = $1`;
        const result = await client.query(query, [id]);
        if (result.rowCount === 0) {
            return res.status(404).send('Pharmacist not found');
        }
        res.status(200).send('Pharmacist deleted successfully');
    } catch (error) {
        console.error('Error deleting pharmacist:', error);
        res.status(500).send('Internal Server Error');
    }
});

app.put('/pharmacists/:id', async (req, res) => {
    const { id } = req.params;
    const { first_name, last_name, staff_id, postal_address, phone, email, username, password, date } = req.body;
    try {
        const query = `
            UPDATE pharmacist
            SET first_name = $1, last_name = $2, staff_id = $3, postal_address = $4, phone = $5, email = $6, username = $7, password = $8, date = $9
            WHERE pharmacist_id = $10
            RETURNING *`;
        const result = await client.query(query, [first_name, last_name, staff_id, postal_address, phone, email, username, password, date, id]);
        if (result.rows.length === 0) {
            return res.status(404).send('Pharmacist not found');
        }
        res.json(result.rows[0]); // Return the updated pharmacist data
    } catch (error) {
        console.error('Error updating pharmacist:', error);
        res.status(500).send('Internal Server Error');
    }
});


app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
