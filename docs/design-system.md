# Design System: Nexus Academic LMS

Este documento define el sistema de diseño interno de Nexus Academic LMS, garantizando coherencia visual, densidad de información y excelencia estética en toda la plataforma.

---

## 1. Principios Visuales
1. **Densidad Académica**: Prioriza eficiencia, legibilidad y escaneabilidad de información (calificaciones, fechas límite, tareas).
2. **Jerarquía Tipográfica Estricta**: Uso combinado de **Plus Jakarta Sans** para encabezados y **Inter** para la interfaz de datos.
3. **Sin Clichés de IA**: Evita gradientes violetas/azules genéricos y tarjetas masivas con sombras exageradas. Se utiliza un esquema de superficie sobrio y profesional.
4. **Modo Claro & Oscuro**: Diseñado con paletas nativas adaptadas a entornos de estudio diurnos y nocturnos.

---

## 2. Paleta de Colores

### Principales (Brand & Base)
| Token | Hex / HSL | Uso |
|---|---|---|
| `navy-950` | `#0f172a` | Headers principales, barras laterales oscuras |
| `indigo-600` | `#4f46e5` | Botones primarios, enlaces activos, selecciones |
| `slate-50` | `#f8fafc` | Fondo general en modo claro |
| `slate-900` | `#0b0f17` | Fondo general en modo oscuro |

### Estados y Calificaciones
| Estado | Color | Hex | Uso |
|---|---|---|---|
| **Excelente / Entregado** | Emerald | `#059669` | Notas >= 90%, tarea entregada a tiempo |
| **Pendiente / Próximo** | Amber | `#d97706` | Entrega en < 48h, estado pendiente |
| **Vencido / Faltante** | Rose | `#e11d48` | Entrega fuera de fecha, nota repruebe |
| **Informativo** | Sky / Blue | `#0284c7` | Anuncios, mensajes no leídos |

---

## 3. Escala Tipográfica (Tailwind Tokens)
- `text-xs`: Labels de estado, tags de asignaciones, fechas secundarias.
- `text-sm`: Tablas de datos, descripciones de módulos, inputs.
- `text-base`: Cuerpo de publicaciones en foros, contenido de entregas.
- `text-lg font-semibold`: Subtítulos de módulos, títulos de tarjetas.
- `text-xl / text-2xl font-bold`: Encabezados de curso, nombres de vista principales.

---

## 4. Componentes Base UI
Todos los componentes residen en `frontend/src/components/ui/`:
- `<Button variant="primary | secondary | outline | danger | ghost" size="sm | md | lg">`
- `<Card variant="flat | bordered | elevated">`
- `<Badge variant="success | warning | danger | info | neutral">`
- `<DataTable columns={...} data={...} />`
- `<Skeleton variant="card | row | text" />`
- `<EmptyState icon={...} title="..." description="..." action={...} />`
