#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
generar_qr.py -- Genera el codigo QR que lleva al applet publicado.

Uso:
    pip install segno
    python3 generar_qr.py                 (usa la URL publicada del applet)
    python3 generar_qr.py https://TU-USUARIO.github.io/tfc-uis/

Produce dos archivos en la misma carpeta:
    qr-applet.png   (para el PDF del taller y para proyectar en clase)
    qr-applet.svg   (vectorial, para impresion en cualquier tamano)

Recomendacion: imprimir el QR con al menos 3 cm de lado y dejar un margen
blanco alrededor; de lo contrario muchos telefonos no lo leen.
"""
import sys
import os

try:
    import segno
except ImportError:
    sys.exit("Falta la libreria segno.  Instalala con:  pip install segno")

URL_POR_DEFECTO = "https://egrojr.github.io/tfc-uis/"


def main():
    url = sys.argv[1] if len(sys.argv) > 1 else URL_POR_DEFECTO
    aqui = os.path.dirname(os.path.abspath(__file__))
    # error='h' -> 30 % de correccion de errores: el QR sigue leyendose aunque
    # la hoja impresa se ensucie o se doble.
    qr = segno.make(url, error="h")
    png = os.path.join(aqui, "qr-applet.png")
    svg = os.path.join(aqui, "qr-applet.svg")
    qr.save(png, scale=12, border=4, dark="#004632", light="#ffffff")
    qr.save(svg, scale=12, border=4, dark="#004632", light="#ffffff")
    print("URL codificada :", url)
    print("Version del QR :", qr.designator)
    print("Escrito        :", png)
    print("Escrito        :", svg)


if __name__ == "__main__":
    main()
