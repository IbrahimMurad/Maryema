"""The owner's admin for the catalog, mounted at /api/v1/admin/.

Staff only: every operation needs a signed-in staff session, and changes need
the CSRF token too (SessionAuthIsStaff checks both).
"""

from ninja import Router
from ninja.security import SessionAuthIsStaff

from .dashboard import router as dashboard_router

router = Router(auth=SessionAuthIsStaff(), tags=["admin"])
router.add_router("/dashboard", dashboard_router)
