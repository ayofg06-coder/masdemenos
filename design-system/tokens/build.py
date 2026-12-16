"""tokens.json -> tokens.css (custom properties). Run: python3 design-system/tokens/build.py"""
import json, pathlib

here = pathlib.Path(__file__).parent
tokens = json.loads((here / 'tokens.json').read_text())


def css_name(path):
    return '--' + '-'.join(path).replace('.', '-')


def ref(v):
    # "{color.black.100}" -> var(--color-black-100)
    return f"var({css_name(v[1:-1].split('.'))})" if isinstance(v, str) and v.startswith('{') else v


def walk(node, path, out):
    if '$value' in node:
        v = node['$value']
        if isinstance(v, list):  # font stack
            out.append(f"  {css_name(path)}: {', '.join(repr(x) if ' ' in x else x for x in v)};")
        elif isinstance(v, dict):  # typography composite
            for k, sub in v.items():
                out.append(f"  {css_name(path + [k])}: {ref(sub)};")
        else:
            out.append(f"  {css_name(path)}: {ref(v)};")
        return
    for k, child in node.items():
        if not k.startswith('$'):
            walk(child, path + [k], out)


lines = []
walk(tokens, [], lines)
css = '/* Generado desde tokens.json con build.py: no editar a mano */\n:root {\n' + '\n'.join(lines) + '\n}\n'
(here / 'tokens.css').write_text(css)
assert '--color-red-100: #EA002A;' in css and '--surface-azul-bg: var(--color-blue-100);' in css
print(f'{len(lines)} variables -> tokens.css')
