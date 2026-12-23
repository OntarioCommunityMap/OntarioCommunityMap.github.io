"""Read the official XLSX as XML; retain location fields only, never edit the workbook."""
import json
import sys
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

root = Path(__file__).resolve().parent.parent
year = sys.argv[1] if len(sys.argv) > 1 else '2025'
if year not in ('2024', '2025'):
    raise ValueError('Supported report years: 2024, 2025')
ns = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
with zipfile.ZipFile(root / f'data/ontario-bps-{year}-source.xlsx') as archive:
    strings = [''.join(s.itertext()) for s in ET.fromstring(archive.read('xl/sharedStrings.xml')).findall('m:si', ns)]
    sheets = [name for name in archive.namelist() if name.startswith('xl/worksheets/sheet') and name.endswith('.xml')]
    if len(sheets) != 1:
        raise ValueError('Review changed BPS workbook layout before extracting')
    for name in sheets:
        rows = []
        for row in ET.fromstring(archive.read(name)).findall('m:sheetData/m:row', ns):
            values = {}
            for cell in row.findall('m:c', ns):
                value = cell.find('m:v', ns)
                text = value.text if value is not None else ''
                if cell.get('t') == 's' and text:
                    text = strings[int(text)]
                elif cell.get('t') == 'inlineStr':
                    text = ''.join(cell.find('m:is', ns).itertext())
                values[cell.get('r')] = text
            rows.append((int(row.get('r')), values))
        headers = rows[0][1]
        expected_headers = {
            'A1': 'Year', 'B1': 'Sector', 'D1': 'Organization', 'E1': 'Property Name',
            'F1': 'Primary Property Type - Self Selected', 'G1': 'Portfolio Manager Property ID',
            'K1': 'Address', 'L1': 'City', 'M1': 'Postal Code',
        }
        if any(headers.get(cell) != label for cell, label in expected_headers.items()):
            raise ValueError('Review changed BPS column layout before extracting')
        records = []
        for row_number, cells in rows[1:]:
            values = {''.join(c for c in key if c.isalpha()): value for key, value in cells.items()}
            if values.get('B') != 'Municipal' or values.get('F') != 'Fire Station':
                continue
            if values.get('A') != year:
                raise ValueError(f'Unexpected reporting year at row {row_number}')
            records.append({
                'sourceRow': row_number, 'reportYear': values['A'],
                'organization': values['D'], 'name': values['E'],
                'propertyType': values['F'], 'propertyId': values['G'],
                'address': values['K'], 'locality': values['L'],
                'postalCode': values['M'], 'worksheet': name,
            })
        target = root / f'data/ontario-bps-{year}-fire-station-candidates.json'
        target.write_text(json.dumps(records, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        print(json.dumps({'sheetRows': len(rows), 'fireStationRecords': len(records), 'organizations': len(set(x['organization'] for x in records))}))
