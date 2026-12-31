---
titulo: Subredes sin calculadora
resumen: Un método de cuatro pasos para resolver cualquier subred en la entrevista.
---
Dividir una red reduce el broadcast y permite poner controles entre áreas. En la entrevista te darán una IP con prefijo y pedirán red, broadcast y rango. Con este método sale en segundos.

## Los números que debes saber

Ocho bits valen, de izquierda a derecha: **128, 64, 32, 16, 8, 4, 2, 1**.

| Prefijo | Máscara | Salto | Equipos útiles |
|---|---|---|---|
| /24 | 255.255.255.0 | 256 | 254 |
| /25 | 255.255.255.128 | 128 | 126 |
| /26 | 255.255.255.192 | 64 | 62 |
| /27 | 255.255.255.224 | 32 | 30 |
| /28 | 255.255.255.240 | 16 | 14 |
| /29 | 255.255.255.248 | 8 | 6 |
| /30 | 255.255.255.252 | 4 | 2 |
| /31 | 255.255.255.254 | 2 | 2, solo en enlaces punto a punto |
| /32 | 255.255.255.255 | 1 | Un único equipo |

**Equipos útiles = 2ⁿ − 2**, donde *n* son los bits de equipo (32 menos el prefijo). Se restan la dirección de red y la de broadcast.

## El método

Ejemplo: `192.168.10.77/26`

1. **Octeto que importa**: el prefijo 26 cae en el cuarto.
2. **Salto**: 256 − 192 = **64**. Las redes empiezan en 0, 64, 128 y 192.
3. **Red**: el múltiplo de 64 que no se pasa de 77 es **64** → `192.168.10.64`.
4. **Broadcast**: el siguiente salto menos uno: 128 − 1 = **127** → `192.168.10.127`.

Equipos: de `.65` a `.126`, 62 en total.

## Cuando el corte cae en otro octeto

Ejemplo: `172.16.45.200/20`

- /20 cae en el **tercer** octeto. Máscara `255.255.240.0`, salto 256 − 240 = **16**.
- Múltiplos de 16: 0, 16, 32, 48. El que no se pasa de 45 es **32**.
- Red `172.16.32.0`, broadcast `172.16.47.255`, 4094 equipos.

El cuarto octeto completo es de equipos: 0 en la red y 255 en el broadcast.

@@widget calculadora-subred

## Elegir el prefijo según los equipos

Busca la potencia de 2 que cubra **equipos + 2**.

- 50 equipos → 52 → 64 → **/26**
- 100 equipos → 102 → 128 → **/25**
- 500 equipos → 502 → 512 → **/23**

## VLSM: repartir una red en tamaños distintos

Ordena de mayor a menor y asigna en ese orden. Con `192.168.50.0/24`:

| Área | Equipos | Prefijo | Red |
|---|---|---|---|
| Usuarios | 100 | /25 | 192.168.50.0 |
| Servidores | 50 | /26 | 192.168.50.128 |
| Cámaras | 20 | /27 | 192.168.50.192 |
| Enlace WAN | 2 | /30 | 192.168.50.224 |

## Máscara wildcard

Es la máscara invertida y la usan las ACL de Cisco y OSPF. Resta cada octeto de 255: `255.255.255.192` se convierte en `0.0.0.63`.

:::entrevista ¿Cuántas subredes /27 caben en un /24 y cuántos equipos tiene cada una?
Paso de /24 a /27, tomo **3 bits**, así que hay 2³ = **8 subredes**. Quedan 5 bits de equipo: 2⁵ − 2 = **30 equipos** en cada una. Van de 32 en 32: .0, .32, .64, .96, .128, .160, .192 y .224.
:::

:::practica Practica hasta que salga solo
El [entrenador de subredes](#/practica/subredes) genera ejercicios sin fin y te explica cada paso cuando fallas.
:::

:::quiz
? ¿Cuál es la dirección de red de `10.0.5.130/25`?
- 10.0.5.0
+ 10.0.5.128
- 10.0.5.130
- 10.0.5.192
= Con /25 el salto es 128. El múltiplo que no se pasa de 130 es 128.

? ¿Cuántos equipos útiles tiene un /28?
- 16
- 12
+ 14
- 30
= Quedan 4 bits de equipo: 2⁴ − 2 = 14.

? Necesitas una red para 60 equipos con el menor desperdicio. ¿Qué prefijo usas?
- /25
+ /26
- /27
- /28
= 60 + 2 = 62, y la potencia de 2 que lo cubre es 64: 6 bits de equipo, es decir /26.

? ¿Cuál es el broadcast de `192.168.1.100/27`?
- 192.168.1.95
- 192.168.1.128
+ 192.168.1.127
- 192.168.1.255
= Salto de 32: la red es .96 y la siguiente .128, así que el broadcast es .127.

? ¿Qué wildcard corresponde a la máscara 255.255.255.240?
- 0.0.0.240
+ 0.0.0.15
- 0.0.0.16
- 0.0.0.31
= 255 − 240 = 15.
:::
