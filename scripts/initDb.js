import fs from 'fs';
import path from 'path';
import pg from 'pg';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const client = new pg.Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

async function runMigrations() {
    try {
        console.log('Connecting to database...');
        await client.connect();

        const sqlPath = path.join(__dirname, '../database/init.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');

        console.log('Running init.sql...');
        await client.query(sql);

        console.log('Database initialized successfully!');
    } catch (err) {
        console.log('Error initializing database:', err);
        process.exit(1);
    } finally {
        await client.end();
    }
}

runMigrations();
