## Reglas para diseno de pagina web

Folder donde viene los archivos se llama `referencias`

### Fuentes y colores

Logo de la organizacion MPX: archivo `MPX_logo.jpeg`
Logo de los torneos Dageki: archivo `Dageki_logo.jpeg`
Informacion utilizada para hacer flyers en canva

1. Título Principal
   Datos de ejemplo
   - _TORNEO:_ Anton - Verde `#7DFF00` - Tamaño 110
   - _SUPER SMASH BROS ULTIMATE:_ Bebas Neue - Blanco `#FFFFFF` - Tamaño 62

2. Tabla de Precios
   Datos de ejemplos
   INSCRIPCIÓN $70
   DAGEKI SINGLES $100
   DAGEKI DOUBLES $50
   DAGEKI RISING $50
   - _Fondo caja:_ Negro `#000000` con borde verde `#7DFF00`
   - _Texto izquierda:_ Archivo Black - Blanco - 28
   - _Precio derecha:_ Caja amarilla `#FFC700` - Texto negro - Archivo Black - 28

3. Lugar y Logo
   Datos de ejemplo
   CASA DE LA JUVENTUD
   - Archivo Black - Blanco - 30
   - Abajo pones tu logo MPX

4. Barra de Fecha - Abajo
   Datos de ejemplo:
   SÁBADO 21 DE NOVIEMBRE
   - _SÁBADO:_ Anton - Blanco - 40
   - _21:_ Anton - Verde `#7DFF00` - 90
   - _DE NOVIEMBRE:_ Anton - Blanco - 40
   - Fondo de la barra: Negro con borde verde

5. Para el Story de Premio - Si usas la Switch 2
   Datos de ejemplo:
   ¡GRACIAS POR EL APOYO!
   NOS VEMOS EL 21 EN CASA DE LA JUVENTUD
   AHÍ EMPIEZA EL ACUMULAMIENTO PARA LA SWITCH 2
   - _¡GRACIAS POR EL APOYO!:_ Anton - Verde `#7DFF00` - 85
   - _Resto:_ Montserrat Bold - Blanco - 32

### Stack

- React con vite
- Typescript en modo estricto
- Data conseguida en start.gg
- pnpm como administrador de paquetes (agregar como regla general no utilizar paquetes con con menos de 3 dias de liberados).

### Deployment

- Vercel para hosting de pagina web utilizando auto publishing desde github
- Supabase para futuros usos (no usada de momento)

La pagina solamente hara busquedas a start.gg

### Secciones

1. Hero o landing section (sin diseno)
   Aqui se muestra lo que el usuario ve al llegar a la pagina
2. Streaming section
   Aqui se muestra o no si hay transimision en vivo desde nuestro canal de twitch (si no hay transmision la seccion se mantiene oculta).
3. Torneos section
   Aqui se mostraria la informacion de los torneos con el formato dibujado en el archivo `Seasons_Sketch.md`
   Los torneos que se buscaran en start.gg por slug y que estaran adjuntados la season 1 (la unica season de momento) son los enumerados siguientes: 1. dakegi-returns-2 2. dageki-returns-3 3. dageki-4 4. dageki-5 5. dageki-6
4. Ranking
   De momento obtenido desde los puntajes de los resultados de standings en los torneos de la seccion de torneos(los torneos dageki) utilizando el formato dibujado en el archivo `Rankings_Skecth.md`(el cual muestra dos vistas, la primera es el menu al que el usuario debe elegir para desear ver el ranking, la segunda vista es la que el usuario veria una vez seleccionando una opcion de la primera vista). Las pages son de 8 players en 8 dejando a bajo de la vista el boton "Ver mas players".
5. Galeria (no utilizada de momento)
6. Contacto(no utilizada de momento)
