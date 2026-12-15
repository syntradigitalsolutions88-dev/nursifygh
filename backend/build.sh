#!/usr/bin/env bash
set -o errexit

pip install -r requirements.txt
python manage.py collectstatic --no-input
python manage.py migrate
python manage.py seed_nmc_expansion
python manage.py seed_nmc_focus_bank --sync-choices
python manage.py import_allied_batches
