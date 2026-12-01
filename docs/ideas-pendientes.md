# Ideas pendientes (backlog)

Funcionalidades que queremos añadir **más adelante**. No son urgentes: primero se terminan las fases prioritarias (1 CRM, 3 Equipo, 4 Marketing).

Origen: revisión de la plataforma de un competidor (diciembre 2026). Se toman como **inspiración funcional**. El diseño, los nombres y los contenidos serán propios de BRAVA.

## Contexto importante: dos tipos de contenido

- **Contenido de BRAVA para sus clientes** (lo crea la fundadora o su equipo desde el panel de superadministración): formación propia, checklist de implementación, auditorías. Lo ven todas las empresas cliente, o las que se asignen.
- **Contenido de cada cliente para sus alumnos** (Fase 5 · Formaciones): cursos que cada empresa crea y vende a sus clientes finales.

Ambos pueden reutilizar los mismos componentes (módulos, lecciones, progreso), pero con permisos distintos.

## 1. Redes sociales por separado

- Una sección propia en el menú para cada red (YouTube, Instagram, LinkedIn, TikTok…), con submenús.
- En cada una: métricas, contenido publicado, calendario de publicaciones y estado de la conexión con la API oficial.
- Relacionado con la Fase 4B (Estudio de contenido IA y publicación en Meta).
- Submenú de cada red:
  - **Mi canal / mi perfil**
  - **Competidores**
  - **Guardados** (biblioteca de ideas)
  - **Agente IA**
  - **Ideas**

### 1.1 Espiar a la competencia por red social

Objetivo: ver qué contenido le funciona a la competencia y sacar ideas ganadoras para modelarlas a la marca del cliente.

- **Añadir competidores**: botón "Investigar canal" para seguir una cuenta.
- **Selector** para ver los canales seguidos, todos o uno a uno.
- **Cuadrícula de publicaciones** de los competidores: miniatura, título, duración, cuenta y antigüedad.
- **Métricas de cada publicación**:
  - visualizaciones
  - % de interacción
  - **multiplicador de rendimiento** (por ejemplo "23,5x"): cuánto ha rendido frente a la media de esa cuenta, para detectar los contenidos que se salen de lo normal
- **Ordenar por**: mejor rendimiento, más vistas, más recientes, más interacción, más comentarios.
- **Filtrar por periodo**: última semana, último mes, todo…
- **Guardar** una publicación en "Guardados" para usarla después.
- **Transcripción** del vídeo, para analizar el guion.
- **Conexión con el Estudio de contenido IA**: desde una publicación ganadora, pedir a Claude que analice por qué funciona y que la adapte a la voz de la marca. El patrón se modela; el contenido nunca se copia.
- **Fuentes de datos oficiales** (sin *scraping*):
  - **YouTube Data API**: estadísticas públicas de vídeos de cualquier canal.
  - **Instagram (Business Discovery)**: publicaciones de cuentas de empresa o creador, con me gusta y comentarios.
  - **Biblioteca de anuncios de Meta**: anuncios de la competencia.
  - **LinkedIn y TikTok**: sus APIs no permiten consultar a terceros de forma libre, así que habrá que estudiar alternativas, como guardar contenido manualmente.

## 2. Checklist de implementación

- Programa paso a paso que BRAVA define para sus clientes.
- **Progreso global**: tareas completadas sobre el total y porcentaje, fecha de inicio y previsión de fin ("en camino para…").
- **Hito actual** destacado, con acceso directo.
- Estructura **Mes → Semana → Tarea**, con un nombre de etapa por mes y un anillo de progreso en cada uno.
- Cada tarea lleva:
  - casilla de completada (tachada al terminar)
  - etiquetas de nivel o categoría
  - enlace a la lección de formación relacionada
- Meses desplegables.

## 3. Formación propia de BRAVA

- **Catálogo de módulos** en tarjetas: portada, nombre del nivel, título, número de lecciones y % de progreso. Con buscador y botón "Añadir módulo" (solo admin).
- **Página de lección**:
  - vídeo
  - recursos: subir archivo y añadir enlace
  - notas personales del alumno
  - transcripción
  - lista "Siguiente en el módulo"
  - "Marcar como completada"
  - "Editar lección" (solo admin)
  - "Volver al menú"
- Las tareas de la checklist enlazan con estas lecciones.

## 4. Auditorías de estrategia

- Auditorías que el equipo de BRAVA hace de la estrategia de cada cliente (por ejemplo, de su sistema de captación o de su uso del tiempo).
- Histórico por cliente, para comparar una auditoría con la siguiente y hacer seguimiento.
- Visibles para el cliente; editables por el equipo de BRAVA.

## 5. Otras ideas vistas

- **Asistente IA propio de BRAVA**, entrenado con la metodología y la formación de BRAVA.
- **Biblioteca de asistentes y plantillas IA** (prompts o skills reutilizables para los clientes).
- **Centro de ayuda / soporte** ("Get help").
- **Área de miembros para el equipo de BRAVA**: ver el progreso de cada cliente en la checklist y la formación, notas internas y revisiones.
- **Selector de modo claro / oscuro**.
