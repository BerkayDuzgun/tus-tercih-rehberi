import os
import site
import sys

# pdfplumber kullanıcı dizinine kuruludur (py -3 -m pip install --user pdfplumber); -I bu dizini görmez.
sys.path.insert(0, site.getusersitepackages())
import pdfplumber  # noqa: E402,F401

RAW = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "raw")
