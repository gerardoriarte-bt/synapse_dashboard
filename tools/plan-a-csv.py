#!/usr/bin/env python3
"""plan-de-trabajo.md → plan-tareas.csv

El `.md` es la FUENTE. El CSV se genera desde él y se pisa entero en cada
corrida: editarlo a mano es trabajo que se pierde en la próxima generación.

Qué NO viaja al CSV, porque no son tareas y no tienen fila: las seis decisiones,
la convención de identificadores, la tabla de estados, el camino crítico, las
nueve transversales y las notas de estimación. Eso vive solo en el `.md`.

    python3 tools/plan-a-csv.py     ·     npm run plan
"""
import csv, json, pathlib, re, sys
import plan_fuente  # el plan son dos archivos desde el 2026-11-03

RAIZ = pathlib.Path(__file__).resolve().parent.parent
FUENTE = RAIZ / 'plan-de-trabajo.md'
DESTINO = RAIZ / 'plan-tareas.csv'

ESTADOS = {'✅': 'hecho', '⚠️': 'parcial', '⬜': 'pendiente', '🕓': 'diferida'}

FASES = {
    'back': {0: 'Fundamentos e infraestructura', 1: 'API de consola',
             2: 'Materialización y cache', 3: 'Chat contextual',
             4: 'Admin y Builder', 5: 'Multi-dashboard y pulido',
             6: 'Métricas por cliente y reporte programado',
             7: 'Brand en UA MX'},
    'front': {0: 'Fundamentos', 1: 'Consola y el traslado de render/',
              2: 'Estados de materialización', 3: 'Chat contextual',
              4: 'Admin y Builder', 5: 'Multi-dashboard, pruebas y pulido',
              6: 'Métricas por cliente y reporte programado',
              7: 'Brand en UA MX'},
}

# Un encabezado de tarea: `### ➕ F1.13a ⬜ Título · 🔒 depende de X`
ENCABEZADO = re.compile(r'^#{3,4} (➕ )?([BF]\d+\.\d+[a-j]?) (✅|⚠️|⬜|🕓) (.+)$')
# Líneas de METADATO, no de prosa. Las dos cuelgan del encabezado y ninguna es
# criterio de aceptación: `Espera del backend` es una dependencia y `Verificado`
# es la evidencia que exige la regla de las tareas `B*`. Contarlas como prosa
# rompería el AGRUPADO —varias tareas comparten un bloque de descripción— y
# cerraría el grupo en la primera que las lleve.
ESPERA = re.compile(r'^\*\*Espera del backend\.\*\*')
VERIFICADO = re.compile(r'^\*\*Verificado el \d{4}-\d{2}-\d{2}')


def parsear(texto: str) -> list[dict]:
    """Recorre el markdown acumulando encabezados hasta encontrar su prosa.

    Varias tareas pueden compartir un bloque de descripción y criterio —en el
    `.md` van agrupadas—. Acá se les reparte a todas, de modo que cada fila del
    CSV se lea sola: un ticket que remite a otro ticket no sirve.
    """
    tareas: list[dict] = []
    pendientes: list[dict] = []
    buffer: list[str] = []
    en_metadato = False

    def cerrar() -> None:
        nonlocal pendientes, buffer
        if not pendientes:
            buffer = []
            return
        bloque = '\n'.join(buffer)
        desc, criterios = '', []

        m = re.search(r'\*\*Descripci[oó]n[^*]*\*\*\s*(.*?)'
                      r'(?=\*\*Criterio|\*\*Descripci|\*\*Estado|\Z)', bloque, re.S)
        if m:
            desc = ' '.join(m.group(1).split())

        # La nota de «diferida» se pega a la descripción: en la plataforma de
        # seguimiento explica por qué el ticket existe pero no se estima.
        m = re.search(r'\*\*Estado: diferida\*\*[^\n]*(?:\n(?!\*\*|\n)[^\n]*)*', bloque)
        nota = ' '.join(m.group(0).split()) if m else ''

        m = re.search(r'\*\*Criterio de aceptaci[oó]n[^*]*\*\*\s*(.*)', bloque, re.S)
        if m:
            cuerpo = m.group(1)
            criterios = [' '.join(x.split())
                         for x in re.findall(r'^- (.+?)(?=\n- |\n\n|\Z)', cuerpo, re.S | re.M)]
            if not criterios:
                suelto = ' '.join(cuerpo.split())
                if suelto:
                    criterios = [suelto]

        for t in pendientes:
            t['desc'] = (desc + ' ' + nota).strip()
            t['criterios'] = criterios
            tareas.append(t)
        pendientes, buffer = [], []

    for linea in texto.split('\n'):
        m = ENCABEZADO.match(linea)
        if m:
            en_metadato = False
            if buffer and pendientes:
                cerrar()
            nueva, tid, estado, titulo = m.group(1) is not None, *m.group(2, 3, 4)
            equipo = 'back' if tid[0] == 'B' else 'front'
            fase = int(re.match(r'[BF](\d+)', tid).group(1))
            dep = re.search(r'🔒 depende de (.+?)$', titulo)
            pendientes.append({
                'id': tid, 'equipo': equipo, 'fase': fase,
                'faseNombre': FASES[equipo][fase],
                'epic': f'{"Backend" if equipo == "back" else "Front"} · '
                        f'Fase {fase} — {FASES[equipo][fase]}',
                'estado': ESTADOS[estado], 'nueva': nueva,
                'bloqueada': '🔒' in titulo,
                'titulo': re.sub(r'\s*·?\s*🔒.*$', '', titulo).strip(),
                'dep': dep.group(1).strip() if dep else '',
            })
            continue
        # `**Espera del backend.**` NO es prosa de la tarea: es una dependencia,
        # y su destino es `docs/PARA-BACKEND.md`, que se genera aparte. Si
        # contara como prosa rompería el AGRUPADO —varias tareas comparten un
        # bloque de descripción— y cerraría el grupo en la primera que lo lleve.
        # Lo que sí hace es marcar la tarea como bloqueada, que es lo que el
        # ticket necesita saber.
        # El metadato es un BLOQUE, no una línea: `Espera del backend` puede
        # explayarse en qué hay que hacer. Se saltea hasta que empieza la prosa
        # de la tarea, que es `**Descripción.**` o `**Criterio`.
        if ESPERA.match(linea):
            if pendientes:
                pendientes[-1]['bloqueada'] = True
            en_metadato = True
            continue
        if VERIFICADO.match(linea):
            en_metadato = True
            continue
        if en_metadato:
            if linea.startswith('**Descripci') or linea.startswith('**Criterio'):
                en_metadato = False
            else:
                continue
        # Cualquier otro encabezado cierra el grupo abierto.
        if re.match(r'^#{1,3} ', linea):
            cerrar()
            continue
        if pendientes:
            buffer.append(linea)
    cerrar()
    return tareas


def sin_marcas(s: str) -> str:
    """El markdown inline no sirve en una celda de Jira."""
    return re.sub(r'[`*]', '', s)


def escribir(tareas: list[dict]) -> None:
    with open(DESTINO, 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f)
        w.writerow(['ID', 'Epic', 'Equipo', 'Fase', 'FaseNombre', 'Titulo',
                    'Descripcion', 'CriterioDeAceptacion', 'Estado', 'EsNueva',
                    'BloqueadaPor', 'Etiquetas'])
        for t in tareas:
            w.writerow([
                t['id'], t['epic'],
                'Backend' if t['equipo'] == 'back' else 'Front',
                t['fase'], t['faseNombre'],
                sin_marcas(t['titulo']), sin_marcas(t['desc']),
                '\n'.join('• ' + sin_marcas(c) for c in t['criterios']),
                t['estado'], 'si' if t['nueva'] else 'no', t['dep'],
                ' '.join(filter(None, [
                    f'equipo:{"backend" if t["equipo"] == "back" else "front"}',
                    f'fase:{t["fase"]}', f'estado:{t["estado"]}',
                    'nueva' if t['nueva'] else '',
                    'bloqueada' if t['bloqueada'] else '']))])


def main() -> int:
    # ── `--check` · verifica y NO escribe · 2026-09-28 ────────────────────────
    #
    # **Existe porque `plan` no estaba en la puerta y esto costó caro.** El
    # 2026-09-28 un cierre de tarea empezó con prosa suelta donde el parser
    # espera un marcador, F4.6–F4.12 se quedaron sin su criterio compartido, y
    # `npm run plan` falló. `verify` salió VERDE igual, así que nadie se enteró
    # hasta que otra sesión quiso regenerar `PARA-BACKEND.md` y su pedido no
    # llegaba al documento que el backend lee.
    #
    # **No se agregó `npm run plan` a la puerta a secas**: regenera cuatro
    # archivos, y un chequeo que escribe deja el árbol sucio en cada corrida —
    # que es cómo un generado termina commiteado sin que nadie lo mire. Esto
    # parsea y valida; escribir sigue siendo un acto explícito.
    solo_verificar = '--check' in sys.argv

    tareas = parsear(plan_fuente.leer())

    # Una tarea sin criterio verificable no entra al plan: es la regla que el
    # propio documento declara, así que el generador la hace cumplir.
    sin_criterio = [t['id'] for t in tareas if not t['criterios']]
    if sin_criterio:
        print(f'✗ {len(sin_criterio)} tareas sin criterio de aceptación: '
              f'{", ".join(sin_criterio)}', file=sys.stderr)
        return 1

    if solo_verificar:
        print(f'plan ✓ {len(tareas)} tareas parsean · todas con criterio')
        return 0

    escribir(tareas)
    (RAIZ / 'tools' / 'plan-tareas.json').write_text(
        json.dumps(tareas, ensure_ascii=False, indent=2))

    back = sum(1 for t in tareas if t['equipo'] == 'back')
    por_estado: dict[str, int] = {}
    for t in tareas:
        por_estado[t['estado']] = por_estado.get(t['estado'], 0) + 1
    print(f'✓ {len(tareas)} tareas · {back} backend · {len(tareas) - back} front')
    print('  ' + ' · '.join(f'{k} {v}' for k, v in sorted(por_estado.items())))
    print(f'  → {DESTINO.relative_to(RAIZ)}')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
