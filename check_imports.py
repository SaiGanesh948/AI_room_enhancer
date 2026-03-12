import importlib
for name in ['django_tailwind','tailwind','django-tailwind','django_tailwind.apps','tailwindcss']:
    try:
        m=importlib.import_module(name)
        print(name,'->',m)
    except Exception as e:
        print(name,'failed',e)
