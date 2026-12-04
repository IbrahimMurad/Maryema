import factory

from maryema.users.models import User


class UserFactory(factory.django.DjangoModelFactory):
    email = factory.Sequence(lambda n: f"staff{n}@example.com")
    first_name = "Mariam"
    password = factory.django.Password("password")

    class Meta:
        model = User
