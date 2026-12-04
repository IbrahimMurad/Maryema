import factory
import pytest
from django.core.exceptions import ValidationError
from django.db import IntegrityError
from django.db.models import ProtectedError
from django.utils import translation

from maryema.catalog.models import Category

from .factories import CategoryFactory

pytestmark = pytest.mark.django_db


def test_top_level_category_path_and_depth() -> None:
    women = CategoryFactory(name_ar="نساء")

    assert women.depth == 0
    assert women.path == f"/{women.pk}/"
    assert Category.objects.get(pk=women.pk).path == women.path  # stored, not just set
    assert women.slug == "نساء"


def test_child_category_path_and_depth() -> None:
    women = CategoryFactory()
    dresses = CategoryFactory(parent=women)

    assert dresses.depth == 1
    assert dresses.path == f"/{women.pk}/{dresses.pk}/"


def test_moving_a_child_rewrites_its_path() -> None:
    women, girls = CategoryFactory(), CategoryFactory()
    dresses = CategoryFactory(parent=women)

    dresses.parent = girls
    dresses.save()

    dresses.refresh_from_db()
    assert dresses.path == f"/{girls.pk}/{dresses.pk}/"


def test_child_back_to_top_level() -> None:
    dresses = CategoryFactory(parent=CategoryFactory())

    dresses.parent = None
    dresses.save()

    assert (dresses.depth, dresses.path) == (0, f"/{dresses.pk}/")


def test_only_two_levels() -> None:
    dresses = CategoryFactory(parent=CategoryFactory())

    with pytest.raises(ValidationError, match="two levels"):
        CategoryFactory(parent=dresses)


def test_category_with_children_stays_top_level() -> None:
    women, girls = CategoryFactory(), CategoryFactory()
    CategoryFactory(parent=women)
    women.parent = girls

    with pytest.raises(ValidationError, match="sub-categories"):
        women.full_clean()


def test_not_its_own_parent() -> None:
    women = CategoryFactory()
    women.parent = women

    with pytest.raises(ValidationError, match="own parent"):
        women.save()


def test_database_rejects_a_third_level() -> None:
    dresses = CategoryFactory(parent=CategoryFactory())

    with pytest.raises(IntegrityError):
        Category.objects.filter(pk=dresses.pk).update(depth=2)


def test_names_unique_among_siblings_only() -> None:
    women, girls = CategoryFactory(), CategoryFactory()
    CategoryFactory(parent=women, name_ar="فساتين")
    CategoryFactory(parent=girls, name_ar="فساتين")  # another parent: fine

    with pytest.raises(IntegrityError):
        CategoryFactory(parent=women, name_ar="فساتين")


def test_top_level_names_unique() -> None:
    CategoryFactory(name_ar="نساء")

    with pytest.raises(IntegrityError):
        CategoryFactory(name_ar="نساء")


def test_slug_is_kept_on_rename() -> None:
    category = CategoryFactory(name_ar="فساتين")

    category.name_ar = "فساتين صيفي"
    category.save()

    assert category.slug == "فساتين"


def test_subtree_and_roots() -> None:
    women, men = CategoryFactory(), CategoryFactory()
    dresses = CategoryFactory(parent=women)

    assert set(Category.objects.subtree_of(women)) == {women, dresses}
    assert set(Category.objects.roots()) == {women, men}


def test_parent_with_children_cannot_be_deleted() -> None:
    women = CategoryFactory()
    CategoryFactory(parent=women)

    with pytest.raises(ProtectedError):
        women.delete()


def test_name_follows_the_language() -> None:
    category = CategoryFactory(name_ar="فساتين", name_en="Dresses")
    no_english = CategoryFactory(name_ar="عبايات", name_en="")

    with translation.override("en"):
        assert str(category) == "Dresses"
        assert no_english.name == "عبايات"  # falls back to Arabic
    with translation.override("ar"):
        assert category.name == "فساتين"


def test_tile_image_path() -> None:
    category = CategoryFactory(image=factory.django.ImageField(filename="Tile.PNG"))

    assert category.image.name.startswith("categories/")
    assert category.image.name.endswith(".png")
