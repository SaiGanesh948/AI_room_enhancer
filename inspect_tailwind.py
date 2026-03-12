import pkgutil
import django_tailwind
print('django_tailwind', django_tailwind.__file__)
print('submodules:')
for finder, name, ispkg in pkgutil.iter_modules(django_tailwind.__path__):
    print(' -', name, 'pkg' if ispkg else '')
