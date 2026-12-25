"""Checks the Gmail side without signing in: python3 tests/mail_test.py

Emails must be read the same way as always (the answers are in mails.json); the replies the app builds are opened with Python's own
email reader; and a pretend Gmail answers with errors to check nothing is sent twice. Also looks inside the Excel download."""

import base64
import email
import email.policy
import json
import re
import subprocess
import tempfile
import zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
mails = json.loads((HERE / "mails.json").read_text())
with tempfile.TemporaryDirectory() as d:
    (Path(d) / "in.json").write_text(json.dumps([m["message"] for m in mails]))
    subprocess.run(["node", str(HERE / "mail_test.mjs"), d], check=True)
    got = json.loads((Path(d) / "out.json").read_text())
    assert len(got["emails"]) == len(mails)
    for m, g in zip(mails, got["emails"]):
        for k, want in m["want"].items():
            assert want == g[k], (k, want, g[k])
    raw = base64.urlsafe_b64decode(got["mime"] + "==")
    assert max(map(len, raw.split(b"\r\n"))) <= 998 and b"\n" not in raw.replace(b"\r\n", b"")
    r = email.message_from_bytes(raw, policy=email.policy.default)
    assert r.get_all("Cc") == ["copy@example.com"]
    assert r["Bcc"] is None and r["Subject"] == "Re: Java Developer – Dallas 日本語 and a subject long enough to need more than one line ✓"
    assert r["In-Reply-To"] == "<a1@vendor.com>" and str(r["References"]).split() == ["<r1@x>", "<r2@x>", "<a1@vendor.com>"]
    assert r.get_body().get_content().replace("\r\n", "\n") == "Hi Priya,\n\nThanks – Sam ✓\n"
    a = list(r.iter_attachments())
    assert len(a) == 1 and a[0].get_filename() == "Sam Résumé.docx" and a[0].get_payload(decode=True) == bytes(range(256)) * 40
    with zipfile.ZipFile(Path(d) / "out.xlsx") as z:
        assert z.testzip() is None and "One &amp; two" in z.read("xl/workbook.xml").decode()
        sheet = z.read("xl/worksheets/sheet1.xml").decode()
        assert "=1+1 &lt;x&gt;" in sheet and not re.search(r"<f[ >]", sheet), "text is never a formula"
print("Emails read the same, replies are valid, errors are handled, Excel is sound.")
