// node --test tests/regresiones.cjs
const { test } = require("node:test");
const assert = require("node:assert/strict");
const zlib = require("node:zlib");
const L = require("../js/lectura.js"), A = require("../js/analisis.js");
const CAB = "Muestra\tSiO2\tTiO2\tAl2O3\tFe2O3T\tMnO\tMgO\tCaO\tNa2O\tK2O\tP2O5\n";
const leer = (t) => L.muestrasDeTabla(L.tablaDeTexto(t));

test("Una celda que no es número se avisa con su óxido y su muestra", () => {
  const r = leer(CAB + "A\t55*\t0.8\t17\t8\t0.1\t4\t7\t3.5\t1.5\t0.2");
  assert.equal(r.muestras[0].valores.SiO2, undefined);
  assert.match(r.avisos.join(" "), /SiO2 «55\*» en A/);
});
test("Una concentración negativa no se usa y se dice qué hacer", () => {
  const r = leer(CAB + "A\t55\t0.8\t17\t8\t0.1\t4\t7\t3.5\t-0.01\t0.2");
  assert.equal(r.muestras[0].valores.K2O, undefined);
  assert.match(r.avisos.join(" "), /K2O -0\.01 en A.*<0\.01/);
});
test("La pérdida por ignición sí puede ser negativa", () => {
  const r = leer("Muestra\tSiO2\tMgO\tLOI\nA\t50\t8\t-0.3");
  assert.equal(r.muestras[0].valores.LOI, -0.3);
  assert.deepEqual(r.avisos, []);
});
test("Un espacio solo vale entre millares", () => {
  assert.equal(L.numero("1 234").v, 1234);
  assert.equal(L.numero("1\u202f234,5").v, 1234.5);
  for (const x of ["1 2", "0x10", "12 34", "Infinity"]) assert.ok(L.numero(x).texto, x);
});
test("Dos columnas del mismo óxido con datos se avisan; una vacía no", () => {
  assert.match(leer("Muestra\tSiO2\tSiO2\tMgO\nA\t55\t65\t4").avisos.join(" "), /más de una columna con datos de SiO2/);
  assert.deepEqual(leer("Muestra\tSiO2\tMgO\tSiO2\nA\t55\t4\t").avisos, []);
});
test("Las filas de texto al pie no llenan de avisos", () => {
  assert.deepEqual(leer(CAB + "A\t55\t0.8\t17\t8\t0.1\t4\t7\t3.5\t1.5\t0.2\nNota: XRF").avisos, []);
});
test("LOI ya incluye el agua y el CO2: no se suman dos veces", () => {
  const suma = (extra) => A.procesar({ nombre: "A", valores: Object.assign({ SiO2: 50, TiO2: 1, Al2O3: 16, Fe2O3T: 10, MnO: 0.2, MgO: 7, CaO: 10, Na2O: 2.5, K2O: 0.6, P2O5: 0.2 }, extra) }).sumaAnalitica;
  assert.ok(Math.abs(suma({ LOI: 2.5, CO2: 1, "H2O+": 1.5 }) - 100) < 1e-9);
  assert.ok(Math.abs(suma({ CO2: 1, "H2O+": 1.5 }) - 100) < 1e-9);
  assert.ok(Math.abs(suma({ H2O: 1.5, "H2O+": 1.2, "H2O-": 0.3 }) - 99) < 1e-9);
});
// Un .xlsx mínimo: dos hojas en el libro en un orden distinto al de sus archivos, la primera oculta.
function xlsx(archivos) {
  const partes = [], indice = []; let pos = 0;
  for (const [n, t] of Object.entries(archivos)) {
    const nom = Buffer.from(n), d = Buffer.from(t), c = zlib.deflateRawSync(d), l = Buffer.alloc(30), k = Buffer.alloc(46);
    l.writeUInt32LE(0x04034b50, 0); l.writeUInt16LE(8, 8); l.writeUInt32LE(c.length, 18); l.writeUInt32LE(d.length, 22); l.writeUInt16LE(nom.length, 26);
    k.writeUInt32LE(0x02014b50, 0); k.writeUInt16LE(8, 10); k.writeUInt32LE(c.length, 20); k.writeUInt32LE(d.length, 24); k.writeUInt16LE(nom.length, 28); k.writeUInt32LE(pos, 42);
    partes.push(l, nom, c); indice.push(k, nom); pos += 30 + nom.length + c.length;
  }
  const ind = Buffer.concat(indice), f = Buffer.alloc(22); f.writeUInt32LE(0x06054b50, 0); f.writeUInt16LE(Object.keys(archivos).length, 10); f.writeUInt32LE(ind.length, 12); f.writeUInt32LE(pos, 16);
  const b = Buffer.concat([...partes, ind, f]); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
}
const hoja = (t) => `<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>1</v></c><c r="B1" t="inlineStr"><is><t>${t}</t></is></c></row></sheetData></worksheet>`;
test("El Excel se lee por la primera hoja visible del libro", async () => {
  const t = await L.tablaDeXlsx(xlsx({
    "xl/workbook.xml": '<workbook><sheets><sheet name="Notas" sheetId="3" state="hidden" r:id="rId3"/><sheet name="Datos" sheetId="2" r:id="rId2"/><sheet name="Vieja" sheetId="1" r:id="rId1"/></sheets></workbook>',
    "xl/_rels/workbook.xml.rels": '<Relationships><Relationship Id="rId1" Type="x" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="x" Target="/xl/worksheets/sheet2.xml"/><Relationship Id="rId3" Type="x" Target="worksheets/sheet3.xml"/></Relationships>',
    "xl/sharedStrings.xml": "<sst><si/><si><t>Muestra</t></si></sst>",
    "xl/worksheets/sheet1.xml": hoja("vieja"), "xl/worksheets/sheet2.xml": hoja("datos"), "xl/worksheets/sheet3.xml": hoja("oculta")
  }));
  assert.deepEqual(t, [["Muestra", "datos"]]);
});
