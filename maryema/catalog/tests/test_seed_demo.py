import pytest
from django.core.management import call_command
from django.core.management.base import CommandError

from maryema.catalog.demo.load import split_stock
from maryema.catalog.models import Category
from maryema.catalog.models import Product
from maryema.catalog.models import ProductImage
from maryema.store.models import StoreSettings

pytestmark = pytest.mark.django_db


def test_loads_the_prototype_catalog() -> None:
    call_command("seed_demo", "--force", verbosity=0)

    assert Product.objects.count() == 15
    assert Product.objects.published().count() == 12
    assert Product.objects.published().new().count() == 5
    assert Category.objects.roots().count() == 5
    jersey = Product.objects.get(name_en="Matte jersey hijab")
    assert jersey.images.count() == 18  # six colours, three photos each
    assert jersey.images.first().image.name.endswith(".svg")  # type: ignore[union-attr]
    assert sum(v.stock for v in jersey.variants.all()) == 20
    assert list(Product.objects.search("موف").published())  # colours are searchable
    assert StoreSettings.load().whatsapp == "201000000000"


def test_refuses_without_debug() -> None:
    with pytest.raises(CommandError, match="DEBUG is off"):
        call_command("seed_demo")


def test_needs_reset_to_replace_a_catalog() -> None:
    call_command("seed_demo", "--force", verbosity=0)
    with pytest.raises(CommandError, match="not empty"):
        call_command("seed_demo", "--force")

    call_command("seed_demo", "--force", "--reset", verbosity=0)

    assert Product.objects.count() == 15
    assert ProductImage.objects.count() == 3 * 36  # 36 colourways, drafts excluded


@pytest.mark.parametrize(
    ("pieces", "colors", "shares"),
    [(20, 6, [4, 4, 3, 3, 3, 3]), (0, 3, [0, 0, 0]), (2, 3, [1, 1, 1])],
)
def test_split_stock(pieces: int, colors: int, shares: list[int]) -> None:
    assert [split_stock(pieces, colors, i) for i in range(colors)] == shares
