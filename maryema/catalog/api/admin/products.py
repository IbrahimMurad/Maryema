"""The admin's products: the table, bulk status changes and the editor."""

from django.http import HttpRequest
from ninja import File
from ninja import Query
from ninja import Router
from ninja import Status
from ninja import UploadedFile

from maryema.catalog import admin_selectors
from maryema.catalog.models import Product
from maryema.catalog.services import products as services

from .product_schemas import ListQuery
from .product_schemas import ProductEditOut
from .product_schemas import ProductIn
from .product_schemas import ProductListOut
from .product_schemas import RejectedOut
from .product_schemas import StatusChangeIn
from .product_schemas import StatusOut
from .product_schemas import UploadOut
from .schemas import InvalidOut

router = Router()


@router.get("", response=ProductListOut, summary="Products table")
def product_list(
    request: HttpRequest, query: Query[ListQuery]
) -> admin_selectors.ProductList:
    """Search, category and status tab; counts per tab for the same search."""
    return admin_selectors.product_list(query.q, query.category, query.status)


@router.post("/status", response=StatusOut, summary="Change status")
def set_status(request: HttpRequest, payload: StatusChangeIn) -> services.StatusChange:
    """Publish, draft or archive products. Publishing skips any not ready."""
    return services.set_status(payload.ids, payload.status)


def _data(payload: ProductIn) -> services.ProductData:
    return services.ProductData(
        **payload.model_dump(exclude={"images", "stock"}),
        images=[services.ImageData(**image.model_dump()) for image in payload.images],
        stock=[services.StockData(**row.model_dump()) for row in payload.stock],
    )


def _saved(data: services.ProductData, product: Product | None, code: int) -> object:
    try:
        saved = services.save_product(data, product)
    except services.ProductInvalidError as error:
        return Status(400, {"detail": str(error), "errors": error.errors})
    return Status(code, admin_selectors.product_for_editor(saved.pk))


@router.get("/{int:product_id}", response=ProductEditOut, summary="Product")
def product(request: HttpRequest, product_id: int) -> Product:
    return admin_selectors.product_for_editor(product_id)


@router.post(
    "", response={201: ProductEditOut, 400: InvalidOut}, summary="Create product"
)
def create(request: HttpRequest, payload: ProductIn) -> object:
    """400 lists what's wrong by field; publishing needs everything."""
    return _saved(_data(payload), None, 201)


@router.put(
    "/{int:product_id}",
    response={200: ProductEditOut, 400: InvalidOut},
    summary="Update product",
)
def update(request: HttpRequest, product_id: int, payload: ProductIn) -> object:
    product = admin_selectors.product_for_editor(product_id)
    return _saved(_data(payload), product, 200)


@router.delete("/{int:product_id}", response={204: None}, summary="Delete product")
def delete(request: HttpRequest, product_id: int) -> Status:
    services.delete_product(admin_selectors.product_for_editor(product_id))
    return Status(204, None)


@router.post(
    "/images",
    response={201: UploadOut, 400: RejectedOut},
    summary="Upload a photo",
)
def upload(request: HttpRequest, file: File[UploadedFile]) -> object:
    """JPG or PNG up to 5 MB, kept until a product claims it on save."""
    try:
        image = services.upload_image(file)
    except services.ImageRejectedError as error:
        return Status(400, {"detail": str(error), "code": error.code})
    return Status(201, {"id": image.pk, "url": image.image.url})
