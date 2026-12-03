import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);

export default async function handler(req, res) {
  try {
    const body = typeof req.body === 'string'
      ? JSON.parse(req.body)
      : (req.body || {});

    // READ: todas las canciones, o una sola si llega ?id=
    if (req.method === 'GET') {
      if (req.query.id) {
        const id = Number(req.query.id);
        if (!Number.isInteger(id)) {
          return res.status(400).json({ error: 'Código no válido' });
        }
        const una = await sql`
          SELECT codigo_cancion AS id, titulo, artista,
                 anio_publicacion AS anio, reproducciones
          FROM cancion
          WHERE codigo_cancion = ${id}`;
        if (una.length === 0) {
          return res.status(404).json({ error: 'No existe una canción con ese código' });
        }
        return res.status(200).json(una[0]);
      }
      const filas = await sql`
        SELECT codigo_cancion AS id, titulo, artista,
               anio_publicacion AS anio, reproducciones
        FROM cancion
        ORDER BY codigo_cancion`;
      return res.status(200).json(filas);
    }

    // CREATE
    if (req.method === 'POST') {
      const { titulo, artista } = body;
      const anio = Number(body.anio);
      const reproducciones = Number(body.reproducciones);
      const filas = await sql`
        INSERT INTO cancion (titulo, artista, anio_publicacion, reproducciones)
        VALUES (${titulo}, ${artista}, ${anio}, ${reproducciones})
        RETURNING codigo_cancion AS id, titulo, artista,
                  anio_publicacion AS anio, reproducciones`;
      return res.status(201).json(filas[0]);
    }

    // UPDATE
    if (req.method === 'PUT') {
      const { titulo, artista } = body;
      const id = Number(body.id);
      const anio = Number(body.anio);
      const reproducciones = Number(body.reproducciones);
      const filas = await sql`
        UPDATE cancion
        SET titulo = ${titulo}, artista = ${artista},
            anio_publicacion = ${anio}, reproducciones = ${reproducciones}
        WHERE codigo_cancion = ${id}
        RETURNING codigo_cancion AS id, titulo, artista,
                  anio_publicacion AS anio, reproducciones`;
      return res.status(200).json(filas[0] ?? {});
    }

    // DELETE
    if (req.method === 'DELETE') {
      const id = Number(req.query.id);
      await sql`DELETE FROM cancion WHERE codigo_cancion = ${id}`;
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Método no permitido' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: String(e.message || e) });
  }
}
