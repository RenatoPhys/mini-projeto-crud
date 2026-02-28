from sqlalchemy import Column, Integer, String
from .database import Base


class Contact(Base):
    """Modelo de Contato — mapeia para a tabela 'contacts' no banco."""
    __tablename__ = "contacts"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, nullable=False, index=True)
    telefone = Column(String(20), nullable=True)
