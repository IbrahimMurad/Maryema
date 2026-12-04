from decimal import Decimal

import factory

from maryema.catalog import models


class CategoryFactory(factory.django.DjangoModelFactory):
    name_ar = factory.Sequence(lambda n: f"قسم {n}")
    name_en = factory.Sequence(lambda n: f"Section {n}")

    class Meta:
        model = models.Category


class ColorFactory(factory.django.DjangoModelFactory):
    name_ar = factory.Sequence(lambda n: f"لون {n}")
    name_en = factory.Sequence(lambda n: f"Color {n}")
    hex = "#C77D8A"

    class Meta:
        model = models.Color


class SizeFactory(factory.django.DjangoModelFactory):
    name_ar = factory.Sequence(lambda n: f"مقاس {n}")
    position = factory.Sequence(int)

    class Meta:
        model = models.Size


class AttributeFactory(factory.django.DjangoModelFactory):
    name_ar = factory.Sequence(lambda n: f"خاصية {n}")

    class Meta:
        model = models.Attribute


class AttributeValueFactory(factory.django.DjangoModelFactory):
    attribute = factory.SubFactory(AttributeFactory)
    value_ar = factory.Sequence(lambda n: f"قيمة {n}")

    class Meta:
        model = models.AttributeValue


class ProductFactory(factory.django.DjangoModelFactory):
    category = factory.SubFactory(CategoryFactory)
    name_ar = factory.Sequence(lambda n: f"فستان {n}")
    price = Decimal("450.00")

    class Meta:
        model = models.Product


class VariantFactory(factory.django.DjangoModelFactory):
    product = factory.SubFactory(ProductFactory)
    color = factory.SubFactory(ColorFactory)
    size = factory.SubFactory(SizeFactory)
    stock = 3

    class Meta:
        model = models.Variant


class ProductImageFactory(factory.django.DjangoModelFactory):
    product = factory.SubFactory(ProductFactory)
    image = factory.django.ImageField(filename="Photo.JPG")

    class Meta:
        model = models.ProductImage
