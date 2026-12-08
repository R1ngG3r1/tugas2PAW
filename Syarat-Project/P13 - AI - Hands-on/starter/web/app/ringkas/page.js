"use client";

import { useRef, useState } from "react";

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [hasil, setHasil] = useState(null);
  const [memuat, setMemuat] = useState(false);
  const [status, setStatus] = useState("");
  const [galat, setGalat] = useState("");
  const kendali = useRef(null);

  async function kirim(event) {
    event.preventDefault();
    if (kendali.current) return;

    const controller = new AbortController();
    kendali.current = controller;
    setMemuat(true);
    setStatus("");
    setGalat("");
    setHasil(null);

    try {
      const respons = await fetch("http://127.0.0.1:8000/ringkas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: controller.signal,
      });

      if (!respons.ok) {
        const pesan = {
          422: "Isi pengumuman dengan 50 sampai 4.800 karakter.",
          502: "Jawaban layanan AI gagal diproses. Coba lagi.",
          503: "Layanan AI belum tersedia. Coba lagi nanti.",
        };
        setGalat(pesan[respons.status] ?? "Gagal meringkas. Coba lagi.");
        return;
      }

      const data = await respons.json();
      setHasil({
        kategori: data.kategori,
        ringkasan: data.poin.join("\n"),
        tiruan: respons.headers.get("X-LLM-Mode") === "tiruan",
      });
    } catch (error) {
      if (error.name === "AbortError") {
        setStatus("Permintaan dibatalkan.");
      } else {
        setGalat("FastAPI tidak dapat dihubungi. Nyalakan server lalu coba lagi.");
      }
    } finally {
      kendali.current = null;
      setMemuat(false);
    }
  }

  return (
    <main>
      <h1>Ringkas pengumuman</h1>

      <form onSubmit={kirim}>
        <label htmlFor="teks">Teks pengumuman</label>
        <div>
          <textarea
            id="teks"
            rows={8}
            cols={60}
            value={teks}
            onChange={(event) => setTeks(event.target.value)}
            minLength={50}
            maxLength={4800}
            required
          />
        </div>
        <button type="submit" disabled={memuat}>Ringkas</button>{" "}
        <button
          type="button"
          disabled={!memuat}
          onClick={() => kendali.current?.abort()}
        >
          Batal
        </button>
      </form>

      {memuat && <p role="status">Sedang meringkas. Perkiraan 5–15 detik.</p>}
      {status && <p role="status">{status}</p>}
      {galat && <p role="alert">{galat}</p>}

      {hasil && (
        <section>
          <h2>{hasil.tiruan ? "Contoh hasil AI — mode tiruan" : "Dibuat AI"}</h2>
          <p>Kategori: {hasil.kategori}. Periksa ringkasan sebelum dipakai.</p>
          <label htmlFor="hasil">Ringkasan yang bisa diedit</label>
          <div>
            <textarea
              id="hasil"
              rows={5}
              cols={60}
              value={hasil.ringkasan}
              onChange={(event) =>
                setHasil({ ...hasil, ringkasan: event.target.value })
              }
            />
          </div>
        </section>
      )}
    </main>
  );
}