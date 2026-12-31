---
titulo: Criptografía sin miedo
resumen: Cifrar, resumir, codificar y firmar son cosas distintas. Aquí no las vuelves a confundir.
---
No necesitas matemáticas. Necesitas saber **qué hace cada cosa y cuándo usarla**.

## Tres operaciones distintas

| | ¿Se revierte? | ¿Usa clave? | Para qué | Ejemplos |
|---|---|---|---|---|
| **Codificar** | Sí, cualquiera | No | Transportar datos | Base64, URL, hexadecimal |
| **Cifrar** | Sí, con la clave | Sí | Confidencialidad | AES, ChaCha20, RSA |
| **Resumir** (*hash*) | No | No | Integridad | SHA-256, MD5 |

:::ojo Base64 no cifra nada
`UGVwZTEyMw==` parece secreto y es `Pepe123`. Encontrar contraseñas en Base64 en un script es encontrar contraseñas en claro. En malware se usa para **esconder** comandos de una mirada rápida.
:::

## Simétrico y asimétrico

| | Simétrico | Asimétrico |
|---|---|---|
| Claves | Una, compartida | Un par: pública y privada |
| Velocidad | Muy rápido | Lento |
| Problema | Cómo compartir la clave | Cómo confiar en la clave pública |
| Ejemplos | AES, ChaCha20 | RSA, ECC, Diffie-Hellman |
| Uso | Discos, VPN, datos de TLS | Certificados, firmas, acuerdo de claves |

Con el par de claves:

- Para **confidencialidad**, cifras con la **pública** del destinatario. Solo su privada lo abre.
- Para **firmar**, usas **tu privada**. Cualquiera verifica con tu pública.

## Hash

Una función hash convierte cualquier dato en un resumen de tamaño fijo. Cambia un bit y el resultado cambia por completo.

| Algoritmo | Longitud en hexadecimal | Estado |
|---|---|---|
| MD5 | 32 | Roto: hay colisiones. Aún se usa como identificador |
| SHA-1 | 40 | Roto |
| **SHA-256** | 64 | Vigente |
| SHA-512 | 128 | Vigente |

En el SOC el hash identifica archivos: lo buscas en VirusTotal sin subir el documento, y demuestra que una evidencia no cambió.

## Guardar contraseñas

No se cifran, se guarda su **hash con sal**, usando un algoritmo **lento a propósito**: Argon2, bcrypt, scrypt o PBKDF2.

- **Sal**: valor aleatorio distinto por usuario. Hace que dos claves iguales tengan hashes distintos y anula las **tablas arcoíris**.
- SHA-256 a secas es mala idea para contraseñas: es tan rápido que una GPU prueba miles de millones por segundo.

## Firma digital y PKI

Firmar es calcular el hash del documento y cifrarlo con tu clave privada. Da **autenticidad, integridad y no repudio**.

Un **certificado X.509** une una clave pública con una identidad, y lo firma una **autoridad certificadora (CA)**. Tu navegador confía porque trae instaladas las CA raíz. Un certificado falla si venció, si el nombre no coincide, si la CA no es de confianza o si fue **revocado** (CRL u OCSP).

:::entrevista ¿Qué diferencia hay entre cifrado, hash y codificación?
**Cifrar** protege la confidencialidad y se revierte con la clave. **Hash** es de una sola vía y verifica integridad. **Codificar** solo cambia el formato para transportar datos y cualquiera lo revierte. Ejemplo: mi disco usa AES, la descarga la verifico con SHA-256 y un adjunto de correo viaja en Base64.
:::

:::dato Criptografía poscuántica
Una computadora cuántica suficientemente grande rompería RSA y ECC. NIST ya publicó reemplazos en 2024: **ML-KEM** (FIPS 203) para acordar claves y **ML-DSA** (FIPS 204) para firmar. AES-256 y SHA-256 siguen siendo seguros.
:::

:::practica Decodifica como en un incidente
En el [Decodificador](#/practica/decodificador) deshaces Base64, hexadecimal, URL y ROT13 con muestras parecidas a las reales.
:::

:::quiz
? ¿Con qué clave firmas un documento digitalmente?
- Con la pública del destinatario
- Con la privada del destinatario
+ Con tu clave privada
- Con tu clave pública
= Solo tú tienes la privada, y cualquiera verifica con tu pública.

? Un hash de 64 caracteres hexadecimales probablemente es…
- MD5
- SHA-1
+ SHA-256
- SHA-512
= 256 bits entre 4 bits por carácter da 64.

? ¿Para qué sirve la sal en una contraseña?
- Para poder descifrarla
+ Para que claves iguales tengan hashes distintos y las tablas precalculadas no sirvan
- Para acortar el hash
- Para cifrar la base de datos
= La sal no es secreta. Obliga a atacar cada contraseña por separado.

? ¿Cuál es la mejor opción para guardar contraseñas?
- AES-256
- SHA-256
- Base64
+ Argon2 con sal
= Es lento y consume memoria a propósito. AES es reversible y SHA-256 es demasiado rápido.

? ¿Qué garantiza un hash por sí solo?
- Confidencialidad
+ Integridad
- Disponibilidad
- Autorización
= Permite comprobar que un archivo no cambió. No oculta nada.
:::
