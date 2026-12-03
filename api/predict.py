import json
import os
from http.server import BaseHTTPRequestHandler

import joblib
import pandas as pd

MODELO = joblib.load(os.path.join(os.path.dirname(__file__), "modelo.joblib"))
# columna: (minimo, maximo)
NUMERICAS = {"age": (15, 22), "G1": (0, 20), "G2": (0, 20), "absences": (0, 93), "studytime": (1, 4), "failures": (0, 3)}
SI_NO = ["schoolsup", "paid", "activities", "higher", "internet"]


def predecir(filas):
    if not isinstance(filas, list) or not 1 <= len(filas) <= 1000:
        raise ValueError("Envía entre 1 y 1000 registros.")
    limpias = []
    for n, f in enumerate(filas, 1):
        try:
            fila = {}
            for col, (a, b) in NUMERICAS.items():
                v = float(f[col])
                if not a <= v <= b:
                    raise ValueError
                fila[col] = v
            for col in SI_NO:
                if f[col] not in ("yes", "no"):
                    raise ValueError
                fila[col] = f[col]
            if f["curso"] not in ("Matemática", "Lengua"):
                raise ValueError
            fila["curso"] = f["curso"]
        except (KeyError, TypeError, ValueError):
            raise ValueError(f"El registro {n} tiene un dato que falta o está fuera de rango.")
        limpias.append(fila)
    X = pd.DataFrame(limpias)
    niveles = MODELO.predict(X)
    probs = MODELO.predict_proba(X)
    return [{"nivel": str(nivel), "prob": {str(c): round(float(p), 4) for c, p in zip(MODELO.classes_, ps)}}
            for nivel, ps in zip(niveles, probs)]


class handler(BaseHTTPRequestHandler):
    def responder(self, codigo, datos):
        cuerpo = json.dumps(datos, ensure_ascii=False).encode()
        self.send_response(codigo)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(cuerpo)))
        self.end_headers()
        self.wfile.write(cuerpo)

    def do_POST(self):
        try:
            largo = int(self.headers.get("Content-Length", 0))
            if largo > 500_000:
                raise ValueError("El archivo es demasiado grande.")
            datos = json.loads(self.rfile.read(largo))
            if not isinstance(datos, dict):
                raise ValueError("Formato no válido.")
            self.responder(200, {"resultados": predecir(datos.get("filas"))})
        except ValueError as e:
            self.responder(400, {"error": str(e)})
