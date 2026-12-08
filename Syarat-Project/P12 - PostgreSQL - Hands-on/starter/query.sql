INSERT INTO mahasiswa (nim, nama)
VALUES ('124140108', 'Hafidz Raihan Putra Anfa')
ON CONFLICT (nim) DO NOTHING;

INSERT INTO krs (mahasiswa_id, matkul_id, semester)
SELECT m.id, mk.id, 3
FROM mahasiswa AS m
CROSS JOIN matkul AS mk
WHERE m.nim = '124140108'
  AND mk.kode IN ('IF25-22014', 'IF25-22017', 'IF25-21012')
ON CONFLICT (mahasiswa_id, matkul_id, semester) DO NOTHING;

SELECT
    m.nim,
    m.nama AS nama_mahasiswa,
    mk.kode AS kode_matkul,
    mk.nama AS nama_matkul,
    mk.sks,
    k.semester
FROM krs AS k
JOIN mahasiswa AS m ON m.id = k.mahasiswa_id
JOIN matkul AS mk ON mk.id = k.matkul_id
WHERE k.semester = 3
ORDER BY m.nim, mk.kode;

-- Bagian 1 nomor 4: total SKS per mahasiswa di atas 6
SELECT
    m.nim,
    m.nama AS nama_mahasiswa,
    SUM(mk.sks) AS total_sks
FROM krs AS k
JOIN mahasiswa AS m ON m.id = k.mahasiswa_id
JOIN matkul AS mk ON mk.id = k.matkul_id
GROUP BY m.nim, m.nama
HAVING SUM(mk.sks) > 6
ORDER BY total_sks DESC, m.nim;