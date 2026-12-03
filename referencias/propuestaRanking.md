# # Ranking MPX Season 1: puntos por posición

Actualizado: 2 de diciembre de 2026

En la Season 1 hay dos rankings, Singles y Rising, y los dos usan solo la posición final en cada torneo: cada posición da un puntaje fijo y el ranking es la suma directa de los 7 torneos de la temporada. Es la temporada demo para aprender a rankear; los upsets y otros factores quedan para temporadas siguientes.

## Torneos de la Season 1

La Season 1 tiene 7 torneos; el último, Dageki 7, es el 12 de diciembre de 2026.

| #   | Torneo (slug en start.gg) | Estado  |
| --- | ------------------------- | ------- |
| 1   | `dageki-returns`          | Jugado  |
| 2   | `dageki-returns-2`        | Jugado  |
| 3   | `dageki-returns-3`        | Jugado  |
| 4   | `dageki-4`                | Jugado  |
| 5   | `dageki-5`                | Jugado  |
| 6   | `dageki-6`                | Jugado  |
| 7   | `dageki-7`                | Próximo |

## Puntos por posición

Cada torneo reparte puntos según la posición final que publica start.gg: 100 al campeón, 80 al subcampeón y así hacia abajo. Las posiciones siguen los niveles de doble eliminación, así que quienes empatan en un nivel (por ejemplo, los dos 5.°) reciben lo mismo.

| Posición final      | Puntos |
| ------------------- | ------ |
| 1.°                 | 100    |
| 2.°                 | 80     |
| 3.°                 | 65     |
| 4.°                 | 55     |
| 5.° (empate de 2)   | 45     |
| 7.° (empate de 2)   | 36     |
| 9.° (empate de 4)   | 28     |
| 13.° (empate de 4)  | 21     |
| 17.° (empate de 8)  | 15     |
| 25.° (empate de 8)  | 10     |
| 33.° (empate de 16) | 6      |
| 49.° (empate de 16) | 3      |

La diferencia es grande arriba y chica abajo: ganar un torneo vale mucho, y todos los que juegan suman algo.

## Reglas de la temporada

Cada ranking suma los puntos de su propio evento en los 7 torneos, y para aparecer hay que haber jugado al menos 3.

- **Dos rankings separados.** El ranking de Singles solo suma resultados del evento Singles; el de Rising, solo del evento Rising. Los dos usan la misma tabla de puntos. Doubles no suma a ningún ranking.
- **Puntaje directo.** Se suman todos los torneos, sin descartar los peores.
- **Mínimo 3 torneos** del evento correspondiente para aparecer en ese ranking. Quien tenga menos sigue acumulando puntos y aparece cuando llegue a 3.
- **No presentarse = 0 puntos.** Si alguien se inscribió pero perdió todos sus sets por DQ, no suma y ese torneo no cuenta para el mínimo, aunque start.gg le asigne una posición.
- **Un jugador = una cuenta de start.gg.** Si alguien cambia de tag, sus puntos siguen en la misma cuenta. Quien juegue sin cuenta vinculada debe vincularla para sumar.
- **Desempates, en este orden:** mejor posición en un torneo de la temporada, luego más veces en esa posición, luego head-to-head en la temporada y, por último, más torneos jugados.
- **Cuándo se actualiza.** Los puntos se cargan cuando el bracket queda cerrado en start.gg. Los reclamos se aceptan hasta una semana después del torneo.

## Ejemplo de cálculo

Con cuatro torneos, el Jugador B queda primero con 273 puntos: no ganó más torneos que el Jugador A, pero jugó todos los torneos.

| Jugador   | Torneo 1  | Torneo 2  | Torneo 3    | Torneo 4 | Total   |
| --------- | --------- | --------- | ----------- | -------- | ------- |
| Jugador B | 2.° (80)  | 1.° (100) | 3.° (65)    | 9.° (28) | **273** |
| Jugador A | 1.° (100) | 5.° (45)  | No jugó (0) | 2.° (80) | **225** |
| Jugador C | 9.° (28)  | 13.° (21) | 7.° (36)    | 5.° (45) | **130** |

Los nombres son de ejemplo, no resultados reales.

## Qué observar para la Season 2

La Season 1 sirve para juntar datos y ver si el ranking se siente justo antes de agregar más factores.

- **Asistencia.** Cuántos torneos juega cada persona. Si muchos faltan a 1 o 2, en la Season 2 conviene contar solo los mejores N.
- **Peso de la asistencia contra el nivel.** Si alguien queda muy arriba solo por ir a todo, frente a quien gana cuando va, hay que ajustar la tabla o contar los mejores N.
- **Tamaño de cada torneo.** Si varían mucho (por ejemplo, 25 contra 60 personas), considerar un multiplicador por asistencia.
- **Upsets.** Guardar desde ya seeds y sets de start.gg, aunque no sumen. Así se puede simular cómo habría quedado la Season 1 con bono por upsets.
- **Personajes.** Pedir que se reporten por game desde ahora, para tener datos del ranking por personaje.
- **Reclamos.** Anotar qué reglas generaron dudas o reclamos de los jugadores.

## Cómo se calcula en el sitio

Con lo que ya está planeado en Supabase alcanza: los puntos salen de `startgg_standings`, se guardan en `ranking_points` y la vista `season_ranking` los suma.

1. `sync-startgg` copia la posición final de cada jugador a `startgg_standings`, por evento (Singles y Rising).
2. Una función convierte la posición en puntos y se guarda una fila por jugador, torneo y evento en `ranking_points`. Para separar los dos rankings, `ranking_points` necesita una columna `event_type` (`singles` | `rising`), agregada con una migración nueva.
3. `season_ranking` suma `points` por jugador y `event_type` en la temporada activa, cuenta los torneos jugados y muestra solo a quien tenga 3 o más (`having count(*) >= 3`, sin contar los no-shows).
4. Los no-shows se pasan a 0 a mano desde el dashboard de Supabase, hasta que se sincronicen también los sets.

```sql
create function placement_points(placement int) returns int
language sql immutable as $$
  select case
    when placement <= 1  then 100
    when placement <= 2  then 80
    when placement <= 3  then 65
    when placement <= 4  then 55
    when placement <= 6  then 45
    when placement <= 8  then 36
    when placement <= 12 then 28
    when placement <= 16 then 21
    when placement <= 24 then 15
    when placement <= 32 then 10
    when placement <= 48 then 6
    else 3
  end
$$;
```

## Decisiones tomadas

Definidas el 2 de diciembre de 2026.

| Tema                 | Decisión                                                               |
| -------------------- | ---------------------------------------------------------------------- |
| Tabla de puntos      | Aprobada tal cual, puntaje directo                                     |
| Torneos              | 7, del `dageki-returns` al `dageki-7`                                  |
| Mínimo para aparecer | 3 torneos                                                              |
| Eventos              | Singles y Rising, cada uno con su propio ranking; Doubles no se rankea |
