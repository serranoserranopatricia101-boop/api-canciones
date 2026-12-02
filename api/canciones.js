import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const filas = await sql`SELECT * FROM canciones ORDER BY id`;
      return res.status(200).json(filas);
    }
    if (req.method === 'POST') {
      const { titulo, artista, anio, reproducciones } = req.body;
      const filas = await sql`
        INSERT INTO canciones (titulo, artista, anio, reproducciones)
        VALUES (${titulo}, ${artista}, ${anio}, ${reproducciones})
        RETURNING *`;
      return res.status(201).json(filas[0]);
    }
    if (req.method === 'DELETE') {
      await sql`DELETE FROM canciones WHERE id = ${req.query.id}`;
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: 'Método no permitido' });
  } catch (e) {
    return res.status(500).json({ error: 'Error en el servidor' });
  }
}
