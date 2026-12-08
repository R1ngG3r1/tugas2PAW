from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .database import get_db
from .models import Matkul

app = FastAPI(title="API KRS dengan PostgreSQL")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DB = Annotated[Session, Depends(get_db)]


class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)
    deskripsi: str | None = None


class MatkulOut(MatkulIn):
    model_config = ConfigDict(from_attributes=True)

    id: int


@app.get("/matkul", response_model=list[MatkulOut])
def daftar_matkul(
    db: DB,
    sks: int | None = None,
    batas: Annotated[int, Query(ge=0)] = 13,
):
    query = select(Matkul).order_by(Matkul.id).limit(batas)

    if sks is not None:
        query = query.where(Matkul.sks == sks)

    return db.scalars(query).all()


@app.post("/matkul", response_model=MatkulOut, status_code=201)
def tambah_matkul(matkul: MatkulIn, db: DB):
    baru = Matkul(**matkul.model_dump())
    db.add(baru)

    try:
        db.commit()
    except IntegrityError as error:
        db.rollback()
        if getattr(error.orig.diag, "constraint_name", None) == "matkul_kode_key":
            raise HTTPException(
                status_code=409, detail="Kode mata kuliah sudah ada"
            ) from error
        raise

    db.refresh(baru)
    return baru