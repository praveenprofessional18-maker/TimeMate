from fastapi import APIRouter

from app.contracts import ContractCatalogResponse

router = APIRouter()


@router.get("/contracts", response_model=ContractCatalogResponse)
def shared_contract_catalog() -> ContractCatalogResponse:
    return ContractCatalogResponse()
