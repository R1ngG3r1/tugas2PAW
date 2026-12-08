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