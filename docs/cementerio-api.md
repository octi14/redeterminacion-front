# Contrato API: declaraciones juradas de cementerio

## Reglas de dominio

- Una funeraria puede tener varios usuarios con rol `cementerio`.
- Cada usuario `cementerio` sólo opera sobre la funeraria asociada.
- `master` debe enviar `funerariaId` cuando crea información en representación de una funeraria.
- Cada funeraria tiene un período abierto por mes calendario.
- Al finalizar el mes, el período pasa de `ABIERTO` a `PENDIENTE_CONFIRMACION` y se crea el período siguiente.
- Los importes aplicados se guardan en cada fallecido para preservar valores históricos.
- Un período sólo puede aprobarse si todos sus comprobantes individuales y el comprobante mensual están aprobados.

## Entidades mínimas

### Funeraria

```json
{
  "id": "funeraria-id",
  "nombre": "Casa funeraria",
  "cuit": "CUIT",
  "responsable": "Nombre del responsable de la funeraria",
  "telefono": "2255000000",
  "mail": "contacto@funeraria.com",
  "usuarios": ["usuario-id"],
  "responsableCierreUsuarioId": null,
  "activa": true
}
```

`nombre`, `cuit`, `responsable`, `telefono` y `mail` deben estar completos **antes de cargar fallecidos**: si falta alguno,
`POST /cementerio/certificadosDefuncion` responde `409` con `code: "FUNERARIA_DATOS_INCOMPLETOS"` y la lista `faltantes`.
El nombre y el CUIT los define el municipio; la funeraria completa el resto desde `PUT /cementerio/funerarias/mia`.
Cada período expone estos datos en `funeraria` para que Recaudaciones los vea junto con los del responsable de cada óbito.

### Fallecido

```json
{
  "funerariaId": "funeraria-id",
  "periodoId": "periodo-id",
  "obito": {},
  "responsableObito": {
    "tipoDocumento": "DNI",
    "numeroDocumento": "30123456",
    "nombre": "Nombre y apellido",
    "telefono": "2255000000",
    "mail": "responsable@mail.com",
    "pais": "AR",
    "provincia": "Buenos Aires",
    "ciudad": "Villa Gesell",
    "codigoPostal": "7165",
    "direccion": "Avenida 3 N° 820"
  },
  "tipoSepultura": "urna",
  "precioAplicado": 3000,
  "condicionPago": "PAGO",
  "estadoRevisionPago": "PENDIENTE",
  "documentos": {}
}
```

`responsableObito` son los datos de la persona responsable del óbito (no de la funeraria). Antes se guardaban en `funeraria`
(y con `cuit` en lugar de tipo/nro de documento); `scripts/migrateResponsableObito.js` mueve y convierte los certificados existentes.
Todos los campos son obligatorios en el alta y al editar el responsable:

- `tipoDocumento`: `DNI` (7-8 dígitos), `CUIT/CUIL` (11 dígitos) o `Pasaporte` (6-15 letras/números). `numeroDocumento` se valida según el tipo.
- `pais`: código ISO 3166-1 alpha-2 (`AR`, `UY`, `ES`…); la lista está en `Redeterminacion/config/cementerioResponsable.js` y en `config/cementerio.js` del front.
- `provincia`: solo para `pais: "AR"` (obligatoria, una de las 24 jurisdicciones); para cualquier otro país no se informa y el servidor la rechaza.
- `codigoPostal`: para Argentina 4 a 8 letras o números; para el resto, 2 a 12 letras, números, espacios o guiones.

Los certificados anteriores al domicilio no tienen `provincia`/`ciudad`/`codigoPostal`/`direccion`: se completan al editarlos.

`condicionPago` admite `PAGO` y `EXENTO`. Ambos requieren comprobante. Los exentos no suman al total mensual.

### Período

```json
{
  "id": "periodo-id",
  "funeraria": {},
  "fechaInicio": "2026-06-01",
  "fechaFin": "2026-06-30",
  "anio": 2026,
  "mes": 6,
  "estado": "ABIERTO",
  "fallecidos": [],
  "total": 0,
  "comprobantePagoMensual": null,
  "estadoRevisionPagoMensual": "PENDIENTE"
}
```

Estados de período: `ABIERTO`, `PENDIENTE_CONFIRMACION`, `EN_PROCESO`, `APROBADO`, `RECHAZADO`.

## Endpoints requeridos

```text
GET  /cementerio/funerarias
GET  /cementerio/funerarias/mia
PUT  /cementerio/funerarias/mia
POST /cementerio/funerarias
PUT  /cementerio/funerarias/:id
PUT  /cementerio/funerarias/:id/usuarios/:userId
GET  /cementerio/periodos
GET  /cementerio/periodos/mis-periodos
GET  /cementerio/periodos/:id
POST /cementerio/periodos/:id/confirmar
PUT  /cementerio/periodos/:periodoId/fallecidos/:fallecidoId/revision
PUT  /cementerio/periodos/:periodoId/revision-pago-mensual
PUT  /cementerio/periodos/:id/resolver
```

Los endpoints existentes de certificados de defunción continúan utilizándose para crear y editar fallecidos.
Todas las rutas internas requieren JWT. Los permisos y la pertenencia a una funeraria se validan nuevamente en backend.

## Configuración inicial

La configuración temporal del frontend se encuentra en `config/cementerio.js`:

- Día de cierre: `DIA_CIERRE_PERIODO`.
- Tipos y precios de sepultura: `TIPOS_SEPULTURA`.

El cierre automático y la validación de permisos deben implementarse obligatoriamente en backend.
