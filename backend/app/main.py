from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import engine, Base
from .routers import contacts

# Cria as tabelas no banco se ainda não existirem
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Agenda de Contatos API",
    description="API CRUD de contatos para aprendizado",
    version="1.0.0",
)

# CORS: permite que o frontend (outro domínio/porta) acesse a API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Em produção, coloque o domínio real
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(contacts.router)


@app.get("/", tags=["Root"])
def root():
    return {"message": "API de Contatos funcionando!", "docs": "/docs"}
