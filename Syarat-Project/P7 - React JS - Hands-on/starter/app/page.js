"use client";

import { useEffect, useState } from "react";

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState("");

  useEffect(() => {
    fetch("http://localhost:8000/matkul")
      .then((respons) => {
        if (!respons.ok) {
          throw new Error(`Gagal memuat mata kuliah (${respons.status}).`);
        }

        return respons.json();
      })
      .then(setMatkul)
      .catch((error) => setGalat(error.message))
      .finally(() => setMemuat(false));
  }, []);

  return (
    <main>
      <h1>Mata kuliah</h1>

      {memuat && <p>Memuat mata kuliah...</p>}
      {galat && <p role="alert">{galat}</p>}

      <ul>
        {matkul.map((item) => (
          <li key={item.kode}>
            {item.kode} — {item.nama} ({item.sks} SKS)
          </li>
        ))}
      </ul>
    </main>
  );
}