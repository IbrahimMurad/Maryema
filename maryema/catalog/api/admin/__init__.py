"""The owner's admin for the catalog, mounted at /api/v1/admin/.

Staff only: every operation needs a signed-in staff session, and changes need
the CSRF token too (SessionAuthIsStaff checks both).
"""

from ninja import Router
from ninja.security import SessionAuthIsStaff

from .attributes import router as attributes_router
from .categories import router as categories_router
from .dashboard import router as dashboard_router
from .options import router as options_router
from .products import router as products_router

router = Router(auth=SessionAuthIsStaff(), tags=["admin"])
router.add_router("/dashboard", dashboard_router)
router.add_router("/products", products_router)
router.add_router("", options_router)
router.add_router("/categories", categories_router)
router.add_router("/attributes", attributes_router)
