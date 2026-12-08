from itertools import count

from fastapi import FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="API KRS")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)


class MatkulOut(MatkulIn):
    id: int


DATA: list[dict] = [
    {"id": 1, "kode": "IF25-22014", "nama": "Pengembangan Aplikasi Web", "sks": 3},
    {"id": 2, "kode": "IF25-22017", "nama": "Pengembangan Aplikasi Mobile", "sks": 3},
    {"id": 3, "kode": "IF25-21012", "nama": "Basis Data", "sks": 3},
    {"id": 4, "kode": "IF25-21099", "nama": "Kerja Praktik", "sks": 2},
]

nomor_matkul = count(len(DATA) + 1)
A = 8


@app.get("/")
def beranda():
    return {"pesan": "API KRS berjalan"}


@app.get("/matkul")
def daftar_matkul(sks: int | None = None, batas: int = 5 + A):
    hasil = [matkul for matkul in DATA if sks is None or matkul["sks"] == sks]
    return hasil[:batas]


@app.get("/matkul/{kode}")
def detail_matkul(kode: str):
    for matkul in DATA:
        if matkul["kode"] == kode:
            return matkul

    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")


@app.get("/halo/{nama}")
def halo(nama: str):
    return {"pesan": f"Halo, {nama}"}


@app.post("/matkul", response_model=MatkulOut, status_code=201)
async def tambah_matkul(matkul: MatkulIn):
    if any(item["kode"] == matkul.kode for item in DATA):
        raise HTTPException(status_code=409, detail="Kode mata kuliah sudah ada")

    baru = {"id": next(nomor_matkul), **matkul.model_dump()}
    DATA.append(baru)
    return baru


@app.put("/matkul/{kode}", response_model=MatkulOut)
async def ubah_matkul(kode: str, perubahan: MatkulIn):
    matkul = next((item for item in DATA if item["kode"] == kode), None)

    if matkul is None:
        raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")

    if perubahan.kode != kode and any(item["kode"] == perubahan.kode for item in DATA):
        raise HTTPException(status_code=409, detail="Kode mata kuliah sudah ada")

    matkul.update(perubahan.model_dump())
    return matkul


@app.delete("/matkul/{kode}", status_code=204)
async def hapus_matkul(kode: str):
    for indeks, matkul in enumerate(DATA):
        if matkul["kode"] == kode:
            DATA.pop(indeks)
            return Response(status_code=204)

    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")