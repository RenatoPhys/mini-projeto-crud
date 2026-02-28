from pydantic import BaseModel, EmailStr
from typing import Optional


class ContactCreate(BaseModel):
    """Dados obrigatórios para criar um contato."""
    nome: str
    email: EmailStr
    telefone: Optional[str] = None


class ContactUpdate(BaseModel):
    """Todos os campos são opcionais no update (PATCH-friendly)."""
    nome: Optional[str] = None
    email: Optional[EmailStr] = None
    telefone: Optional[str] = None


class ContactResponse(BaseModel):
    """O que a API retorna — inclui o id gerado pelo banco."""
    id: int
    nome: str
    email: str
    telefone: Optional[str] = None

    model_config = {"from_attributes": True}
