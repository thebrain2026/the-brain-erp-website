# The Brain ERP Website

Local company site for The Brain industry software.

Home is `index.html`. Public hotel name is **Hotel PMS**.

Serve locally:

```
python3 -m http.server 4780 --bind 127.0.0.1
```

Then open `http://127.0.0.1:4780/`.

Do not deploy live www until Samrat says so.

## Maize Warehouse

The sellable maize godown product lives in `maize-warehouse/`. It is a separate Next.js app with PostgreSQL. See `maize-warehouse/README.md` to run it.
