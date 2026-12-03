"""Servidor local de la API: python dev_api.py"""
from http.server import HTTPServer
from api.predict import handler

print("API en http://localhost:8000")
HTTPServer(("127.0.0.1", 8000), handler).serve_forever()
