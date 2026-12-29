// Pegar en la hoja de Google: Extensiones > Apps Script
// Publica solo código, nombre, precio y disponibilidad (no las ventas ni las cantidades)
function doGet() {
  const filas = SpreadsheetApp.getActiveSpreadsheet()
    .getSheetByName("Productos").getDataRange().getValues().slice(1);
  const datos = filas.filter(f => f[0]).map(f => ({
    codigo: f[0], nombre: f[1], precio: Number(f[3]),
    disponible: f[8] === "Sin registrar" ? null : f[8] === "Disponible"
  }));
  return ContentService.createTextOutput(JSON.stringify(datos))
    .setMimeType(ContentService.MimeType.JSON);
}
