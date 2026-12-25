PYTHON ?= $(if $(wildcard .venv/bin/python),.venv/bin/python,python3)
.PHONY: check build test browser package serve
check:
	$(PYTHON) tools/artifacts.py
	python3 tests/mail_test.py
	node tests/review_test.mjs
	node tests/security_test.mjs
	node tests/speed_test.mjs

build:
	$(PYTHON) tools/build.py

package:
	$(PYTHON) tools/artifacts.py --package

browser:
	node tests/resumes_test.mjs
	node tests/copies_test.mjs
	node tests/settings_test.mjs
	node tests/cc_test.mjs
	node tests/accounts_test.mjs
	node tests/accounts_test.mjs nofiles
	node tests/storage_test.mjs
	node tests/pages_test.mjs
	node tests/update_test.mjs
	node tests/lock_test.mjs
	node tests/extension_test.mjs

test: check browser

serve:
	python3 -m http.server 8000 --bind 127.0.0.1
