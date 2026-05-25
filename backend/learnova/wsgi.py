"""
WSGI config for learnova project.
"""

import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'learnova.settings')

application = get_wsgi_application()
