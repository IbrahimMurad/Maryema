from datetime import timedelta
from decimal import Decimal

import pytest
from django.db import connection
from django.http import Http404
from django.test.utils import CaptureQueriesContext
from django.utils import timezone

from maryema.catalog import selectors
from maryema.catalog.models import Product
from maryema.catalog.models import Size
from maryema.catalog.models.product import NEW_FOR_DAYS
from maryema.catalog.selectors import ProductFilters
from maryema.catalog.selectors import Sort

from .factories import AttributeFactory
from .factories import AttributeValueFactory
from .factories import CategoryFactory
from .factories import ColorFactory
from .factories import ProductFactory
from .factories import ProductImageFactory
from .factories import SizeFactory
from .factories import VariantFactory

pytestmark = pytest.mark.django_db

PUBLISHED = Product.Status.PUBLISHED


def published(**kwargs: object) -> Product:
    return ProductFactory(status=PUBLISHED, **kwargs)


def make_old(product: Product) -> None:
    Product.objects.filter(pk=product.pk).update(
        published_at=timezone.now() - timedelta(days=NEW_FOR_DAYS + 1)
    )


def listed(filters: ProductFilters | None = None, sort: Sort = Sort.NEW) -> list:
    return list(selectors.product_list(filters or ProductFilters(), sort))


def test_category_tree_counts_published_pieces_up_the_tree() -> None:
    hijabs, abayas = CategoryFactory(position=1), CategoryFactory(position=2)
    chiffon = CategoryFactory(parent=hijabs)
    published(category=hijabs)
    published(category=chiffon)
    published(category=chiffon)
    ProductFactory(category=chiffon)  # draft: not counted

    tree = selectors.category_tree()

    assert [node.category for node in tree] == [hijabs, abayas]
    assert tree[0].product_count == 3
    assert [node.category for node in tree[0].subcategories] == [chiffon]
    assert tree[0].subcategories[0].product_count == 2
    assert tree[1].product_count == 0


def test_list_shows_published_newest_first() -> None:
    older, newer = published(), published()
    make_old(older)
    ProductFactory()  # draft

    assert listed() == [newer, older]


def test_list_by_category_includes_sub_categories() -> None:
    hijabs = CategoryFactory()
    in_hijabs, in_chiffon = (
        published(category=hijabs),
        published(category=CategoryFactory(parent=hijabs)),
    )
    published()

    assert set(listed(ProductFilters(category=hijabs.slug))) == {in_hijabs, in_chiffon}


def test_unknown_category_is_404() -> None:
    with pytest.raises(Http404):
        listed(ProductFilters(category="missing"))


def test_list_new_sale_search_and_ids() -> None:
    old_sale = published(name_ar="عباية كريب", sale_price=Decimal(300))
    make_old(old_sale)
    fresh = published(name_ar="طرحة شيفون")

    assert listed(ProductFilters(new=True)) == [fresh]
    assert listed(ProductFilters(sale=True)) == [old_sale]
    assert listed(ProductFilters(q="عبايه")) == [old_sale]
    assert listed(ProductFilters(ids=(fresh.pk,))) == [fresh]


def test_filter_by_colour_lists_each_piece_once() -> None:
    navy, rose = ColorFactory(), ColorFactory()
    both = published()
    VariantFactory(product=both, color=navy)
    VariantFactory(product=both, color=rose)
    VariantFactory(product=published(), color=rose)

    assert listed(ProductFilters(colors=(navy.pk, rose.pk), ids=(both.pk,))) == [both]
    assert listed(ProductFilters(colors=(navy.pk,))) == [both]


def test_filter_by_size_needs_stock_in_that_size() -> None:
    medium = SizeFactory()
    has_it, sold_out = published(), published()
    VariantFactory(product=has_it, size=medium, stock=2)
    VariantFactory(product=sold_out, size=medium, stock=0)
    VariantFactory(product=sold_out, stock=4)  # another size in stock

    assert listed(ProductFilters(sizes=(medium.pk,))) == [has_it]
    assert set(listed(ProductFilters(in_stock=True))) == {has_it, sold_out}


def test_sort_by_the_price_paid() -> None:
    cheap_on_sale = published(price=Decimal(900), sale_price=Decimal(100))
    middle = published(price=Decimal(500))
    dear = published(price=Decimal(800))

    assert listed(sort=Sort.PRICE_LOW) == [cheap_on_sale, middle, dear]
    assert listed(sort=Sort.PRICE_HIGH) == [dear, middle, cheap_on_sale]


def test_list_loads_cards_in_a_fixed_number_of_queries() -> None:
    for _ in range(3):
        product = published()
        VariantFactory(product=product)
        ProductImageFactory(product=product, color=ColorFactory())

    with CaptureQueriesContext(connection) as queries:
        for product in listed():
            product.cover.alt  # noqa: B018
            product.color_options()
            product.is_sold_out  # noqa: B018

    assert len(queries) == 3  # products, images, variants


def test_facets_offer_options_of_the_whole_set_and_count_the_narrowed_one() -> None:
    navy, rose = ColorFactory(), ColorFactory()
    medium = SizeFactory()
    one = SizeFactory(group=Size.Group.ONE)
    hijabs = CategoryFactory()
    first, second = published(category=hijabs), published(category=hijabs)
    VariantFactory(product=first, color=navy, size=medium)
    VariantFactory(product=second, color=rose, size=one)
    VariantFactory(product=published(), color=ColorFactory())  # other category

    facets = selectors.product_facets(
        ProductFilters(category=hijabs.slug, colors=(navy.pk,))
    )

    assert facets.count == 1
    assert set(facets.colors) == {navy, rose}
    assert facets.sizes == [medium]  # "one size" is nothing to choose


def test_product_detail_is_published_only() -> None:
    shown = published()

    assert selectors.product_detail(shown.slug) == shown
    with pytest.raises(Http404):
        selectors.product_detail(ProductFactory().slug)


def test_specs_group_values_by_attribute_in_order() -> None:
    material = AttributeFactory(name_ar="الخامة", position=1)
    season = AttributeFactory(name_ar="الموسم", position=2)
    product = published()
    product.attribute_values.add(
        AttributeValueFactory(attribute=season, value_ar="صيفي"),
        AttributeValueFactory(attribute=material, value_ar="فيسكوز", position=2),
        AttributeValueFactory(attribute=material, value_ar="كتان", position=1),
    )

    specs = selectors.product_specs(selectors.product_detail(product.slug))

    assert [(a.name, [v.value for v in values]) for a, values in specs] == [
        ("الخامة", ["كتان", "فيسكوز"]),
        ("الموسم", ["صيفي"]),
    ]


def test_related_same_section_first_then_new_elsewhere() -> None:
    abayas = CategoryFactory()
    product = published(category=CategoryFactory(parent=abayas))
    sibling = published(category=abayas)
    new_elsewhere = published()
    make_old(old_elsewhere := published())

    related = selectors.related_products(product.slug)

    assert related == [sibling, new_elsewhere]
    assert old_elsewhere not in related


def test_related_stops_at_the_limit() -> None:
    hijabs = CategoryFactory()
    product = published(category=hijabs)
    for _ in range(5):
        published(category=hijabs)

    assert len(selectors.related_products(product.slug)) == 4


def test_bag_variants_skip_unpublished_products() -> None:
    shown = VariantFactory(product=published())
    hidden = VariantFactory()  # draft product

    assert selectors.bag_variants([shown.pk, hidden.pk]) == [shown]


def test_photo_for_prefers_the_colour() -> None:
    navy, rose = ColorFactory(), ColorFactory()
    product = ProductFactory()
    assert selectors.photo_for(product, navy.pk) is None

    cover = ProductImageFactory(product=product, color=navy, position=0)
    rose_photo = ProductImageFactory(product=product, color=rose, position=1)

    assert selectors.photo_for(product, rose.pk) == rose_photo
    assert selectors.photo_for(product, ColorFactory().pk) == cover
