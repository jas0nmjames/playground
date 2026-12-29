"""A visit runs later in the day than it is planned, so it has to keep its own organization (a legal aid visit once ended up at a post office)."""
import ast
import os

import pytest

from conftest import SIM_DIR


@pytest.mark.parametrize("name", ["day_b", "day_c", "day_e"])
def test_planned_visits_hold_on_to_their_organization(name):
    with open(os.path.join(SIM_DIR, "medianville_sim", name + ".py"), encoding="utf-8") as f:
        tree = ast.parse(f.read())
    loose = []
    for fn in tree.body:
        if not isinstance(fn, ast.FunctionDef):
            continue
        closures = [n for n in ast.walk(fn) if n is not fn and isinstance(n, (ast.FunctionDef, ast.Lambda))]
        inside = {id(x) for c in closures for x in ast.walk(c)}
        own = [n.lineno for n in ast.walk(fn) if isinstance(n, ast.Name) and n.id == "org" and isinstance(n.ctx, ast.Store) and id(n) not in inside]
        for c in closures:
            bound = {a.arg for a in c.args.args + c.args.kwonlyargs}
            reads = any(isinstance(n, ast.Name) and n.id == "org" and isinstance(n.ctx, ast.Load) for n in ast.walk(c))
            nested = any(c is not d and any(x is c for x in ast.walk(d)) for d in closures)
            if reads and "org" not in bound and not nested and any(line > c.end_lineno for line in own):
                loose.append("%s:%d" % (name, c.lineno))
    assert not loose
