from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Matkul

kode_baru = "IF25-22041"

with Session(engine) as db:
    id_matkul = db.scalar(select(Matkul.id).where(Matkul.kode == kode_baru))

    if id_matkul is None:
        baru = Matkul(kode=kode_baru, nama="Pemrograman Basis Data", sks=3)
        db.add(baru)
        db.commit()
        print(f"{kode_baru} berhasil ditambahkan.")
    else:
        print(f"{kode_baru} sudah tersimpan dengan ID {id_matkul}.")

with Session(engine) as db:
    query = select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)

    for matkul in db.scalars(query):
        print(f"{matkul.kode} - {matkul.nama} ({matkul.sks} SKS)")