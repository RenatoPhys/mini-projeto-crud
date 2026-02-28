from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from typing import List

from ..database import get_db
from .. import models, schemas

router = APIRouter(prefix="/contacts", tags=["Contatos"])


@router.get("/", response_model=List[schemas.ContactResponse])
def listar_contatos(db: Session = Depends(get_db)):
    """GET /contacts — retorna todos os contatos."""
    return db.query(models.Contact).order_by(models.Contact.nome).all()


@router.get("/{contact_id}", response_model=schemas.ContactResponse)
def buscar_contato(contact_id: int, db: Session = Depends(get_db)):
    """GET /contacts/{id} — retorna um contato pelo id."""
    contact = db.query(models.Contact).filter(models.Contact.id == contact_id).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Contato não encontrado")
    return contact


@router.post("/", response_model=schemas.ContactResponse, status_code=status.HTTP_201_CREATED)
def criar_contato(contact: schemas.ContactCreate, db: Session = Depends(get_db)):
    """POST /contacts — cria um novo contato."""
    db_contact = models.Contact(**contact.model_dump())
    try:
        db.add(db_contact)
        db.commit()
        db.refresh(db_contact)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="E-mail já cadastrado")
    return db_contact


@router.put("/{contact_id}", response_model=schemas.ContactResponse)
def atualizar_contato(
    contact_id: int,
    contact: schemas.ContactUpdate,
    db: Session = Depends(get_db),
):
    """PUT /contacts/{id} — atualiza campos de um contato existente."""
    db_contact = db.query(models.Contact).filter(models.Contact.id == contact_id).first()
    if not db_contact:
        raise HTTPException(status_code=404, detail="Contato não encontrado")

    # Atualiza apenas os campos enviados
    for field, value in contact.model_dump(exclude_unset=True).items():
        setattr(db_contact, field, value)

    try:
        db.commit()
        db.refresh(db_contact)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="E-mail já cadastrado")
    return db_contact


@router.delete("/{contact_id}", status_code=status.HTTP_204_NO_CONTENT)
def deletar_contato(contact_id: int, db: Session = Depends(get_db)):
    """DELETE /contacts/{id} — remove um contato."""
    db_contact = db.query(models.Contact).filter(models.Contact.id == contact_id).first()
    if not db_contact:
        raise HTTPException(status_code=404, detail="Contato não encontrado")
    db.delete(db_contact)
    db.commit()
