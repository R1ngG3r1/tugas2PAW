"use client";

import { useEffect, useState } from "react";

const URL_MATKUL = "http://localhost:8000/matkul";

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galatDaftar, setGalatDaftar] = useState("");

  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [sks, setSks] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);
  const [galatKolom, setGalatKolom] = useState({});
  const [galatFormulir, setGalatFormulir] = useState("");
  const [pesan, setPesan] = useState("");

  useEffect(() => {
    fetch(URL_MATKUL)
      .then((respons) => {
        if (!respons.ok) {
          throw new Error(`Gagal memuat mata kuliah (${respons.status}).`);
        }

        return respons.json();
      })
      .then(setMatkul)
      .catch((error) => setGalatDaftar(error.message))
      .finally(() => setMemuat(false));
  }, []);

  async function tambahMatkul(event) {
    event.preventDefault();
    setMenyimpan(true);
    setGalatKolom({});
    setGalatFormulir("");
    setPesan("");

    try {
      const respons = await fetch(URL_MATKUL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kode,
          nama,
          sks: sks === "" ? null : Number(sks),
        }),
      });

      if (respons.status === 422) {
        const { detail } = await respons.json();
        const galat = {};

        for (const { loc, msg } of detail) {
          const kolom = loc[1];

          if (loc[0] === "body" && ["kode", "nama", "sks"].includes(kolom)) {
            galat[kolom] = msg;
          } else {
            setGalatFormulir(msg);
          }
        }

        setGalatKolom(galat);
        return;
      }

      if (respons.status === 409) {
        const { detail } = await respons.json();
        setGalatKolom({ kode: detail });
        return;
      }

      if (respons.status !== 201) {
        setGalatFormulir(`Gagal menyimpan mata kuliah (${respons.status}).`);
        return;
      }

      const baru = await respons.json();
      setMatkul((daftar) => [...daftar, baru]);
      setKode("");
      setNama("");
      setSks("");
      setPesan("Mata kuliah tersimpan.");
    } catch {
      setGalatFormulir("Gagal menghubungi FastAPI. Coba lagi.");
    } finally {
      setMenyimpan(false);
    }
  }

  return (
    <main>
      <h1>Mata kuliah</h1>

      {memuat && <p>Memuat mata kuliah...</p>}
      {galatDaftar && <p role="alert">{galatDaftar}</p>}

      <ul>
        {matkul.map((item) => (
          <li key={item.kode}>
            {item.kode} — {item.nama} ({item.sks} SKS)
          </li>
        ))}
      </ul>

      <h2>Tambah mata kuliah</h2>

      <form onSubmit={tambahMatkul} noValidate>
        <div>
          <label htmlFor="kode">Kode</label>{" "}
          <input
            id="kode"
            value={kode}
            onChange={(event) => setKode(event.target.value)}
            aria-invalid={Boolean(galatKolom.kode)}
            aria-describedby={galatKolom.kode ? "galat-kode" : undefined}
          />
          {galatKolom.kode && (
            <p id="galat-kode" role="alert">{galatKolom.kode}</p>
          )}
        </div>

        <div>
          <label htmlFor="nama">Nama</label>{" "}
          <input
            id="nama"
            value={nama}
            onChange={(event) => setNama(event.target.value)}
            aria-invalid={Boolean(galatKolom.nama)}
            aria-describedby={galatKolom.nama ? "galat-nama" : undefined}
          />
          {galatKolom.nama && (
            <p id="galat-nama" role="alert">{galatKolom.nama}</p>
          )}
        </div>

        <div>
          <label htmlFor="sks">SKS</label>{" "}
          <input
            id="sks"
            type="number"
            value={sks}
            onChange={(event) => setSks(event.target.value)}
            aria-invalid={Boolean(galatKolom.sks)}
            aria-describedby={galatKolom.sks ? "galat-sks" : undefined}
          />
          {galatKolom.sks && (
            <p id="galat-sks" role="alert">{galatKolom.sks}</p>
          )}
        </div>

        <button type="submit" disabled={memuat || menyimpan}>
          {menyimpan ? "Menyimpan..." : "Tambah"}
        </button>

        {galatFormulir && <p role="alert">{galatFormulir}</p>}
        {pesan && <p role="status">{pesan}</p>}
      </form>
    </main>
  );
}